// Complete offline chemistry formula, derivation, unit conversion, and molar mass engine

export type FormulaCategory =
  | 'Basic Concepts & Measurement'
  | 'Solutions & Stoichiometry'
  | 'Atomic & Quantum'
  | 'Bonding & Molecular'
  | 'States of Matter & Gas Laws'
  | 'Thermochemistry & Energy'
  | 'Equilibrium, Acids & Bases'
  | 'Electrochemistry'
  | 'Nuclear Chemistry'
  | 'Organic Chemistry'
  | 'Solid State Chemistry';

export interface UnitOption {
  label: string;
  toBase: (val: number) => number;
  fromBase: (val: number) => number;
}

export interface FormulaVariable {
  key: string;
  symbol: string;
  name: string;
  defaultUnit: string;
  units?: UnitOption[];
  placeholder?: string;
}

export interface SolvedOutput {
  value: number;
  baseValue: number;
  unit: string;
  substitutionText: string;
}

export interface ChemistryFormula {
  id: string;
  name: string;
  category: FormulaCategory;
  equationDisplay: string;
  summary: string;
  constantsNote?: string;
  variables: FormulaVariable[];
  derivations: Record<
    string,
    {
      targetEquation: string;
      steps: string[];
      solve: (baseInputs: Record<string, number>) => { value: number; substitution: string };
    }
  >;
}

const TEMP_UNITS: UnitOption[] = [
  { label: 'K', toBase: (v) => v, fromBase: (v) => v },
  { label: '°C', toBase: (v) => v + 273.15, fromBase: (v) => v - 273.15 },
];

const PRESSURE_ATM_UNITS: UnitOption[] = [
  { label: 'atm', toBase: (v) => v, fromBase: (v) => v },
  { label: 'kPa', toBase: (v) => v / 101.325, fromBase: (v) => v * 101.325 },
  { label: 'mmHg', toBase: (v) => v / 760, fromBase: (v) => v * 760 },
  { label: 'bar', toBase: (v) => v / 1.01325, fromBase: (v) => v * 1.01325 },
];

