import React, { createContext, useContext, useEffect, useState } from 'react';
import { AvatarId } from '../components/LabAvatars';
import { CHEMISTRY_TOPICS } from '../data/chemistryTopics';

export type BoosterType = 'fiftyFifty' | 'formulaReveal' | 'doubleStars' | 'heartShield';

export interface BoostersInventory {
  fiftyFifty: number;
  formulaReveal: number;
  doubleStars: number;
  heartShield: number;
}

export interface LevelCompletion {
  bestAccuracy: number; // 0..100
  starsEarned: number;
}

export interface TopicStat {
  attempted: number;
  correct: number;
}

export interface GameState {
  isOnboarded: boolean;
  username: string;
  avatarId: AvatarId;
  hearts: number;
  maxHearts: number;
  lastHeartUpdate: number;
  stars: number;
  hints: number;
  boosters: BoostersInventory;
  unlockedLevelByTopic: Record<string, number>;
  completedLevels: Record<string, LevelCompletion>; // key: `${topicId}:${levelNumber}`
  unlockedCards: string[];
  dailyCompletedDates: string[];
  dailyStreak: number;
  topicStats: Record<string, TopicStat>;
}

const STORAGE_KEY = 'chemteal_lab_state_v1';
const HEART_REGEN_MS = 10 * 60 * 1000; // 10 minutes per heart offline regen

function buildInitialUnlocked(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const t of CHEMISTRY_TOPICS) {
    map[t.id] = 1; // Level 1 is open for all topics; Levels 2+ are locked
  }
  return map;
}

const DEFAULT_STATE: GameState = {
  isOnboarded: false,
  username: '',
  avatarId: 'beaker-buddy',
  hearts: 5,
  maxHearts: 5,
  lastHeartUpdate: Date.now(),
  stars: 30,
  hints: 5,
  boosters: {
    fiftyFifty: 3,
    formulaReveal: 3,
    doubleStars: 2,
    heartShield: 2,
  },
  unlockedLevelByTopic: buildInitialUnlocked(),
  completedLevels: {},
  unlockedCards: [],
  dailyCompletedDates: [],
  dailyStreak: 0,
  topicStats: {},
};

function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const merged: GameState = {
      ...DEFAULT_STATE,
      ...parsed,
      boosters: { ...DEFAULT_STATE.boosters, ...(parsed.boosters || {}) },
      unlockedLevelByTopic: { ...buildInitialUnlocked(), ...(parsed.unlockedLevelByTopic || {}) },
      completedLevels: parsed.completedLevels || {},
      unlockedCards: parsed.unlockedCards || [],
      dailyCompletedDates: parsed.dailyCompletedDates || [],
      topicStats: parsed.topicStats || {},
    };
    // Offline heart regeneration since last visit
    if (merged.hearts < merged.maxHearts && merged.lastHeartUpdate) {
      const elapsed = Date.now() - merged.lastHeartUpdate;
      const gained = Math.floor(elapsed / HEART_REGEN_MS);
      if (gained > 0) {
        merged.hearts = Math.min(merged.maxHearts, merged.hearts + gained);
        merged.lastHeartUpdate = Date.now();
      }
    }
    return merged;
  } catch {
    return DEFAULT_STATE;
  }
}

