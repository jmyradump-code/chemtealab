import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Beaker, Gauge, Printer, RotateCcw, Scale, TrendingUp } from 'lucide-react';
import { CHEMISTRY_TOPICS } from '../data/chemistryTopics';
import { R_GAS_J, R_GAS_L_ATM } from '../data/chemistryFormulas';
import { useGame } from '../context/GameContext';
import { playClickPop } from '../utils/soundFx';

type StudioTab = 'titration' | 'gas-chamber' | 'stoichiometry' | 'report';
type AnalyteType = 'hcl' | 'ch3cooh' | 'nh3';
type IndicatorType = 'phenolphthalein' | 'bromothymol' | 'methyl-orange' | 'universal';

// Exact pH equilibrium solver for titration curve
function computeTitrationPH(
  analyte: AnalyteType,
  cAnalyte: number,
  vAnalyteMl: number,
  cTitrant: number,
  vTitrantMl: number
): number {
  const va = vAnalyteMl / 1000;
  const vb = vTitrantMl / 1000;
  const vTot = va + vb;
  const nA = cAnalyte * va;
  const nB = cTitrant * vb;
  const Kw = 1e-14;

  if (analyte === 'hcl') {
    // Strong acid + Strong base (NaOH)
    const diff = nA - nB;
    if (Math.abs(diff) < 1e-11) return 7.0;
    if (diff > 0) {
      const h = diff / vTot;
      return Math.max(0, Math.min(14, -Math.log10(h)));
    } else {
      const oh = -diff / vTot;
      return Math.max(0, Math.min(14, 14 + Math.log10(oh)));
    }
  }

  if (analyte === 'ch3cooh') {
    // Weak acid (Ka = 1.75e-5) + Strong base (NaOH)
    const Ka = 1.75e-5;
    if (vb === 0) {
      const h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * cAnalyte)) / 2;
      return -Math.log10(h);
    }
    if (nB < nA - 1e-9) {
      // Buffer region (solve quadratic cleanly near endpoints too)
      const cAcidLeft = (nA - nB) / vTot;
      const cSalt = nB / vTot;
      // [H+]^2 + (Ka + cSalt)[H+] - Ka*cAcidLeft = 0
      const bCoef = Ka + cSalt;
      const h = (-bCoef + Math.sqrt(bCoef * bCoef + 4 * Ka * cAcidLeft)) / 2;
      return Math.max(0, Math.min(14, -Math.log10(h)));
    }
    if (Math.abs(nB - nA) <= 1e-9) {
      // Equivalence point: weak conjugate base hydrolysis
      const Kb = Kw / Ka;
      const cSalt = nA / vTot;
      const oh = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * cSalt)) / 2;
      return Math.max(0, Math.min(14, 14 + Math.log10(oh)));
    }
    // Excess strong base
    const oh = (nB - nA) / vTot;
    return Math.max(0, Math.min(14, 14 + Math.log10(oh)));
  }

  // Weak base NH3 (Kb = 1.76e-5) + Strong acid (HCl)
  const Kb = 1.76e-5;
  if (vb === 0) {
    const oh = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * cAnalyte)) / 2;
    return 14 + Math.log10(oh);
  }
  if (nB < nA - 1e-9) {
    const cBaseLeft = (nA - nB) / vTot;
    const cSalt = nB / vTot;
    const bCoef = Kb + cSalt;
    const oh = (-bCoef + Math.sqrt(bCoef * bCoef + 4 * Kb * cBaseLeft)) / 2;
    return Math.max(0, Math.min(14, 14 + Math.log10(oh)));
  }
  if (Math.abs(nB - nA) <= 1e-9) {
    const Ka = Kw / Kb;
    const cSalt = nA / vTot;
    const h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * cSalt)) / 2;
    return Math.max(0, Math.min(14, -Math.log10(h)));
  }
  const h = (nB - nA) / vTot;
  return Math.max(0, Math.min(14, -Math.log10(h)));
}

