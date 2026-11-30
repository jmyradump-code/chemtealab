import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  FlaskConical,
  Heart,
  Lightbulb,
  LockOpen,
  Shield,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import { COLLECTION_CATALOG } from '../data/collections';
import { ChemistryQuestion } from '../data/chemistryTopics';
import { useGame } from '../context/GameContext';
import { playClickPop, playErrorThud, playHintSpark, playLevelUnlock, playSuccessChime } from '../utils/soundFx';

export interface QuizQuestionItem {
  topicId?: string;
  topicTitle: string;
  question: ChemistryQuestion;
}

interface QuizEngineProps {
  title: string;
  subtitle: string;
  items: QuizQuestionItem[];
  onExit: () => void;
  onFinishRound: (
    correctCount: number,
    totalCount: number,
    doubleStarsActive: boolean
  ) => {
    passed?: boolean;
    newlyUnlockedLevel?: number | null;
    newlyUnlockedCards: string[];
    starsAwarded: number;
  };
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ title, subtitle, items, onExit, onFinishRound }) => {
  const { state, loseHeart, refillHeartsWithStars, useHint, consumeBooster, recordQuestionResult } = useGame();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedMcq, setSelectedMcq] = useState<number | null>(null);
  const [numericInput, setNumericInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  // Per-question aids
  const [hintShown, setHintShown] = useState(false);
  const [formulaShown, setFormulaShown] = useState(false);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [rangeHintShown, setRangeHintShown] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const [doubleStarsActive, setDoubleStarsActive] = useState(false);

  // Summary state
  const [summary, setSummary] = useState<{
    correctCount: number;
    totalCount: number;
    passed?: boolean;
    newlyUnlockedLevel?: number | null;
    newlyUnlockedCards: string[];
    starsAwarded: number;
  } | null>(null);

  const activeItem = items[currentIdx];
  const q = activeItem?.question;

  const resetQuestionState = () => {
    setSelectedMcq(null);
    setNumericInput('');
    setSubmitted(false);
    setIsCorrect(false);
    setHintShown(false);
    setFormulaShown(false);
    setEliminatedIndices([]);
    setRangeHintShown(false);
  };

  const handleUseHint = () => {
    if (hintShown || submitted) return;
    if (useHint()) {
      playHintSpark();
      setHintShown(true);
    }
  };

  const handleFiftyFifty = () => {
    if (submitted || !q) return;
    if (q.type === 'mcq' && q.options && eliminatedIndices.length === 0) {
      if (!consumeBooster('fiftyFifty')) return;
      playHintSpark();
      const wrongIndices = q.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== q.correctIndex);
      // Eliminate 2 wrong indices
      setEliminatedIndices(wrongIndices.slice(0, 2));
    } else if (q.type === 'numeric' && !rangeHintShown) {
      if (!consumeBooster('fiftyFifty')) return;
      playHintSpark();
      setRangeHintShown(true);
    }
  };

  const handleFormulaBooster = () => {
    if (submitted || formulaShown) return;
    if (consumeBooster('formulaReveal')) {
      playHintSpark();
      setFormulaShown(true);
    }
  };

  const handleHeartShield = () => {
    if (submitted || shieldActive) return;
    if (consumeBooster('heartShield')) {
      playHintSpark();
      setShieldActive(true);
    }
  };

  const handleDoubleStars = () => {
    if (doubleStarsActive) return;
    if (consumeBooster('doubleStars')) {
      playHintSpark();
      setDoubleStarsActive(true);
    }
  };

  const handleSubmitAnswer = () => {
    if (!q || submitted) return;
    let ok = false;

    if (q.type === 'mcq') {
      if (selectedMcq === null) return;
      ok = selectedMcq === q.correctIndex;
    } else {
      const parsed = parseFloat(numericInput.replace(/,/g, '').trim());
      if (Number.isNaN(parsed) || q.numericAnswer === undefined) return;
      const tol = q.tolerance ?? 0.025;
      const target = q.numericAnswer;
      if (target === 0) {
        ok = Math.abs(parsed) < 0.02;
      } else {
        ok = Math.abs(parsed - target) <= Math.abs(target) * tol;
      }
    }

    setSubmitted(true);
    setIsCorrect(ok);
    if (activeItem.topicId) {
      recordQuestionResult(activeItem.topicId, ok);
    }

    if (ok) {
      playSuccessChime();
      setCorrectCount((c) => c + 1);
    } else {
      if (shieldActive) {
        setShieldActive(false);
        playHintSpark();
      } else {
        playErrorThud();
        loseHeart();
      }
    }
  };

  const handleNext = () => {
    playClickPop();
    if (currentIdx + 1 < items.length) {
      setCurrentIdx((i) => i + 1);
      resetQuestionState();
    } else {
      const result = onFinishRound(correctCount, items.length, doubleStarsActive);
      if (result.passed !== false) playLevelUnlock();
      setSummary({
        correctCount,
        totalCount: items.length,
        ...result,
      });
    }
  };

  if (summary) {
    const accuracy = Math.round((summary.correctCount / summary.totalCount) * 100);
    const unlockedCardObjects = summary.newlyUnlockedCards
      .map((id) => COLLECTION_CATALOG.find((c) => c.id === id))
      .filter(Boolean);

    return (
      <div className="max-w-2xl mx-auto py-8 px-4">
        <div className="rounded-2xl bg-white border border-teal-200 shadow-sm p-6 sm:p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-[#0D9488] flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-[#0F2A2A]">
            {summary.passed === false ? 'Keep Practicing!' : 'Round Complete!'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{title} · {subtitle}</p>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-[#F4FAFA] border border-teal-100 p-3">
              <div className="text-xs text-slate-500">Accuracy</div>
              <div className="mt-1 text-xl font-bold text-[#0F766E] tabular-nums">{accuracy}%</div>
            </div>
            <div className="rounded-xl bg-[#F4FAFA] border border-teal-100 p-3">
              <div className="text-xs text-slate-500">Score</div>
              <div className="mt-1 text-xl font-bold text-[#0F2A2A] tabular-nums">
                {summary.correctCount}/{summary.totalCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#F4FAFA] border border-teal-100 p-3">
              <div className="text-xs text-slate-500">Stars Earned</div>
              <div className="mt-1 text-xl font-bold text-amber-600 tabular-nums">+{summary.starsAwarded} ★</div>
            </div>
          </div>

          {summary.newlyUnlockedLevel && (
            <div className="mt-5 rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-center gap-2.5 text-emerald-900">
              <LockOpen className="w-5 h-5 text-emerald-700 shrink-0" />
              <span className="text-sm font-semibold">
                Level {summary.newlyUnlockedLevel} Unlocked in {title}!
              </span>
            </div>
          )}

          {summary.passed === false && (
            <p className="mt-4 text-xs text-slate-600">
              Score at least 60% accuracy to unlock the next level. Use hints or the Formula Calculator to review!
            </p>
          )}

          {unlockedCardObjects.length > 0 && (
            <div className="mt-5 text-left">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                New Collection Cards Unlocked
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {unlockedCardObjects.map((card) => (
                  <div
                    key={card!.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-teal-200 bg-teal-50/50"
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center font-mono text-xs font-bold text-white shrink-0"
                      style={{ backgroundColor: card!.accentHex }}
                    >
                      {card!.symbol}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0F2A2A]">{card!.title}</div>
                      <div className="text-xs text-slate-600">{card!.category} · {card!.rarity}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                playClickPop();
                onExit();
              }}
              className="px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-sm transition-colors cursor-pointer min-h-[44px]"
            >
              Return to Overview
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!q) return null;

  return (
    <div className="max-w-3xl mx-auto py-4 sm:py-6 px-3 sm:px-4">
      {/* Top Quiz HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={() => {
            playClickPop();
            onExit();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-teal-200 bg-white text-sm font-medium text-[#0F2A2A] hover:bg-teal-50 transition-colors cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="text-xs sm:text-sm font-medium text-slate-600 tabular-nums">
          {activeItem.topicTitle} · Question {currentIdx + 1} of {items.length}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-sm font-semibold text-rose-600 tabular-nums" title="Hearts remaining">
            <Heart className="w-4 h-4 fill-rose-500 text-rose-600" />
            <span>{state.hearts}/{state.maxHearts}</span>
          </div>
          {state.hearts === 0 && (
            <button
              type="button"
              disabled={state.stars < 15}
              onClick={() => {
                if (refillHeartsWithStars()) playHintSpark();
              }}
              className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-45 cursor-pointer"
            >
              Refill (15 ★)
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-teal-100 overflow-hidden mb-5">
        <div
          className="h-full bg-[#0D9488] transition-all duration-300"
          style={{ width: `${((currentIdx + (submitted ? 1 : 0)) / items.length) * 100}%` }}
        />
      </div>

      {/* Main Question Card */}
      <div className="rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-7">
        {/* Clean Unboxed Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-3">
          <span>
            {q.kind} · {q.type === 'numeric' ? 'Quantitative Solver' : 'Conceptual & Applied'}
          </span>
          {doubleStarsActive && (
            <span className="font-semibold text-amber-600 inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-500" /> 2× Stars Active
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-semibold text-[#0F2A2A] leading-relaxed">{q.prompt}</h2>

        {/* Booster / Hint Action Bar */}
        {!submitted && (
          <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-teal-50">
            <button
              type="button"
              disabled={hintShown || state.hints <= 0}
              onClick={handleUseHint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-200 bg-amber-50/70 text-amber-900 text-xs font-semibold hover:bg-amber-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[38px]"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Hint ({state.hints})</span>
            </button>

            <button
              type="button"
              disabled={
                state.boosters.fiftyFifty <= 0 ||
                (q.type === 'mcq' ? eliminatedIndices.length > 0 : rangeHintShown)
              }
              onClick={handleFiftyFifty}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-teal-200 bg-teal-50/70 text-[#0F766E] text-xs font-semibold hover:bg-teal-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[38px]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{q.type === 'mcq' ? '50/50' : 'Range'} ({state.boosters.fiftyFifty})</span>
            </button>

            <button
              type="button"
              disabled={formulaShown || state.boosters.formulaReveal <= 0}
              onClick={handleFormulaBooster}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-teal-200 bg-teal-50/70 text-[#0F766E] text-xs font-semibold hover:bg-teal-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[38px]"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Formula ({state.boosters.formulaReveal})</span>
            </button>

            <button
              type="button"
              disabled={shieldActive || state.boosters.heartShield <= 0}
              onClick={handleHeartShield}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sky-200 bg-sky-50/70 text-sky-900 text-xs font-semibold hover:bg-sky-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[38px]"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{shieldActive ? 'Shield On' : `Shield (${state.boosters.heartShield})`}</span>
            </button>

            <button
              type="button"
              disabled={doubleStarsActive || state.boosters.doubleStars <= 0}
              onClick={handleDoubleStars}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-200 bg-amber-50/70 text-amber-900 text-xs font-semibold hover:bg-amber-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[38px]"
            >
              <Star className="w-3.5 h-3.5" />
              <span>{doubleStarsActive ? '2× Active' : `2× Stars (${state.boosters.doubleStars})`}</span>
            </button>
          </div>
        )}

        {/* Active Hints / Formula Reveal */}
        {(hintShown || formulaShown || rangeHintShown) && (
          <div className="mt-4 space-y-2">
            {hintShown && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs sm:text-sm text-amber-950">
                <span className="font-semibold">Hint: </span>
                {q.hint}
              </div>
            )}
            {formulaShown && (
              <div className="rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs sm:text-sm text-[#0F2A2A] font-mono">
                <span className="font-sans font-semibold text-[#0F766E]">Formula: </span>
                {q.formulaUsed}
              </div>
            )}
            {rangeHintShown && q.numericAnswer !== undefined && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs sm:text-sm text-sky-950 tabular-nums">
                <span className="font-semibold">Range Guide: </span>
                Target lies between{' '}
                <span className="font-mono font-semibold">
                  {(q.numericAnswer * 0.75).toPrecision(3)}
                </span>{' '}
                and{' '}
                <span className="font-mono font-semibold">
                  {(q.numericAnswer * 1.25).toPrecision(3)}
                </span>{' '}
                {q.numericUnit}
              </div>
            )}
          </div>
        )}

        {/* Answer Input Area */}
        <div className="mt-6">
          {q.type === 'mcq' && q.options ? (
            <div className="space-y-2.5">
              {q.options.map((opt, idx) => {
                const isEliminated = eliminatedIndices.includes(idx);
                const isSelected = selectedMcq === idx;
                const isRightOption = idx === q.correctIndex;

                let btnStyle = 'border-slate-200 bg-white hover:border-teal-400 hover:bg-teal-50/40 text-[#0F2A2A]';
                if (submitted) {
                  if (isRightOption) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected && !isRightOption) {
                    btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                  }
                } else if (isSelected) {
                  btnStyle = 'border-[#0D9488] bg-teal-50 ring-2 ring-[#0D9488]/25 text-[#0F2A2A]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={submitted || isEliminated}
                    onClick={() => {
                      playClickPop();
                      setSelectedMcq(idx);
                    }}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default min-h-[48px] ${btnStyle} ${
                      isEliminated ? 'opacity-30 line-through' : ''
                    }`}
                  >
                    <span className="text-sm sm:text-base font-medium leading-snug">{opt}</span>
                    {submitted && isRightOption && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                    {submitted && isSelected && !isRightOption && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl bg-[#F4FAFA] border border-teal-200 p-4">
              <label htmlFor="numeric-answer-box" className="block text-xs font-semibold text-[#0F766E] mb-2">
                Enter Calculated Numeric Answer
              </label>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
                <input
                  id="numeric-answer-box"
                  type="number"
                  step="any"
                  disabled={submitted}
                  value={numericInput}
                  onChange={(e) => setNumericInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !submitted) handleSubmitAnswer();
                  }}
                  placeholder="Type numeric value..."
                  className="flex-1 min-w-[180px] px-4 py-3 rounded-xl border border-teal-200 bg-white font-mono text-base text-[#0F2A2A] focus:outline-none focus:ring-2 focus:ring-[#0D9488] tabular-nums"
                />
                {q.numericUnit && (
                  <span className="px-3.5 py-3 rounded-xl bg-white border border-teal-200 font-mono text-sm font-semibold text-[#0F766E] whitespace-nowrap">
                    {q.numericUnit}
                  </span>
                )}
              </div>
              {submitted && (
                <p className="mt-2.5 text-sm font-semibold text-[#0F2A2A] font-mono tabular-nums">
                  Accepted Answer: {q.numericAnswer} {q.numericUnit}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Submission / Worked Solution */}
        {!submitted ? (
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              disabled={q.type === 'mcq' ? selectedMcq === null : numericInput.trim() === ''}
              onClick={handleSubmitAnswer}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-sm sm:text-base disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[46px]"
            >
              Check Solution
            </button>
          </div>
        ) : (
          <div
            className={`mt-6 rounded-xl border p-4 sm:p-5 ${
              isCorrect ? 'bg-emerald-50/80 border-emerald-200' : 'bg-rose-50/80 border-rose-200'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                )}
                <span className={`font-bold text-sm sm:text-base ${isCorrect ? 'text-emerald-900' : 'text-rose-900'}`}>
                  {isCorrect ? 'Correct Solution!' : 'Not Quite — Review the Derivation'}
                </span>
              </div>
              <span className="font-mono text-xs font-semibold text-[#0F766E]">{q.formulaUsed}</span>
            </div>
            <p className="mt-2.5 text-sm text-slate-800 leading-relaxed">{q.explanation}</p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-sm transition-colors cursor-pointer min-h-[44px]"
              >
                <span>{currentIdx + 1 < items.length ? 'Next Question' : 'View Results'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
