import React from 'react';

export type AvatarId =
  | 'beaker-buddy'
  | 'pipette-pal'
  | 'bunsen-spark'
  | 'microscope-mochi'
  | 'atomie-orbit'
  | 'flasky-swirl'
  | 'testtube-twins'
  | 'scale-sprite';

export interface AvatarOption {
  id: AvatarId;
  name: string;
  tagline: string;
}

export const LAB_AVATARS: AvatarOption[] = [
  { id: 'beaker-buddy', name: 'Beaker Buddy', tagline: 'Always bubbling with curiosity' },
  { id: 'flasky-swirl', name: 'Erlenmeyer Elf', tagline: 'Swirls precision titrations' },
  { id: 'pipette-pal', name: 'Pipette Pal', tagline: 'Drops exact microliters' },
  { id: 'bunsen-spark', name: 'Bunsen Spirit', tagline: 'Keeps the reaction warm' },
  { id: 'atomie-orbit', name: 'Atomie', tagline: 'Spinning through valence shells' },
  { id: 'microscope-mochi', name: 'Scope Sprite', tagline: 'Spots crystal lattices' },
  { id: 'testtube-twins', name: 'Tube Twins', tagline: 'Double-check every reagent' },
  { id: 'scale-sprite', name: 'Balance Buddy', tagline: 'Measures down to the milligram' },
];

interface LabAvatarSvgProps {
  id: AvatarId;
  size?: number;
  className?: string;
}

