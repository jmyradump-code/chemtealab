import React, { useState } from 'react';
import { Check, FlaskConical, Heart, Lightbulb, RotateCcw, Shield, Sparkles, Star, Volume2, VolumeX, X } from 'lucide-react';
import { COLLECTION_CATALOG } from '../data/collections';
import { useGame } from '../context/GameContext';
import { getSoundMuted, playClickPop, playLevelUnlock, playOpeningChime, setSoundMuted } from '../utils/soundFx';
import { AvatarId, LAB_AVATARS, LabAvatarSvg } from './LabAvatars';

interface OpeningSplashProps {
  onEntered: () => void;
}

export const OpeningSplash: React.FC<OpeningSplashProps> = ({ onEntered }) => {
  const [exiting, setExiting] = useState(false);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    playOpeningChime();
    setTimeout(() => {
      onEntered();
    }, 280);
  };

  return (
    <div
      onClick={handleEnter}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleEnter();
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#0B3B3B] via-[#0F766E] to-[#0D9488] px-6 text-white cursor-pointer select-none transition-opacity duration-300 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="max-w-md w-full flex flex-col items-center text-center">
        <div className="relative mb-6 animate-float-slow">
          <div className="w-32 h-32 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center shadow-2xl">
            <LabAvatarSvg id="flasky-swirl" size={104} />
          </div>
          <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-teal-300/80 animate-bubble" />
          <div className="absolute top-6 -left-3 w-4 h-4 rounded-full bg-teal-200/75 animate-bubble" />
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">ChemTeal Lab</h1>
        <p className="mt-3 text-base sm:text-lg text-teal-100 leading-relaxed max-w-sm">
          Interactive Chemistry Solver, Full Formula Derivations &amp; Virtual Laboratory
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleEnter();
          }}
          className="mt-8 inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-white text-[#0F766E] font-semibold text-base shadow-lg hover:bg-teal-50 active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
        >
          <FlaskConical className="w-5 h-5" />
          <span>Click to Open Lab</span>
        </button>

        <p className="mt-4 text-xs text-teal-200/90">
          Works 100% offline on Desktop, Pad &amp; Mobile
        </p>
      </div>
    </div>
  );
};

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (username: string, avatarId: AvatarId) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onComplete }) => {
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>('beaker-buddy');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed.length < 2) {
      setError('Please enter a chemist name (at least 2 characters).');
      return;
    }
    playLevelUnlock();
    onComplete(trimmed, selectedAvatar);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-white border border-teal-200 shadow-2xl p-6 sm:p-8 my-auto">
        <div className="flex items-center gap-4">
          <LabAvatarSvg id={selectedAvatar} size={64} className="shrink-0" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F2A2A]">Create Your Lab Profile</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Pick a living chemistry buddy and enter your username to unlock Level 1 across all 13 topics.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div>
            <label htmlFor="chemist-username" className="block text-sm font-semibold text-[#0F2A2A] mb-2">
              Your Username
            </label>
            <input
              id="chemist-username"
              type="text"
              maxLength={24}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. MarieCurie26"
              autoFocus
              className="w-full px-4 py-3 rounded-xl border border-teal-200 bg-[#F4FAFA] text-[#0F2A2A] font-medium focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white transition-colors"
            />
            {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#0F2A2A] mb-2.5">
              Choose Your Living Chemistry Avatar
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {LAB_AVATARS.map((av) => {
                const active = selectedAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      playClickPop();
                      setSelectedAvatar(av.id);
                    }}
                    className={`flex flex-col items-center text-center p-2.5 rounded-xl border transition-all cursor-pointer min-h-[108px] ${
                      active
                        ? 'border-[#0D9488] bg-teal-50 ring-2 ring-[#0D9488]/30 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/40'
                    }`}
                  >
                    <LabAvatarSvg id={av.id} size={52} />
                    <span className="mt-1.5 text-xs font-semibold text-[#0F2A2A] leading-tight">{av.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {LAB_AVATARS.find((a) => a.id === selectedAvatar)?.name} ·{' '}
              {LAB_AVATARS.find((a) => a.id === selectedAvatar)?.tagline}
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-base shadow-sm transition-colors cursor-pointer min-h-[48px]"
          >
            Enter ChemTeal Lab
          </button>
        </form>
      </div>
    </div>
  );
};

interface ProfileCollectionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileCollectionsModal: React.FC<ProfileCollectionsModalProps> = ({ isOpen, onClose }) => {
  const { state, updateProfile, buyStoreItem, unlockCardWithStars, resetProgress } = useGame();
  const [tab, setTab] = useState<'collections' | 'shop' | 'profile'>('collections');
  const [editName, setEditName] = useState(state.username);
  const [editAvatar, setEditAvatar] = useState<AvatarId>(state.avatarId);
  const [muted, setMuted] = useState(getSoundMuted());
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playClickPop();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) return;
    playClickPop();
    updateProfile(editName, editAvatar);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl bg-white border border-teal-200 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-teal-100 bg-[#F4FAFA]">
          <div className="flex items-center gap-3">
            <LabAvatarSvg id={state.avatarId} size={44} />
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F2A2A]">{state.username}</h3>
              <p className="text-xs text-slate-600 tabular-nums">
                {state.stars} Stars · {state.unlockedCards.length}/{COLLECTION_CATALOG.length} Cards · {state.dailyStreak}-Day Streak
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="p-2.5 rounded-lg border border-teal-200 bg-white text-[#0F766E] hover:bg-teal-50 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Segmented Tabs */}
        <div className="px-6 pt-4">
          <div className="inline-flex items-center gap-1 p-1 bg-teal-50 rounded-xl border border-teal-100">
            <button
              type="button"
              onClick={() => {
                playClickPop();
                setTab('collections');
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'collections' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-600 hover:text-[#0F2A2A]'
              }`}
            >
              Collections ({state.unlockedCards.length}/{COLLECTION_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => {
                playClickPop();
                setTab('shop');
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'shop' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-600 hover:text-[#0F2A2A]'
              }`}
            >
              Boosters &amp; Hearts
            </button>
            <button
              type="button"
              onClick={() => {
                playClickPop();
                setEditName(state.username);
                setEditAvatar(state.avatarId);
                setTab('profile');
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'profile' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-600 hover:text-[#0F2A2A]'
              }`}
            >
              Edit Profile
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {tab === 'collections' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {COLLECTION_CATALOG.map((card) => {
                const unlocked = state.unlockedCards.includes(card.id);
                return (
                  <div
                    key={card.id}
                    className={`rounded-xl border p-4 transition-all ${
                      unlocked
                        ? 'border-teal-200 bg-white shadow-xs'
                        : 'border-slate-200 bg-slate-50/70 opacity-85'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center font-mono text-xs font-bold text-white shrink-0"
                          style={{ backgroundColor: unlocked ? card.accentHex : '#94A3B8' }}
                        >
                          {card.symbol}
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-[#0F2A2A]">{card.title}</h4>
                          <p className="text-xs text-slate-500">
                            {card.category} · {card.rarity}
                          </p>
                        </div>
                      </div>
                      {unlocked ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <Check className="w-3.5 h-3.5" /> Owned
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={state.stars < 20}
                          onClick={() => {
                            if (unlockCardWithStars(card.id, 20)) playLevelUnlock();
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 text-[#0F766E] border border-teal-200 hover:bg-teal-100 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                        >
                          Unlock · 20 ★
                        </button>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                      {unlocked ? card.description : `How to earn: ${card.unlockHint}`}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'shop' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Redeem Stars earned from solving problems and Daily Puzzles to stock up on lab boosters and hearts.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    key: 'heart' as const,
                    title: 'Full Heart Refill',
                    desc: 'Restore all 5 hearts immediately.',
                    cost: 15,
                    owned: `${state.hearts}/${state.maxHearts} Hearts`,
                    icon: <Heart className="w-5 h-5 text-rose-600" />,
                  },
                  {
                    key: 'hint' as const,
                    title: 'Hint Pack (+2 Hints)',
                    desc: 'Get conceptual and formula nudges during quizzes.',
                    cost: 10,
                    owned: `${state.hints} Hints`,
                    icon: <Lightbulb className="w-5 h-5 text-amber-600" />,
                  },
                  {
                    key: 'fiftyFifty' as const,
                    title: '50/50 Choice Filter',
                    desc: 'Eliminates 2 incorrect options or narrows numeric range.',
                    cost: 12,
                    owned: `${state.boosters.fiftyFifty} Owned`,
                    icon: <Sparkles className="w-5 h-5 text-[#0D9488]" />,
                  },
                  {
                    key: 'formulaReveal' as const,
                    title: 'Formula Reveal Booster',
                    desc: 'Displays the exact equation needed for the active problem.',
                    cost: 10,
                    owned: `${state.boosters.formulaReveal} Owned`,
                    icon: <FlaskConical className="w-5 h-5 text-[#0D9488]" />,
                  },
                  {
                    key: 'heartShield' as const,
                    title: 'Heart Shield',
                    desc: 'Protects your heart on your next mistake.',
                    cost: 14,
                    owned: `${state.boosters.heartShield} Owned`,
                    icon: <Shield className="w-5 h-5 text-sky-600" />,
                  },
                  {
                    key: 'doubleStars' as const,
                    title: 'Double Stars Booster',
                    desc: 'Doubles Stars awarded at the end of a level.',
                    cost: 15,
                    owned: `${state.boosters.doubleStars} Owned`,
                    icon: <Star className="w-5 h-5 text-amber-500" />,
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="rounded-xl border border-teal-100 bg-[#F4FAFA] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-teal-100 flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-[#0F2A2A]">{item.title}</h4>
                        <p className="text-xs text-slate-600 mt-0.5">{item.desc}</p>
                        <p className="text-xs font-medium text-[#0F766E] mt-1 tabular-nums">{item.owned}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={state.stars < item.cost || (item.key === 'heart' && state.hearts >= state.maxHearts)}
                      onClick={() => {
                        if (buyStoreItem(item.key, item.cost)) playClickPop();
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[40px]"
                    >
                      Redeem for {item.cost} ★
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#0F2A2A] mb-1.5">Username</label>
                <input
                  type="text"
                  maxLength={24}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-teal-200 bg-[#F4FAFA] text-[#0F2A2A] font-medium focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#0F2A2A] mb-2">Living Chemistry Avatar</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {LAB_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        playClickPop();
                        setEditAvatar(av.id);
                      }}
                      className={`flex flex-col items-center p-2.5 rounded-xl border transition-all cursor-pointer ${
                        editAvatar === av.id
                          ? 'border-[#0D9488] bg-teal-50 ring-2 ring-[#0D9488]/30'
                          : 'border-slate-200 bg-white hover:border-teal-300'
                      }`}
                    >
                      <LabAvatarSvg id={av.id} size={48} />
                      <span className="mt-1 text-xs font-medium text-[#0F2A2A]">{av.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>New User / Reset Progress</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetProgress();
                        onClose();
                      }}
                      className="px-3 py-2 text-xs font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold transition-colors cursor-pointer min-h-[42px]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