interface GameContextValue {
  state: GameState;
  completeOnboarding: (username: string, avatarId: AvatarId) => void;
  updateProfile: (username: string, avatarId: AvatarId) => void;
  loseHeart: () => void;
  refillHeartsWithStars: () => boolean;
  useHint: () => boolean;
  consumeBooster: (type: BoosterType) => boolean;
  buyStoreItem: (item: 'hint' | 'heart' | BoosterType, cost: number) => boolean;
  recordQuestionResult: (topicId: string, correct: boolean) => void;
  completeTopicLevel: (topicId: string, levelNumber: number, accuracyPct: number, rewardMultiplier?: number) => {
    passed: boolean;
    newlyUnlockedLevel: number | null;
    newlyUnlockedCards: string[];
    starsAwarded: number;
  };
  completeDailyPuzzle: (dateStr: string, accuracyPct: number) => {
    starsAwarded: number;
    newlyUnlockedCards: string[];
  };
  unlockCardWithStars: (cardId: string, cost: number) => boolean;
  resetProgress: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Passive heart regeneration ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setState((prev) => {
        if (prev.hearts >= prev.maxHearts) return prev;
        if (Date.now() - prev.lastHeartUpdate >= HEART_REGEN_MS) {
          return {
            ...prev,
            hearts: Math.min(prev.maxHearts, prev.hearts + 1),
            lastHeartUpdate: Date.now(),
          };
        }
        return prev;
      });
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const completeOnboarding = (username: string, avatarId: AvatarId) => {
    setState((prev) => ({
      ...prev,
      isOnboarded: true,
      username: username.trim() || 'Chemist',
      avatarId,
    }));
  };

  const updateProfile = (username: string, avatarId: AvatarId) => {
    setState((prev) => ({
      ...prev,
      username: username.trim() || prev.username,
      avatarId,
    }));
  };

