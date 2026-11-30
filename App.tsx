import React, { useState } from 'react';
import { BookOpen, Calculator, CalendarDays, FlaskConical, Heart, Lightbulb, Star } from 'lucide-react';
import { ChemLabStudio } from './components/ChemLabStudio';
import { DailyPuzzle } from './components/DailyPuzzle';
import { FormulaCalculator } from './components/FormulaCalculator';
import { LabAvatarSvg } from './components/LabAvatars';
import { OnboardingModal, OpeningSplash, ProfileCollectionsModal } from './components/OpeningAndOnboarding';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBanner';
import { TopicsHome } from './components/TopicsHome';
import { GameProvider, useGame } from './context/GameContext';
import { playClickPop } from './utils/soundFx';

type AppTab = 'topics' | 'calculator' | 'daily' | 'studio';

const MainShell: React.FC = () => {
  const { state, completeOnboarding } = useGame();
  const [enteredSplash, setEnteredSplash] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('topics');
  const [collectionsOpen, setCollectionsOpen] = useState(false);

  const navItems: { id: AppTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'topics', label: 'Topics', shortLabel: 'Topics', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'calculator', label: 'Calculator', shortLabel: 'Formulas', icon: <Calculator className="w-4 h-4" /> },
    { id: 'daily', label: 'Daily Puzzle', shortLabel: 'Daily', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'studio', label: 'Lab Studio', shortLabel: 'Lab Studio', icon: <FlaskConical className="w-4 h-4" /> },
  ];

  // Show interactive opening splash screen first (user click triggers cute sound FX + routes new vs returning user)
  if (!enteredSplash) {
    return <OpeningSplash onEntered={() => setEnteredSplash(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4FAFA] text-[#0F2A2A] pb-16 md:pb-0">
      {/* New User Avatar & Username Onboarding Popup */}
      <OnboardingModal isOpen={!state.isOnboarded} onComplete={completeOnboarding} />

      {/* Collections, Booster Shop & Profile Modal */}
      <ProfileCollectionsModal isOpen={collectionsOpen} onClose={() => setCollectionsOpen(false)} />

      {/* Top Bar (Strict 3-Zone Contract: Brand — 4 Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-teal-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              playClickPop();
              setActiveTab('topics');
            }}
            className="text-lg sm:text-xl font-bold tracking-tight text-[#0F766E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            ChemTeal Lab
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playClickPop();
                    setActiveTab(item.id);
                  }}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#0D9488] text-[#0F766E]'
                      : 'border-transparent text-slate-600 hover:text-[#0F2A2A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Profile & Collections Trigger) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                playClickPop();
                setCollectionsOpen(true);
              }}
              className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-teal-200 bg-[#F4FAFA] hover:bg-teal-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <LabAvatarSvg id={state.avatarId} size={28} />
              <span className="text-xs sm:text-sm font-semibold text-[#0F2A2A] max-w-[110px] truncate">
                {state.username || 'Chemist'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Utility Strip (Hearts, Hints, Stars, PWA Install — kept outside Top Bar) */}
      <div className="bg-teal-50/70 border-b border-teal-100 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold tabular-nums">
          <div className="flex flex-wrap items-center gap-4 text-[#0F2A2A]">
            <span className="inline-flex items-center gap-1.5 text-rose-600">
              <Heart className="w-3.5 h-3.5 fill-rose-500" />
              {state.hearts}/{state.maxHearts} Hearts
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-amber-600">
              <Star className="w-3.5 h-3.5 fill-amber-500" />
              {state.stars} Stars
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
              <Lightbulb className="w-3.5 h-3.5" />
              {state.hints} Hints
            </span>
          </div>
          <div className="flex items-center gap-3">
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'topics' && (
          <TopicsHome
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenCollections={() => setCollectionsOpen(true)}
          />
        )}
        {activeTab === 'calculator' && <FormulaCalculator />}
        {activeTab === 'daily' && <DailyPuzzle onOpenShop={() => setCollectionsOpen(true)} />}
        {activeTab === 'studio' && <ChemLabStudio />}
      </main>

      {/* Mobile / Pad Bottom Navigation Bar (<= 15% viewport height, >= 44px touch targets) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-teal-200 px-2 py-1.5 grid grid-cols-4 gap-1 no-print"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playClickPop();
                setActiveTab(item.id);
              }}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer min-h-[44px] ${
                active ? 'bg-teal-50 text-[#0F766E]' : 'text-slate-600'
              }`}
            >
              {item.icon}
              <span className="mt-0.5 whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <MainShell />
    </GameProvider>
  );
}