function getIndicatorColor(indicator: IndicatorType, pH: number): { hex: string; label: string } {
  switch (indicator) {
    case 'phenolphthalein':
      if (pH < 8.2) return { hex: '#E0F7FA', label: 'Colorless (Acidic/Neutral)' };
      if (pH < 9.8) return { hex: '#F9A8D4', label: 'Faint Endpoint Pink' };
      return { hex: '#DB2777', label: 'Deep Magenta (Basic)' };
    case 'bromothymol':
      if (pH < 6.0) return { hex: '#FACC15', label: 'Yellow (Acidic)' };
      if (pH <= 7.6) return { hex: '#14B8A6', label: 'Teal-Green (Neutral Zone)' };
      return { hex: '#0284C7', label: 'Cobalt Blue (Basic)' };
    case 'methyl-orange':
      if (pH < 3.1) return { hex: '#EF4444', label: 'Crimson Red (Strong Acid)' };
      if (pH <= 4.4) return { hex: '#F97316', label: 'Orange Transition' };
      return { hex: '#FACC15', label: 'Golden Yellow' };
    case 'universal':
      if (pH < 3) return { hex: '#EF4444', label: 'Red (Strong Acid)' };
      if (pH < 5.5) return { hex: '#F59E0B', label: 'Orange-Amber (Weak Acid)' };
      if (pH < 6.7) return { hex: '#EAB308', label: 'Yellow-Green' };
      if (pH <= 7.4) return { hex: '#10B981', label: 'Emerald Neutral' };
      if (pH < 9.5) return { hex: '#0D9488', label: 'Teal (Weak Base)' };
      if (pH < 11.5) return { hex: '#2563EB', label: 'Indigo Blue' };
      return { hex: '#7C3AED', label: 'Violet (Strong Base)' };
  }
}

interface StoichPreset {
  id: string;
  name: string;
  equation: string;
  r1Name: string;
  r1Coef: number;
  r1MolarMass: number;
  r2Name: string;
  r2Coef: number;
  r2MolarMass: number;
  pName: string;
  pCoef: number;
  pMolarMass: number;
  byproductMassPerBatch: number;
}

const STOICH_PRESETS: StoichPreset[] = [
  {
    id: 'haber',
    name: 'Haber Ammonia Synthesis',
    equation: 'N₂ + 3 H₂ → 2 NH₃',
    r1Name: 'N₂',
    r1Coef: 1,
    r1MolarMass: 28.014,
    r2Name: 'H₂',
    r2Coef: 3,
    r2MolarMass: 2.016,
    pName: 'NH₃',
    pCoef: 2,
    pMolarMass: 17.031,
    byproductMassPerBatch: 0,
  },
  {
    id: 'propane',
    name: 'Propane Combustion',
    equation: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O',
    r1Name: 'C₃H₈',
    r1Coef: 1,
    r1MolarMass: 44.097,
    r2Name: 'O₂',
    r2Coef: 5,
    r2MolarMass: 31.998,
    pName: 'CO₂',
    pCoef: 3,
    pMolarMass: 44.009,
    byproductMassPerBatch: 4 * 18.015,
  },
  {
    id: 'thermite',
    name: 'Thermite Iron Reduction',
    equation: 'Fe₂O₃ + 2 Al → 2 Fe + Al₂O₃',
    r1Name: 'Fe₂O₃',
    r1Coef: 1,
    r1MolarMass: 159.69,
    r2Name: 'Al',
    r2Coef: 2,
    r2MolarMass: 26.982,
    pName: 'Fe',
    pCoef: 2,
    pMolarMass: 55.845,
    byproductMassPerBatch: 101.96,
  },
  {
    id: 'agcl',
    name: 'Silver Chloride Precipitation',
    equation: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃',
    r1Name: 'AgNO₃',
    r1Coef: 1,
    r1MolarMass: 169.87,
    r2Name: 'NaCl',
    r2Coef: 1,
    r2MolarMass: 58.44,
    pName: 'AgCl',
    pCoef: 1,
    pMolarMass: 143.32,
    byproductMassPerBatch: 84.99,
  },
];