  const loseHeart = () => {
    setState((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
      lastHeartUpdate: prev.hearts === prev.maxHearts ? Date.now() : prev.lastHeartUpdate,
    }));
  };

  const refillHeartsWithStars = () => {
    if (state.stars < 15 || state.hearts >= state.maxHearts) return false;
    setState((prev) => ({
      ...prev,
      stars: prev.stars - 15,
      hearts: prev.maxHearts,
      lastHeartUpdate: Date.now(),
    }));
    return true;
  };

  const useHint = () => {
    if (state.hints <= 0) return false;
    setState((prev) => ({ ...prev, hints: prev.hints - 1 }));
    return true;
  };

  const consumeBooster = (type: BoosterType) => {
    if (state.boosters[type] <= 0) return false;
    setState((prev) => ({
      ...prev,
      boosters: {
        ...prev.boosters,
        [type]: prev.boosters[type] - 1,
      },
    }));
    return true;
  };

  const buyStoreItem = (item: 'hint' | 'heart' | BoosterType, cost: number) => {
    if (state.stars < cost) return false;
    setState((prev) => {
      if (prev.stars < cost) return prev;
      if (item === 'hint') {
        return { ...prev, stars: prev.stars - cost, hints: prev.hints + 2 };
      }
      if (item === 'heart') {
        return { ...prev, stars: prev.stars - cost, hearts: prev.maxHearts, lastHeartUpdate: Date.now() };
      }
      return {
        ...prev,
        stars: prev.stars - cost,
        boosters: {
          ...prev.boosters,
          [item]: prev.boosters[item] + 1,
        },
      };
    });
    return true;
  };

  const recordQuestionResult = (topicId: string, correct: boolean) => {
    setState((prev) => {
      const current = prev.topicStats[topicId] || { attempted: 0, correct: 0 };
      return {
        ...prev,
        topicStats: {
          ...prev.topicStats,
          [topicId]: {
            attempted: current.attempted + 1,
            correct: current.correct + (correct ? 1 : 0),
          },
        },
      };
    });
  };

  const completeTopicLevel = (
    topicId: string,
    levelNumber: number,
    accuracyPct: number,
    rewardMultiplier = 1
  ) => {
    const passed = accuracyPct >= 60;
    const topic = CHEMISTRY_TOPICS.find((t) => t.id === topicId);
    const maxLvl = topic ? topic.levels.length : 3;
    const currentUnlocked = state.unlockedLevelByTopic[topicId] || 1;
    let newlyUnlockedLevel: number | null = null;
    if (passed && levelNumber >= currentUnlocked && levelNumber < maxLvl) {
      newlyUnlockedLevel = levelNumber + 1;
    }

    const baseStars = passed ? (accuracyPct >= 90 ? 15 : 10) : 3;
    const starsAwarded = baseStars * rewardMultiplier;

    const newCards: string[] = [];
    if (passed) {
      if (!state.unlockedCards.includes('el-hydrogen')) newCards.push('el-hydrogen');
      if (topic?.rewardCardId && !state.unlockedCards.includes(topic.rewardCardId) && !newCards.includes(topic.rewardCardId)) {
        newCards.push(topic.rewardCardId);
      }
    }

    setState((prev) => {
      const key = `${topicId}:${levelNumber}`;
      const existing = prev.completedLevels[key];
      const nextCompleted = {
        ...prev.completedLevels,
        [key]: {
          bestAccuracy: Math.max(existing?.bestAccuracy || 0, accuracyPct),
          starsEarned: Math.max(existing?.starsEarned || 0, starsAwarded),
        },
      };

      const totalCompletedCount = Object.keys(nextCompleted).length;
      const mergedCards = Array.from(new Set([...prev.unlockedCards, ...newCards]));
      if (totalCompletedCount >= 3 && !mergedCards.includes('disc-avogadro')) {
        mergedCards.push('disc-avogadro');
      }

      return {
        ...prev,
        stars: prev.stars + starsAwarded,
        hints: passed ? prev.hints + 1 : prev.hints,
        unlockedLevelByTopic: {
          ...prev.unlockedLevelByTopic,
          [topicId]: newlyUnlockedLevel ? Math.max(currentUnlocked, newlyUnlockedLevel) : currentUnlocked,
        },
        completedLevels: nextCompleted,
        unlockedCards: mergedCards,
      };
    });

    const newlyUnlockedCards = [...newCards];
    const futureCount = Object.keys(state.completedLevels).length + (state.completedLevels[`${topicId}:${levelNumber}`] ? 0 : 1);
    if (passed && futureCount >= 3 && !state.unlockedCards.includes('disc-avogadro') && !newlyUnlockedCards.includes('disc-avogadro')) {
      newlyUnlockedCards.push('disc-avogadro');
    }

    return { passed, newlyUnlockedLevel, newlyUnlockedCards, starsAwarded };
  };

  const completeDailyPuzzle = (dateStr: string, accuracyPct: number) => {
    const alreadyDone = state.dailyCompletedDates.includes(dateStr);
    const starsAwarded = alreadyDone ? 5 : accuracyPct >= 80 ? 25 : 15;
    const newCards: string[] = [];
    if (!state.unlockedCards.includes('el-oxygen')) newCards.push('el-oxygen');

    const nextStreak = alreadyDone ? state.dailyStreak : state.dailyStreak + 1;
    if (nextStreak >= 3 && !state.unlockedCards.includes('disc-streak')) {
      newCards.push('disc-streak');
    }

    setState((prev) => ({
      ...prev,
      stars: prev.stars + starsAwarded,
      hints: prev.hints + (alreadyDone ? 0 : 2),
      boosters: alreadyDone
        ? prev.boosters
        : {
            ...prev.boosters,
            fiftyFifty: prev.boosters.fiftyFifty + 1,
            formulaReveal: prev.boosters.formulaReveal + 1,
          },
      dailyCompletedDates: alreadyDone ? prev.dailyCompletedDates : [...prev.dailyCompletedDates, dateStr],
      dailyStreak: nextStreak,
      unlockedCards: Array.from(new Set([...prev.unlockedCards, ...newCards])),
    }));

    return { starsAwarded, newlyUnlockedCards: newCards };
  };

  const unlockCardWithStars = (cardId: string, cost: number) => {
    if (state.stars < cost || state.unlockedCards.includes(cardId)) return false;
    setState((prev) => ({
      ...prev,
      stars: prev.stars - cost,
      unlockedCards: [...prev.unlockedCards, cardId],
    }));
    return true;
  };

  const resetProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...DEFAULT_STATE, lastHeartUpdate: Date.now() });
  };

  return (
    <GameContext.Provider
      value={{
        state,
        completeOnboarding,
        updateProfile,
        loseHeart,
        refillHeartsWithStars,
        useHint,
        consumeBooster,
        buyStoreItem,
        recordQuestionResult,
        completeTopicLevel,
        completeDailyPuzzle,
        unlockCardWithStars,
        resetProgress,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
