import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Calculator, Eraser, FlaskConical, Search, Sparkles } from 'lucide-react';
import {
  AVOGADRO,
  CHEMISTRY_FORMULAS,
  ChemistryFormula,
  fmtNum,
  FormulaCategory,
  parseChemicalFormula,
} from '../data/chemistryFormulas';
import { playClickPop } from '../utils/soundFx';

const CATEGORIES: ('All' | FormulaCategory)[] = [
  'All',
  'Basic Concepts & Measurement',
  'Solutions & Stoichiometry',
  'Atomic & Quantum',
  'Bonding & Molecular',
  'States of Matter & Gas Laws',
  'Thermochemistry & Energy',
  'Equilibrium, Acids & Bases',
  'Electrochemistry',
  'Nuclear Chemistry',
  'Organic Chemistry',
  'Solid State Chemistry',
];

export const FormulaCalculator: React.FC = () => {
  const [mode, setMode] = useState<'formulas' | 'molar-mass'>('formulas');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FormulaCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFormulaId, setActiveFormulaId] = useState<string>(CHEMISTRY_FORMULAS[0].id);

  // Selected unknown variable key per formula
  const [targetVar, setTargetVar] = useState<string>(CHEMISTRY_FORMULAS[0].variables[0].key);
  const [rawInputs, setRawInputs] = useState<Record<string, string>>({});
  const [selectedUnits, setSelectedUnits] = useState<Record<string, string>>({});

  // Molar Mass parser state
  const [chemFormula, setChemFormula] = useState('H2SO4');
  const [sampleGrams, setSampleGrams] = useState('98.08');

  const filteredFormulas = useMemo(() => {
    return CHEMISTRY_FORMULAS.filter((f) => {
      const catMatch = selectedCategory === 'All' || f.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const textMatch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.equationDisplay.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, searchQuery]);

  const activeFormula: ChemistryFormula =
    CHEMISTRY_FORMULAS.find((f) => f.id === activeFormulaId) || CHEMISTRY_FORMULAS[0];

  const handleSelectFormula = (f: ChemistryFormula) => {
    playClickPop();
    setActiveFormulaId(f.id);
    setTargetVar(f.variables[0].key);
    setRawInputs({});
    const unitDefaults: Record<string, string> = {};
    for (const v of f.variables) {
      unitDefaults[v.key] = v.defaultUnit;
    }
    setSelectedUnits(unitDefaults);
  };

  const handleLoadSample = () => {
    playClickPop();
    const samples: Record<string, string> = {};
    for (const v of activeFormula.variables) {
      if (v.key === targetVar) continue;
      const ph = v.placeholder || '';
      const numMatch = ph.match(/-?\d+(\.\d+)?(e[+-]?\d+)?/i);
      samples[v.key] = numMatch ? numMatch[0] : '1';
    }
    setRawInputs(samples);
  };

  const handleClear = () => {
    playClickPop();
    setRawInputs({});
  };

  // Compute solved output dynamically whenever inputs/units/targetVar change
  const solvedResult = useMemo(() => {
    const derivation = activeFormula.derivations[targetVar];
    if (!derivation) return null;

    const baseInputs: Record<string, number> = {};
    for (const v of activeFormula.variables) {
      if (v.key === targetVar) continue;
      const raw = rawInputs[v.key];
      if (raw === undefined || raw.trim() === '') {
        return null; // Wait until all known variables have numbers
      }
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) return null;

      const unitLabel = selectedUnits[v.key] || v.defaultUnit;
      const unitObj = v.units?.find((u) => u.label === unitLabel);
      baseInputs[v.key] = unitObj ? unitObj.toBase(parsed) : parsed;
    }

    try {
      const { value: baseVal, substitution } = derivation.solve(baseInputs);
      const targetVarDef = activeFormula.variables.find((v) => v.key === targetVar);
      const targetUnitLabel = selectedUnits[targetVar] || targetVarDef?.defaultUnit || '';
      const targetUnitObj = targetVarDef?.units?.find((u) => u.label === targetUnitLabel);
      const displayVal = targetUnitObj ? targetUnitObj.fromBase(baseVal) : baseVal;

      return {
        displayVal,
        baseVal,
        unit: targetUnitLabel,
        substitution,
      };
    } catch {
      return null;
    }
  }, [activeFormula, targetVar, rawInputs, selectedUnits]);

  const activeDerivation = activeFormula.derivations[targetVar] || Object.values(activeFormula.derivations)[0];
  const targetVarDef = activeFormula.variables.find((v) => v.key === targetVar);

  const molarMassParsed = useMemo(() => parseChemicalFormula(chemFormula), [chemFormula]);
  const numericGrams = parseFloat(sampleGrams);
  const computedMoles =
    molarMassParsed.ok && Number.isFinite(numericGrams) && numericGrams >= 0
      ? numericGrams / molarMassParsed.data.totalMass
      : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2A2A] tracking-tight">
            Chemistry Formula &amp; Derivation Calculator
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Click any formula, choose which missing variable to solve for, inspect step-by-step algebraic derivations, or parse molar mass offline.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-teal-100/70 rounded-xl border border-teal-200 self-start md:self-auto">
          <button
            type="button"
            onClick={() => {
              playClickPop();
              setMode('formulas');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
              mode === 'formulas' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-600 hover:text-[#0F2A2A]'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Formula &amp; Derivation Solver</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClickPop();
              setMode('molar-mass');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
              mode === 'molar-mass' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-600 hover:text-[#0F2A2A]'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>Molar Mass Parser</span>
          </button>
        </div>
      </div>

      {mode === 'formulas' ? (
        <>
          {/* Search & Category Buttons (Zero overlapping buttons) */}
          <div className="rounded-2xl bg-white border border-teal-200/80 p-4 sm:p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search formulas (e.g. Ideal Gas, Nernst, Molarity, Bragg, Half-Life, pH)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teal-200 bg-[#F4FAFA] text-sm text-[#0F2A2A] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playClickPop();
                    setSelectedCategory(cat);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
                    selectedCategory === cat
                      ? 'bg-[#0D9488] border-[#0D9488] text-white'
                      : 'bg-[#F4FAFA] border-teal-200/70 text-slate-700 hover:bg-teal-50 hover:border-teal-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Two-Column Interactive Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Clickable Formula Selector List */}
            <div className="lg:col-span-5 space-y-2.5 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1">
              {filteredFormulas.length === 0 ? (
                <div className="rounded-2xl bg-white border border-teal-200 p-6 text-center text-sm text-slate-500">
                  No formulas matched your search. Try another term or select "All".
                </div>
              ) : (
                filteredFormulas.map((f) => {
                  const isActive = f.id === activeFormula.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => handleSelectFormula(f)}
                      className={`w-full text-left rounded-xl border p-4 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-teal-50 border-[#0D9488] ring-2 ring-[#0D9488]/20 shadow-xs'
                          : 'bg-white border-teal-200/70 hover:border-teal-400 hover:bg-teal-50/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-slate-500">{f.category}</div>
                          <h3 className="text-sm sm:text-base font-bold text-[#0F2A2A] mt-0.5">{f.name}</h3>
                        </div>
                        <span className="font-mono text-xs sm:text-sm font-semibold text-[#0F766E] bg-white px-2.5 py-1 rounded-lg border border-teal-200 shrink-0">
                          {f.equationDisplay}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-600 line-clamp-2">{f.summary}</p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Active Interactive Formula & Derivation Workbench */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-7 space-y-6">
              <div>
                <div className="text-xs text-[#0F766E] font-medium">{activeFormula.category}</div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F2A2A]">{activeFormula.name}</h2>
                  <span className="font-mono text-base sm:text-lg font-bold text-[#0F766E] bg-[#F4FAFA] px-3.5 py-1.5 rounded-xl border border-teal-200">
                    {activeFormula.equationDisplay}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{activeFormula.summary}</p>
                {activeFormula.constantsNote && (
                  <p className="mt-1.5 font-mono text-xs text-slate-500">{activeFormula.constantsNote}</p>
                )}
              </div>

              {/* 1. Choose Missing Variable Selector */}
              <div className="pt-4 border-t border-teal-100">
                <label className="block text-xs font-semibold text-[#0F2A2A] uppercase tracking-wider mb-2.5">
                  1. Choose Which Missing Value to Solve For
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {activeFormula.variables.map((v) => {
                    const selected = targetVar === v.key;
                    return (
                      <button
                        key={v.key}
                        type="button"
                        onClick={() => {
                          playClickPop();
                          setTargetVar(v.key);
                        }}
                        className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[42px] whitespace-nowrap ${
                          selected
                            ? 'bg-[#0D9488] border-[#0D9488] text-white shadow-xs'
                            : 'bg-[#F4FAFA] border-teal-200 text-[#0F2A2A] hover:bg-teal-50 hover:border-[#0D9488]'
                        }`}
                      >
                        Solve for <span className="font-mono">{v.symbol}</span> ({v.name})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Algebraic Derivation Steps */}
              <div className="rounded-xl bg-[#F4FAFA] border border-teal-200 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0F766E] uppercase tracking-wider">
                    2. Algebraic Derivation for {targetVarDef?.symbol}
                  </span>
                  <span className="font-mono text-sm sm:text-base font-bold text-[#0F2A2A]">
                    {activeDerivation.targetEquation}
                  </span>
                </div>
                <ol className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-decimal list-inside">
                  {activeDerivation.steps.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {/* 3. Known Variables Inputs */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0F2A2A] uppercase tracking-wider">
                    3. Enter Known Values
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleLoadSample}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-xs font-semibold text-[#0F766E] hover:bg-teal-100 cursor-pointer min-h-[34px]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Sample Values</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer min-h-[34px]"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {activeFormula.variables.map((v) => {
                    const isTarget = v.key === targetVar;
                    const unitVal = selectedUnits[v.key] || v.defaultUnit;

                    if (isTarget) {
                      return (
                        <div
                          key={v.key}
                          className="sm:col-span-2 rounded-xl border-2 border-[#0D9488] bg-teal-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-xs font-semibold text-[#0F766E]">
                              Solving Automatically For: {v.name} ({v.symbol})
                            </div>
                            <div className="mt-1 font-mono text-xl sm:text-2xl font-bold text-[#0F2A2A] tabular-nums">
                              {solvedResult
                                ? `${fmtNum(solvedResult.displayVal)} ${solvedResult.unit}`
                                : 'Enter all known values below'}
                            </div>
                            {solvedResult && (
                              <div className="mt-1 font-mono text-xs text-slate-600">
                                Substitution: {solvedResult.substitution}
                              </div>
                            )}
                          </div>

                          {v.units && v.units.length > 1 && (
                            <div className="shrink-0">
                              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                                Output Unit
                              </label>
                              <select
                                value={unitVal}
                                onChange={(e) =>
                                  setSelectedUnits((prev) => ({ ...prev, [v.key]: e.target.value }))
                                }
                                className="px-3 py-2 rounded-lg border border-teal-300 bg-white font-mono text-xs font-semibold text-[#0F2A2A] focus:outline-none focus:ring-2 focus:ring-[#0D9488] min-h-[38px]"
                              >
                                {v.units.map((u) => (
                                  <option key={u.label} value={u.label}>
                                    {u.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div key={v.key} className="rounded-xl border border-slate-200 bg-[#F4FAFA] p-3.5">
                        <label
                          htmlFor={`var-input-${v.key}`}
                          className="flex items-center justify-between text-xs font-semibold text-[#0F2A2A] mb-2"
                        >
                          <span>
                            {v.name} (<span className="font-mono text-[#0F766E]">{v.symbol}</span>)
                          </span>
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            id={`var-input-${v.key}`}
                            type="number"
                            step="any"
                            value={rawInputs[v.key] ?? ''}
                            onChange={(e) =>
                              setRawInputs((prev) => ({ ...prev, [v.key]: e.target.value }))
                            }
                            placeholder={v.placeholder || 'Value'}
                            className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-teal-200 bg-white font-mono text-sm text-[#0F2A2A] focus:outline-none focus:ring-2 focus:ring-[#0D9488] tabular-nums"
                          />
                          {v.units && v.units.length > 1 ? (
                            <select
                              value={unitVal}
                              onChange={(e) =>
                                setSelectedUnits((prev) => ({ ...prev, [v.key]: e.target.value }))
                              }
                              className="px-2.5 py-2.5 rounded-lg border border-teal-200 bg-white font-mono text-xs font-semibold text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0D9488] min-h-[42px]"
                            >
                              {v.units.map((u) => (
                                <option key={u.label} value={u.label}>
                                  {u.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="px-2.5 py-2.5 rounded-lg border border-slate-200 bg-white font-mono text-xs text-slate-600 whitespace-nowrap">
                              {v.defaultUnit}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* MOLAR MASS & COMPOSITION PARSER */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-7 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[#0F2A2A]">Chemical Formula Molar Mass Parser</h2>
              <p className="text-sm text-slate-600 mt-1">
                Supports parentheses, subscripts, and hydrates (e.g. <span className="font-mono">CuSO4.5H2O</span>,{' '}
                <span className="font-mono">Ca(OH)2</span>, <span className="font-mono">Fe2(SO4)3</span>).
              </p>
            </div>

            <div>
              <label htmlFor="molar-formula-input" className="block text-xs font-semibold text-[#0F2A2A] mb-1.5">
                Enter Chemical Formula
              </label>
              <input
                id="molar-formula-input"
                type="text"
                value={chemFormula}
                onChange={(e) => setChemFormula(e.target.value)}
                placeholder="e.g. H2SO4 or Ca(NO3)2"
                className="w-full px-4 py-3 rounded-xl border border-teal-200 bg-[#F4FAFA] font-mono text-base font-semibold text-[#0F2A2A] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {['H2O', 'H2SO4', 'NaOH', 'Ca(OH)2', 'C6H12O6', 'KMnO4', 'CuSO4.5H2O', 'Fe2(SO4)3'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playClickPop();
                    setChemFormula(preset);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-100 font-mono text-xs font-semibold text-[#0F766E] cursor-pointer min-h-[34px]"
                >
                  {preset}
                </button>
              ))}
            </div>

            {molarMassParsed.ok ? (
              <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F766E] uppercase tracking-wider">
                    Total Molar Mass
                  </span>
                  <span className="font-mono text-2xl font-bold text-[#0F2A2A] tabular-nums">
                    {molarMassParsed.data.totalMass.toFixed(3)} g/mol
                  </span>
                </div>

                <div className="pt-3 border-t border-teal-200/70">
                  <label htmlFor="grams-convert" className="flex items-center gap-1.5 text-xs font-semibold text-[#0F2A2A] mb-1.5">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-[#0D9488]" />
                    <span>Mass to Moles &amp; Particles Converter (g)</span>
                  </label>
                  <input
                    id="grams-convert"
                    type="number"
                    step="any"
                    value={sampleGrams}
                    onChange={(e) => setSampleGrams(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-teal-200 bg-white font-mono text-sm text-[#0F2A2A] tabular-nums"
                  />
                  {computedMoles !== null && (
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
                      <div className="rounded-lg bg-white border border-teal-100 p-2.5">
                        <div className="font-sans text-slate-500">Moles (n)</div>
                        <div className="font-bold text-sm text-[#0F766E] mt-0.5">{fmtNum(computedMoles)} mol</div>
                      </div>
                      <div className="rounded-lg bg-white border border-teal-100 p-2.5">
                        <div className="font-sans text-slate-500">Formula Units</div>
                        <div className="font-bold text-sm text-[#0F2A2A] mt-0.5">
                          {fmtNum(computedMoles * AVOGADRO)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
                {molarMassParsed.error}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-white border border-teal-200 shadow-sm p-5 sm:p-7">
            <h3 className="text-lg font-bold text-[#0F2A2A]">Elemental Mass Composition</h3>
            <p className="text-xs text-slate-500 mt-0.5">Exact IUPAC atomic weights and mass percentages</p>

            {molarMassParsed.ok ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-teal-100 text-xs text-slate-500">
                      <th className="py-2.5 pr-3 font-semibold">Element</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Atoms</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Subtotal (g/mol)</th>
                      <th className="py-2.5 pl-3 font-semibold text-right">% Mass</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {molarMassParsed.data.breakdown.map((row) => (
                      <tr key={row.symbol}>
                        <td className="py-3 pr-3 font-medium text-[#0F2A2A]">
                          <span className="font-mono font-bold text-[#0F766E] mr-1.5">{row.symbol}</span>
                          <span className="text-xs text-slate-500">{row.name}</span>
                        </td>
                        <td className="py-3 px-3 text-right font-mono">{row.count}</td>
                        <td className="py-3 px-3 text-right font-mono">{row.subtotal.toFixed(3)}</td>
                        <td className="py-3 pl-3 text-right font-mono font-semibold text-[#0F766E]">
                          {row.percent.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Enter a valid chemical formula to see its elemental breakdown.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