export const LabAvatarSvg: React.FC<LabAvatarSvgProps> = ({ id, size = 64, className = '' }) => {
  switch (id) {
    case 'beaker-buddy':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E6F7F5" />
          {/* Spout & Body */}
          <path
            d="M22 20 L19 16 L60 16 L58 21 L58 60 C58 64 55 66 51 66 L29 66 C25 66 22 64 22 60 Z"
            fill="#FFFFFF"
            stroke="#0F766E"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Teal Liquid */}
          <path
            d="M24 41 Q33 38 40 41 Q47 44 56 41 L56 60 C56 62.5 54 64 51 64 L29 64 C26 64 24 62.5 24 60 Z"
            fill="#2DD4BF"
          />
          {/* Measurement ticks */}
          <line x1="25" y1="30" x2="31" y2="30" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="25" y1="36" x2="29" y2="36" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="25" y1="48" x2="31" y2="48" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
          {/* Cute Face */}
          <circle cx="34" cy="50" r="2.6" fill="#0F2A2A" />
          <circle cx="46" cy="50" r="2.6" fill="#0F2A2A" />
          <circle cx="34.9" cy="49.1" r="0.9" fill="#FFFFFF" />
          <circle cx="46.9" cy="49.1" r="0.9" fill="#FFFFFF" />
          <ellipse cx="30" cy="53" rx="2.4" ry="1.3" fill="#FDA4AF" opacity="0.8" />
          <ellipse cx="50" cy="53" rx="2.4" ry="1.3" fill="#FDA4AF" opacity="0.8" />
          <path d="M37 54 Q40 57.5 43 54" fill="none" stroke="#0F2A2A" strokeWidth="2" strokeLinecap="round" />
          {/* Bubbles */}
          <circle cx="38" cy="31" r="2.6" fill="#14B8A6" opacity="0.7" />
          <circle cx="46" cy="25" r="2" fill="#5EEAD4" />
        </svg>
      );

    case 'flasky-swirl':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E6F7F5" />
          <rect x="33" y="13" width="14" height="5" rx="2.5" fill="#99F6E4" stroke="#0F766E" strokeWidth="2" />
          <path
            d="M35 18 L35 30 L20 56 C18 60 20.5 65 25 65 L55 65 C59.5 65 62 60 60 56 L45 30 L45 18 Z"
            fill="#FFFFFF"
            stroke="#0F766E"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M27 46 Q34 42 40 46 Q46 50 53 46 L58 56 C59.3 58.8 57.5 63 54 63 L26 63 C22.5 63 20.7 58.8 22 56 Z"
            fill="#14B8A6"
          />
          {/* Face */}
          <circle cx="34.5" cy="53" r="2.6" fill="#0F2A2A" />
          <circle cx="45.5" cy="53" r="2.6" fill="#0F2A2A" />
          <circle cx="35.3" cy="52.1" r="0.9" fill="#FFFFFF" />
          <circle cx="46.3" cy="52.1" r="0.9" fill="#FFFFFF" />
          <ellipse cx="30" cy="55.8" rx="2.2" ry="1.2" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="50" cy="55.8" rx="2.2" ry="1.2" fill="#FDA4AF" opacity="0.85" />
          <path d="M37.5 56.5 Q40 59.5 42.5 56.5" fill="none" stroke="#0F2A2A" strokeWidth="2" strokeLinecap="round" />
          <circle cx="43" cy="39" r="2.3" fill="#5EEAD4" />
        </svg>
      );

    case 'pipette-pal':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E6F7F5" />
          {/* Bulb */}
          <path d="M32 23 C32 14 48 14 48 23 L48 29 L32 29 Z" fill="#0D9488" stroke="#0F766E" strokeWidth="2.4" />
          {/* Tube */}
          <path d="M34 29 L46 29 L44 54 L40 62 L36 54 Z" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M36 42 L44 42 L43 53 L40 59 L37 53 Z" fill="#5EEAD4" />
          {/* Cute droplet */}
          <path d="M40 64 C40 64 36 69 36 71.5 A4 4 0 0 0 44 71.5 C44 69 40 64 40 64 Z" fill="#0D9488" />
          {/* Face on Bulb */}
          <circle cx="37" cy="22" r="1.8" fill="#FFFFFF" />
          <circle cx="43" cy="22" r="1.8" fill="#FFFFFF" />
          <path d="M38 25 Q40 27 42 25" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          {/* Ticks */}
          <line x1="36" y1="35" x2="40" y2="35" stroke="#0F766E" strokeWidth="1.5" />
          <line x1="36" y1="40" x2="39" y2="40" stroke="#0F766E" strokeWidth="1.5" />
        </svg>
      );

    case 'bunsen-spark':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E6F7F5" />
          {/* Base & Chimney */}
          <path d="M24 65 L56 65 L51 58 L29 58 Z" fill="#0F766E" />
          <rect x="35" y="38" width="10" height="20" rx="2" fill="#94A3B8" stroke="#0F2A2A" strokeWidth="2" />
          <circle cx="40" cy="52" r="2.2" fill="#E2E8F0" />
          {/* Outer Flame */}
          <path
            d="M40 13 C49 22 52 31 46 37 C43 39.5 37 39.5 34 37 C28 31 31 22 40 13 Z"
            fill="#14B8A6"
            stroke="#0F766E"
            strokeWidth="2.2"
          />
          {/* Inner Flame */}
          <path
            d="M40 20 C45 26 46 32 42 36 C40.5 37 39.5 37 38 36 C34 32 35 26 40 20 Z"
            fill="#CCFBF1"
          />
          {/* Face */}
          <circle cx="37" cy="29" r="1.9" fill="#0F2A2A" />
          <circle cx="43" cy="29" r="1.9" fill="#0F2A2A" />
          <path d="M38.2 32.5 Q40 34.3 41.8 32.5" fill="none" stroke="#0F2A2A" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'atomie-orbit':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E6F7F5" />
          <ellipse cx="40" cy="40" rx="25" ry="10" transform="rotate(35 40 40)" fill="none" stroke="#0D9488" strokeWidth="2.3" />
          <ellipse cx="40" cy="40" rx="25" ry="10" transform="rotate(-35 40 40)" fill="none" stroke="#0F766E" strokeWidth="2.3" />
          <ellipse cx="40" cy="40" rx="25" ry="10" transform="rotate(90 40 40)" fill="none" stroke="#5EEAD4" strokeWidth="2.3" />
          {/* Nucleus */}
          <circle cx="40" cy="40" r="11" fill="#14B8A6" stroke="#0F766E" strokeWidth="2.2" />
          {/* Cute Face */}
          <circle cx="36.5" cy="39" r="1.8" fill="#0F2A2A" />
          <circle cx="43.5" cy="39" r="1.8" fill="#0F2A2A" />
          <path d="M37.5 42.5 Q40 45 42.5 42.5" fill="none" stroke="#0F2A2A" strokeWidth="1.8" strokeLinecap="round" />
          {/* Electrons */}
          <circle cx="60" cy="26" r="3" fill="#0F766E" />
          <circle cx="20" cy="54" r="3" fill="#0D9488" />
          <circle cx="40" cy="15" r="3" fill="#14B8A6" />
        </svg>
      );

    case 'microscope-mochi':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E6F7F5" />
          {/* Base */}
          <rect x="20" y="60" width="40" height="7" rx="3.5" fill="#0F766E" />
          {/* Arm */}
          <path d="M47 60 C56 54 57 34 45 27" fill="none" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" />
          {/* Stage */}
          <rect x="24" y="48" width="22" height="4" rx="2" fill="#115E59" />
          {/* Tube Head */}
          <rect x="30" y="18" width="14" height="23" rx="4" transform="rotate(-18 37 29)" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.5" />
          <rect x="28" y="14" width="12" height="5" rx="2" transform="rotate(-18 34 16)" fill="#14B8A6" stroke="#0F766E" strokeWidth="2" />
          {/* Cute face on tube */}
          <circle cx="34" cy="29" r="1.8" fill="#0F2A2A" />
          <circle cx="40" cy="27" r="1.8" fill="#0F2A2A" />
          <path d="M35.5 32.5 Q38 34.5 40.5 31.5" fill="none" stroke="#0F2A2A" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'testtube-twins':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E6F7F5" />
          {/* Left Tube */}
          <rect x="23" y="18" width="13" height="44" rx="6.5" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.4" />
          <path d="M24.5 40 L34.5 40 L34.5 55 A5 5 0 0 1 24.5 55 Z" fill="#2DD4BF" />
          <circle cx="27.3" cy="48" r="1.4" fill="#0F2A2A" />
          <circle cx="31.7" cy="48" r="1.4" fill="#0F2A2A" />
          <path d="M28 51.5 Q29.5 53 31 51.5" fill="none" stroke="#0F2A2A" strokeWidth="1.4" strokeLinecap="round" />
          {/* Right Tube */}
          <rect x="44" y="18" width="13" height="44" rx="6.5" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.4" />
          <path d="M45.5 34 L55.5 34 L55.5 55 A5 5 0 0 1 45.5 55 Z" fill="#5EEAD4" />
          <circle cx="48.3" cy="44" r="1.4" fill="#0F2A2A" />
          <circle cx="52.7" cy="44" r="1.4" fill="#0F2A2A" />
          <path d="M49 47.5 Q50.5 49 52 47.5" fill="none" stroke="#0F2A2A" strokeWidth="1.4" strokeLinecap="round" />
          {/* Wooden Rack */}
          <rect x="17" y="29" width="46" height="4.5" rx="2" fill="#0F766E" />
          <rect x="17" y="59" width="46" height="5" rx="2" fill="#115E59" />
        </svg>
      );

    case 'scale-sprite':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E6F7F5" />
          {/* Base */}
          <rect x="16" y="42" width="48" height="22" rx="6" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.6" />
          {/* Pan */}
          <rect x="22" y="33" width="36" height="5" rx="2.5" fill="#14B8A6" stroke="#0F766E" strokeWidth="2" />
          <line x1="40" y1="38" x2="40" y2="42" stroke="#0F766E" strokeWidth="3" />
          {/* Crystal on Pan */}
          <polygon points="40,21 47,29 40,33 33,29" fill="#5EEAD4" stroke="#0F766E" strokeWidth="2" />
          {/* Digital Face */}
          <rect x="24" y="48" width="32" height="11" rx="3" fill="#CCFBF1" />
          <circle cx="34" cy="53" r="1.7" fill="#0F2A2A" />
          <circle cx="46" cy="53" r="1.7" fill="#0F2A2A" />
          <path d="M37.5 55.5 Q40 57.8 42.5 55.5" fill="none" stroke="#0F2A2A" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
};
