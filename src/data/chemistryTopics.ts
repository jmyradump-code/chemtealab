export type QuestionType = 'mcq' | 'numeric';
export type QuestionKind = 'Problem-Solving' | 'Conceptual' | 'Practical Lab';

export interface ChemistryQuestion {
  id: string;
  type: QuestionType;
  kind: QuestionKind;
  prompt: string;
  options?: string[];
  correctIndex?: number;
  numericAnswer?: number;
  numericUnit?: string;
  tolerance?: number; // fractional tolerance e.g. 0.03 = 3%
  hint: string;
  formulaUsed: string;
  explanation: string;
}

export interface TopicLevel {
  levelNumber: number; // 1, 2, 3
  title: string;
  subtitle: string;
  questions: ChemistryQuestion[];
}

export interface ChemistryTopic {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  iconKey:
    | 'shield'
    | 'scale'
    | 'atom'
    | 'hexagon'
    | 'flask'
    | 'wind'
    | 'flame'
    | 'balance'
    | 'droplet'
    | 'zap'
    | 'radiation'
    | 'dna'
    | 'cube';
  rewardCardId: string;
  levels: TopicLevel[];
}

export const CHEMISTRY_TOPICS: ChemistryTopic[] = [
  // 1. LAB SAFETY & PRACTICES
  {
    id: 'lab-safety',
    title: 'Lab Safety & Practices',
    shortTitle: 'Lab Safety',
    subtitle: 'PPE, GHS hazards, acid dilution, emergency response & glassware protocol',
    iconKey: 'shield',
    rewardCardId: 'gear-goggles',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Core Safety Rules',
        subtitle: 'Foundational PPE, acid handling, and glassware safety',
        questions: [
          {
            id: 'ls-1-1',
            type: 'mcq',
            kind: 'Practical Lab',
            prompt: 'When diluting concentrated sulfuric acid (H₂SO₄) with water, which procedure prevents violent exothermic splattering?',
            options: [
              'Slowly add acid to cold water while stirring gently',
              'Pour water rapidly into concentrated acid',
              'Heat the acid first, then pour water down the wall',
              'Seal the volumetric flask before mixing',
            ],
            correctIndex: 0,
            hint: 'Remember "Always do what you oughta — add acid to water!" Water has high heat capacity.',
            formulaUsed: 'q_dil = m · c · ΔT (water absorbs heat safely)',
            explanation: 'Adding acid slowly to a large volume of water allows water (c = 4.184 J/g·K) to absorb the exothermic heat of hydration without flash-boiling.',
          },
          {
            id: 'ls-1-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Which GHS pictogram warns of strong oxidizers that can intensify fires even without external oxygen?',
            options: [
              'Flame over a circle',
              'Exploding bomb',
              'Corrosive test tubes dripping on hand/metal',
              'Exclamation mark inside red diamond',
            ],
            correctIndex: 0,
            hint: 'Look for the oxygen "O" ring sitting underneath a flame.',
            formulaUsed: 'GHS Oxidizer Class (Flame over Circle)',
            explanation: 'The "flame over a circle" symbol identifies oxidizing gases, liquids, and solids (such as KMnO₄ or H₂O₂) that supply oxygen to accelerate combustion.',
          },
          {
            id: 'ls-1-3',
            type: 'mcq',
            kind: 'Practical Lab',
            prompt: 'A student accidentally splashes 1 M HCl into their eyes despite improper eyewear. What is the immediate first action?',
            options: [
              'Flush eyes continuously at the eyewash station for at least 15 minutes',
              'Neutralize directly with dilute NaOH solution',
              'Rub eyes with a dry paper towel and leave the lab',
              'Apply petroleum jelly around the eyelids',
            ],
            correctIndex: 0,
            hint: 'Never put a base into an eye; dilution with copious running water is mandatory.',
            formulaUsed: 'Emergency Eyewash Protocol ≥ 15 min',
            explanation: 'Never attempt chemical neutralization on skin or eyes because neutralization is exothermic and causes thermal burns. Flush with running water for ≥ 15 minutes.',
          },
          {
            id: 'ls-1-4',
            type: 'mcq',
            kind: 'Practical Lab',
            prompt: 'Why should volatile organic solvents like diethyl ether NEVER be heated over an open Bunsen burner?',
            options: [
              'Their low flash point and dense flammable vapors can ignite and flash back',
              'They react violently with glass beakers',
              'Bunsen flames convert diethyl ether into solid carbon instantly',
              'Open flames lower their boiling point below room temperature',
            ],
            correctIndex: 0,
            hint: 'Ether vapor is denser than air and creeps across the bench toward ignition sources.',
            formulaUsed: 'Flash Point & Vapor Density > Air',
            explanation: 'Diethyl ether has a flash point of −45 °C and vapor heavier than air. Heat volatile organics inside a fume hood using a steam bath or heating mantle.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Fume Hoods & Spills',
        subtitle: 'Chemical compatibility, waste segregation & volumetric accuracy',
        questions: [
          {
            id: 'ls-2-1',
            type: 'mcq',
            kind: 'Practical Lab',
            prompt: 'Which two waste streams must NEVER be mixed in the same aqueous waste carboy because they generate toxic HCN gas?',
            options: [
              'Sodium cyanide (NaCN) and hydrochloric acid (HCl)',
              'Sodium chloride (NaCl) and deionized water',
              'Copper(II) sulfate and sodium sulfate',
              'Ethanol and acetone',
            ],
            correctIndex: 0,
            hint: 'Protonating CN⁻ with a strong acid forms volatile hydrogen cyanide.',
            formulaUsed: 'CN⁻(aq) + H⁺(aq) → HCN(g)↑',
            explanation: 'Acidifying cyanide salts liberates lethal hydrogen cyanide gas (HCN). Always segregate cyanide and sulfide salts from acids.',
          },
          {
            id: 'ls-2-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'To ensure proper face velocity (~100 fpm) and splash containment, where should the fume hood sash be positioned during active work?',
            options: [
              'At or below the certified sash height marker arrow',
              'Raised completely to the top frame',
              'Closed completely with hands reaching underneath a 1-inch gap',
              'Removed before turning on the blower',
            ],
            correctIndex: 0,
            hint: 'Too high reduces air velocity; the sash also acts as a physical blast shield.',
            formulaUsed: 'Face Velocity (v) = Volumetric Flow (Q) / Sash Area (A)',
            explanation: 'Keeping the sash at or below the marked operating line maintains ~80–120 fpm capture velocity while shielding your face.',
          },
          {
            id: 'ls-2-3',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A lab eyewash must deliver 1.5 L/min for 15 minutes during an emergency flush. What total volume of water (in Liters) is discharged?',
            numericAnswer: 22.5,
            numericUnit: 'L',
            tolerance: 0.02,
            hint: 'Multiply flow rate (L/min) by duration (min).',
            formulaUsed: 'V = Flow Rate × Time',
            explanation: 'V = 1.5 L/min × 15 min = 22.5 L of tepid flushing water.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Analytical Lab Mastery',
        subtitle: 'Meniscus reading, calibration & SDS quantitative limits',
        questions: [
          {
            id: 'ls-3-1',
            type: 'mcq',
            kind: 'Practical Lab',
            prompt: 'When reading clear aqueous solution in a Class A burette, where should your eye level align to eliminate parallax error?',
            options: [
              'Level with the bottom of the concave meniscus',
              'Above the top rim looking downward',
              'Level with the top edge of the meniscus against the glass',
              'At a 45° angle from the benchtop',
            ],
            correctIndex: 0,
            hint: 'Water wets glass upward due to adhesion; read the lowest center curve.',
            formulaUsed: 'Concave Meniscus Bottom Alignment',
            explanation: 'For wetting liquids like water, read the bottom of the meniscus at eye level. (For non-wetting mercury, read the top convex crest.)',
          },
          {
            id: 'ls-3-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'An analytical balance displays 2.450 g for a 2.500 g calibration weight. Calculate the percent error (%).',
            numericAnswer: 2.0,
            numericUnit: '%',
            tolerance: 0.03,
            hint: 'Percent Error = (|Experimental − Accepted| / Accepted) × 100.',
            formulaUsed: '%E = (|E − A| / A) × 100',
            explanation: '%E = (|2.450 − 2.500| / 2.500) × 100 = (0.050 / 2.500) × 100 = 2.0%.',
          },
        ],
      },
    ],
  },

  // 2. BASIC CHEMICAL CONCEPTS
  {
    id: 'basic-concepts',
    title: 'Basic Chemical Concepts',
    shortTitle: 'Basic Concepts',
    subtitle: 'Molar mass, Avogadro’s Law, SI measurement & dimensional analysis',
    iconKey: 'scale',
    rewardCardId: 'el-carbon',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Moles, Units & Dimensional Analysis',
        subtitle: 'Core molar mass, SI conversions, and Avogadro particle counts',
        questions: [
          {
            id: 'bc-1-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Calculate the molar mass of sulfuric acid (H₂SO₄) in g/mol. (H = 1.008, S = 32.06, O = 16.00)',
            numericAnswer: 98.08,
            numericUnit: 'g/mol',
            tolerance: 0.015,
            hint: 'Sum 2(1.008) + 1(32.06) + 4(16.00).',
            formulaUsed: 'M = Σ (count_i × M_i)',
            explanation: 'M(H₂SO₄) = 2(1.008) + 32.06 + 4(16.00) = 2.016 + 32.06 + 64.00 = 98.076 ≈ 98.08 g/mol.',
          },
          {
            id: 'bc-1-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'How many moles are present in 36.03 g of pure water (H₂O, M = 18.015 g/mol)?',
            numericAnswer: 2.0,
            numericUnit: 'mol',
            tolerance: 0.02,
            hint: 'Divide sample mass (g) by molar mass (g/mol).',
            formulaUsed: 'n = m / M',
            explanation: 'n = 36.03 g / 18.015 g/mol = 2.00 mol.',
          },
          {
            id: 'bc-1-3',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'According to Avogadro’s Law at constant temperature and pressure, doubling the moles of an ideal gas in a flexible balloon will:',
            options: [
              'Double the volume of the balloon',
              'Halve the volume of the balloon',
              'Quadruple the density while keeping volume fixed',
              'Leave the volume unchanged',
            ],
            correctIndex: 0,
            hint: 'Volume and moles are directly proportional: V₁/n₁ = V₂/n₂.',
            formulaUsed: 'V₁ / n₁ = V₂ / n₂',
            explanation: 'At fixed T and P, V ∝ n. Doubling n requires doubling V so molecular collision rate per unit area (pressure) stays constant.',
          },
          {
            id: 'bc-1-4',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Using dimensional analysis, convert a density of 2.70 g/cm³ into kg/m³.',
            numericAnswer: 2700,
            numericUnit: 'kg/m³',
            tolerance: 0.02,
            hint: 'Multiply by (1 kg / 1000 g) × (10⁶ cm³ / 1 m³) = × 1000.',
            formulaUsed: '2.70 g/cm³ × (1 kg/1000 g) × (100 cm/1 m)³',
            explanation: '2.70 × (10⁻³ kg) / (10⁻⁶ m³) = 2.70 × 1000 = 2700 kg/m³.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Avogadro Count & Sig Figs',
        subtitle: 'Molecules, atoms, and measurement precision',
        questions: [
          {
            id: 'bc-2-1',
            type: 'mcq',
            kind: 'Problem-Solving',
            prompt: 'How many oxygen ATOMS are in 0.50 mol of CO₂ molecules?',
            options: [
              '6.022 × 10²³ oxygen atoms',
              '3.011 × 10²³ oxygen atoms',
              '1.204 × 10²⁴ oxygen atoms',
              '1.505 × 10²³ oxygen atoms',
            ],
            correctIndex: 0,
            hint: 'Each CO₂ molecule contains 2 oxygen atoms, so 0.50 mol CO₂ has 1.00 mol O atoms.',
            formulaUsed: 'N(O) = n(CO₂) × 2 × Nₐ',
            explanation: '0.50 mol CO₂ × (2 mol O / 1 mol CO₂) × 6.022×10²³ = 1.00 × 6.022×10²³ = 6.022×10²³ O atoms.',
          },
          {
            id: 'bc-2-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'When multiplying 12.45 cm × 0.030 cm, how many significant figures should the reported area have?',
            options: [
              '2 significant figures (0.37 cm²)',
              '3 significant figures (0.374 cm²)',
              '4 significant figures (0.3735 cm²)',
              '1 significant figure (0.4 cm²)',
            ],
            correctIndex: 0,
            hint: 'Leading zeros in 0.030 are not significant, but the trailing zero after the decimal IS significant.',
            formulaUsed: 'Multiplication Rule: fewest sig figs wins',
            explanation: '12.45 has 4 sig figs; 0.030 has 2 sig figs (3 and trailing 0). Thus the product 0.3735 rounds to 2 sig figs: 0.37 cm².',
          },
          {
            id: 'bc-2-3',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A gas sample occupies 12.0 L with 0.50 mol at constant T and P. If gas is added until volume reaches 30.0 L, how many total moles are present?',
            numericAnswer: 1.25,
            numericUnit: 'mol',
            tolerance: 0.02,
            hint: 'Solve Avogadro’s Law for n₂: n₂ = (V₂ × n₁) / V₁.',
            formulaUsed: 'n₂ = (V₂ × n₁) / V₁',
            explanation: 'n₂ = (30.0 L × 0.50 mol) / 12.0 L = 1.25 mol.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Multi-Step Conversions',
        subtitle: 'Hydrates, empirical mass ratios, and trace ppb/ppm analysis',
        questions: [
          {
            id: 'bc-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Calculate the mass (in grams) of 3.011 × 10²³ molecules of glucose (C₆H₁₂O₆, M = 180.16 g/mol).',
            numericAnswer: 90.08,
            numericUnit: 'g',
            tolerance: 0.02,
            hint: 'First convert particles N to moles n = N / Nₐ, then multiply by M.',
            formulaUsed: 'm = (N / Nₐ) × M',
            explanation: 'n = 3.011×10²³ / 6.022×10²³ = 0.500 mol. Mass m = 0.500 mol × 180.16 g/mol = 90.08 g.',
          },
          {
            id: 'bc-3-2',
            type: 'numeric',
            kind: 'Practical Lab',
            prompt: 'An irregular metal piece (19.3 g) raises water level in a graduated cylinder from 20.0 mL to 21.0 mL. Find the metal density (g/cm³).',
            numericAnswer: 19.3,
            numericUnit: 'g/cm³',
            tolerance: 0.02,
            hint: 'Displaced volume ΔV = 21.0 − 20.0 mL = 1.0 cm³.',
            formulaUsed: 'ρ = m / ΔV',
            explanation: 'ρ = 19.3 g / 1.0 cm³ = 19.3 g/cm³ (characteristic of pure Gold!).',
          },
        ],
      },
    ],
  },

  // 3. ATOMIC STRUCTURE & PERIODICITY
  {
    id: 'atomic-structure',
    title: 'Atomic Structure & Periodicity',
    shortTitle: 'Atomic & Trends',
    subtitle: 'Isotopes, quantum numbers, electron configurations, photons & periodic trends',
    iconKey: 'atom',
    rewardCardId: 'el-neon',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Isotopes & Periodic Trends',
        subtitle: 'Protons, neutrons, average atomic mass, and trend reasoning',
        questions: [
          {
            id: 'as-1-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Chlorine has two main isotopes: ³⁵Cl (34.969 amu, 75.77%) and ³⁷Cl (36.966 amu, 24.23%). Calculate its average atomic mass (amu).',
            numericAnswer: 35.45,
            numericUnit: 'amu',
            tolerance: 0.015,
            hint: 'Weighted average: (0.7577 × 34.969) + (0.2423 × 36.966).',
            formulaUsed: 'M_avg = f₁m₁ + f₂m₂',
            explanation: '0.7577(34.969) + 0.2423(36.966) = 26.496 + 8.957 = 35.45 amu.',
          },
          {
            id: 'as-1-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Moving left to right across Period 3 (Na → Cl), atomic radius generally decreases because:',
            options: [
              'Effective nuclear charge (Z_eff) increases while electrons enter the same valence shell',
              'More electron shells are added at each step',
              'Core shielding increases faster than nuclear protons',
              'Neutron repulsion expands the nucleus',
            ],
            correctIndex: 0,
            hint: 'Protons increase by +1 each step while inner-shell shielding stays nearly constant.',
            formulaUsed: 'Z_eff ≈ Z − S',
            explanation: 'Increasing Z_eff pulls the n = 3 valence shell closer to the nucleus across the period.',
          },
          {
            id: 'as-1-3',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Which set of quantum numbers (n, l, m_l, m_s) is FORBIDDEN for an electron in an atom?',
            options: [
              '(2, 2, 0, +1/2)',
              '(3, 1, −1, −1/2)',
              '(4, 0, 0, +1/2)',
              '(3, 2, +2, +1/2)',
            ],
            correctIndex: 0,
            hint: 'The angular momentum quantum number l must satisfy 0 ≤ l ≤ n − 1.',
            formulaUsed: '0 ≤ l ≤ n − 1,  −l ≤ m_l ≤ +l',
            explanation: 'When n = 2, the maximum allowed l is 1 (2p). l = 2 (a "2d" orbital) does not exist.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Photons & Electron Config',
        subtitle: 'Planck energy, wavelengths, and valence shells',
        questions: [
          {
            id: 'as-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A teal LED emits photons at wavelength λ = 500 nm (5.00 × 10⁻⁷ m). Find the frequency ν in units of 10¹⁴ Hz (enter the coefficient before 10¹⁴).',
            numericAnswer: 6.0,
            numericUnit: '×10¹⁴ Hz',
            tolerance: 0.02,
            hint: 'Use ν = c / λ with c = 3.00 × 10⁸ m/s.',
            formulaUsed: 'ν = c / λ',
            explanation: 'ν = (2.998×10⁸ m/s) / (5.00×10⁻⁷ m) = 5.996×10¹⁴ Hz ≈ 6.0 × 10¹⁴ Hz.',
          },
          {
            id: 'as-2-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'What is the ground-state electron configuration of a Cr (Z = 24) atom, famous for its half-filled d-subshell stability?',
            options: [
              '[Ar] 4s¹ 3d⁵',
              '[Ar] 4s² 3d⁴',
              '[Ar] 4s² 3d⁵',
              '[Ar] 3d⁶',
            ],
            correctIndex: 0,
            hint: 'Promoting one 4s electron gives both 4s¹ and 3d⁵ half-filled exchange stability.',
            formulaUsed: 'Cr Anomaly: [Ar] 4s¹ 3d⁵',
            explanation: 'Chromium adopts [Ar] 4s¹ 3d⁵ to maximize parallel-spin exchange energy and minimize electron-electron pairing repulsion.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Ionization Jumps & Rydberg',
        subtitle: 'Successive ionization energies & hydrogen spectral lines',
        questions: [
          {
            id: 'as-3-1',
            type: 'mcq',
            kind: 'Problem-Solving',
            prompt: 'A Period 3 element has successive ionization energies (kJ/mol): IE₁ = 738, IE₂ = 1451, IE₃ = 7733, IE₄ = 10543. Which element is it?',
            options: [
              'Magnesium (Mg)',
              'Sodium (Na)',
              'Aluminum (Al)',
              'Silicon (Si)',
            ],
            correctIndex: 0,
            hint: 'Notice the massive 5× jump between IE₂ and IE₃ when breaking into the noble-gas core.',
            formulaUsed: 'Core-Shell IE Jump → 2 valence electrons',
            explanation: 'Removing the 3rd electron breaks the stable [Ne] core, proving the atom has 2 valence electrons: Magnesium (Group 2).',
          },
          {
            id: 'as-3-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'In the Bohr hydrogen atom, which electronic transition emits a photon of the SHORTEST wavelength (highest energy)?',
            options: [
              'n = 4 → n = 1',
              'n = 3 → n = 2',
              'n = 4 → n = 2',
              'n = 5 → n = 3',
            ],
            correctIndex: 0,
            hint: 'Transitions dropping to n = 1 (Lyman series) have the largest energy gap.',
            formulaUsed: 'ΔE = −R_H(1/n_f² − 1/n_i²),  λ = hc/ΔE',
            explanation: 'n = 4 → n = 1 yields ΔE = R_H(1 − 1/16) = 0.9375 R_H, the largest drop and therefore shortest wavelength.',
          },
        ],
      },
    ],
  },

  // 4. BONDING & MOLECULAR STRUCTURE
  {
    id: 'bonding-structure',
    title: 'Bonding & Molecular Structure',
    shortTitle: 'Bonding & VSEPR',
    subtitle: 'Lewis structures, formal charge, VSEPR geometry, polarity & hybridization',
    iconKey: 'hexagon',
    rewardCardId: 'el-sodium',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: VSEPR & Formal Charge',
        subtitle: 'Molecular geometry, bond angles, and Lewis dot evaluation',
        questions: [
          {
            id: 'bs-1-1',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'What are the molecular geometry and approximate H–N–H bond angle of ammonia (NH₃)?',
            options: [
              'Trigonal pyramidal, ~107°',
              'Trigonal planar, 120°',
              'Tetrahedral, 109.5°',
              'Bent, 104.5°',
            ],
            correctIndex: 0,
            hint: 'Nitrogen has 3 bonding pairs and 1 lone pair (4 electron domains). Lone pair repulsion compresses 109.5°.',
            formulaUsed: 'AX₃E₁ → Trigonal Pyramidal (< 109.5°)',
            explanation: '4 electron domains give tetrahedral electron geometry; 1 lone pair yields trigonal pyramidal molecular shape and compresses the angle to ~107°.',
          },
          {
            id: 'bs-1-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Calculate the formal charge on the nitrogen atom in the ammonium ion (NH₄⁺), where N forms 4 single bonds and has 0 lone pairs.',
            numericAnswer: 1,
            numericUnit: 'e',
            tolerance: 0.01,
            hint: 'FC = Valence(5) − Nonbonding(0) − Bonding_electrons(8)/2.',
            formulaUsed: 'FC = V − N − B/2',
            explanation: 'FC(N) = 5 − 0 − (8/2) = +1.',
          },
          {
            id: 'bs-1-3',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Why is CO₂ a nonpolar molecule even though each C=O bond is strongly polar?',
            options: [
              'Its linear 180° geometry causes the two equal bond dipoles to cancel completely',
              'Carbon and oxygen have identical electronegativity',
              'Double bonds cannot hold partial charges',
              'Lone pairs on carbon pull the dipoles downward',
            ],
            correctIndex: 0,
            hint: 'Molecular polarity is the vector sum of all bond dipoles.',
            formulaUsed: 'μ_net = Σ μ_bond = 0 (Linear symmetric)',
            explanation: 'O=C=O is linear (AX₂), so two equal opposite bond vectors sum to zero net dipole moment.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Hybridization & Sigma/Pi',
        subtitle: 'Orbital hybridization and multiple-bond counting',
        questions: [
          {
            id: 'bs-2-1',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'What is the hybridization of the central sulfur atom in SF₆ (octahedral, 6 bonding pairs)?',
            options: ['sp³d²', 'sp³d', 'sp³', 'sp²'],
            correctIndex: 0,
            hint: '6 electron domains require mixing 1 s + 3 p + 2 d orbitals.',
            formulaUsed: '6 steric domains → sp³d²',
            explanation: 'Six equivalent octahedral σ-bonds require 6 hybrid orbitals: sp³d².',
          },
          {
            id: 'bs-2-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Count the total number of sigma (σ) bonds in one molecule of ethene (C₂H₄, H₂C=CH₂).',
            numericAnswer: 5,
            numericUnit: 'σ bonds',
            tolerance: 0.01,
            hint: 'Every single bond is 1 σ; a double bond has 1 σ + 1 π.',
            formulaUsed: '4 (C–H σ) + 1 (C–C σ) = 5 σ',
            explanation: 'Ethene has four C–H single bonds (4 σ) plus one C=C double bond (1 σ + 1 π), totaling 5 σ bonds.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Molecular Orbital Theory',
        subtitle: 'Bond order and paramagnetism',
        questions: [
          {
            id: 'bs-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A molecular ion has 10 bonding electrons and 5 antibonding electrons. Calculate its bond order.',
            numericAnswer: 2.5,
            numericUnit: 'bond order',
            tolerance: 0.01,
            hint: 'BO = (n_bonding − n_antibonding) / 2.',
            formulaUsed: 'BO = (n_b − n_a) / 2',
            explanation: 'BO = (10 − 5) / 2 = 2.5 (characteristic of O₂⁺ or NO!).',
          },
          {
            id: 'bs-3-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Why is liquid O₂ attracted to a strong magnet (paramagnetic) while N₂ is repelled (diamagnetic)?',
            options: [
              'O₂ has two unpaired electrons in its degenerate π*₂p antibonding orbitals',
              'O₂ has an odd total number of electrons',
              'Oxygen nuclei have larger magnetic spin than nitrogen',
              'O₂ forms ionic O²⁻ pairs in the liquid state',
            ],
            correctIndex: 0,
            hint: 'Hund’s rule places one electron each in the two π*₂p orbitals of O₂.',
            formulaUsed: 'O₂ MO: ... (π₂p)⁴ (π*₂p)² → 2 unpaired e⁻',
            explanation: 'Molecular Orbital theory predicts 2 unpaired parallel-spin electrons in the π*₂p orbitals of O₂, explaining its paramagnetism.',
          },
        ],
      },
    ],
  },

  // 5. STOICHIOMETRY & REACTIONS
  {
    id: 'stoichiometry',
    title: 'Stoichiometry & Reactions',
    shortTitle: 'Stoichiometry',
    subtitle: 'Balancing, limiting reagents, percent yield, molarity & dilution',
    iconKey: 'flask',
    rewardCardId: 'disc-avogadro',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Molarity & Dilution',
        subtitle: 'Solution preparation and stoichiometric mole ratios',
        questions: [
          {
            id: 'st-1-1',
            type: 'numeric',
            kind: 'Practical Lab',
            prompt: 'You need 250 mL of 0.40 M NaOH from a 2.0 M NaOH stock solution. What volume (in mL) of stock solution must you pipet?',
            numericAnswer: 50,
            numericUnit: 'mL',
            tolerance: 0.02,
            hint: 'Use M₁V₁ = M₂V₂ to solve for V₁.',
            formulaUsed: 'V₁ = (M₂ × V₂) / M₁',
            explanation: 'V₁ = (0.40 M × 250 mL) / 2.0 M = 50 mL of stock, then dilute with water to 250 mL mark.',
          },
          {
            id: 'st-1-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'For 2 H₂ + O₂ → 2 H₂O, how many moles of H₂O are produced when 3.0 mol H₂ react with excess O₂?',
            numericAnswer: 3.0,
            numericUnit: 'mol',
            tolerance: 0.02,
            hint: 'Mole ratio H₂O : H₂ is 2 : 2 = 1 : 1.',
            formulaUsed: 'n(H₂O) = n(H₂) × (2/2)',
            explanation: '3.0 mol H₂ × (2 mol H₂O / 2 mol H₂) = 3.0 mol H₂O.',
          },
          {
            id: 'st-1-3',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'If a synthesis has a theoretical yield of 25.0 g and you isolate 21.5 g of pure product, what is the percent yield (%)?',
            numericAnswer: 86,
            numericUnit: '%',
            tolerance: 0.02,
            hint: '%Yield = (Actual / Theoretical) × 100.',
            formulaUsed: '%Y = (m_act / m_theo) × 100',
            explanation: '%Yield = (21.5 / 25.0) × 100 = 86.0%.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Limiting Reagent',
        subtitle: 'Determining the limiting reactant and theoretical yield',
        questions: [
          {
            id: 'st-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'In N₂ + 3 H₂ → 2 NH₃, you mix 2.0 mol N₂ with 4.5 mol H₂. What is the maximum moles of NH₃ that can form?',
            numericAnswer: 3.0,
            numericUnit: 'mol',
            tolerance: 0.02,
            hint: 'Test both: 2.0 mol N₂ → 4.0 mol NH₃, while 4.5 mol H₂ → 3.0 mol NH₃. The smaller one is limiting!',
            formulaUsed: 'n(NH₃) = min(2·n(N₂), (2/3)·n(H₂))',
            explanation: 'H₂ limits the reaction: 4.5 mol H₂ × (2 mol NH₃ / 3 mol H₂) = 3.0 mol NH₃ (with 0.5 mol N₂ left over).',
          },
          {
            id: 'st-2-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'A compound has empirical formula CH₂O (30.03 g/mol) and a measured molar mass of 180.18 g/mol. What is its molecular formula?',
            options: ['C₆H₁₂O₆', 'C₃H₆O₃', 'C₂H₄O₂', 'C₅H₁₀O₅'],
            correctIndex: 0,
            hint: 'Divide molar mass by empirical formula mass: 180.18 / 30.03.',
            formulaUsed: 'Multiplier n = M_molecular / M_empirical',
            explanation: '180.18 / 30.03 = 6, so multiply every subscript in CH₂O by 6 → C₆H₁₂O₆ (glucose).',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Spectrophotometry & Back-Titration',
        subtitle: 'Beer-Lambert concentration determination',
        questions: [
          {
            id: 'st-3-1',
            type: 'numeric',
            kind: 'Practical Lab',
            prompt: 'A dye with ε = 2000 L/(mol·cm) in a 1.00 cm cuvette shows absorbance A = 0.600. Find its concentration in mM (millimolar, 10⁻³ M).',
            numericAnswer: 0.3,
            numericUnit: 'mM',
            tolerance: 0.03,
            hint: 'Use c = A / (ε·b) in mol/L, then multiply by 1000 for mM.',
            formulaUsed: 'c = A / (ε × b)',
            explanation: 'c = 0.600 / (2000 × 1.00) = 0.000300 M = 0.30 mM.',
          },
        ],
      },
    ],
  },

  // 6. STATES OF MATTER & GAS LAWS
  {
    id: 'states-of-matter',
    title: 'States of Matter & Gas Laws',
    shortTitle: 'Gas Laws',
    subtitle: 'Ideal Gas Law, Combined Gas Law, Effusion, IMFs & Phase Diagrams',
    iconKey: 'wind',
    rewardCardId: 'gear-piston',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Ideal & Combined Gas Laws',
        subtitle: 'PV = nRT calculations and pressure-volume-temperature shifts',
        questions: [
          {
            id: 'sm-1-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Calculate the volume (in L) occupied by 2.00 mol of an ideal gas at 1.00 atm and 273.15 K (R = 0.08206 L·atm/mol·K).',
            numericAnswer: 44.83,
            numericUnit: 'L',
            tolerance: 0.02,
            hint: 'Rearrange PV = nRT to V = nRT / P.',
            formulaUsed: 'V = (nRT) / P',
            explanation: 'V = (2.00 × 0.08206 × 273.15) / 1.00 = 44.83 L (twice the standard molar volume of 22.41 L).',
          },
          {
            id: 'sm-1-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A syringe holds 40.0 mL of gas at 1.00 atm. If compressed at constant temperature to 2.50 atm, what is the new volume (mL)?',
            numericAnswer: 16.0,
            numericUnit: 'mL',
            tolerance: 0.02,
            hint: 'Use Boyle’s Law: P₁V₁ = P₂V₂.',
            formulaUsed: 'V₂ = (P₁V₁) / P₂',
            explanation: 'V₂ = (1.00 atm × 40.0 mL) / 2.50 atm = 16.0 mL.',
          },
          {
            id: 'sm-1-3',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Which substance has the highest boiling point due to extensive intermolecular hydrogen bonding?',
            options: ['H₂O (18 g/mol)', 'H₂S (34 g/mol)', 'CH₄ (16 g/mol)', 'HCl (36.5 g/mol)'],
            correctIndex: 0,
            hint: 'Hydrogen bonded directly to F, O, or N creates strong directional hydrogen bonds.',
            formulaUsed: 'IMF Strength: H-bond > Dipole-Dipole > London Dispersion',
            explanation: 'Each water molecule can form up to 4 hydrogen bonds with neighbors, raising its boiling point to 100 °C despite low molar mass.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Effusion & Gas Density',
        subtitle: 'Graham’s Law and Dalton’s partial pressures',
        questions: [
          {
            id: 'sm-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Compare effusion rates of He (M = 4.00 g/mol) and CH₄ (M = 16.04 g/mol). How many times faster does He effuse?',
            numericAnswer: 2.0,
            numericUnit: '× faster',
            tolerance: 0.03,
            hint: 'Graham’s Law: r(He)/r(CH₄) = √(M(CH₄) / M(He)).',
            formulaUsed: 'r₁ / r₂ = √(M₂ / M₁)',
            explanation: 'r(He)/r(CH₄) = √(16.04 / 4.00) ≈ √4 = 2.00 times faster.',
          },
          {
            id: 'sm-2-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A flask contains 0.60 atm N₂, 0.25 atm O₂, and Ar. If total pressure is 1.15 atm, find the partial pressure of Ar (atm).',
            numericAnswer: 0.30,
            numericUnit: 'atm',
            tolerance: 0.02,
            hint: 'Dalton’s Law: P_total = P(N₂) + P(O₂) + P(Ar).',
            formulaUsed: 'P(Ar) = P_total − P(N₂) − P(O₂)',
            explanation: 'P(Ar) = 1.15 − 0.60 − 0.25 = 0.30 atm.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Real Gases & Phase Transitions',
        subtitle: 'Phase diagrams, triple point, and ideal gas deviations',
        questions: [
          {
            id: 'sm-3-1',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Under which conditions do real gases deviate MOST from ideal gas behavior (PV = nRT)?',
            options: [
              'High pressure and low temperature',
              'Low pressure and high temperature',
              'Very large container volume and high temperature',
              'Low gas density and weak intermolecular forces',
            ],
            correctIndex: 0,
            hint: 'When molecules are packed tightly and move slowly, molecular volume and attractions matter.',
            formulaUsed: '(P + an²/V²)(V − nb) = nRT',
            explanation: 'At high P, finite molecular volume (b) matters; at low T, intermolecular attractions (a) significantly reduce wall impact force.',
          },
        ],
      },
    ],
  },

  // 7. THERMOCHEMISTRY & ENERGY
  {
    id: 'thermochemistry',
    title: 'Thermochemistry & Energy',
    shortTitle: 'Thermochemistry',
    subtitle: 'Calorimetry, enthalpy, Hess’s Law, entropy & Gibbs free energy',
    iconKey: 'flame',
    rewardCardId: 'gear-calorimeter',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Calorimetry & Heat',
        subtitle: 'Specific heat calculations and exothermic vs endothermic signs',
        questions: [
          {
            id: 'th-1-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'How much heat (in Joules) is needed to warm 50.0 g of water (c = 4.184 J/g·°C) from 20.0 °C to 40.0 °C?',
            numericAnswer: 4184,
            numericUnit: 'J',
            tolerance: 0.02,
            hint: 'Compute ΔT = 40.0 − 20.0 = 20.0 °C, then use q = m·c·ΔT.',
            formulaUsed: 'q = m × c × ΔT',
            explanation: 'q = 50.0 g × 4.184 J/(g·°C) × 20.0 °C = 4184 J (4.184 kJ).',
          },
          {
            id: 'th-1-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'When solid ammonium nitrate dissolves in water in a coffee-cup calorimeter, the water temperature drops. The dissolution is:',
            options: [
              'Endothermic (ΔH > 0); system absorbs heat from water',
              'Exothermic (ΔH < 0); system releases heat to water',
              'Adiabatic with ΔH = 0',
              'Impossible without an external Bunsen burner',
            ],
            correctIndex: 0,
            hint: 'If the surrounding water gets colder, heat flowed FROM water INTO the dissolving ions.',
            formulaUsed: 'q_sys = −q_surr > 0',
            explanation: 'Cold packs use NH₄NO₃ dissolution: lattice separation requires energy, absorbing heat from water (endothermic, ΔH > 0).',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Hess’s Law & Enthalpy',
        subtitle: 'Combining thermochemical equations and PV work',
        questions: [
          {
            id: 'th-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A gas absorbs 350 J of heat (q = +350 J) and does 120 J of expansion work on the surroundings (w = −120 J). Find ΔU (in J).',
            numericAnswer: 230,
            numericUnit: 'J',
            tolerance: 0.01,
            hint: 'First Law of Thermodynamics: ΔU = q + w.',
            formulaUsed: 'ΔU = q + w',
            explanation: 'ΔU = +350 J + (−120 J) = +230 J.',
          },
          {
            id: 'th-2-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Given A → B (ΔH = −40 kJ) and B → C (ΔH = +15 kJ), calculate ΔH (in kJ) for 2 A → 2 C.',
            numericAnswer: -50,
            numericUnit: 'kJ',
            tolerance: 0.02,
            hint: 'Add the steps for A → C (−40 + 15 = −25 kJ), then double for 2 mol.',
            formulaUsed: 'Hess’s Law: ΔH_net = 2 × (ΔH₁ + ΔH₂)',
            explanation: 'A → C has ΔH = −25 kJ; multiplying stoichiometry by 2 yields ΔH = 2 × (−25 kJ) = −50 kJ.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Entropy & Gibbs Spontaneity',
        subtitle: 'Predicting spontaneous temperatures with ΔG = ΔH − TΔS',
        questions: [
          {
            id: 'th-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A reaction has ΔH = −30.0 kJ/mol and ΔS = −100 J/(mol·K) = −0.100 kJ/(mol·K). At T = 400 K, find ΔG in kJ/mol.',
            numericAnswer: 10.0,
            numericUnit: 'kJ/mol',
            tolerance: 0.03,
            hint: 'Convert ΔS to kJ/(mol·K) first! ΔG = −30.0 − 400(−0.100).',
            formulaUsed: 'ΔG = ΔH − TΔS',
            explanation: 'ΔG = −30.0 − 400(−0.100) = −30.0 + 40.0 = +10.0 kJ/mol (nonspontaneous at 400 K!).',
          },
        ],
      },
    ],
  },

  // 8. CHEMICAL EQUILIBRIUM
  {
    id: 'equilibrium',
    title: 'Chemical Equilibrium',
    shortTitle: 'Equilibrium',
    subtitle: 'Kc, Kp, Reaction Quotient Q, Le Chatelier’s Principle & Ksp',
    iconKey: 'balance',
    rewardCardId: 'disc-lechatelier',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: K Expressions & Le Chatelier',
        subtitle: 'Predicting equilibrium shifts and comparing Q vs K',
        questions: [
          {
            id: 'eq-1-1',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'For the exothermic Haber reaction N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) (ΔH < 0), how does increasing total pressure shift equilibrium?',
            options: [
              'Shifts right toward NH₃ (fewer moles of gas: 4 mol → 2 mol)',
              'Shifts left toward N₂ and H₂',
              'No shift because K changes only with catalysts',
              'Stops the reverse reaction permanently',
            ],
            correctIndex: 0,
            hint: 'Count gas moles: 1 + 3 = 4 on the left vs 2 on the right.',
            formulaUsed: 'Le Chatelier: ↑P shifts toward fewer gas moles',
            explanation: 'Higher pressure is relieved by shifting toward the side with fewer gas molecules (2 mol NH₃ vs 4 mol reactants).',
          },
          {
            id: 'eq-1-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'If the reaction quotient Q is GREATER than the equilibrium constant K (Q > K), which direction will the reaction proceed?',
            options: [
              'In reverse (products → reactants) until Q = K',
              'Forward (reactants → products) until Q = K',
              'It is already at equilibrium',
              'K will automatically increase to match Q',
            ],
            correctIndex: 0,
            hint: 'Q = [Products]/[Reactants]. Too many products right now!',
            formulaUsed: 'Q > K ⇒ Reverse shift',
            explanation: 'When Q > K, the ratio of products to reactants exceeds equilibrium, so the reverse reaction dominates until Q drops to K.',
          },
          {
            id: 'eq-1-3',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'For A(g) ⇌ 2 B(g) at equilibrium, [A] = 0.20 M and [B] = 0.40 M. Calculate K_c.',
            numericAnswer: 0.80,
            numericUnit: 'K_c',
            tolerance: 0.02,
            hint: 'Remember stoichiometric exponents: K_c = [B]² / [A].',
            formulaUsed: 'K_c = [B]² / [A]',
            explanation: 'K_c = (0.40)² / 0.20 = 0.16 / 0.20 = 0.80.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Kp, Kc & Solubility Ksp',
        subtitle: 'Converting Kp ↔ Kc and sparingly soluble salts',
        questions: [
          {
            id: 'eq-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'For AgCl(s) ⇌ Ag⁺(aq) + Cl⁻(aq), if molar solubility in pure water is 1.3 × 10⁻⁵ M, calculate K_sp in units of 10⁻¹⁰ (enter the coefficient before 10⁻¹⁰).',
            numericAnswer: 1.69,
            numericUnit: '×10⁻¹⁰',
            tolerance: 0.03,
            hint: 'K_sp = [Ag⁺][Cl⁻] = s × s = s².',
            formulaUsed: 'K_sp = s²',
            explanation: 'K_sp = (1.3×10⁻⁵)² = 1.69 × 10⁻¹⁰.',
          },
          {
            id: 'eq-2-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Adding solid CaCO₃(s) to an equilibrium vessel containing CaCO₃(s) ⇌ CaO(s) + CO₂(g) will:',
            options: [
              'Cause zero shift because pure solids have constant activity (= 1)',
              'Shift equilibrium sharply right producing more CO₂',
              'Decrease the equilibrium constant Kp',
              'Consume all CO₂ gas',
            ],
            correctIndex: 0,
            hint: 'Pure solids and liquids are omitted from K_c and K_p expressions.',
            formulaUsed: 'K_p = P(CO₂)',
            explanation: 'Since K_p = P(CO₂) depends only on temperature, adding more solid CaCO₃ does not alter CO₂ pressure or shift equilibrium.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: ICE Tables & ΔG° Connection',
        subtitle: 'Quantitative equilibrium concentrations',
        questions: [
          {
            id: 'eq-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'For H₂(g) + I₂(g) ⇌ 2 HI(g), K_c = 64. If you start with 1.0 M H₂ and 1.0 M I₂ (and 0 HI), find [HI] at equilibrium (M).',
            numericAnswer: 1.6,
            numericUnit: 'M',
            tolerance: 0.02,
            hint: '64 = (2x)² / (1 − x)². Take square root of both sides: 8 = 2x / (1 − x)!',
            formulaUsed: '√K_c = 2x / (1 − x)',
            explanation: '2x / (1 − x) = 8 → 2x = 8 − 8x → 10x = 8 → x = 0.80 M. Thus [HI] = 2x = 1.60 M.',
          },
        ],
      },
    ],
  },

  // 9. ACIDS & BASES
  {
    id: 'acids-bases',
    title: 'Acids & Bases',
    shortTitle: 'Acids & Bases',
    subtitle: 'pH, pOH, weak acids Ka, buffers & Henderson-Hasselbalch titrations',
    iconKey: 'droplet',
    rewardCardId: 'gear-burette',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: pH, pOH & Strong Solutions',
        subtitle: 'Logarithmic acidity scale and neutralization stoichiometry',
        questions: [
          {
            id: 'ab-1-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Calculate the pH of a 0.0010 M (1.0 × 10⁻³ M) HCl strong acid solution.',
            numericAnswer: 3.0,
            numericUnit: 'pH',
            tolerance: 0.01,
            hint: 'HCl dissociates 100%, so [H⁺] = 10⁻³ M. Take −log₁₀(10⁻³).',
            formulaUsed: 'pH = −log₁₀[H⁺]',
            explanation: 'pH = −log₁₀(1.0 × 10⁻³) = 3.00.',
          },
          {
            id: 'ab-1-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'At 25 °C, a solution has pH = 11.4. What is its pOH?',
            numericAnswer: 2.6,
            numericUnit: 'pOH',
            tolerance: 0.02,
            hint: 'At 25 °C, pH + pOH = 14.00.',
            formulaUsed: 'pH + pOH = 14',
            explanation: 'pOH = 14.0 − 11.4 = 2.6.',
          },
          {
            id: 'ab-1-3',
            type: 'numeric',
            kind: 'Practical Lab',
            prompt: 'In a titration, 25.0 mL of 0.20 M HCl is neutralized completely by 0.25 M NaOH. What volume (mL) of NaOH is needed at equivalence?',
            numericAnswer: 20.0,
            numericUnit: 'mL',
            tolerance: 0.02,
            hint: '1:1 stoichiometry → M_a V_a = M_b V_b.',
            formulaUsed: 'V_b = (M_a × V_a) / M_b',
            explanation: 'V_b = (0.20 M × 25.0 mL) / 0.25 M = 20.0 mL.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Weak Acids & Buffers',
        subtitle: 'Ka ionization and Henderson-Hasselbalch buffer pH',
        questions: [
          {
            id: 'ab-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'An acetic acid buffer (pKₐ = 4.76) contains 0.30 M CH₃COOH and 0.30 M CH₃COO⁻. What is the buffer pH?',
            numericAnswer: 4.76,
            numericUnit: 'pH',
            tolerance: 0.01,
            hint: 'When [A⁻] = [HA], log₁₀(1) = 0, so pH = pKₐ.',
            formulaUsed: 'pH = pKₐ + log₁₀([A⁻]/[HA])',
            explanation: 'pH = 4.76 + log₁₀(0.30 / 0.30) = 4.76 + 0 = 4.76 (maximum buffer capacity!).',
          },
          {
            id: 'ab-2-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'At the equivalence point of titrating a WEAK acid (CH₃COOH) with a STRONG base (NaOH), why is the pH greater than 7?',
            options: [
              'The conjugate base CH₃COO⁻ hydrolyzes water to produce OH⁻ ions',
              'Excess Na⁺ reacts with water to form H₃O⁺',
              'Acetic acid turns into a strong acid at equivalence',
              'The indicator forces the pH to rise above 7',
            ],
            correctIndex: 0,
            hint: 'Only CH₃COO⁻ remains at equivalence, and it is a weak base.',
            formulaUsed: 'CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻',
            explanation: 'Conjugate base hydrolysis produces OH⁻ at equivalence, making pH ≈ 8.7 (well matched by phenolphthalein!).',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Diprotic & Weak Acid Ka',
        subtitle: 'Calculating [H⁺] from Ka and choosing indicators',
        questions: [
          {
            id: 'ab-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Find the pH of a 0.10 M weak acid HA with Kₐ = 1.0 × 10⁻⁵ (using small-x approximation x = √(Kₐ·C₀)).',
            numericAnswer: 3.0,
            numericUnit: 'pH',
            tolerance: 0.02,
            hint: '[H⁺] = √(1.0×10⁻⁵ × 0.10) = √(1.0×10⁻⁶) = 1.0×10⁻³ M.',
            formulaUsed: '[H⁺] ≈ √(Kₐ·C₀),  pH = −log[H⁺]',
            explanation: '[H⁺] = √(10⁻⁶) = 10⁻³ M → pH = 3.00.',
          },
        ],
      },
    ],
  },

  // 10. ELECTROCHEMISTRY
  {
    id: 'electrochemistry',
    title: 'Electrochemistry',
    shortTitle: 'Electrochem',
    subtitle: 'Redox balancing, Galvanic E°cell, Nernst Equation & Faraday electrolysis',
    iconKey: 'zap',
    rewardCardId: 'el-copper',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Redox & Galvanic Cells',
        subtitle: 'Oxidation states, anode/cathode roles, and E°cell',
        questions: [
          {
            id: 'ec-1-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Find the oxidation number of Manganese (Mn) in permanganate ion MnO₄⁻.',
            numericAnswer: 7,
            numericUnit: '',
            tolerance: 0.01,
            hint: 'Let Mn = x. Each O is −2, and total charge is −1: x + 4(−2) = −1.',
            formulaUsed: 'x + 4(−2) = −1',
            explanation: 'x − 8 = −1 → x = +7.',
          },
          {
            id: 'ec-1-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A Daniell cell pairs Cu²⁺/Cu (E° = +0.34 V) as cathode with Zn²⁺/Zn (E° = −0.76 V) as anode. Calculate E°_cell (V).',
            numericAnswer: 1.10,
            numericUnit: 'V',
            tolerance: 0.02,
            hint: 'E°_cell = E°_cathode − E°_anode.',
            formulaUsed: 'E°_cell = E°_cath − E°_an',
            explanation: 'E°_cell = +0.34 V − (−0.76 V) = +1.10 V.',
          },
          {
            id: 'ec-1-3',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'In any electrochemical cell (galvanic or electrolytic), which statement is ALWAYS true?',
            options: [
              'Oxidation occurs at the anode and reduction occurs at the cathode',
              'The anode is always positively charged',
              'Electrons flow through the salt bridge',
              'Cations migrate toward the anode',
            ],
            correctIndex: 0,
            hint: 'Mnemonic: AN OX and RED CAT!',
            formulaUsed: 'Anode = Oxidation, Cathode = Reduction',
            explanation: 'By definition, oxidation always takes place at the anode and reduction at the cathode; ions (not electrons) carry charge through the salt bridge.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Faraday’s Electrolysis',
        subtitle: 'Current, charge, and electroplated mass',
        questions: [
          {
            id: 'ec-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A current of 9.65 A plates copper (Cu²⁺ + 2 e⁻ → Cu, M = 63.55 g/mol) for 1000 s. Calculate mass plated in grams (F = 96485 C/mol).',
            numericAnswer: 3.18,
            numericUnit: 'g',
            tolerance: 0.03,
            hint: 'm = (I × t × M) / (n × F) with n = 2.',
            formulaUsed: 'm = (I · t · M) / (n · F)',
            explanation: 'm = (9.65 × 1000 × 63.55) / (2 × 96485) = 613257.5 / 192970 ≈ 3.18 g Cu.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Nernst & Gibbs Connection',
        subtitle: 'Non-standard potentials and spontaneity',
        questions: [
          {
            id: 'ec-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'For a 2-electron cell (n = 2) at 298 K with E° = +1.10 V, if Q = 100, find non-standard E (in V). Use E = E° − (0.0592/n)log₁₀(Q).',
            numericAnswer: 1.04,
            numericUnit: 'V',
            tolerance: 0.02,
            hint: 'log₁₀(100) = 2, so subtract (0.0592 / 2) × 2 = 0.0592 V.',
            formulaUsed: 'E = E° − (0.0592 / n) log₁₀(Q)',
            explanation: 'E = 1.10 − (0.0592/2)×2 = 1.10 − 0.0592 = 1.041 V.',
          },
        ],
      },
    ],
  },

  // 11. NUCLEAR CHEMISTRY
  {
    id: 'nuclear-chemistry',
    title: 'Nuclear Chemistry',
    shortTitle: 'Nuclear',
    subtitle: 'Alpha/Beta decay balancing, half-life kinetics & E = Δmc²',
    iconKey: 'radiation',
    rewardCardId: 'el-uranium',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Decay Modes & Half-Life',
        subtitle: 'Nuclear equation balancing and integer half-life steps',
        questions: [
          {
            id: 'nc-1-1',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'When Uranium-238 (²³⁸₉₂U) emits an alpha particle (⁴₂He), what is the daughter nuclide?',
            options: ['Thorium-234 (²³⁴₉₀Th)', 'Uranium-234 (²³⁴₉₂U)', 'Neptunium-238 (²³⁸₉₃Np)', 'Radium-234 (²³⁴₈₈Ra)'],
            correctIndex: 0,
            hint: 'Subtract 4 from mass number A and 2 from atomic number Z.',
            formulaUsed: '²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂He',
            explanation: 'A = 238 − 4 = 234; Z = 92 − 2 = 90 (Thorium, Th).',
          },
          {
            id: 'nc-1-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Iodine-131 has a half-life of 8.0 days. Starting with 80.0 g, how many grams remain after 24.0 days?',
            numericAnswer: 10.0,
            numericUnit: 'g',
            tolerance: 0.02,
            hint: '24.0 / 8.0 = 3 half-lives: 80 → 40 → 20 → 10.',
            formulaUsed: 'N = N₀ × (1/2)^(t / t₁/₂)',
            explanation: 'N = 80.0 × (0.5)³ = 80.0 / 8 = 10.0 g.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Decay Constant & Radiocarbon',
        subtitle: 'First-order decay constant k and elapsed age calculations',
        questions: [
          {
            id: 'nc-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A sample has decayed so that 1/16 (6.25%) of its initial Carbon-14 remains. If t₁/₂ = 5730 years, how old is the sample (years)?',
            numericAnswer: 22920,
            numericUnit: 'years',
            tolerance: 0.02,
            hint: '1/16 = (1/2)⁴, so 4 half-lives have passed.',
            formulaUsed: 't = 4 × t₁/₂',
            explanation: '4 × 5730 years = 22,920 years.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Mass Defect & Binding Energy',
        subtitle: 'Relativistic mass-energy conversion E = Δmc²',
        questions: [
          {
            id: 'nc-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A nuclear fusion reaction loses Δm = 2.0 × 10⁻⁵ kg of mass. Find the energy released in TJ (terajoules, 10¹² J; enter value in TJ).',
            numericAnswer: 1.8,
            numericUnit: 'TJ',
            tolerance: 0.03,
            hint: 'E = Δm·c² = (2.0×10⁻⁵) × (3.0×10⁸)² J, then divide by 10¹².',
            formulaUsed: 'E = Δm × c²',
            explanation: 'E = 2.0×10⁻⁵ × 8.988×10¹⁶ = 1.798×10¹² J ≈ 1.80 TJ.',
          },
        ],
      },
    ],
  },

  // 12. ORGANIC CHEMISTRY
  {
    id: 'organic-chemistry',
    title: 'Organic Chemistry',
    shortTitle: 'Organic Chem',
    subtitle: 'IUPAC naming, functional groups, IHD unsaturation, isomers & green yield',
    iconKey: 'dna',
    rewardCardId: 'disc-benzene',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Functional Groups & IHD',
        subtitle: 'Recognizing organic families and counting rings + π bonds',
        questions: [
          {
            id: 'oc-1-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'Calculate the Index of Hydrogen Deficiency (IHD / Degree of Unsaturation) for benzene (C₆H₆).',
            numericAnswer: 4,
            numericUnit: 'IHD',
            tolerance: 0.01,
            hint: 'IHD = (2C + 2 − H) / 2.',
            formulaUsed: 'IHD = (2C + 2 + N − X − H) / 2',
            explanation: 'IHD = (2(6) + 2 − 6) / 2 = 8 / 2 = 4 (1 ring + 3 π bonds).',
          },
          {
            id: 'oc-1-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Which functional group characterizes a carboxylic acid such as acetic acid (CH₃COOH)?',
            options: [
              'A carbonyl (C=O) bonded directly to a hydroxyl (–OH) group',
              'An oxygen atom bridging two alkyl groups (R–O–R′)',
              'A nitrogen bonded to three alkyl carbons',
              'A terminal C≡C triple bond',
            ],
            correctIndex: 0,
            hint: 'Carboxyl = Carbonyl + Hydroxyl.',
            formulaUsed: 'R–C(=O)–OH',
            explanation: 'Carboxylic acids contain the –COOH carboxyl group, whose conjugate base is resonance-stabilized.',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: IUPAC & Stereochemistry',
        subtitle: 'Naming branched chains and chiral centers',
        questions: [
          {
            id: 'oc-2-1',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'What is the maximum number of stereoisomers for a molecule with 3 independent chiral centers (and no meso symmetry)?',
            options: ['8', '6', '3', '4'],
            correctIndex: 0,
            hint: 'Use the 2ⁿ rule where n = number of chiral centers.',
            formulaUsed: 'Max Stereoisomers = 2ⁿ',
            explanation: '2³ = 8 stereoisomers (4 pairs of enantiomers).',
          },
          {
            id: 'oc-2-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'What is the IUPAC name for CH₃–CH(CH₃)–CH₂–CH₃?',
            options: ['2-methylbutane', '3-methylbutane', 'pentane', '2-ethylpropane'],
            correctIndex: 0,
            hint: 'Longest chain has 4 carbons (butane); number from the end giving the methyl branch the lowest locant.',
            formulaUsed: 'Lowest Locant Rule',
            explanation: 'Numbering left-to-right places the methyl group at C-2 instead of C-3 → 2-methylbutane.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: Atom Economy & Mechanisms',
        subtitle: 'SN1/SN2 reactions and green chemistry metrics',
        questions: [
          {
            id: 'oc-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'In an addition reaction A (60 g/mol) + B (40 g/mol) → AB (100 g/mol) with zero byproducts, what is the percent Atom Economy (%)?',
            numericAnswer: 100,
            numericUnit: '%',
            tolerance: 0.01,
            hint: 'Every single reactant atom ends up inside the desired product AB.',
            formulaUsed: '%AE = (M_desired / Σ M_reactants) × 100',
            explanation: '%AE = (100 / (60 + 40)) × 100 = 100%.',
          },
        ],
      },
    ],
  },

  // 13. SOLID STATE CHEMISTRY
  {
    id: 'solid-state',
    title: 'Solid State Chemistry',
    shortTitle: 'Solid State',
    subtitle: 'Cubic unit cells (SC/BCC/FCC), packing efficiency, density & Bragg’s Law',
    iconKey: 'cube',
    rewardCardId: 'el-gold',
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Unit Cells & Atoms per Cell',
        subtitle: 'Counting corner, face, and body-center atoms',
        questions: [
          {
            id: 'ss-1-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'How many net atoms (Z) belong to one Face-Centered Cubic (FCC) unit cell?',
            numericAnswer: 4,
            numericUnit: 'atoms',
            tolerance: 0.01,
            hint: '8 corners × (1/8) + 6 faces × (1/2).',
            formulaUsed: 'Z_FCC = 8(1/8) + 6(1/2)',
            explanation: 'Z = 1 + 3 = 4 atoms per FCC unit cell.',
          },
          {
            id: 'ss-1-2',
            type: 'mcq',
            kind: 'Conceptual',
            prompt: 'Which cubic lattice has the highest atomic packing efficiency (74%)?',
            options: [
              'Face-Centered Cubic (FCC)',
              'Body-Centered Cubic (BCC, 68%)',
              'Simple Cubic (SC, 52%)',
              'All cubic cells pack at 68%',
            ],
            correctIndex: 0,
            hint: 'FCC (cubic close-packed) achieves the theoretical Kepler packing limit.',
            formulaUsed: 'FCC Packing = π / (3√2) ≈ 74.05%',
            explanation: 'FCC has 74% packing efficiency and coordination number 12, higher than BCC (68%) and SC (52%).',
          },
        ],
      },
      {
        levelNumber: 2,
        title: 'Level 2: Edge Length & Crystal Density',
        subtitle: 'Linking atomic radius r to edge a and macroscopic density',
        questions: [
          {
            id: 'ss-2-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'A Simple Cubic (SC) metal has atomic radius r = 150 pm. Calculate its unit cell edge length a (in pm).',
            numericAnswer: 300,
            numericUnit: 'pm',
            tolerance: 0.01,
            hint: 'In Simple Cubic, atoms touch along the cube edge: a = 2r.',
            formulaUsed: 'a_SC = 2r',
            explanation: 'a = 2 × 150 pm = 300 pm.',
          },
          {
            id: 'ss-2-2',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'An FCC crystal (Z = 4) has M = 60.0 g/mol and cell volume a³ = 4.00 × 10⁻²³ cm³. Find density ρ (g/cm³) using Nₐ = 6.022×10²³.',
            numericAnswer: 9.96,
            numericUnit: 'g/cm³',
            tolerance: 0.03,
            hint: 'ρ = (Z × M) / (Nₐ × a³).',
            formulaUsed: 'ρ = (Z × M) / (Nₐ × a³)',
            explanation: 'ρ = (4 × 60.0) / (6.022×10²³ × 4.00×10⁻²³) = 240 / 24.088 ≈ 9.96 g/cm³.',
          },
        ],
      },
      {
        levelNumber: 3,
        title: 'Level 3: X-Ray Bragg Diffraction',
        subtitle: 'Solving Bragg’s Law nλ = 2d sin θ',
        questions: [
          {
            id: 'ss-3-1',
            type: 'numeric',
            kind: 'Problem-Solving',
            prompt: 'First-order X-ray diffraction (n = 1) occurs at Bragg angle θ = 30° using λ = 154 pm. Calculate crystal plane spacing d (in pm).',
            numericAnswer: 154,
            numericUnit: 'pm',
            tolerance: 0.02,
            hint: 'sin(30°) = 0.5, so 2 × d × 0.5 = d!',
            formulaUsed: 'd = (nλ) / (2 sin θ)',
            explanation: 'd = (1 × 154 pm) / (2 × sin 30°) = 154 / (2 × 0.5) = 154 pm.',
          },
        ],
      },
    ],
  },
];

// Deterministic date-seeded Daily Puzzle generator pulling curated problems across ALL topics
export function getDailyPuzzleQuestions(dateStr: string, salt = 0): { topicTitle: string; question: ChemistryQuestion }[] {
  const pool: { topicTitle: string; question: ChemistryQuestion }[] = [];
  for (const t of CHEMISTRY_TOPICS) {
    for (const lvl of t.levels) {
      for (const q of lvl.questions) {
        pool.push({ topicTitle: t.shortTitle, question: q });
      }
    }
  }

  // Deterministic hash from YYYY-MM-DD + optional practice salt
  let seed = salt * 9973;
  for (let i = 0; i < dateStr.length; i++) {
    seed = (seed * 31 + dateStr.charCodeAt(i)) >>> 0;
  }

  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Fisher-Yates shuffle on copy
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  // Ensure diverse topics (including lab safety & quantitative) by picking distinct topics first
  const picked: { topicTitle: string; question: ChemistryQuestion }[] = [];
  const usedTopics = new Set<string>();
  for (const item of copy) {
    if (!usedTopics.has(item.topicTitle)) {
      picked.push(item);
      usedTopics.add(item.topicTitle);
    }
    if (picked.length === 5) break;
  }

  return picked;
}