const VOL_L_UNITS: UnitOption[] = [
  { label: 'L', toBase: (v) => v, fromBase: (v) => v },
  { label: 'mL', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
  { label: 'm³', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
];

const MASS_G_UNITS: UnitOption[] = [
  { label: 'g', toBase: (v) => v, fromBase: (v) => v },
  { label: 'kg', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
  { label: 'mg', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
];

const ENERGY_J_UNITS: UnitOption[] = [
  { label: 'J', toBase: (v) => v, fromBase: (v) => v },
  { label: 'kJ', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
  { label: 'cal', toBase: (v) => v * 4.184, fromBase: (v) => v / 4.184 },
];

const LENGTH_M_UNITS: UnitOption[] = [
  { label: 'm', toBase: (v) => v, fromBase: (v) => v },
  { label: 'nm', toBase: (v) => v * 1e-9, fromBase: (v) => v / 1e-9 },
  { label: 'pm', toBase: (v) => v * 1e-12, fromBase: (v) => v / 1e-12 },
  { label: 'Å', toBase: (v) => v * 1e-10, fromBase: (v) => v / 1e-10 },
];

export const R_GAS_L_ATM = 0.082057; // L·atm / (mol·K)
export const R_GAS_J = 8.31446; // J / (mol·K)
export const AVOGADRO = 6.02214076e23;
export const PLANCK = 6.62607015e-34; // J·s
export const SPEED_LIGHT = 2.99792458e8; // m/s
export const FARADAY = 96485.33; // C/mol e-
export const RYDBERG_J = 2.179872e-18; // J

export function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return 'Undefined';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e5 || abs < 1e-3) {
    return n.toExponential(4);
  }
  return Number(n.toPrecision(5)).toString();
}

export const CHEMISTRY_FORMULAS: ChemistryFormula[] = [
  // 1. BASIC CONCEPTS & MEASUREMENT
  {
    id: 'moles-mass',
    name: 'Moles & Molar Mass',
    category: 'Basic Concepts & Measurement',
    equationDisplay: 'n = m / M',
    summary: 'Relates amount of substance in moles (n) to sample mass (m) and molar mass (M).',
    variables: [
      { key: 'n', symbol: 'n', name: 'Moles', defaultUnit: 'mol', placeholder: 'e.g. 2.5' },
      { key: 'm', symbol: 'm', name: 'Sample Mass', defaultUnit: 'g', units: MASS_G_UNITS, placeholder: 'e.g. 45' },
      { key: 'M', symbol: 'M', name: 'Molar Mass', defaultUnit: 'g/mol', placeholder: 'e.g. 18.015' },
    ],
    derivations: {
      n: {
        targetEquation: 'n = m / M',
        steps: [
          'Start with the molar definition: n = m / M',
          'Divide sample mass (g) by molar mass (g/mol) so grams cancel cleanly.',
        ],
        solve: ({ m, M }) => ({
          value: m / M,
          substitution: `n = ${fmtNum(m)} / ${fmtNum(M)}`,
        }),
      },
      m: {
        targetEquation: 'm = n × M',
        steps: [
          'Start with: n = m / M',
          'Multiply both sides by molar mass M: n × M = m',
          'Isolate mass: m = n × M',
        ],
        solve: ({ n, M }) => ({
          value: n * M,
          substitution: `m = ${fmtNum(n)} × ${fmtNum(M)}`,
        }),
      },
      M: {
        targetEquation: 'M = m / n',
        steps: [
          'Start with: n = m / M',
          'Multiply both sides by M: n × M = m',
          'Divide both sides by n: M = m / n',
        ],
        solve: ({ m, n }) => ({
          value: m / n,
          substitution: `M = ${fmtNum(m)} / ${fmtNum(n)}`,
        }),
      },
    },
  },
  {
    id: 'avogadro-particles',
    name: "Avogadro's Particle Relation",
    category: 'Basic Concepts & Measurement',
    equationDisplay: 'N = n × Nₐ',
    summary: 'Converts between moles (n) and discrete atoms, molecules, or ions (N).',
    constantsNote: 'Nₐ = 6.02214 × 10²³ mol⁻¹',
    variables: [
      { key: 'N', symbol: 'N', name: 'Number of Particles', defaultUnit: 'particles', placeholder: 'e.g. 1.204e24' },
      { key: 'n', symbol: 'n', name: 'Moles', defaultUnit: 'mol', placeholder: 'e.g. 2' },
    ],
    derivations: {
      N: {
        targetEquation: 'N = n × Nₐ',
        steps: [
          'Start with: N = n × Nₐ',
          'Multiply moles by Avogadro constant (6.02214 × 10²³ particles/mol).',
        ],
        solve: ({ n }) => ({
          value: n * AVOGADRO,
          substitution: `N = ${fmtNum(n)} × 6.0221×10²³`,
        }),
      },
      n: {
        targetEquation: 'n = N / Nₐ',
        steps: [
          'Start with: N = n × Nₐ',
          'Divide both sides by Nₐ: n = N / Nₐ',
        ],
        solve: ({ N }) => ({
          value: N / AVOGADRO,
          substitution: `n = ${fmtNum(N)} / 6.0221×10²³`,
        }),
      },
    },
  },
  {
    id: 'avogadro-gas-law',
    name: "Avogadro's Gas Law",
    category: 'Basic Concepts & Measurement',
    equationDisplay: 'V₁ / n₁ = V₂ / n₂',
    summary: 'At constant T and P, gas volume is directly proportional to moles of gas.',
    variables: [
      { key: 'V1', symbol: 'V₁', name: 'Initial Volume', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 22.4' },
      { key: 'n1', symbol: 'n₁', name: 'Initial Moles', defaultUnit: 'mol', placeholder: 'e.g. 1' },
      { key: 'V2', symbol: 'V₂', name: 'Final Volume', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 44.8' },
      { key: 'n2', symbol: 'n₂', name: 'Final Moles', defaultUnit: 'mol', placeholder: 'e.g. 2' },
    ],
    derivations: {
      V1: {
        targetEquation: 'V₁ = (V₂ × n₁) / n₂',
        steps: ['Start with V₁/n₁ = V₂/n₂', 'Multiply both sides by n₁: V₁ = (V₂ × n₁) / n₂'],
        solve: ({ V2, n1, n2 }) => ({ value: (V2 * n1) / n2, substitution: `V₁ = (${fmtNum(V2)} × ${fmtNum(n1)}) / ${fmtNum(n2)}` }),
      },
      n1: {
        targetEquation: 'n₁ = (V₁ × n₂) / V₂',
        steps: ['Cross-multiply: V₁ × n₂ = V₂ × n₁', 'Divide by V₂: n₁ = (V₁ × n₂) / V₂'],
        solve: ({ V1, n2, V2 }) => ({ value: (V1 * n2) / V2, substitution: `n₁ = (${fmtNum(V1)} × ${fmtNum(n2)}) / ${fmtNum(V2)}` }),
      },
      V2: {
        targetEquation: 'V₂ = (V₁ × n₂) / n₁',
        steps: ['Start with V₁/n₁ = V₂/n₂', 'Multiply both sides by n₂: V₂ = (V₁ × n₂) / n₁'],
        solve: ({ V1, n2, n1 }) => ({ value: (V1 * n2) / n1, substitution: `V₂ = (${fmtNum(V1)} × ${fmtNum(n2)}) / ${fmtNum(n1)}` }),
      },
      n2: {
        targetEquation: 'n₂ = (V₂ × n₁) / V₁',
        steps: ['Cross-multiply: V₁ × n₂ = V₂ × n₁', 'Divide by V₁: n₂ = (V₂ × n₁) / V₁'],
        solve: ({ V2, n1, V1 }) => ({ value: (V2 * n1) / V1, substitution: `n₂ = (${fmtNum(V2)} × ${fmtNum(n1)}) / ${fmtNum(V1)}` }),
      },
    },
  },
  {
    id: 'density-basic',
    name: 'Density Formula',
    category: 'Basic Concepts & Measurement',
    equationDisplay: 'ρ = m / V',
    summary: 'Intensive physical property measuring mass per unit volume.',
    variables: [
      { key: 'rho', symbol: 'ρ', name: 'Density', defaultUnit: 'g/mL', placeholder: 'e.g. 1.0' },
      { key: 'm', symbol: 'm', name: 'Mass', defaultUnit: 'g', units: MASS_G_UNITS, placeholder: 'e.g. 50' },
      {
        key: 'V',
        symbol: 'V',
        name: 'Volume',
        defaultUnit: 'mL',
        units: [
          { label: 'mL', toBase: (v) => v, fromBase: (v) => v },
          { label: 'L', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
          { label: 'cm³', toBase: (v) => v, fromBase: (v) => v },
        ],
        placeholder: 'e.g. 50',
      },
    ],
    derivations: {
      rho: {
        targetEquation: 'ρ = m / V',
        steps: ['Use ρ = m / V directly with mass in g and volume in mL (cm³).'],
        solve: ({ m, V }) => ({ value: m / V, substitution: `ρ = ${fmtNum(m)} / ${fmtNum(V)}` }),
      },
      m: {
        targetEquation: 'm = ρ × V',
        steps: ['Start with ρ = m / V', 'Multiply both sides by V: m = ρ × V'],
        solve: ({ rho, V }) => ({ value: rho * V, substitution: `m = ${fmtNum(rho)} × ${fmtNum(V)}` }),
      },
      V: {
        targetEquation: 'V = m / ρ',
        steps: ['Start with ρ = m / V', 'Multiply by V and divide by ρ: V = m / ρ'],
        solve: ({ m, rho }) => ({ value: m / rho, substitution: `V = ${fmtNum(m)} / ${fmtNum(rho)}` }),
      },
    },
  },
  {
    id: 'dimensional-scale',
    name: 'Dimensional Analysis Scale',
    category: 'Basic Concepts & Measurement',
    equationDisplay: 'Q_target = Q_given × (N / D)',
    summary: 'Factor-label conversion using numerator factor N and denominator factor D.',
    variables: [
      { key: 'Qt', symbol: 'Q_t', name: 'Target Quantity', defaultUnit: 'target unit', placeholder: 'e.g. 2500' },
      { key: 'Qg', symbol: 'Q_g', name: 'Given Quantity', defaultUnit: 'given unit', placeholder: 'e.g. 2.5' },
      { key: 'N', symbol: 'N', name: 'Conversion Numerator', defaultUnit: 'factor', placeholder: 'e.g. 1000' },
      { key: 'D', symbol: 'D', name: 'Conversion Denominator', defaultUnit: 'factor', placeholder: 'e.g. 1' },
    ],
    derivations: {
      Qt: {
        targetEquation: 'Q_t = Q_g × (N / D)',
        steps: ['Multiply given measurement by conversion ratio (N / D) so given units cancel.'],
        solve: ({ Qg, N, D }) => ({ value: (Qg * N) / D, substitution: `Q_t = ${fmtNum(Qg)} × (${fmtNum(N)} / ${fmtNum(D)})` }),
      },
      Qg: {
        targetEquation: 'Q_g = Q_t × (D / N)',
        steps: ['Start with Q_t = Q_g × (N / D)', 'Multiply both sides by reciprocal (D / N): Q_g = Q_t × (D / N)'],
        solve: ({ Qt, D, N }) => ({ value: (Qt * D) / N, substitution: `Q_g = ${fmtNum(Qt)} × (${fmtNum(D)} / ${fmtNum(N)})` }),
      },
      N: {
        targetEquation: 'N = (Q_t × D) / Q_g',
        steps: ['Multiply by D: Q_t × D = Q_g × N', 'Divide by Q_g: N = (Q_t × D) / Q_g'],
        solve: ({ Qt, D, Qg }) => ({ value: (Qt * D) / Qg, substitution: `N = (${fmtNum(Qt)} × ${fmtNum(D)}) / ${fmtNum(Qg)}` }),
      },
      D: {
        targetEquation: 'D = (Q_g × N) / Q_t',
        steps: ['Multiply by D and divide by Q_t: D = (Q_g × N) / Q_t'],
        solve: ({ Qg, N, Qt }) => ({ value: (Qg * N) / Qt, substitution: `D = (${fmtNum(Qg)} × ${fmtNum(N)}) / ${fmtNum(Qt)}` }),
      },
    },
  },
  {
    id: 'percent-error',
    name: 'Percent Error',
    category: 'Basic Concepts & Measurement',
    equationDisplay: '%E = (|E − A| / A) × 100',
    summary: 'Quantifies experimental accuracy compared against the accepted true value.',
    variables: [
      { key: 'pct', symbol: '%E', name: 'Percent Error', defaultUnit: '%', placeholder: 'e.g. 4.0' },
      { key: 'E', symbol: 'E', name: 'Experimental Value', defaultUnit: 'unit', placeholder: 'e.g. 1.04' },
      { key: 'A', symbol: 'A', name: 'Accepted True Value', defaultUnit: 'unit', placeholder: 'e.g. 1.00' },
    ],
    derivations: {
      pct: {
        targetEquation: '%E = (|E − A| / A) × 100',
        steps: ['Subtract accepted value A from experimental value E, take absolute value, divide by A, multiply by 100.'],
        solve: ({ E, A }) => ({ value: (Math.abs(E - A) / Math.abs(A)) * 100, substitution: `%E = (|${fmtNum(E)} − ${fmtNum(A)}| / ${fmtNum(A)}) × 100` }),
      },
      E: {
        targetEquation: 'E = A × (1 + %E / 100) [upper]',
        steps: ['Isolate positive deviation branch: (E − A)/A = %E/100', 'Multiply by A and add A: E = A × (1 + %E / 100)'],
        solve: ({ A, pct }) => ({ value: A * (1 + pct / 100), substitution: `E = ${fmtNum(A)} × (1 + ${fmtNum(pct)}/100)` }),
      },
      A: {
        targetEquation: 'A = E / (1 + %E / 100) [positive error]',
        steps: ['From E = A(1 + %E/100)', 'Divide by (1 + %E/100): A = E / (1 + %E/100)'],
        solve: ({ E, pct }) => ({ value: E / (1 + pct / 100), substitution: `A = ${fmtNum(E)} / (1 + ${fmtNum(pct)}/100)` }),
      },
    },
  },

  // 2. SOLUTIONS & STOICHIOMETRY
  {
    id: 'molarity',
    name: 'Molarity (Concentration)',
    category: 'Solutions & Stoichiometry',
    equationDisplay: 'M = n / V',
    summary: 'Moles of solute per liter of total solution.',
    variables: [
      { key: 'M', symbol: 'M', name: 'Molarity', defaultUnit: 'mol/L', placeholder: 'e.g. 0.5' },
      { key: 'n', symbol: 'n', name: 'Moles of Solute', defaultUnit: 'mol', placeholder: 'e.g. 0.25' },
      { key: 'V', symbol: 'V', name: 'Solution Volume', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 0.5' },
    ],
    derivations: {
      M: {
        targetEquation: 'M = n / V',
        steps: ['Divide moles of solute (n) by total solution volume in liters (V).'],
        solve: ({ n, V }) => ({ value: n / V, substitution: `M = ${fmtNum(n)} / ${fmtNum(V)}` }),
      },
      n: {
        targetEquation: 'n = M × V',
        steps: ['Start with M = n / V', 'Multiply both sides by V: n = M × V'],
        solve: ({ M, V }) => ({ value: M * V, substitution: `n = ${fmtNum(M)} × ${fmtNum(V)}` }),
      },
      V: {
        targetEquation: 'V = n / M',
        steps: ['Start with M = n / V', 'Swap M and V: V = n / M'],
        solve: ({ n, M }) => ({ value: n / M, substitution: `V = ${fmtNum(n)} / ${fmtNum(M)}` }),
      },
    },
  },
  {
    id: 'dilution',
    name: 'Solution Dilution Law',
    category: 'Solutions & Stoichiometry',
    equationDisplay: 'M₁V₁ = M₂V₂',
    summary: 'Moles of solute remain conserved before and after adding solvent.',
    variables: [
      { key: 'M1', symbol: 'M₁', name: 'Initial Molarity', defaultUnit: 'M', placeholder: 'e.g. 6.0' },
      { key: 'V1', symbol: 'V₁', name: 'Initial Volume', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 0.05' },
      { key: 'M2', symbol: 'M₂', name: 'Final Molarity', defaultUnit: 'M', placeholder: 'e.g. 0.5' },
      { key: 'V2', symbol: 'V₂', name: 'Final Volume', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 0.6' },
    ],
    derivations: {
      M1: {
        targetEquation: 'M₁ = (M₂ × V₂) / V₁',
        steps: ['Start with M₁V₁ = M₂V₂', 'Divide both sides by V₁: M₁ = (M₂ × V₂) / V₁'],
        solve: ({ M2, V2, V1 }) => ({ value: (M2 * V2) / V1, substitution: `M₁ = (${fmtNum(M2)} × ${fmtNum(V2)}) / ${fmtNum(V1)}` }),
      },
      V1: {
        targetEquation: 'V₁ = (M₂ × V₂) / M₁',
        steps: ['Start with M₁V₁ = M₂V₂', 'Divide both sides by M₁: V₁ = (M₂ × V₂) / M₁'],
        solve: ({ M2, V2, M1 }) => ({ value: (M2 * V2) / M1, substitution: `V₁ = (${fmtNum(M2)} × ${fmtNum(V2)}) / ${fmtNum(M1)}` }),
      },
      M2: {
        targetEquation: 'M₂ = (M₁ × V₁) / V₂',
        steps: ['Start with M₁V₁ = M₂V₂', 'Divide both sides by V₂: M₂ = (M₁ × V₁) / V₂'],
        solve: ({ M1, V1, V2 }) => ({ value: (M1 * V1) / V2, substitution: `M₂ = (${fmtNum(M1)} × ${fmtNum(V1)}) / ${fmtNum(V2)}` }),
      },
      V2: {
        targetEquation: 'V₂ = (M₁ × V₁) / M₂',
        steps: ['Start with M₁V₁ = M₂V₂', 'Divide both sides by M₂: V₂ = (M₁ × V₁) / M₂'],
        solve: ({ M1, V1, M2 }) => ({ value: (M1 * V1) / M2, substitution: `V₂ = (${fmtNum(M1)} × ${fmtNum(V1)}) / ${fmtNum(M2)}` }),
      },
    },
  },
  {
    id: 'percent-yield',
    name: 'Percent Yield',
    category: 'Solutions & Stoichiometry',
    equationDisplay: '%Y = (m_act / m_theo) × 100',
    summary: 'Measures reaction efficiency comparing actual isolated yield to theoretical maximum.',
    variables: [
      { key: 'pct', symbol: '%Y', name: 'Percent Yield', defaultUnit: '%', placeholder: 'e.g. 85' },
      { key: 'act', symbol: 'm_act', name: 'Actual Yield', defaultUnit: 'g', units: MASS_G_UNITS, placeholder: 'e.g. 17' },
      { key: 'theo', symbol: 'm_theo', name: 'Theoretical Yield', defaultUnit: 'g', units: MASS_G_UNITS, placeholder: 'e.g. 20' },
    ],
    derivations: {
      pct: {
        targetEquation: '%Y = (m_act / m_theo) × 100',
        steps: ['Divide actual mass by theoretical mass, then multiply by 100%.'],
        solve: ({ act, theo }) => ({ value: (act / theo) * 100, substitution: `%Y = (${fmtNum(act)} / ${fmtNum(theo)}) × 100` }),
      },
      act: {
        targetEquation: 'm_act = (%Y / 100) × m_theo',
        steps: ['Divide %Y by 100 to convert to fraction, then multiply by theoretical yield.'],
        solve: ({ pct, theo }) => ({ value: (pct / 100) * theo, substitution: `m_act = (${fmtNum(pct)} / 100) × ${fmtNum(theo)}` }),
      },
      theo: {
        targetEquation: 'm_theo = (m_act × 100) / %Y',
        steps: ['Multiply actual yield by 100 and divide by %Y.'],
        solve: ({ act, pct }) => ({ value: (act * 100) / pct, substitution: `m_theo = (${fmtNum(act)} × 100) / ${fmtNum(pct)}` }),
      },
    },
  },
  {
    id: 'beer-lambert',
    name: 'Beer-Lambert Law',
    category: 'Solutions & Stoichiometry',
    equationDisplay: 'A = ε × b × c',
    summary: 'Spectrophotometric absorbance proportional to path length and concentration.',
    variables: [
      { key: 'A', symbol: 'A', name: 'Absorbance', defaultUnit: 'AU', placeholder: 'e.g. 0.48' },
      { key: 'eps', symbol: 'ε', name: 'Molar Absorptivity', defaultUnit: 'L/(mol·cm)', placeholder: 'e.g. 1200' },
      { key: 'b', symbol: 'b', name: 'Path Length', defaultUnit: 'cm', placeholder: 'e.g. 1.0' },
      { key: 'c', symbol: 'c', name: 'Concentration', defaultUnit: 'mol/L', placeholder: 'e.g. 0.0004' },
    ],
    derivations: {
      A: {
        targetEquation: 'A = ε × b × c',
        steps: ['Multiply molar absorptivity ε, cuvette path length b, and molarity c.'],
        solve: ({ eps, b, c }) => ({ value: eps * b * c, substitution: `A = ${fmtNum(eps)} × ${fmtNum(b)} × ${fmtNum(c)}` }),
      },
      eps: {
        targetEquation: 'ε = A / (b × c)',
        steps: ['Start with A = εbc', 'Divide both sides by (b × c): ε = A / (bc)'],
        solve: ({ A, b, c }) => ({ value: A / (b * c), substitution: `ε = ${fmtNum(A)} / (${fmtNum(b)} × ${fmtNum(c)})` }),
      },
      b: {
        targetEquation: 'b = A / (ε × c)',
        steps: ['Start with A = εbc', 'Divide both sides by (ε × c): b = A / (εc)'],
        solve: ({ A, eps, c }) => ({ value: A / (eps * c), substitution: `b = ${fmtNum(A)} / (${fmtNum(eps)} × ${fmtNum(c)})` }),
      },
      c: {
        targetEquation: 'c = A / (ε × b)',
        steps: ['Start with A = εbc', 'Divide both sides by (ε × b): c = A / (εb)'],
        solve: ({ A, eps, b }) => ({ value: A / (eps * b), substitution: `c = ${fmtNum(A)} / (${fmtNum(eps)} × ${fmtNum(b)})` }),
      },
    },
  },

  // 3. ATOMIC & QUANTUM
  {
    id: 'wave-speed',
    name: 'Electromagnetic Wave Relation',
    category: 'Atomic & Quantum',
    equationDisplay: 'c = λ × ν',
    summary: 'Relates wavelength (λ) and frequency (ν) via the speed of light (c).',
    constantsNote: 'c = 2.99792 × 10⁸ m/s',
    variables: [
      { key: 'lam', symbol: 'λ', name: 'Wavelength', defaultUnit: 'm', units: LENGTH_M_UNITS, placeholder: 'e.g. 500e-9' },
      { key: 'nu', symbol: 'ν', name: 'Frequency', defaultUnit: 'Hz', placeholder: 'e.g. 6e14' },
    ],
    derivations: {
      lam: {
        targetEquation: 'λ = c / ν',
        steps: ['Start with c = λν', 'Divide both sides by frequency ν: λ = c / ν'],
        solve: ({ nu }) => ({ value: SPEED_LIGHT / nu, substitution: `λ = 2.9979×10⁸ / ${fmtNum(nu)}` }),
      },
      nu: {
        targetEquation: 'ν = c / λ',
        steps: ['Start with c = λν', 'Divide both sides by wavelength λ: ν = c / λ'],
        solve: ({ lam }) => ({ value: SPEED_LIGHT / lam, substitution: `ν = 2.9979×10⁸ / ${fmtNum(lam)}` }),
      },
    },
  },
  {
    id: 'planck-energy',
    name: 'Planck-Einstein Photon Energy',
    category: 'Atomic & Quantum',
    equationDisplay: 'E = (h × c) / λ',
    summary: 'Energy of a single photon inversely proportional to its wavelength.',
    constantsNote: 'h = 6.62607 × 10⁻³⁴ J·s, c = 2.99792 × 10⁸ m/s',
    variables: [
      { key: 'E', symbol: 'E', name: 'Photon Energy', defaultUnit: 'J', units: ENERGY_J_UNITS, placeholder: 'e.g. 3.97e-19' },
      { key: 'lam', symbol: 'λ', name: 'Wavelength', defaultUnit: 'm', units: LENGTH_M_UNITS, placeholder: 'e.g. 500e-9' },
    ],
    derivations: {
      E: {
        targetEquation: 'E = (h × c) / λ',
        steps: ['Combine E = hν and ν = c/λ', 'Substitute to obtain E = hc / λ'],
        solve: ({ lam }) => ({ value: (PLANCK * SPEED_LIGHT) / lam, substitution: `E = (6.626×10⁻³⁴ × 2.998×10⁸) / ${fmtNum(lam)}` }),
      },
      lam: {
        targetEquation: 'λ = (h × c) / E',
        steps: ['Start with E = hc / λ', 'Multiply by λ and divide by E: λ = hc / E'],
        solve: ({ E }) => ({ value: (PLANCK * SPEED_LIGHT) / E, substitution: `λ = (6.626×10⁻³⁴ × 2.998×10⁸) / ${fmtNum(E)}` }),
      },
    },
  },
  {
    id: 'de-broglie',
    name: 'de Broglie Matter Wavelength',
    category: 'Atomic & Quantum',
    equationDisplay: 'λ = h / (m × v)',
    summary: 'Wave-particle duality relating momentum (mv) to matter wavelength.',
    constantsNote: 'h = 6.62607 × 10⁻³⁴ J·s',
    variables: [
      { key: 'lam', symbol: 'λ', name: 'Wavelength', defaultUnit: 'm', units: LENGTH_M_UNITS, placeholder: 'e.g. 1e-10' },
      { key: 'm', symbol: 'm', name: 'Particle Mass', defaultUnit: 'kg', placeholder: 'e.g. 9.109e-31' },
      { key: 'v', symbol: 'v', name: 'Velocity', defaultUnit: 'm/s', placeholder: 'e.g. 7.27e6' },
    ],
    derivations: {
      lam: {
        targetEquation: 'λ = h / (m × v)',
        steps: ['Compute momentum p = m × v, then divide Planck constant h by p.'],
        solve: ({ m, v }) => ({ value: PLANCK / (m * v), substitution: `λ = 6.626×10⁻³⁴ / (${fmtNum(m)} × ${fmtNum(v)})` }),
      },
      m: {
        targetEquation: 'm = h / (λ × v)',
        steps: ['Start with λ = h/(mv)', 'Multiply by m and divide by λ: m = h / (λv)'],
        solve: ({ lam, v }) => ({ value: PLANCK / (lam * v), substitution: `m = 6.626×10⁻³⁴ / (${fmtNum(lam)} × ${fmtNum(v)})` }),
      },
      v: {
        targetEquation: 'v = h / (m × λ)',
        steps: ['Start with λ = h/(mv)', 'Multiply by v and divide by λ: v = h / (mλ)'],
        solve: ({ lam, m }) => ({ value: PLANCK / (m * lam), substitution: `v = 6.626×10⁻³⁴ / (${fmtNum(m)} × ${fmtNum(lam)})` }),
      },
    },
  },
  {
    id: 'rydberg-transition',
    name: 'Bohr / Rydberg Hydrogen Transition',
    category: 'Atomic & Quantum',
    equationDisplay: 'ΔE = −R_H (1/n_f² − 1/n_i²)',
    summary: 'Energy emitted or absorbed when a hydrogen electron jumps between shells.',
    constantsNote: 'R_H = 2.17987 × 10⁻¹⁸ J',
    variables: [
      { key: 'dE', symbol: 'ΔE', name: 'Transition Energy', defaultUnit: 'J', units: ENERGY_J_UNITS, placeholder: 'e.g. -3.027e-19' },
      { key: 'ni', symbol: 'n_i', name: 'Initial Shell', defaultUnit: 'level', placeholder: 'e.g. 3' },
      { key: 'nf', symbol: 'n_f', name: 'Final Shell', defaultUnit: 'level', placeholder: 'e.g. 2' },
    ],
    derivations: {
      dE: {
        targetEquation: 'ΔE = −R_H (1/n_f² − 1/n_i²)',
        steps: ['Evaluate (1/n_f² − 1/n_i²) and multiply by −2.17987×10⁻¹⁸ J.'],
        solve: ({ ni, nf }) => ({
          value: -RYDBERG_J * (1 / (nf * nf) - 1 / (ni * ni)),
          substitution: `ΔE = −2.180×10⁻¹⁸ × (1/${fmtNum(nf)}² − 1/${fmtNum(ni)}²)`,
        }),
      },
      ni: {
        targetEquation: 'n_i = 1 / √(1/n_f² + ΔE/R_H)',
        steps: ['Divide by −R_H: −ΔE/R_H = 1/n_f² − 1/n_i²', 'Isolate 1/n_i² = 1/n_f² + ΔE/R_H, invert and take √.'],
        solve: ({ dE, nf }) => ({
          value: 1 / Math.sqrt(1 / (nf * nf) + dE / RYDBERG_J),
          substitution: `n_i = 1 / √(1/${fmtNum(nf)}² + ${fmtNum(dE)}/2.180×10⁻¹⁸)`,
        }),
      },
      nf: {
        targetEquation: 'n_f = 1 / √(1/n_i² − ΔE/R_H)',
        steps: ['Isolate 1/n_f² = 1/n_i² − ΔE/R_H, then invert and take √.'],
        solve: ({ dE, ni }) => ({
          value: 1 / Math.sqrt(1 / (ni * ni) - dE / RYDBERG_J),
          substitution: `n_f = 1 / √(1/${fmtNum(ni)}² − ${fmtNum(dE)}/2.180×10⁻¹⁸)`,
        }),
      },
    },
  },

  // 4. BONDING & MOLECULAR
  {
    id: 'formal-charge',
    name: 'Formal Charge',
    category: 'Bonding & Molecular',
    equationDisplay: 'FC = V − N − B/2',
    summary: 'Evaluates electron distribution in Lewis structures (Valence − Nonbonding − Bonding/2).',
    variables: [
      { key: 'FC', symbol: 'FC', name: 'Formal Charge', defaultUnit: 'e', placeholder: 'e.g. 0' },
      { key: 'V', symbol: 'V', name: 'Valence Electrons', defaultUnit: 'e⁻', placeholder: 'e.g. 6' },
      { key: 'N', symbol: 'N', name: 'Nonbonding (Lone) Electrons', defaultUnit: 'e⁻', placeholder: 'e.g. 4' },
      { key: 'B', symbol: 'B', name: 'Shared Bonding Electrons', defaultUnit: 'e⁻', placeholder: 'e.g. 4' },
    ],
    derivations: {
      FC: {
        targetEquation: 'FC = V − N − B/2',
        steps: ['Subtract lone-pair electrons N and half of bonding electrons B from group valence V.'],
        solve: ({ V, N, B }) => ({ value: V - N - B / 2, substitution: `FC = ${fmtNum(V)} − ${fmtNum(N)} − ${fmtNum(B)}/2` }),
      },
      V: {
        targetEquation: 'V = FC + N + B/2',
        steps: ['Add N + B/2 to both sides: V = FC + N + B/2'],
        solve: ({ FC, N, B }) => ({ value: FC + N + B / 2, substitution: `V = ${fmtNum(FC)} + ${fmtNum(N)} + ${fmtNum(B)}/2` }),
      },
      N: {
        targetEquation: 'N = V − FC − B/2',
        steps: ['Rearrange FC = V − N − B/2 to isolate N: N = V − FC − B/2'],
        solve: ({ V, FC, B }) => ({ value: V - FC - B / 2, substitution: `N = ${fmtNum(V)} − ${fmtNum(FC)} − ${fmtNum(B)}/2` }),
      },
      B: {
        targetEquation: 'B = 2 × (V − N − FC)',
        steps: ['Isolate B/2 = V − N − FC', 'Multiply both sides by 2: B = 2(V − N − FC)'],
        solve: ({ V, N, FC }) => ({ value: 2 * (V - N - FC), substitution: `B = 2 × (${fmtNum(V)} − ${fmtNum(N)} − ${fmtNum(FC)})` }),
      },
    },
  },
  {
    id: 'bond-order',
    name: 'Molecular Orbital Bond Order',
    category: 'Bonding & Molecular',
    equationDisplay: 'BO = (n_b − n_a) / 2',
    summary: 'Predicts bond stability and multiplicity from bonding vs antibonding electrons.',
    variables: [
      { key: 'BO', symbol: 'BO', name: 'Bond Order', defaultUnit: 'bonds', placeholder: 'e.g. 2.5' },
      { key: 'nb', symbol: 'n_b', name: 'Bonding Electrons', defaultUnit: 'e⁻', placeholder: 'e.g. 8' },
      { key: 'na', symbol: 'n_a', name: 'Antibonding Electrons', defaultUnit: 'e⁻', placeholder: 'e.g. 3' },
    ],
    derivations: {
      BO: {
        targetEquation: 'BO = (n_b − n_a) / 2',
        steps: ['Subtract antibonding electrons from bonding electrons and divide by 2.'],
        solve: ({ nb, na }) => ({ value: (nb - na) / 2, substitution: `BO = (${fmtNum(nb)} − ${fmtNum(na)}) / 2` }),
      },
      nb: {
        targetEquation: 'n_b = 2·BO + n_a',
        steps: ['Multiply by 2: 2·BO = n_b − n_a', 'Add n_a: n_b = 2·BO + n_a'],
        solve: ({ BO, na }) => ({ value: 2 * BO + na, substitution: `n_b = 2(${fmtNum(BO)}) + ${fmtNum(na)}` }),
      },
      na: {
        targetEquation: 'n_a = n_b − 2·BO',
        steps: ['Multiply by 2: 2·BO = n_b − n_a', 'Rearrange: n_a = n_b − 2·BO'],
        solve: ({ nb, BO }) => ({ value: nb - 2 * BO, substitution: `n_a = ${fmtNum(nb)} − 2(${fmtNum(BO)})` }),
      },
    },
  },

  // 5. STATES OF MATTER & GAS LAWS
  {
    id: 'ideal-gas-law',
    name: 'Ideal Gas Law',
    category: 'States of Matter & Gas Laws',
    equationDisplay: 'PV = nRT',
    summary: 'Fundamental equation of state linking pressure, volume, moles, and absolute temperature.',
    constantsNote: 'R = 0.082057 L·atm/(mol·K)',
    variables: [
      { key: 'P', symbol: 'P', name: 'Pressure', defaultUnit: 'atm', units: PRESSURE_ATM_UNITS, placeholder: 'e.g. 1.0' },
      { key: 'V', symbol: 'V', name: 'Volume', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 22.4' },
      { key: 'n', symbol: 'n', name: 'Moles of Gas', defaultUnit: 'mol', placeholder: 'e.g. 1.0' },
      { key: 'T', symbol: 'T', name: 'Temperature', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 273.15' },
    ],
    derivations: {
      P: {
        targetEquation: 'P = (nRT) / V',
        steps: ['Start with PV = nRT', 'Divide both sides by V: P = nRT / V'],
        solve: ({ n, T, V }) => ({ value: (n * R_GAS_L_ATM * T) / V, substitution: `P = (${fmtNum(n)} × 0.08206 × ${fmtNum(T)}) / ${fmtNum(V)}` }),
      },
      V: {
        targetEquation: 'V = (nRT) / P',
        steps: ['Start with PV = nRT', 'Divide both sides by P: V = nRT / P'],
        solve: ({ n, T, P }) => ({ value: (n * R_GAS_L_ATM * T) / P, substitution: `V = (${fmtNum(n)} × 0.08206 × ${fmtNum(T)}) / ${fmtNum(P)}` }),
      },
      n: {
        targetEquation: 'n = (PV) / (RT)',
        steps: ['Start with PV = nRT', 'Divide both sides by RT: n = PV / (RT)'],
        solve: ({ P, V, T }) => ({ value: (P * V) / (R_GAS_L_ATM * T), substitution: `n = (${fmtNum(P)} × ${fmtNum(V)}) / (0.08206 × ${fmtNum(T)})` }),
      },
      T: {
        targetEquation: 'T = (PV) / (nR)',
        steps: ['Start with PV = nRT', 'Divide both sides by nR: T = PV / (nR)'],
        solve: ({ P, V, n }) => ({ value: (P * V) / (n * R_GAS_L_ATM), substitution: `T = (${fmtNum(P)} × ${fmtNum(V)}) / (${fmtNum(n)} × 0.08206)` }),
      },
    },
  },
  {
    id: 'combined-gas-law',
    name: 'Combined Gas Law',
    category: 'States of Matter & Gas Laws',
    equationDisplay: '(P₁V₁)/T₁ = (P₂V₂)/T₂',
    summary: 'Relates pressure, volume, and Kelvin temperature for a fixed amount of gas.',
    variables: [
      { key: 'P1', symbol: 'P₁', name: 'Initial Pressure', defaultUnit: 'atm', units: PRESSURE_ATM_UNITS, placeholder: 'e.g. 1' },
      { key: 'V1', symbol: 'V₁', name: 'Initial Volume', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 4' },
      { key: 'T1', symbol: 'T₁', name: 'Initial Temp', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 300' },
      { key: 'P2', symbol: 'P₂', name: 'Final Pressure', defaultUnit: 'atm', units: PRESSURE_ATM_UNITS, placeholder: 'e.g. 2' },
      { key: 'V2', symbol: 'V₂', name: 'Final Volume', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 2.5' },
      { key: 'T2', symbol: 'T₂', name: 'Final Temp', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 375' },
    ],
    derivations: {
      P1: {
        targetEquation: 'P₁ = (P₂V₂T₁) / (V₁T₂)',
        steps: ['Cross-multiply: P₁V₁T₂ = P₂V₂T₁', 'Divide by V₁T₂: P₁ = (P₂V₂T₁)/(V₁T₂)'],
        solve: ({ P2, V2, T1, V1, T2 }) => ({ value: (P2 * V2 * T1) / (V1 * T2), substitution: `P₁ = (${fmtNum(P2)}×${fmtNum(V2)}×${fmtNum(T1)}) / (${fmtNum(V1)}×${fmtNum(T2)})` }),
      },
      V1: {
        targetEquation: 'V₁ = (P₂V₂T₁) / (P₁T₂)',
        steps: ['Cross-multiply: P₁V₁T₂ = P₂V₂T₁', 'Divide by P₁T₂: V₁ = (P₂V₂T₁)/(P₁T₂)'],
        solve: ({ P2, V2, T1, P1, T2 }) => ({ value: (P2 * V2 * T1) / (P1 * T2), substitution: `V₁ = (${fmtNum(P2)}×${fmtNum(V2)}×${fmtNum(T1)}) / (${fmtNum(P1)}×${fmtNum(T2)})` }),
      },
      T1: {
        targetEquation: 'T₁ = (P₁V₁T₂) / (P₂V₂)',
        steps: ['Cross-multiply: P₁V₁T₂ = P₂V₂T₁', 'Divide by P₂V₂: T₁ = (P₁V₁T₂)/(P₂V₂)'],
        solve: ({ P1, V1, T2, P2, V2 }) => ({ value: (P1 * V1 * T2) / (P2 * V2), substitution: `T₁ = (${fmtNum(P1)}×${fmtNum(V1)}×${fmtNum(T2)}) / (${fmtNum(P2)}×${fmtNum(V2)})` }),
      },
      P2: {
        targetEquation: 'P₂ = (P₁V₁T₂) / (V₂T₁)',
        steps: ['Cross-multiply: P₁V₁T₂ = P₂V₂T₁', 'Divide by V₂T₁: P₂ = (P₁V₁T₂)/(V₂T₁)'],
        solve: ({ P1, V1, T2, V2, T1 }) => ({ value: (P1 * V1 * T2) / (V2 * T1), substitution: `P₂ = (${fmtNum(P1)}×${fmtNum(V1)}×${fmtNum(T2)}) / (${fmtNum(V2)}×${fmtNum(T1)})` }),
      },
      V2: {
        targetEquation: 'V₂ = (P₁V₁T₂) / (P₂T₁)',
        steps: ['Cross-multiply: P₁V₁T₂ = P₂V₂T₁', 'Divide by P₂T₁: V₂ = (P₁V₁T₂)/(P₂T₁)'],
        solve: ({ P1, V1, T2, P2, T1 }) => ({ value: (P1 * V1 * T2) / (P2 * T1), substitution: `V₂ = (${fmtNum(P1)}×${fmtNum(V1)}×${fmtNum(T2)}) / (${fmtNum(P2)}×${fmtNum(T1)})` }),
      },
      T2: {
        targetEquation: 'T₂ = (P₂V₂T₁) / (P₁V₁)',
        steps: ['Cross-multiply: P₁V₁T₂ = P₂V₂T₁', 'Divide by P₁V₁: T₂ = (P₂V₂T₁)/(P₁V₁)'],
        solve: ({ P2, V2, T1, P1, V1 }) => ({ value: (P2 * V2 * T1) / (P1 * V1), substitution: `T₂ = (${fmtNum(P2)}×${fmtNum(V2)}×${fmtNum(T1)}) / (${fmtNum(P1)}×${fmtNum(V1)})` }),
      },
    },
  },
  {
    id: 'gas-density',
    name: 'Ideal Gas Density & Molar Mass',
    category: 'States of Matter & Gas Laws',
    equationDisplay: 'ρ = (P × M) / (R × T)',
    summary: 'Derived from PV = nRT using n = m/M and ρ = m/V.',
    constantsNote: 'R = 0.082057 L·atm/(mol·K)',
    variables: [
      { key: 'rho', symbol: 'ρ', name: 'Gas Density', defaultUnit: 'g/L', placeholder: 'e.g. 1.25' },
      { key: 'P', symbol: 'P', name: 'Pressure', defaultUnit: 'atm', units: PRESSURE_ATM_UNITS, placeholder: 'e.g. 1' },
      { key: 'M', symbol: 'M', name: 'Molar Mass', defaultUnit: 'g/mol', placeholder: 'e.g. 28.01' },
      { key: 'T', symbol: 'T', name: 'Temperature', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 273.15' },
    ],
    derivations: {
      rho: {
        targetEquation: 'ρ = (PM) / (RT)',
        steps: ['Substitute n = m/M into PV = nRT → PV = (m/M)RT', 'Rearrange m/V = ρ = PM / (RT)'],
        solve: ({ P, M, T }) => ({ value: (P * M) / (R_GAS_L_ATM * T), substitution: `ρ = (${fmtNum(P)}×${fmtNum(M)}) / (0.08206×${fmtNum(T)})` }),
      },
      M: {
        targetEquation: 'M = (ρRT) / P',
        steps: ['Start with ρ = PM/(RT)', 'Multiply by RT and divide by P: M = ρRT / P'],
        solve: ({ rho, T, P }) => ({ value: (rho * R_GAS_L_ATM * T) / P, substitution: `M = (${fmtNum(rho)}×0.08206×${fmtNum(T)}) / ${fmtNum(P)}` }),
      },
      P: {
        targetEquation: 'P = (ρRT) / M',
        steps: ['Start with ρ = PM/(RT)', 'Multiply by RT and divide by M: P = ρRT / M'],
        solve: ({ rho, T, M }) => ({ value: (rho * R_GAS_L_ATM * T) / M, substitution: `P = (${fmtNum(rho)}×0.08206×${fmtNum(T)}) / ${fmtNum(M)}` }),
      },
      T: {
        targetEquation: 'T = (PM) / (ρR)',
        steps: ['Start with ρ = PM/(RT)', 'Swap T and ρ: T = PM / (ρR)'],
        solve: ({ P, M, rho }) => ({ value: (P * M) / (rho * R_GAS_L_ATM), substitution: `T = (${fmtNum(P)}×${fmtNum(M)}) / (${fmtNum(rho)}×0.08206)` }),
      },
    },
  },
  {
    id: 'graham-effusion',
    name: "Graham's Law of Effusion",
    category: 'States of Matter & Gas Laws',
    equationDisplay: 'r₁ / r₂ = √(M₂ / M₁)',
    summary: 'Effusion rate of a gas is inversely proportional to the square root of its molar mass.',
    variables: [
      { key: 'r1', symbol: 'r₁', name: 'Rate of Gas 1', defaultUnit: 'mol/s', placeholder: 'e.g. 4' },
      { key: 'r2', symbol: 'r₂', name: 'Rate of Gas 2', defaultUnit: 'mol/s', placeholder: 'e.g. 1' },
      { key: 'M1', symbol: 'M₁', name: 'Molar Mass 1', defaultUnit: 'g/mol', placeholder: 'e.g. 2.016' },
      { key: 'M2', symbol: 'M₂', name: 'Molar Mass 2', defaultUnit: 'g/mol', placeholder: 'e.g. 32.0' },
    ],
    derivations: {
      r1: {
        targetEquation: 'r₁ = r₂ × √(M₂ / M₁)',
        steps: ['Multiply both sides by r₂: r₁ = r₂ × √(M₂ / M₁)'],
        solve: ({ r2, M2, M1 }) => ({ value: r2 * Math.sqrt(M2 / M1), substitution: `r₁ = ${fmtNum(r2)} × √(${fmtNum(M2)}/${fmtNum(M1)})` }),
      },
      r2: {
        targetEquation: 'r₂ = r₁ × √(M₁ / M₂)',
        steps: ['Invert ratio: r₂/r₁ = √(M₁/M₂)', 'Multiply by r₁: r₂ = r₁ × √(M₁/M₂)'],
        solve: ({ r1, M1, M2 }) => ({ value: r1 * Math.sqrt(M1 / M2), substitution: `r₂ = ${fmtNum(r1)} × √(${fmtNum(M1)}/${fmtNum(M2)})` }),
      },
      M1: {
        targetEquation: 'M₁ = M₂ × (r₂ / r₁)²',
        steps: ['Square both sides: (r₁/r₂)² = M₂/M₁', 'Solve for M₁: M₁ = M₂ × (r₂/r₁)²'],
        solve: ({ M2, r2, r1 }) => ({ value: M2 * Math.pow(r2 / r1, 2), substitution: `M₁ = ${fmtNum(M2)} × (${fmtNum(r2)}/${fmtNum(r1)})²` }),
      },
      M2: {
        targetEquation: 'M₂ = M₁ × (r₁ / r₂)²',
        steps: ['Square both sides: (r₁/r₂)² = M₂/M₁', 'Multiply by M₁: M₂ = M₁ × (r₁/r₂)²'],
        solve: ({ M1, r1, r2 }) => ({ value: M1 * Math.pow(r1 / r2, 2), substitution: `M₂ = ${fmtNum(M1)} × (${fmtNum(r1)}/${fmtNum(r2)})²` }),
      },
    },
  },
  {
    id: 'osmotic-pressure',
    name: 'Osmotic Pressure',
    category: 'States of Matter & Gas Laws',
    equationDisplay: 'Π = i × M × R × T',
    summary: 'Colligative pressure required to prevent solvent flow across a semipermeable membrane.',
    constantsNote: 'R = 0.082057 L·atm/(mol·K)',
    variables: [
      { key: 'Pi', symbol: 'Π', name: 'Osmotic Pressure', defaultUnit: 'atm', units: PRESSURE_ATM_UNITS, placeholder: 'e.g. 2.45' },
      { key: 'i', symbol: 'i', name: "van 't Hoff Factor", defaultUnit: 'ions', placeholder: 'e.g. 1' },
      { key: 'M', symbol: 'M', name: 'Molarity', defaultUnit: 'mol/L', placeholder: 'e.g. 0.1' },
      { key: 'T', symbol: 'T', name: 'Temperature', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 298.15' },
    ],
    derivations: {
      Pi: {
        targetEquation: 'Π = iMRT',
        steps: ['Multiply van ’t Hoff factor i, molarity M, R, and Kelvin temperature T.'],
        solve: ({ i, M, T }) => ({ value: i * M * R_GAS_L_ATM * T, substitution: `Π = ${fmtNum(i)}×${fmtNum(M)}×0.08206×${fmtNum(T)}` }),
      },
      i: {
        targetEquation: 'i = Π / (MRT)',
        steps: ['Divide Π by (MRT): i = Π / (MRT)'],
        solve: ({ Pi, M, T }) => ({ value: Pi / (M * R_GAS_L_ATM * T), substitution: `i = ${fmtNum(Pi)} / (${fmtNum(M)}×0.08206×${fmtNum(T)})` }),
      },
      M: {
        targetEquation: 'M = Π / (iRT)',
        steps: ['Divide Π by (iRT): M = Π / (iRT)'],
        solve: ({ Pi, i, T }) => ({ value: Pi / (i * R_GAS_L_ATM * T), substitution: `M = ${fmtNum(Pi)} / (${fmtNum(i)}×0.08206×${fmtNum(T)})` }),
      },
      T: {
        targetEquation: 'T = Π / (iMR)',
        steps: ['Divide Π by (iMR): T = Π / (iMR)'],
        solve: ({ Pi, i, M }) => ({ value: Pi / (i * M * R_GAS_L_ATM), substitution: `T = ${fmtNum(Pi)} / (${fmtNum(i)}×${fmtNum(M)}×0.08206)` }),
      },
    },
  },

  // 6. THERMOCHEMISTRY & ENERGY
  {
    id: 'specific-heat',
    name: 'Calorimetry Heat Transfer',
    category: 'Thermochemistry & Energy',
    equationDisplay: 'q = m × c × ΔT',
    summary: 'Thermal energy absorbed or released during temperature change without phase change.',
    variables: [
      { key: 'q', symbol: 'q', name: 'Heat Energy', defaultUnit: 'J', units: ENERGY_J_UNITS, placeholder: 'e.g. 4184' },
      { key: 'm', symbol: 'm', name: 'Mass', defaultUnit: 'g', units: MASS_G_UNITS, placeholder: 'e.g. 100' },
      { key: 'c', symbol: 'c', name: 'Specific Heat Capacity', defaultUnit: 'J/(g·K)', placeholder: 'e.g. 4.184' },
      { key: 'dT', symbol: 'ΔT', name: 'Temp Change (T_f − T_i)', defaultUnit: 'K (or °C)', placeholder: 'e.g. 10' },
    ],
    derivations: {
      q: {
        targetEquation: 'q = m × c × ΔT',
        steps: ['Multiply sample mass m, specific heat capacity c, and ΔT.'],
        solve: ({ m, c, dT }) => ({ value: m * c * dT, substitution: `q = ${fmtNum(m)} × ${fmtNum(c)} × ${fmtNum(dT)}` }),
      },
      m: {
        targetEquation: 'm = q / (c × ΔT)',
        steps: ['Divide both sides by (c × ΔT): m = q / (cΔT)'],
        solve: ({ q, c, dT }) => ({ value: q / (c * dT), substitution: `m = ${fmtNum(q)} / (${fmtNum(c)} × ${fmtNum(dT)})` }),
      },
      c: {
        targetEquation: 'c = q / (m × ΔT)',
        steps: ['Divide both sides by (m × ΔT): c = q / (mΔT)'],
        solve: ({ q, m, dT }) => ({ value: q / (m * dT), substitution: `c = ${fmtNum(q)} / (${fmtNum(m)} × ${fmtNum(dT)})` }),
      },
      dT: {
        targetEquation: 'ΔT = q / (m × c)',
        steps: ['Divide both sides by (m × c): ΔT = q / (mc)'],
        solve: ({ q, m, c }) => ({ value: q / (m * c), substitution: `ΔT = ${fmtNum(q)} / (${fmtNum(m)} × ${fmtNum(c)})` }),
      },
    },
  },
  {
    id: 'gibbs-free-energy',
    name: 'Gibbs Free Energy',
    category: 'Thermochemistry & Energy',
    equationDisplay: 'ΔG = ΔH − TΔS',
    summary: 'Determines reaction spontaneity (ΔG < 0 spontaneous) from enthalpy and entropy.',
    variables: [
      { key: 'dG', symbol: 'ΔG', name: 'Gibbs Free Energy', defaultUnit: 'J/mol', units: ENERGY_J_UNITS, placeholder: 'e.g. -25000' },
      { key: 'dH', symbol: 'ΔH', name: 'Enthalpy Change', defaultUnit: 'J/mol', units: ENERGY_J_UNITS, placeholder: 'e.g. -40000' },
      { key: 'T', symbol: 'T', name: 'Temperature', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 298.15' },
      { key: 'dS', symbol: 'ΔS', name: 'Entropy Change', defaultUnit: 'J/(mol·K)', placeholder: 'e.g. -50.3' },
    ],
    derivations: {
      dG: {
        targetEquation: 'ΔG = ΔH − TΔS',
        steps: ['Compute TΔS in consistent energy units (J), then subtract from ΔH.'],
        solve: ({ dH, T, dS }) => ({ value: dH - T * dS, substitution: `ΔG = ${fmtNum(dH)} − (${fmtNum(T)} × ${fmtNum(dS)})` }),
      },
      dH: {
        targetEquation: 'ΔH = ΔG + TΔS',
        steps: ['Add TΔS to both sides: ΔH = ΔG + TΔS'],
        solve: ({ dG, T, dS }) => ({ value: dG + T * dS, substitution: `ΔH = ${fmtNum(dG)} + (${fmtNum(T)} × ${fmtNum(dS)})` }),
      },
      T: {
        targetEquation: 'T = (ΔH − ΔG) / ΔS',
        steps: ['Rearrange TΔS = ΔH − ΔG', 'Divide by ΔS: T = (ΔH − ΔG) / ΔS'],
        solve: ({ dH, dG, dS }) => ({ value: (dH - dG) / dS, substitution: `T = (${fmtNum(dH)} − ${fmtNum(dG)}) / ${fmtNum(dS)}` }),
      },
      dS: {
        targetEquation: 'ΔS = (ΔH − ΔG) / T',
        steps: ['Rearrange TΔS = ΔH − ΔG', 'Divide by T: ΔS = (ΔH − ΔG) / T'],
        solve: ({ dH, dG, T }) => ({ value: (dH - dG) / T, substitution: `ΔS = (${fmtNum(dH)} − ${fmtNum(dG)}) / ${fmtNum(T)}` }),
      },
    },
  },
  {
    id: 'pv-work',
    name: 'Pressure-Volume Gas Work',
    category: 'Thermochemistry & Energy',
    equationDisplay: 'w = −P_ext × ΔV',
    summary: 'Mechanical work done during expansion or compression against constant external pressure (1 L·atm = 101.325 J).',
    variables: [
      { key: 'w', symbol: 'w', name: 'Work (in J)', defaultUnit: 'J', units: ENERGY_J_UNITS, placeholder: 'e.g. -202.65' },
      { key: 'P', symbol: 'P_ext', name: 'External Pressure', defaultUnit: 'atm', units: PRESSURE_ATM_UNITS, placeholder: 'e.g. 1.0' },
      { key: 'dV', symbol: 'ΔV', name: 'Volume Change', defaultUnit: 'L', units: VOL_L_UNITS, placeholder: 'e.g. 2.0' },
    ],
    derivations: {
      w: {
        targetEquation: 'w = −P_ext × ΔV × 101.325 J/(L·atm)',
        steps: ['Multiply −P_ext (atm) by ΔV (L) and convert L·atm to Joules (×101.325).'],
        solve: ({ P, dV }) => ({ value: -P * dV * 101.325, substitution: `w = −${fmtNum(P)} × ${fmtNum(dV)} × 101.325` }),
      },
      P: {
        targetEquation: 'P_ext = −w / (ΔV × 101.325)',
        steps: ['Convert w from Joules to L·atm (÷101.325), then divide by −ΔV.'],
        solve: ({ w, dV }) => ({ value: -w / (dV * 101.325), substitution: `P_ext = −${fmtNum(w)} / (${fmtNum(dV)} × 101.325)` }),
      },
      dV: {
        targetEquation: 'ΔV = −w / (P_ext × 101.325)',
        steps: ['Convert w from Joules to L·atm (÷101.325), then divide by −P_ext.'],
        solve: ({ w, P }) => ({ value: -w / (P * 101.325), substitution: `ΔV = −${fmtNum(w)} / (${fmtNum(P)} × 101.325)` }),
      },
    },
  },

  // 7. EQUILIBRIUM, ACIDS & BASES
  {
    id: 'kp-kc-relation',
    name: 'Equilibrium Kp and Kc Relation',
    category: 'Equilibrium, Acids & Bases',
    equationDisplay: 'K_p = K_c × (RT)^Δn',
    summary: 'Converts concentration equilibrium constant Kc to partial pressure constant Kp.',
    constantsNote: 'R = 0.082057 L·atm/(mol·K)',
    variables: [
      { key: 'Kp', symbol: 'K_p', name: 'Pressure Constant', defaultUnit: 'unitless', placeholder: 'e.g. 0.041' },
      { key: 'Kc', symbol: 'K_c', name: 'Concentration Constant', defaultUnit: 'unitless', placeholder: 'e.g. 1.0' },
      { key: 'T', symbol: 'T', name: 'Temperature', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 298.15' },
      { key: 'dn', symbol: 'Δn', name: 'Gas Moles Change (prod−react)', defaultUnit: 'mol', placeholder: 'e.g. -1' },
    ],
    derivations: {
      Kp: {
        targetEquation: 'K_p = K_c × (RT)^Δn',
        steps: ['Evaluate (0.08206 × T)^Δn and multiply by K_c.'],
        solve: ({ Kc, T, dn }) => ({ value: Kc * Math.pow(R_GAS_L_ATM * T, dn), substitution: `K_p = ${fmtNum(Kc)} × (0.08206×${fmtNum(T)})^(${fmtNum(dn)})` }),
      },
      Kc: {
        targetEquation: 'K_c = K_p / (RT)^Δn',
        steps: ['Divide K_p by (RT)^Δn to isolate K_c.'],
        solve: ({ Kp, T, dn }) => ({ value: Kp / Math.pow(R_GAS_L_ATM * T, dn), substitution: `K_c = ${fmtNum(Kp)} / (0.08206×${fmtNum(T)})^(${fmtNum(dn)})` }),
      },
      dn: {
        targetEquation: 'Δn = ln(K_p / K_c) / ln(RT)',
        steps: ['Divide by K_c: K_p/K_c = (RT)^Δn', 'Take natural log of both sides and divide by ln(RT).'],
        solve: ({ Kp, Kc, T }) => ({ value: Math.log(Kp / Kc) / Math.log(R_GAS_L_ATM * T), substitution: `Δn = ln(${fmtNum(Kp)}/${fmtNum(Kc)}) / ln(0.08206×${fmtNum(T)})` }),
      },
      T: {
        targetEquation: 'T = (K_p / K_c)^(1/Δn) / R',
        steps: ['Raise (K_p/K_c) to power (1/Δn) = RT', 'Divide by R: T = (K_p/K_c)^(1/Δn) / R'],
        solve: ({ Kp, Kc, dn }) => ({ value: Math.pow(Kp / Kc, 1 / dn) / R_GAS_L_ATM, substitution: `T = (${fmtNum(Kp)}/${fmtNum(Kc)})^(1/${fmtNum(dn)}) / 0.08206` }),
      },
    },
  },
  {
    id: 'gibbs-equilibrium',
    name: 'Standard Gibbs & Equilibrium K',
    category: 'Equilibrium, Acids & Bases',
    equationDisplay: 'ΔG° = −R × T × ln(K)',
    summary: 'Connects thermodynamic favorability directly to the equilibrium constant K.',
    constantsNote: 'R = 8.31446 J/(mol·K)',
    variables: [
      { key: 'dG', symbol: 'ΔG°', name: 'Standard Free Energy', defaultUnit: 'J/mol', units: ENERGY_J_UNITS, placeholder: 'e.g. -5708' },
      { key: 'T', symbol: 'T', name: 'Temperature', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 298.15' },
      { key: 'K', symbol: 'K', name: 'Equilibrium Constant', defaultUnit: 'unitless', placeholder: 'e.g. 10' },
    ],
    derivations: {
      dG: {
        targetEquation: 'ΔG° = −RT ln(K)',
        steps: ['Take natural log of K and multiply by −8.3145 × T.'],
        solve: ({ T, K }) => ({ value: -R_GAS_J * T * Math.log(K), substitution: `ΔG° = −8.3145 × ${fmtNum(T)} × ln(${fmtNum(K)})` }),
      },
      K: {
        targetEquation: 'K = exp(−ΔG° / (RT))',
        steps: ['Divide by −RT: ln(K) = −ΔG°/(RT)', 'Exponentiate base e: K = e^(−ΔG°/(RT))'],
        solve: ({ dG, T }) => ({ value: Math.exp(-dG / (R_GAS_J * T)), substitution: `K = exp(−${fmtNum(dG)} / (8.3145×${fmtNum(T)}))` }),
      },
      T: {
        targetEquation: 'T = −ΔG° / (R × ln(K))',
        steps: ['Divide ΔG° by −R ln(K): T = −ΔG° / (R ln K)'],
        solve: ({ dG, K }) => ({ value: -dG / (R_GAS_J * Math.log(K)), substitution: `T = −${fmtNum(dG)} / (8.3145 × ln(${fmtNum(K)}))` }),
      },
    },
  },
  {
    id: 'ph-hydronium',
    name: 'pH & Hydronium Concentration',
    category: 'Equilibrium, Acids & Bases',
    equationDisplay: 'pH = −log₁₀[H⁺]',
    summary: 'Logarithmic acidity scale mapping [H⁺] molarity to pH.',
    variables: [
      { key: 'pH', symbol: 'pH', name: 'pH Value', defaultUnit: 'pH', placeholder: 'e.g. 3.0' },
      { key: 'H', symbol: '[H⁺]', name: 'Hydronium Molarity', defaultUnit: 'mol/L', placeholder: 'e.g. 0.001' },
    ],
    derivations: {
      pH: {
        targetEquation: 'pH = −log₁₀[H⁺]',
        steps: ['Take base-10 logarithm of [H⁺] and negate the result.'],
        solve: ({ H }) => ({ value: -Math.log10(H), substitution: `pH = −log₁₀(${fmtNum(H)})` }),
      },
      H: {
        targetEquation: '[H⁺] = 10^(−pH)',
        steps: ['Negate pH: log₁₀[H⁺] = −pH', 'Raise 10 to power −pH: [H⁺] = 10^(−pH)'],
        solve: ({ pH }) => ({ value: Math.pow(10, -pH), substitution: `[H⁺] = 10^(−${fmtNum(pH)})` }),
      },
    },
  },
  {
    id: 'henderson-hasselbalch',
    name: 'Henderson-Hasselbalch Buffer Equation',
    category: 'Equilibrium, Acids & Bases',
    equationDisplay: 'pH = pKₐ + log₁₀([A⁻] / [HA])',
    summary: 'Calculates buffer pH from acid dissociation pKa and conjugate base-to-acid ratio.',
    variables: [
      { key: 'pH', symbol: 'pH', name: 'Buffer pH', defaultUnit: 'pH', placeholder: 'e.g. 4.74' },
      { key: 'pKa', symbol: 'pKₐ', name: 'Acid pKa', defaultUnit: 'pKa', placeholder: 'e.g. 4.74' },
      { key: 'A', symbol: '[A⁻]', name: 'Conjugate Base', defaultUnit: 'mol/L', placeholder: 'e.g. 0.2' },
      { key: 'HA', symbol: '[HA]', name: 'Weak Acid', defaultUnit: 'mol/L', placeholder: 'e.g. 0.2' },
    ],
    derivations: {
      pH: {
        targetEquation: 'pH = pKₐ + log₁₀([A⁻]/[HA])',
        steps: ['Compute ratio [A⁻]/[HA], take log₁₀, and add to pKₐ.'],
        solve: ({ pKa, A, HA }) => ({ value: pKa + Math.log10(A / HA), substitution: `pH = ${fmtNum(pKa)} + log₁₀(${fmtNum(A)}/${fmtNum(HA)})` }),
      },
      pKa: {
        targetEquation: 'pKₐ = pH − log₁₀([A⁻]/[HA])',
        steps: ['Subtract log₁₀([A⁻]/[HA]) from both sides.'],
        solve: ({ pH, A, HA }) => ({ value: pH - Math.log10(A / HA), substitution: `pKₐ = ${fmtNum(pH)} − log₁₀(${fmtNum(A)}/${fmtNum(HA)})` }),
      },
      A: {
        targetEquation: '[A⁻] = [HA] × 10^(pH − pKₐ)',
        steps: ['Isolate log₁₀([A⁻]/[HA]) = pH − pKₐ', 'Raise 10 to power (pH − pKₐ) and multiply by [HA].'],
        solve: ({ HA, pH, pKa }) => ({ value: HA * Math.pow(10, pH - pKa), substitution: `[A⁻] = ${fmtNum(HA)} × 10^(${fmtNum(pH)} − ${fmtNum(pKa)})` }),
      },
      HA: {
        targetEquation: '[HA] = [A⁻] / 10^(pH − pKₐ)',
        steps: ['From [A⁻]/[HA] = 10^(pH − pKₐ)', 'Solve for [HA] = [A⁻] / 10^(pH − pKₐ).'],
        solve: ({ A, pH, pKa }) => ({ value: A / Math.pow(10, pH - pKa), substitution: `[HA] = ${fmtNum(A)} / 10^(${fmtNum(pH)} − ${fmtNum(pKa)})` }),
      },
    },
  },

  // 8. ELECTROCHEMISTRY
  {
    id: 'cell-potential',
    name: 'Standard Cell Potential',
    category: 'Electrochemistry',
    equationDisplay: 'E°_cell = E°_cath − E°_an',
    summary: 'Standard galvanic voltage difference between reduction (cathode) and oxidation (anode).',
    variables: [
      { key: 'Ecell', symbol: 'E°_cell', name: 'Cell Potential', defaultUnit: 'V', placeholder: 'e.g. 1.10' },
      { key: 'Ecath', symbol: 'E°_cath', name: 'Cathode Reduction Potential', defaultUnit: 'V', placeholder: 'e.g. 0.34' },
      { key: 'Ean', symbol: 'E°_an', name: 'Anode Reduction Potential', defaultUnit: 'V', placeholder: 'e.g. -0.76' },
    ],
    derivations: {
      Ecell: {
        targetEquation: 'E°_cell = E°_cath − E°_an',
        steps: ['Subtract standard reduction potential of anode from cathode.'],
        solve: ({ Ecath, Ean }) => ({ value: Ecath - Ean, substitution: `E°_cell = ${fmtNum(Ecath)} − (${fmtNum(Ean)})` }),
      },
      Ecath: {
        targetEquation: 'E°_cath = E°_cell + E°_an',
        steps: ['Add E°_an to both sides: E°_cath = E°_cell + E°_an'],
        solve: ({ Ecell, Ean }) => ({ value: Ecell + Ean, substitution: `E°_cath = ${fmtNum(Ecell)} + (${fmtNum(Ean)})` }),
      },
      Ean: {
        targetEquation: 'E°_an = E°_cath − E°_cell',
        steps: ['Rearrange E°_cell = E°_cath − E°_an to isolate E°_an.'],
        solve: ({ Ecath, Ecell }) => ({ value: Ecath - Ecell, substitution: `E°_an = ${fmtNum(Ecath)} − ${fmtNum(Ecell)}` }),
      },
    },
  },
  {
    id: 'nernst-equation',
    name: 'Nernst Equation',
    category: 'Electrochemistry',
    equationDisplay: 'E = E° − (RT / nF) ln(Q)',
    summary: 'Calculates non-standard electrochemical cell voltage at any reaction quotient Q.',
    constantsNote: 'R = 8.31446 J/(mol·K), F = 96485.3 C/mol',
    variables: [
      { key: 'E', symbol: 'E', name: 'Cell Potential', defaultUnit: 'V', placeholder: 'e.g. 1.07' },
      { key: 'E0', symbol: 'E°', name: 'Standard Potential', defaultUnit: 'V', placeholder: 'e.g. 1.10' },
      { key: 'T', symbol: 'T', name: 'Temperature', defaultUnit: 'K', units: TEMP_UNITS, placeholder: 'e.g. 298.15' },
      { key: 'n', symbol: 'n', name: 'Electrons Transferred', defaultUnit: 'mol e⁻', placeholder: 'e.g. 2' },
      { key: 'Q', symbol: 'Q', name: 'Reaction Quotient', defaultUnit: 'unitless', placeholder: 'e.g. 10' },
    ],
    derivations: {
      E: {
        targetEquation: 'E = E° − (RT / nF) ln(Q)',
        steps: ['Compute RT/(nF), multiply by ln(Q), and subtract from E°.'],
        solve: ({ E0, T, n, Q }) => ({
          value: E0 - ((R_GAS_J * T) / (n * FARADAY)) * Math.log(Q),
          substitution: `E = ${fmtNum(E0)} − (8.3145×${fmtNum(T)} / (${fmtNum(n)}×96485)) × ln(${fmtNum(Q)})`,
        }),
      },
      E0: {
        targetEquation: 'E° = E + (RT / nF) ln(Q)',
        steps: ['Add (RT/nF)ln(Q) to both sides: E° = E + (RT/nF)ln(Q)'],
        solve: ({ E, T, n, Q }) => ({
          value: E + ((R_GAS_J * T) / (n * FARADAY)) * Math.log(Q),
          substitution: `E° = ${fmtNum(E)} + (8.3145×${fmtNum(T)} / (${fmtNum(n)}×96485)) × ln(${fmtNum(Q)})`,
        }),
      },
      Q: {
        targetEquation: 'Q = exp( nF(E° − E) / (RT) )',
        steps: ['Rearrange (RT/nF)ln(Q) = E° − E', 'Isolate ln(Q) = nF(E° − E)/(RT) and exponentiate.'],
        solve: ({ E0, E, n, T }) => ({
          value: Math.exp((n * FARADAY * (E0 - E)) / (R_GAS_J * T)),
          substitution: `Q = exp(${fmtNum(n)}×96485×(${fmtNum(E0)}−${fmtNum(E)}) / (8.3145×${fmtNum(T)}))`,
        }),
      },
      n: {
        targetEquation: 'n = (RT ln(Q)) / (F(E° − E))',
        steps: ['From E° − E = (RT/nF)ln(Q)', 'Swap n and (E° − E): n = RT ln(Q) / (F(E° − E))'],
        solve: ({ T, Q, E0, E }) => ({
          value: (R_GAS_J * T * Math.log(Q)) / (FARADAY * (E0 - E)),
          substitution: `n = (8.3145×${fmtNum(T)}×ln(${fmtNum(Q)})) / (96485×(${fmtNum(E0)}−${fmtNum(E)}))`,
        }),
      },
      T: {
        targetEquation: 'T = nF(E° − E) / (R ln(Q))',
        steps: ['Multiply by nF and divide by R ln(Q) to isolate T.'],
        solve: ({ n, E0, E, Q }) => ({
          value: (n * FARADAY * (E0 - E)) / (R_GAS_J * Math.log(Q)),
          substitution: `T = ${fmtNum(n)}×96485×(${fmtNum(E0)}−${fmtNum(E)}) / (8.3145×ln(${fmtNum(Q)}))`,
        }),
      },
    },
  },
  {
    id: 'faraday-electrolysis',
    name: "Faraday's Law of Electrolysis",
    category: 'Electrochemistry',
    equationDisplay: 'm = (I × t × M) / (n × F)',
    summary: 'Mass deposited or liberated at an electrode under constant current I over time t.',
    constantsNote: 'F = 96485.3 C/mol',
    variables: [
      { key: 'm', symbol: 'm', name: 'Deposited Mass', defaultUnit: 'g', units: MASS_G_UNITS, placeholder: 'e.g. 3.177' },
      { key: 'I', symbol: 'I', name: 'Current', defaultUnit: 'A', placeholder: 'e.g. 5.0' },
      { key: 't', symbol: 't', name: 'Time', defaultUnit: 's', placeholder: 'e.g. 1930' },
      { key: 'M', symbol: 'M', name: 'Molar Mass', defaultUnit: 'g/mol', placeholder: 'e.g. 63.55' },
      { key: 'n', symbol: 'n', name: 'Valence Electrons', defaultUnit: 'mol e⁻', placeholder: 'e.g. 2' },
    ],
    derivations: {
      m: {
        targetEquation: 'm = (I × t × M) / (n × F)',
        steps: ['Compute total charge Q = I×t, moles e⁻ = Q/F, moles metal = (Q/F)/n, multiply by M.'],
        solve: ({ I, t, M, n }) => ({ value: (I * t * M) / (n * FARADAY), substitution: `m = (${fmtNum(I)}×${fmtNum(t)}×${fmtNum(M)}) / (${fmtNum(n)}×96485)` }),
      },
      I: {
        targetEquation: 'I = (m × n × F) / (t × M)',
        steps: ['Multiply by nF and divide by tM: I = mnF / (tM)'],
        solve: ({ m, n, t, M }) => ({ value: (m * n * FARADAY) / (t * M), substitution: `I = (${fmtNum(m)}×${fmtNum(n)}×96485) / (${fmtNum(t)}×${fmtNum(M)})` }),
      },
      t: {
        targetEquation: 't = (m × n × F) / (I × M)',
        steps: ['Multiply by nF and divide by IM: t = mnF / (IM)'],
        solve: ({ m, n, I, M }) => ({ value: (m * n * FARADAY) / (I * M), substitution: `t = (${fmtNum(m)}×${fmtNum(n)}×96485) / (${fmtNum(I)}×${fmtNum(M)})` }),
      },
      M: {
        targetEquation: 'M = (m × n × F) / (I × t)',
        steps: ['Multiply by nF and divide by It: M = mnF / (It)'],
        solve: ({ m, n, I, t }) => ({ value: (m * n * FARADAY) / (I * t), substitution: `M = (${fmtNum(m)}×${fmtNum(n)}×96485) / (${fmtNum(I)}×${fmtNum(t)})` }),
      },
      n: {
        targetEquation: 'n = (I × t × M) / (m × F)',
        steps: ['Swap m and n: n = ItM / (mF)'],
        solve: ({ I, t, M, m }) => ({ value: (I * t * M) / (m * FARADAY), substitution: `n = (${fmtNum(I)}×${fmtNum(t)}×${fmtNum(M)}) / (${fmtNum(m)}×96485)` }),
      },
    },
  },

  // 9. NUCLEAR CHEMISTRY
  {
    id: 'half-life-decay',
    name: 'Radioactive Half-Life Decay',
    category: 'Nuclear Chemistry',
    equationDisplay: 'N = N₀ × (1/2)^(t / t₁/₂)',
    summary: 'Remaining undecayed sample after elapsed time t with half-life t₁/₂.',
    variables: [
      { key: 'N', symbol: 'N', name: 'Remaining Amount', defaultUnit: 'g (or Bq)', placeholder: 'e.g. 12.5' },
      { key: 'N0', symbol: 'N₀', name: 'Initial Amount', defaultUnit: 'g (or Bq)', placeholder: 'e.g. 100' },
      { key: 't', symbol: 't', name: 'Elapsed Time', defaultUnit: 'time unit', placeholder: 'e.g. 24' },
      { key: 'th', symbol: 't₁/₂', name: 'Half-Life', defaultUnit: 'time unit', placeholder: 'e.g. 8' },
    ],
    derivations: {
      N: {
        targetEquation: 'N = N₀ × (1/2)^(t / t₁/₂)',
        steps: ['Compute number of half-lives n = t / t₁/₂, raise 0.5 to power n, multiply by N₀.'],
        solve: ({ N0, t, th }) => ({ value: N0 * Math.pow(0.5, t / th), substitution: `N = ${fmtNum(N0)} × (0.5)^(${fmtNum(t)}/${fmtNum(th)})` }),
      },
      N0: {
        targetEquation: 'N₀ = N × 2^(t / t₁/₂)',
        steps: ['Divide both sides by (1/2)^(t/t₁/₂), equivalent to multiplying by 2^(t/t₁/₂).'],
        solve: ({ N, t, th }) => ({ value: N * Math.pow(2, t / th), substitution: `N₀ = ${fmtNum(N)} × 2^(${fmtNum(t)}/${fmtNum(th)})` }),
      },
      t: {
        targetEquation: 't = t₁/₂ × log₂(N₀ / N)',
        steps: ['Isolate (0.5)^(t/t₁/₂) = N/N₀', 'Take log: t/t₁/₂ = ln(N₀/N)/ln(2)', 'Multiply by t₁/₂.'],
        solve: ({ th, N0, N }) => ({ value: th * (Math.log(N0 / N) / Math.LN2), substitution: `t = ${fmtNum(th)} × ln(${fmtNum(N0)}/${fmtNum(N)}) / ln(2)` }),
      },
      th: {
        targetEquation: 't₁/₂ = t / log₂(N₀ / N)',
        steps: ['From t/t₁/₂ = ln(N₀/N)/ln(2)', 'Solve for t₁/₂ = t × ln(2) / ln(N₀/N).'],
        solve: ({ t, N0, N }) => ({ value: t / (Math.log(N0 / N) / Math.LN2), substitution: `t₁/₂ = ${fmtNum(t)} × ln(2) / ln(${fmtNum(N0)}/${fmtNum(N)})` }),
      },
    },
  },
  {
    id: 'mass-energy-nuclear',
    name: 'Nuclear Binding Energy (E = Δmc²)',
    category: 'Nuclear Chemistry',
    equationDisplay: 'E = Δm × c²',
    summary: 'Converts nuclear mass defect Δm (in kg) into released binding energy.',
    constantsNote: 'c = 2.99792 × 10⁸ m/s',
    variables: [
      { key: 'E', symbol: 'E', name: 'Binding Energy', defaultUnit: 'J', units: ENERGY_J_UNITS, placeholder: 'e.g. 9e13' },
      { key: 'dm', symbol: 'Δm', name: 'Mass Defect', defaultUnit: 'kg', placeholder: 'e.g. 0.001' },
    ],
    derivations: {
      E: {
        targetEquation: 'E = Δm × c²',
        steps: ['Multiply mass defect Δm (kg) by c² = (2.9979×10⁸)² = 8.98755×10¹⁶ m²/s².'],
        solve: ({ dm }) => ({ value: dm * SPEED_LIGHT * SPEED_LIGHT, substitution: `E = ${fmtNum(dm)} × (2.9979×10⁸)²` }),
      },
      dm: {
        targetEquation: 'Δm = E / c²',
        steps: ['Divide energy E (J) by c²: Δm = E / c²'],
        solve: ({ E }) => ({ value: E / (SPEED_LIGHT * SPEED_LIGHT), substitution: `Δm = ${fmtNum(E)} / (2.9979×10⁸)²` }),
      },
    },
  },

  // 10. ORGANIC CHEMISTRY
  {
    id: 'ihd-unsaturation',
    name: 'Index of Hydrogen Deficiency (IHD)',
    category: 'Organic Chemistry',
    equationDisplay: 'IHD = (2C + 2 + N − X − H) / 2',
    summary: 'Counts total rings plus π-bonds directly from a molecular formula C_c H_h N_n X_x.',
    variables: [
      { key: 'IHD', symbol: 'IHD', name: 'Degree of Unsaturation', defaultUnit: 'rings+π', placeholder: 'e.g. 4' },
      { key: 'C', symbol: 'C', name: 'Carbon Atoms', defaultUnit: 'atoms', placeholder: 'e.g. 6' },
      { key: 'H', symbol: 'H', name: 'Hydrogen Atoms', defaultUnit: 'atoms', placeholder: 'e.g. 6' },
      { key: 'N', symbol: 'N', name: 'Nitrogen Atoms', defaultUnit: 'atoms', placeholder: 'e.g. 0' },
      { key: 'X', symbol: 'X', name: 'Halogen Atoms (F,Cl,Br,I)', defaultUnit: 'atoms', placeholder: 'e.g. 0' },
    ],
    derivations: {
      IHD: {
        targetEquation: 'IHD = (2C + 2 + N − X − H) / 2',
        steps: ['Compute saturated H count (2C+2+N−X), subtract actual H, divide by 2.'],
        solve: ({ C, H, N, X }) => ({ value: (2 * C + 2 + N - X - H) / 2, substitution: `IHD = (2(${fmtNum(C)}) + 2 + ${fmtNum(N)} − ${fmtNum(X)} − ${fmtNum(H)}) / 2` }),
      },
      H: {
        targetEquation: 'H = 2C + 2 + N − X − 2·IHD',
        steps: ['Multiply by 2: 2·IHD = 2C+2+N−X−H', 'Isolate H = 2C + 2 + N − X − 2·IHD'],
        solve: ({ C, N, X, IHD }) => ({ value: 2 * C + 2 + N - X - 2 * IHD, substitution: `H = 2(${fmtNum(C)}) + 2 + ${fmtNum(N)} − ${fmtNum(X)} − 2(${fmtNum(IHD)})` }),
      },
      C: {
        targetEquation: 'C = (2·IHD − 2 − N + X + H) / 2',
        steps: ['Multiply by 2 and isolate 2C: 2C = 2·IHD − 2 − N + X + H', 'Divide by 2.'],
        solve: ({ IHD, N, X, H }) => ({ value: (2 * IHD - 2 - N + X + H) / 2, substitution: `C = (2(${fmtNum(IHD)}) − 2 − ${fmtNum(N)} + ${fmtNum(X)} + ${fmtNum(H)}) / 2` }),
      },
      N: {
        targetEquation: 'N = 2·IHD − 2C − 2 + X + H',
        steps: ['Multiply by 2 and solve for N: N = 2·IHD − 2C − 2 + X + H'],
        solve: ({ IHD, C, X, H }) => ({ value: 2 * IHD - 2 * C - 2 + X + H, substitution: `N = 2(${fmtNum(IHD)}) − 2(${fmtNum(C)}) − 2 + ${fmtNum(X)} + ${fmtNum(H)}` }),
      },
      X: {
        targetEquation: 'X = 2C + 2 + N − H − 2·IHD',
        steps: ['Multiply by 2 and solve for X: X = 2C + 2 + N − H − 2·IHD'],
        solve: ({ C, N, H, IHD }) => ({ value: 2 * C + 2 + N - H - 2 * IHD, substitution: `X = 2(${fmtNum(C)}) + 2 + ${fmtNum(N)} − ${fmtNum(H)} − 2(${fmtNum(IHD)})` }),
      },
    },
  },
  {
    id: 'atom-economy',
    name: 'Green Chemistry Atom Economy',
    category: 'Organic Chemistry',
    equationDisplay: '%AE = (M_desired / M_reactants) × 100',
    summary: 'Measures what percentage of reactant mass ends up in the desired organic product.',
    variables: [
      { key: 'AE', symbol: '%AE', name: 'Atom Economy', defaultUnit: '%', placeholder: 'e.g. 76.5' },
      { key: 'Md', symbol: 'M_des', name: 'Molar Mass of Desired Product', defaultUnit: 'g/mol', placeholder: 'e.g. 88.11' },
      { key: 'Mr', symbol: 'M_react', name: 'Sum Molar Mass of Reactants', defaultUnit: 'g/mol', placeholder: 'e.g. 106.12' },
    ],
    derivations: {
      AE: {
        targetEquation: '%AE = (M_des / M_react) × 100',
        steps: ['Divide desired product molar mass (stoichiometrically weighted) by total reactant mass × 100.'],
        solve: ({ Md, Mr }) => ({ value: (Md / Mr) * 100, substitution: `%AE = (${fmtNum(Md)} / ${fmtNum(Mr)}) × 100` }),
      },
      Md: {
        targetEquation: 'M_des = (%AE / 100) × M_react',
        steps: ['Convert %AE to fraction and multiply by total reactant mass.'],
        solve: ({ AE, Mr }) => ({ value: (AE / 100) * Mr, substitution: `M_des = (${fmtNum(AE)}/100) × ${fmtNum(Mr)}` }),
      },
      Mr: {
        targetEquation: 'M_react = (M_des × 100) / %AE',
        steps: ['Rearrange to solve for total reactant mass: M_react = 100·M_des / %AE'],
        solve: ({ Md, AE }) => ({ value: (Md * 100) / AE, substitution: `M_react = (${fmtNum(Md)} × 100) / ${fmtNum(AE)}` }),
      },
    },
  },

  // 11. SOLID STATE CHEMISTRY
  {
    id: 'crystal-density',
    name: 'Crystal Unit Cell Density',
    category: 'Solid State Chemistry',
    equationDisplay: 'ρ = (Z × M) / (Nₐ × a³)',
    summary: 'Connects crystal lattice type (Z = 1 SC, 2 BCC, 4 FCC) and edge length a (cm) to macroscopic density.',
    constantsNote: 'Nₐ = 6.02214 × 10²³ mol⁻¹; use edge length a in cm',
    variables: [
      { key: 'rho', symbol: 'ρ', name: 'Crystal Density', defaultUnit: 'g/cm³', placeholder: 'e.g. 8.96' },
      { key: 'Z', symbol: 'Z', name: 'Atoms per Unit Cell', defaultUnit: 'atoms', placeholder: 'e.g. 4 (FCC)' },
      { key: 'M', symbol: 'M', name: 'Molar Mass', defaultUnit: 'g/mol', placeholder: 'e.g. 63.55' },
      { key: 'a', symbol: 'a', name: 'Unit Cell Edge Length', defaultUnit: 'cm', placeholder: 'e.g. 3.615e-8' },
    ],
    derivations: {
      rho: {
        targetEquation: 'ρ = (Z × M) / (Nₐ × a³)',
        steps: ['Compute cell mass (Z×M/Nₐ) and divide by cubic cell volume a³.'],
        solve: ({ Z, M, a }) => ({ value: (Z * M) / (AVOGADRO * Math.pow(a, 3)), substitution: `ρ = (${fmtNum(Z)}×${fmtNum(M)}) / (6.022×10²³ × (${fmtNum(a)})³)` }),
      },
      Z: {
        targetEquation: 'Z = (ρ × Nₐ × a³) / M',
        steps: ['Multiply ρ by Nₐ × a³ and divide by molar mass M.'],
        solve: ({ rho, a, M }) => ({ value: (rho * AVOGADRO * Math.pow(a, 3)) / M, substitution: `Z = (${fmtNum(rho)}×6.022×10²³×(${fmtNum(a)})³) / ${fmtNum(M)}` }),
      },
      M: {
        targetEquation: 'M = (ρ × Nₐ × a³) / Z',
        steps: ['Multiply ρ by Nₐ × a³ and divide by Z.'],
        solve: ({ rho, a, Z }) => ({ value: (rho * AVOGADRO * Math.pow(a, 3)) / Z, substitution: `M = (${fmtNum(rho)}×6.022×10²³×(${fmtNum(a)})³) / ${fmtNum(Z)}` }),
      },
      a: {
        targetEquation: 'a = ∛( (Z × M) / (ρ × Nₐ) )',
        steps: ['Isolate a³ = (ZM)/(ρNₐ)', 'Take the cube root of both sides.'],
        solve: ({ Z, M, rho }) => ({ value: Math.cbrt((Z * M) / (rho * AVOGADRO)), substitution: `a = ∛((${fmtNum(Z)}×${fmtNum(M)}) / (${fmtNum(rho)}×6.022×10²³))` }),
      },
    },
  },
  {
    id: 'braggs-law',
    name: "Bragg's X-Ray Diffraction Law",
    category: 'Solid State Chemistry',
    equationDisplay: 'n × λ = 2 × d × sin(θ)',
    summary: 'Determines interplanar crystal spacing d from X-ray diffraction angle θ (in degrees).',
    variables: [
      { key: 'n', symbol: 'n', name: 'Diffraction Order', defaultUnit: 'integer', placeholder: 'e.g. 1' },
      { key: 'lam', symbol: 'λ', name: 'X-Ray Wavelength', defaultUnit: 'pm', placeholder: 'e.g. 154' },
      { key: 'd', symbol: 'd', name: 'Interplanar Spacing', defaultUnit: 'pm', placeholder: 'e.g. 200' },
      { key: 'theta', symbol: 'θ', name: 'Bragg Angle', defaultUnit: 'deg (°)', placeholder: 'e.g. 22.6' },
    ],
    derivations: {
      n: {
        targetEquation: 'n = (2d sin θ) / λ',
        steps: ['Divide 2d sin(θ) by X-ray wavelength λ.'],
        solve: ({ d, theta, lam }) => ({ value: (2 * d * Math.sin((theta * Math.PI) / 180)) / lam, substitution: `n = (2×${fmtNum(d)}×sin(${fmtNum(theta)}°)) / ${fmtNum(lam)}` }),
      },
      lam: {
        targetEquation: 'λ = (2d sin θ) / n',
        steps: ['Divide 2d sin(θ) by diffraction order n.'],
        solve: ({ d, theta, n }) => ({ value: (2 * d * Math.sin((theta * Math.PI) / 180)) / n, substitution: `λ = (2×${fmtNum(d)}×sin(${fmtNum(theta)}°)) / ${fmtNum(n)}` }),
      },
      d: {
        targetEquation: 'd = (nλ) / (2 sin θ)',
        steps: ['Divide nλ by 2 sin(θ) to isolate interplanar spacing d.'],
        solve: ({ n, lam, theta }) => ({ value: (n * lam) / (2 * Math.sin((theta * Math.PI) / 180)), substitution: `d = (${fmtNum(n)}×${fmtNum(lam)}) / (2×sin(${fmtNum(theta)}°))` }),
      },
      theta: {
        targetEquation: 'θ = arcsin( (nλ) / (2d) )',
        steps: ['Isolate sin(θ) = nλ/(2d)', 'Apply inverse sine (arcsin) in degrees.'],
        solve: ({ n, lam, d }) => ({ value: (Math.asin((n * lam) / (2 * d)) * 180) / Math.PI, substitution: `θ = arcsin((${fmtNum(n)}×${fmtNum(lam)}) / (2×${fmtNum(d)}))` }),
      },
    },
  },
];

// Periodic Table Atomic Weights for offline Chemical Formula Molar Mass Parser
export const ATOMIC_MASSES: Record<string, { name: string; mass: number }> = {
  H: { name: 'Hydrogen', mass: 1.008 },
  He: { name: 'Helium', mass: 4.0026 },
  Li: { name: 'Lithium', mass: 6.94 },
  Be: { name: 'Beryllium', mass: 9.0122 },
  B: { name: 'Boron', mass: 10.81 },
  C: { name: 'Carbon', mass: 12.011 },
  N: { name: 'Nitrogen', mass: 14.007 },
  O: { name: 'Oxygen', mass: 15.999 },
  F: { name: 'Fluorine', mass: 18.998 },
  Ne: { name: 'Neon', mass: 20.18 },
  Na: { name: 'Sodium', mass: 22.99 },
  Mg: { name: 'Magnesium', mass: 24.305 },
  Al: { name: 'Aluminum', mass: 26.982 },
  Si: { name: 'Silicon', mass: 28.085 },
  P: { name: 'Phosphorus', mass: 30.974 },
  S: { name: 'Sulfur', mass: 32.06 },
  Cl: { name: 'Chlorine', mass: 35.45 },
  Ar: { name: 'Argon', mass: 39.948 },
  K: { name: 'Potassium', mass: 39.098 },
  Ca: { name: 'Calcium', mass: 40.078 },
  Sc: { name: 'Scandium', mass: 44.956 },
  Ti: { name: 'Titanium', mass: 47.867 },
  V: { name: 'Vanadium', mass: 50.942 },
  Cr: { name: 'Chromium', mass: 51.996 },
  Mn: { name: 'Manganese', mass: 54.938 },
  Fe: { name: 'Iron', mass: 55.845 },
  Co: { name: 'Cobalt', mass: 58.933 },
  Ni: { name: 'Nickel', mass: 58.693 },
  Cu: { name: 'Copper', mass: 63.546 },
  Zn: { name: 'Zinc', mass: 65.38 },
  Ga: { name: 'Gallium', mass: 69.723 },
  Ge: { name: 'Germanium', mass: 72.63 },
  As: { name: 'Arsenic', mass: 74.922 },
  Se: { name: 'Selenium', mass: 78.971 },
  Br: { name: 'Bromine', mass: 79.904 },
  Kr: { name: 'Krypton', mass: 83.798 },
  Rb: { name: 'Rubidium', mass: 85.468 },
  Sr: { name: 'Strontium', mass: 87.62 },
  Y: { name: 'Yttrium', mass: 88.906 },
  Zr: { name: 'Zirconium', mass: 91.224 },
  Mo: { name: 'Molybdenum', mass: 95.95 },
  Ru: { name: 'Ruthenium', mass: 101.07 },
  Rh: { name: 'Rhodium', mass: 102.91 },
  Pd: { name: 'Palladium', mass: 106.42 },
  Ag: { name: 'Silver', mass: 107.87 },
  Cd: { name: 'Cadmium', mass: 112.41 },
  In: { name: 'Indium', mass: 114.82 },
  Sn: { name: 'Tin', mass: 118.71 },
  Sb: { name: 'Antimony', mass: 121.76 },
  Te: { name: 'Tellurium', mass: 127.6 },
  I: { name: 'Iodine', mass: 126.9 },
  Xe: { name: 'Xenon', mass: 131.29 },
  Cs: { name: 'Cesium', mass: 132.91 },
  Ba: { name: 'Barium', mass: 137.33 },
  La: { name: 'Lanthanum', mass: 138.91 },
  Ce: { name: 'Cerium', mass: 140.12 },
  Pt: { name: 'Platinum', mass: 195.08 },
  Au: { name: 'Gold', mass: 196.97 },
  Hg: { name: 'Mercury', mass: 200.59 },
  Tl: { name: 'Thallium', mass: 204.38 },
  Pb: { name: 'Lead', mass: 207.2 },
  Bi: { name: 'Bismuth', mass: 208.98 },
  U: { name: 'Uranium', mass: 238.03 },
};

export interface MolarMassResult {
  totalMass: number;
  breakdown: { symbol: string; name: string; count: number; atomicMass: number; subtotal: number; percent: number }[];
}

export function parseChemicalFormula(formulaInput: string): { ok: true; data: MolarMassResult } | { ok: false; error: string } {
  const cleaned = formulaInput.trim().replace(/\s+/g, '');
  if (!cleaned) {
    return { ok: false, error: 'Enter a chemical formula such as H2SO4, Ca(OH)2, or C6H12O6.' };
  }

  // Handle hydrate dot notation e.g. CuSO4.5H2O or CuSO4*5H2O
  const segments = cleaned.split(/[·.*]/);
  const totals: Record<string, number> = {};

  for (const seg of segments) {
    if (!seg) return { ok: false, error: 'Invalid hydrate separator syntax.' };
    let idx = 0;
    let leadingCoeff = 1;
    const coeffMatch = seg.match(/^\d+/);
    if (coeffMatch) {
      leadingCoeff = parseInt(coeffMatch[0], 10);
      idx = coeffMatch[0].length;
    }

    const stack: Record<string, number>[] = [{}];
    while (idx < seg.length) {
      const ch = seg[idx];
      if (ch === '(' || ch === '[') {
        stack.push({});
        idx++;
      } else if (ch === ')' || ch === ']') {
        if (stack.length <= 1) return { ok: false, error: 'Unmatched closing parenthesis.' };
        idx++;
        const numMatch = seg.slice(idx).match(/^\d+/);
        const mult = numMatch ? parseInt(numMatch[0], 10) : 1;
        if (numMatch) idx += numMatch[0].length;
        const popped = stack.pop()!;
        const top = stack[stack.length - 1];
        for (const [el, cnt] of Object.entries(popped)) {
          top[el] = (top[el] || 0) + cnt * mult;
        }
      } else if (/[A-Z]/.test(ch)) {
        const symMatch = seg.slice(idx).match(/^[A-Z][a-z]?/);
        const sym = symMatch![0];
        if (!ATOMIC_MASSES[sym]) {
          return { ok: false, error: `Unknown element symbol "${sym}". Check capitalization (e.g., Na, Cl, Fe).` };
        }
        idx += sym.length;
        const numMatch = seg.slice(idx).match(/^\d+/);
        const count = numMatch ? parseInt(numMatch[0], 10) : 1;
        if (numMatch) idx += numMatch[0].length;
        const top = stack[stack.length - 1];
        top[sym] = (top[sym] || 0) + count;
      } else {
        return { ok: false, error: `Unexpected character "${ch}" in formula.` };
      }
    }

    if (stack.length !== 1) return { ok: false, error: 'Unclosed parenthesis in formula.' };
    for (const [el, cnt] of Object.entries(stack[0])) {
      totals[el] = (totals[el] || 0) + cnt * leadingCoeff;
    }
  }

  let totalMass = 0;
  for (const [el, cnt] of Object.entries(totals)) {
    totalMass += ATOMIC_MASSES[el].mass * cnt;
  }

  if (totalMass <= 0) {
    return { ok: false, error: 'No elements recognized.' };
  }

  const breakdown = Object.entries(totals).map(([symbol, count]) => {
    const info = ATOMIC_MASSES[symbol];
    const subtotal = info.mass * count;
    return {
      symbol,
      name: info.name,
      count,
      atomicMass: info.mass,
      subtotal,
      percent: (subtotal / totalMass) * 100,
    };
  });

  return { ok: true, data: { totalMass, breakdown } };
}
