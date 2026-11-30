import React, { useState } from 'react';
import {
  Atom,
  Box,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Dna,
  Droplets,
  Flame,
  FlaskConical,
  Hexagon,
  Lock,
  LockOpen,
  Radiation,
  Scale,
  ShieldCheck,
  Sparkles,
  Wind,
  Zap,
} from 'lucide-react';
import { COLLECTION_CATALOG } from '../data/collections';
import { CHEMISTRY_TOPICS, ChemistryTopic } from '../data/chemistryTopics';
import { useGame } from '../context/GameContext';
import { playClickPop } from '../utils/soundFx';
import { LabAvatarSvg } from './LabAvatars';
import { QuizEngine, QuizQuestionItem } from './QuizEngine';

interface TopicsHomeProps {
  onNavigate: (tab: 'topics' | 'calculator' | 'daily' | 'studio') => void;
  onOpenCollections: () => void;
}

const TOPIC_GROUPS: { id: string; label: string; topicIds?: string[] }[] = [
  { id: 'all', label: 'All 13 Topics' },
  {
    id: 'foundations',
    label: 'Safety & Foundations',
    topicIds: ['lab-safety', 'basic-concepts', 'atomic-structure', 'bonding-structure'],
  },
  {
    id: 'quantitative',
    label: 'Reactions, Gases & Thermo',
    topicIds: ['stoichiometry', 'states-of-matter', 'thermochemistry', 'equilibrium'],
  },
  {
    id: 'specialized',
    label: 'Acids, Electro, Nuclear & Organic',
    topicIds: ['acids-bases', 'electrochemistry', 'nuclear-chemistry', 'organic-chemistry', 'solid-state'],
  },
];

function TopicIcon({ iconKey }: { iconKey: ChemistryTopic['iconKey'] }) {
  const cls = 'w-5 h-5 text-[#0F766E]';
  switch (iconKey) {
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'scale':
      return <Scale className={cls} />;
    case 'atom':
      return <Atom className={cls} />;
    case 'hexagon':
      return <Hexagon className={cls} />;
    case 'flask':
      return <FlaskConical className={cls} />;
    case 'wind':
      return <Wind className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'balance':
      return <Scale className={cls} />;
    case 'droplet':
      return <Droplets className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'radiation':
      return <Radiation className={cls} />;
    case 'dna':
      return <Dna className={cls} />;
    case 'cube':
      return <Box className={cls} />;
  }
}