export const ChemLabStudio: React.FC = () => {
  const { state } = useGame();
  const [activeTab, setActiveTab] = useState<StudioTab>('titration');

  // --- Titration Lab State ---
  const [analyte, setAnalyte] = useState<AnalyteType>('ch3cooh');
  const [cAnalyte, setCAnalyte] = useState(0.10);
  const [vAnalyte, setVAnalyte] = useState(25);
  const [cTitrant, setCTitrant] = useState(0.10);
  const [vAdded, setVAdded] = useState(0);
  const [indicator, setIndicator] = useState<IndicatorType>('phenolphthalein');

  const currentPH = useMemo(
    () => computeTitrationPH(analyte, cAnalyte, vAnalyte, cTitrant, vAdded),
    [analyte, cAnalyte, vAnalyte, cTitrant, vAdded]
  );

  const eqVolume = (cAnalyte * vAnalyte) / cTitrant;
  const eqPH = useMemo(
    () => computeTitrationPH(analyte, cAnalyte, vAnalyte, cTitrant, eqVolume),
    [analyte, cAnalyte, vAnalyte, cTitrant, eqVolume]
  );

  const indicatorStyle = getIndicatorColor(indicator, currentPH);

  const curvePoints = useMemo(() => {
    const pts: { v: number; pH: number }[] = [];
    for (let v = 0; v <= 50; v += 0.5) {
      pts.push({ v, pH: computeTitrationPH(analyte, cAnalyte, vAnalyte, cTitrant, v) });
    }
    return pts;
  }, [analyte, cAnalyte, vAnalyte, cTitrant]);

  // --- Gas Piston Chamber State ---
  const [gasTemp, setGasTemp] = useState(300); // K
  const [gasVol, setGasVol] = useState(5.0); // L
  const [gasMoles, setGasMoles] = useState(1.0); // mol
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const gasPressure = (gasMoles * R_GAS_L_ATM * gasTemp) / gasVol;
  const urmsN2 = Math.sqrt((3 * R_GAS_J * gasTemp) / 0.028014);
  const avgKE = 1.5 * R_GAS_J * gasTemp;

  // Gas particle animation effect
  useEffect(() => {
    if (activeTab !== 'gas-chamber') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = Math.round(gasMoles * 18);
    const particles = Array.from({ length: count }, () => ({
      x: 20 + Math.random() * 260,
      y: 60 + Math.random() * 140,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      r: 4,
    }));

    let animId = 0;
    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Piston height proportional to gasVol (1 L .. 10 L)
      const chamberMaxH = h - 30;
      const chamberH = Math.max(48, (gasVol / 10) * chamberMaxH);
      const topY = h - 12 - chamberH;

      // Cylinder background
      ctx.fillStyle = '#F0FDFA';
      ctx.fillRect(16, topY, w - 32, chamberH);
      ctx.strokeStyle = '#0F766E';
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 12, w - 32, h - 24);

      // Movable Piston Head
      ctx.fillStyle = '#0F766E';
      ctx.fillRect(16, topY - 12, w - 32, 12);
      ctx.fillStyle = '#115E59';
      ctx.fillRect(w / 2 - 8, 12, 16, Math.max(0, topY - 24));

      // Speed factor proportional to sqrt(T)
      const speedScale = Math.sqrt(gasTemp / 300) * 2.2;

      for (const p of particles) {
        p.x += p.vx * speedScale;
        p.y += p.vy * speedScale;

        if (p.x < 22) {
          p.x = 22;
          p.vx = Math.abs(p.vx);
        } else if (p.x > w - 22) {
          p.x = w - 22;
          p.vx = -Math.abs(p.vx);
        }

        if (p.y < topY + 6) {
          p.y = topY + 6;
          p.vy = Math.abs(p.vy);
        } else if (p.y > h - 18) {
          p.y = h - 18;
          p.vy = -Math.abs(p.vy);
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = gasTemp > 500 ? '#E11D48' : '#0D9488';
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [activeTab, gasTemp, gasVol, gasMoles]);

  // --- Stoichiometry Workbench State ---
  const [stoichId, setStoichId] = useState(STOICH_PRESETS[0].id);
  const [massR1, setMassR1] = useState('28');
  const [massR2, setMassR2] = useState('8');

  const activeStoich = STOICH_PRESETS.find((s) => s.id === stoichId) || STOICH_PRESETS[0];
  const stoichCalc = useMemo(() => {
    const m1 = Math.max(0, parseFloat(massR1) || 0);
    const m2 = Math.max(0, parseFloat(massR2) || 0);
    const n1 = m1 / activeStoich.r1MolarMass;
    const n2 = m2 / activeStoich.r2MolarMass;

    const batches1 = n1 / activeStoich.r1Coef;
    const batches2 = n2 / activeStoich.r2Coef;

    const limiting = batches1 <= batches2 ? activeStoich.r1Name : activeStoich.r2Name;
    const batchesUsed = Math.min(batches1, batches2);

    const excessLeftGrams =
      batches1 <= batches2
        ? (n2 - batchesUsed * activeStoich.r2Coef) * activeStoich.r2MolarMass
        : (n1 - batchesUsed * activeStoich.r1Coef) * activeStoich.r1MolarMass;

    const excessName = batches1 <= batches2 ? activeStoich.r2Name : activeStoich.r1Name;
    const yieldGrams = batchesUsed * activeStoich.pCoef * activeStoich.pMolarMass;

    const totalReactantFormulaMass =
      activeStoich.r1Coef * activeStoich.r1MolarMass + activeStoich.r2Coef * activeStoich.r2MolarMass;
    const desiredFormulaMass = activeStoich.pCoef * activeStoich.pMolarMass;
    const atomEconomy = (desiredFormulaMass / totalReactantFormulaMass) * 100;

    return { n1, n2, limiting, excessName, excessLeftGrams, yieldGrams, atomEconomy };
  }, [activeStoich, massR1, massR2]);

  // --- Mastery Analytics ---
  const masteryRows = useMemo(() => {
    return CHEMISTRY_TOPICS.map((t) => {
      const stat = state.topicStats[t.id] || { attempted: 0, correct: 0 };
      const cleared = t.levels.filter((l) => !!state.completedLevels[`${t.id}:${l.levelNumber}`]).length;
      const accuracy = stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
      return {
        id: t.id,
        title: t.title,
        cleared,
        totalLevels: t.levels.length,
        attempted: stat.attempted,
        accuracy,
      };
    });
  }, [state.topicStats, state.completedLevels]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Studio Header & Workbench Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2A2A] tracking-tight">
            ChemLab Virtual Experiment &amp; Mastery Studio
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Simulate live acid-base titrations, kinetic molecular gas chambers, limiting reagents, and export curriculum mastery reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-teal-100/70 rounded-xl border border-teal-200 self-start">
          {[
            { id: 'titration' as const, label: 'Titration Lab', icon: <Beaker className="w-4 h-4" /> },
            { id: 'gas-chamber' as const, label: 'Gas Piston', icon: <Gauge className="w-4 h-4" /> },
            { id: 'stoichiometry' as const, label: 'Limiting Reagent', icon: <Scale className="w-4 h-4" /> },
            { id: 'report' as const, label: 'Mastery Report', icon: <TrendingUp className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClickPop();
                setActiveTab(tab.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                activeTab === tab.id ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-600 hover:text-[#0F2A2A]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 1. LIVE ACID-BASE TITRATION LAB */}
      {activeTab === 'titration' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Stage: Visual Burette + Flask + Live Curve */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#0F2A2A]">Live Burette &amp; pH Curve</h2>
                <p className="text-xs text-slate-500">
                  Equivalence Point at <span className="font-mono font-semibold text-[#0F766E]">{eqVolume.toFixed(1)} mL</span> ·
                  pH <span className="font-mono font-semibold">{eqPH.toFixed(2)}</span>
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-xs text-slate-500">Live pH Meter</div>
                <div className="text-2xl font-bold text-[#0F766E]">{currentPH.toFixed(2)}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Interactive Burette + Flask SVG */}
              <div className="sm:col-span-5 rounded-xl bg-[#F4FAFA] border border-teal-100 p-4 flex flex-col items-center">
                <svg viewBox="0 0 180 250" className="w-40 h-56" aria-label="Titration apparatus">
                  {/* Burette Column */}
                  <rect x="81" y="10" width="18" height="92" rx="3" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.2" />
                  <rect
                    x="83"
                    y={14 + (vAdded / 50) * 76}
                    width="14"
                    height={Math.max(4, 84 - (vAdded / 50) * 76)}
                    fill="#99F6E4"
                  />
                  {/* Stopcock */}
                  <rect x="74" y="96" width="32" height="6" rx="2" fill="#0F766E" />
                  <path d="M87 102 L93 102 L90 116 Z" fill="#0F766E" />
                  {/* Drop */}
                  {vAdded > 0 && <circle cx="90" cy="126" r="3" fill="#14B8A6" />}

                  {/* Erlenmeyer Flask */}
                  <path
                    d="M76 132 L76 154 L44 218 C40 227 46 236 56 236 L124 236 C134 236 140 227 136 218 L104 154 L104 132 Z"
                    fill="#FFFFFF"
                    stroke="#0F766E"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  {/* Indicator Colored Solution */}
                  <path
                    d="M58 192 Q90 186 122 192 L134 218 C137 224 132 233 124 233 L56 233 C48 233 43 224 46 218 Z"
                    fill={indicatorStyle.hex}
                    style={{ transition: 'fill 220ms ease' }}
                  />
                </svg>
                <div className="mt-2 text-center">
                  <div className="text-xs font-semibold text-[#0F2A2A]">{indicatorStyle.label}</div>
                  <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                    Added: {vAdded.toFixed(1)} mL · Total: {(vAnalyte + vAdded).toFixed(1)} mL
                  </div>
                </div>
              </div>

              {/* Real-Time Titration Curve SVG */}
              <div className="sm:col-span-7 rounded-xl bg-[#F4FAFA] border border-teal-100 p-3">
                <svg viewBox="0 0 320 220" className="w-full h-56" aria-label="Titration pH curve">
                  {/* Grid & Axes */}
                  <line x1="40" y1="16" x2="40" y2="188" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="40" y1="188" x2="302" y2="188" stroke="#64748B" strokeWidth="1.5" />
                  {[0, 4, 7, 10, 14].map((phTick) => {
                    const y = 188 - (phTick / 14) * 168;
                    return (
                      <g key={phTick}>
                        <line x1="36" y1={y} x2="302" y2={y} stroke="#CBD5E1" strokeDasharray="3 3" strokeWidth="1" />
                        <text x="32" y={y + 4} textAnchor="end" fontSize="10" fill="#475569">
                          {phTick}
                        </text>
                      </g>
                    );
                  })}
                  {[0, 10, 20, 30, 40, 50].map((vTick) => {
                    const x = 40 + (vTick / 50) * 260;
                    return (
                      <text key={vTick} x={x} y="204" textAnchor="middle" fontSize="10" fill="#475569">
                        {vTick}
                      </text>
                    );
                  })}
                  <text x="170" y="217" textAnchor="middle" fontSize="10" fill="#0F766E" fontWeight="600">
                    Titrant Added (mL)
                  </text>

                  {/* Equivalence Marker */}
                  {eqVolume <= 50 && (
                    <line
                      x1={40 + (eqVolume / 50) * 260}
                      y1="16"
                      x2={40 + (eqVolume / 50) * 260}
                      y2="188"
                      stroke="#F59E0B"
                      strokeDasharray="4 3"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Titration Curve Path */}
                  <path
                    d={curvePoints
                      .map((pt, i) => {
                        const x = 40 + (pt.v / 50) * 260;
                        const y = 188 - (pt.pH / 14) * 168;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#0D9488"
                    strokeWidth="2.6"
                  />

                  {/* Current Operating Point */}
                  <circle
                    cx={40 + (vAdded / 50) * 260}
                    cy={188 - (currentPH / 14) * 168}
                    r="5.5"
                    fill="#E11D48"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Right Deck: Reagents & Burette Stopcock */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0F2A2A]">Experiment Controls</h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F2A2A] mb-1.5">Analyte in Flask</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'hcl' as const, label: 'HCl (Strong)' },
                    { id: 'ch3cooh' as const, label: 'CH₃COOH' },
                    { id: 'nh3' as const, label: 'NH₃ (Weak)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playClickPop();
                        setAnalyte(opt.id);
                      }}
                      className={`py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer min-h-[38px] ${
                        analyte === opt.id
                          ? 'bg-[#0D9488] border-[#0D9488] text-white'
                          : 'bg-[#F4FAFA] border-teal-200 text-[#0F2A2A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2A2A] mb-1.5">Colorimetric Indicator</label>
                <select
                  value={indicator}
                  onChange={(e) => setIndicator(e.target.value as IndicatorType)}
                  className="w-full px-3 py-2.5 rounded-xl border border-teal-200 bg-[#F4FAFA] text-sm font-medium text-[#0F2A2A] min-h-[42px]"
                >
                  <option value="phenolphthalein">Phenolphthalein (pH 8.2 – 9.8)</option>
                  <option value="bromothymol">Bromothymol Blue (pH 6.0 – 7.6)</option>
                  <option value="methyl-orange">Methyl Orange (pH 3.1 – 4.4)</option>
                  <option value="universal">Universal Full-Spectrum Indicator</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1 tabular-nums">
                    <span>Analyte Molarity</span>
                    <span className="font-mono font-semibold text-[#0F766E]">{cAnalyte.toFixed(2)} M</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.30"
                    step="0.01"
                    value={cAnalyte}
                    onChange={(e) => setCAnalyte(parseFloat(e.target.value))}
                    className="w-full accent-[#0D9488]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1 tabular-nums">
                    <span>Titrant Molarity</span>
                    <span className="font-mono font-semibold text-[#0F766E]">{cTitrant.toFixed(2)} M</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.30"
                    step="0.01"
                    value={cTitrant}
                    onChange={(e) => setCTitrant(parseFloat(e.target.value))}
                    className="w-full accent-[#0D9488]"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-teal-100">
                <div className="flex justify-between text-xs font-semibold text-[#0F2A2A] mb-1.5 tabular-nums">
                  <span>Burette Stopcock ({analyte === 'nh3' ? 'HCl Titrant' : 'NaOH Titrant'})</span>
                  <span className="font-mono text-[#0F766E]">{vAdded.toFixed(1)} mL / 50.0 mL</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="0.1"
                  value={vAdded}
                  onChange={(e) => setVAdded(parseFloat(e.target.value))}
                  className="w-full accent-[#0D9488]"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {[0.1, 0.5, 2.0, 5.0].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => {
                        playClickPop();
                        setVAdded((v) => Math.min(50, Math.round((v + inc) * 10) / 10));
                      }}
                      className="px-3 py-2 rounded-lg bg-teal-50 border border-teal-200 text-xs font-mono font-semibold text-[#0F766E] hover:bg-teal-100 cursor-pointer min-h-[38px]"
                    >
                      +{inc} mL
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      playClickPop();
                      setVAdded(0);
                      setVAnalyte(25);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer min-h-[38px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. KINETIC MOLECULAR GAS CHAMBER */}
      {activeTab === 'gas-chamber' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F2A2A]">Kinetic Gas Piston Simulator</h2>
                <p className="text-xs text-slate-500">Live Maxwell-Boltzmann particle velocity &amp; wall collision pressure</p>
              </div>
              <div className="font-mono text-right tabular-nums">
                <div className="text-xs text-slate-500">Cylinder Pressure (P = nRT/V)</div>
                <div className="text-2xl font-bold text-[#0F766E]">{gasPressure.toFixed(2)} atm</div>
              </div>
            </div>

            <div className="flex justify-center bg-[#F4FAFA] rounded-xl border border-teal-100 p-4">
              <canvas ref={canvasRef} width={360} height={260} className="max-w-full rounded-lg bg-white" />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center font-mono tabular-nums">
              <div className="rounded-xl bg-[#F4FAFA] border border-teal-100 p-3">
                <div className="font-sans text-xs text-slate-500">Pressure</div>
                <div className="text-base font-bold text-[#0F2A2A] mt-0.5">{gasPressure.toFixed(2)} atm</div>
              </div>
              <div className="rounded-xl bg-[#F4FAFA] border border-teal-100 p-3">
                <div className="font-sans text-xs text-slate-500">u_rms (N₂)</div>
                <div className="text-base font-bold text-[#0F766E] mt-0.5">{urmsN2.toFixed(0)} m/s</div>
              </div>
              <div className="rounded-xl bg-[#F4FAFA] border border-teal-100 p-3">
                <div className="font-sans text-xs text-slate-500">Avg Molar KE</div>
                <div className="text-base font-bold text-[#0F2A2A] mt-0.5">{(avgKE / 1000).toFixed(2)} kJ/mol</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0F2A2A]">Chamber State Variables</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#0F2A2A] mb-1.5 tabular-nums">
                  <span>Temperature (T)</span>
                  <span className="font-mono text-[#0F766E]">{gasTemp} K ({(gasTemp - 273.15).toFixed(0)} °C)</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="800"
                  step="10"
                  value={gasTemp}
                  onChange={(e) => setGasTemp(Number(e.target.value))}
                  className="w-full accent-[#0D9488]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#0F2A2A] mb-1.5 tabular-nums">
                  <span>Piston Volume (V)</span>
                  <span className="font-mono text-[#0F766E]">{gasVol.toFixed(1)} L</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="10.0"
                  step="0.2"
                  value={gasVol}
                  onChange={(e) => setGasVol(Number(e.target.value))}
                  className="w-full accent-[#0D9488]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#0F2A2A] mb-1.5 tabular-nums">
                  <span>Gas Amount (n)</span>
                  <span className="font-mono text-[#0F766E]">{gasMoles.toFixed(1)} mol</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="4.0"
                  step="0.1"
                  value={gasMoles}
                  onChange={(e) => setGasMoles(Number(e.target.value))}
                  className="w-full accent-[#0D9488]"
                />
              </div>
            </div>

            <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-[#0F766E]">Conceptual Insight: </span>
              Raising Temperature speeds up particle velocity (particles shift coral above 500 K) and increases collision force; shrinking Volume increases collision frequency per wall area.
            </div>
          </div>
        </div>
      )}

      {/* 3. LIMITING REAGENT & ATOM ECONOMY WORKBENCH */}
      {activeTab === 'stoichiometry' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F2A2A]">Reaction &amp; Reactant Masses</h2>
            <div className="space-y-2">
              {STOICH_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    playClickPop();
                    setStoichId(p.id);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                    stoichId === p.id
                      ? 'bg-teal-50 border-[#0D9488] ring-2 ring-[#0D9488]/20'
                      : 'bg-[#F4FAFA] border-teal-200/70 hover:bg-teal-50/40'
                  }`}
                >
                  <div className="text-sm font-bold text-[#0F2A2A]">{p.name}</div>
                  <div className="font-mono text-xs text-[#0F766E] mt-0.5">{p.equation}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#0F2A2A] mb-1">
                  Mass of {activeStoich.r1Name} (g)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={massR1}
                  onChange={(e) => setMassR1(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-teal-200 bg-[#F4FAFA] font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F2A2A] mb-1">
                  Mass of {activeStoich.r2Name} (g)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={massR2}
                  onChange={(e) => setMassR2(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-teal-200 bg-[#F4FAFA] font-mono text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-6 space-y-5">
            <div>
              <div className="text-xs font-medium text-[#0F766E]">Stoichiometric Analysis</div>
              <h3 className="text-xl font-bold text-[#0F2A2A] font-mono mt-0.5">{activeStoich.equation}</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 tabular-nums">
              <div className="rounded-xl bg-teal-50 border border-teal-200 p-4">
                <div className="text-xs text-slate-600">Limiting Reagent</div>
                <div className="text-xl font-bold font-mono text-[#0F766E] mt-1">{stoichCalc.limiting}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {activeStoich.r1Name}: {stoichCalc.n1.toFixed(3)} mol · {activeStoich.r2Name}: {stoichCalc.n2.toFixed(3)} mol
                </div>
              </div>

              <div className="rounded-xl bg-[#F4FAFA] border border-teal-100 p-4">
                <div className="text-xs text-slate-600">Theoretical Yield ({activeStoich.pName})</div>
                <div className="text-xl font-bold font-mono text-[#0F2A2A] mt-1">
                  {stoichCalc.yieldGrams.toFixed(2)} g
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Excess {stoichCalc.excessName} left: {stoichCalc.excessLeftGrams.toFixed(2)} g
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-teal-100 bg-[#F4FAFA] p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2A2A] mb-2">
                <span>Green Chemistry Atom Economy</span>
                <span className="font-mono text-[#0F766E] tabular-nums">{stoichCalc.atomEconomy.toFixed(1)}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-teal-100 overflow-hidden">
                <div
                  className="h-full bg-[#0D9488] transition-all duration-300"
                  style={{ width: `${Math.min(100, stoichCalc.atomEconomy)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Fraction of total stoichiometric reactant mass incorporated into desired product {activeStoich.pName}.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. PROFESSOR'S CURRICULUM MASTERY & DIAGNOSTIC REPORT */}
      {activeTab === 'report' && (
        <div className="rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-teal-100 pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#0F2A2A]">
                Student Diagnostic Mastery Report · {state.username}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
                {Object.keys(state.completedLevels).length} Levels Cleared · {state.stars} ★ Stars · {state.dailyStreak}-Day Streak
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold transition-colors cursor-pointer min-h-[42px]"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Export Report</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {masteryRows.map((row) => (
              <div key={row.id} className="rounded-xl border border-teal-100 bg-[#F4FAFA] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0F2A2A]">{row.title}</span>
                  <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                    {row.cleared}/{row.totalLevels} Levels
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-teal-100 overflow-hidden">
                  <div
                    className="h-full bg-[#0D9488]"
                    style={{ width: `${(row.cleared / row.totalLevels) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                  <span>Problems Attempted: {row.attempted}</span>
                  <span>Accuracy: {row.accuracy !== null ? `${row.accuracy}%` : 'Not started'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