export const TopicsHome: React.FC<TopicsHomeProps> = ({ onNavigate, onOpenCollections }) => {
  const { state, completeTopicLevel } = useGame();
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [activeSession, setActiveSession] = useState<{
    topic: ChemistryTopic;
    levelNumber: number;
  } | null>(null);

  if (activeSession) {
    const levelObj = activeSession.topic.levels.find((l) => l.levelNumber === activeSession.levelNumber)!;
    const quizItems: QuizQuestionItem[] = levelObj.questions.map((q) => ({
      topicId: activeSession.topic.id,
      topicTitle: activeSession.topic.shortTitle,
      question: q,
    }));

    return (
      <QuizEngine
        title={activeSession.topic.title}
        subtitle={levelObj.title}
        items={quizItems}
        onExit={() => setActiveSession(null)}
        onFinishRound={(correct, total, doubleStarsActive) => {
          const accuracyPct = Math.round((correct / total) * 100);
          return completeTopicLevel(
            activeSession.topic.id,
            activeSession.levelNumber,
            accuracyPct,
            doubleStarsActive ? 2 : 1
          );
        }}
      />
    );
  }

  const activeGroup = TOPIC_GROUPS.find((g) => g.id === groupFilter);
  const visibleTopics = activeGroup?.topicIds
    ? CHEMISTRY_TOPICS.filter((t) => activeGroup.topicIds!.includes(t.id))
    : CHEMISTRY_TOPICS;

  const totalCompletedLevels = Object.keys(state.completedLevels).length;
  const totalLevelsCount = CHEMISTRY_TOPICS.reduce((acc, t) => acc + t.levels.length, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Welcome Hero Strip */}
      <section className="rounded-2xl bg-white border border-teal-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-center gap-4">
            <LabAvatarSvg id={state.avatarId} size={64} className="shrink-0" />
            <div>
              <p className="text-xs font-medium text-[#0F766E]">
                Welcome back, {state.username} · Offline Lab Ready
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2A2A] tracking-tight text-balance mt-0.5">
                Chemistry Curriculum &amp; Level Map
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 tabular-nums">
                {totalCompletedLevels}/{totalLevelsCount} Levels Cleared · {state.unlockedCards.length}/{COLLECTION_CATALOG.length} Cards · {state.stars} ★ Stars
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playClickPop();
                onNavigate('daily');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
            >
              <CalendarDays className="w-4 h-4" />
              <span>Daily Puzzle</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickPop();
                onNavigate('calculator');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100 text-[#0F766E] text-sm font-semibold transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
            >
              <Calculator className="w-4 h-4" />
              <span>Formula Solver</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickPop();
                onOpenCollections();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0F2A2A] text-sm font-semibold transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Collections &amp; Shop</span>
            </button>
          </div>
        </div>
      </section>

      {/* Topic Category Filter Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-teal-100/60 rounded-xl border border-teal-200/70">
          {TOPIC_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                playClickPop();
                setGroupFilter(g.id);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                groupFilter === g.id
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F2A2A]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          Level 1 is open on every topic · Score ≥ 60% to unlock Levels 2 &amp; 3
        </span>
      </div>

      {/* 13 Chemistry Topic Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {visibleTopics.map((topic, index) => {
          const unlockedMax = state.unlockedLevelByTopic[topic.id] || 1;
          const completedInTopic = topic.levels.filter(
            (l) => !!state.completedLevels[`${topic.id}:${l.levelNumber}`]
          ).length;

          return (
            <article
              key={topic.id}
              className="rounded-2xl bg-white border border-teal-200/80 shadow-xs p-5 flex flex-col justify-between hover:border-teal-400 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                      <TopicIcon iconKey={topic.iconKey} />
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {String(index + 1).padStart(2, '0')} · {completedInTopic}/{topic.levels.length} Cleared
                      </div>
                      <h2 className="text-base sm:text-lg font-bold text-[#0F2A2A] leading-snug">
                        {topic.title}
                      </h2>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {topic.subtitle}
                </p>
              </div>

              {/* Level Unlocking Buttons */}
              <div className="mt-5 pt-4 border-t border-teal-50 space-y-2">
                {topic.levels.map((lvl) => {
                  const isUnlocked = lvl.levelNumber <= unlockedMax;
                  const completion = state.completedLevels[`${topic.id}:${lvl.levelNumber}`];

                  return (
                    <button
                      key={lvl.levelNumber}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => {
                        playClickPop();
                        setActiveSession({ topic, levelNumber: lvl.levelNumber });
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-all min-h-[44px] ${
                        isUnlocked
                          ? completion
                            ? 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-[#0F2A2A] cursor-pointer'
                            : 'border-teal-200 bg-[#F4FAFA] hover:bg-teal-50 hover:border-[#0D9488] text-[#0F2A2A] cursor-pointer'
                          : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {!isUnlocked ? (
                          <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : completion ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <LockOpen className="w-4 h-4 text-[#0D9488] shrink-0" />
                        )}
                        <span className="text-xs sm:text-sm font-semibold truncate">{lvl.title}</span>
                      </div>

                      <span className="text-xs font-mono font-semibold shrink-0 tabular-nums">
                        {!isUnlocked
                          ? 'Locked'
                          : completion
                          ? `${completion.bestAccuracy}%`
                          : `${lvl.questions.length} Qs`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
