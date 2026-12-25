import { MATRIX_IMAGES } from './assets';

export type MatrixRoute =
  | 'hub'
  | 'trd-heat'
  | 'eqbs'
  | 'lims'
  | 'lineage'
  | 'dashboard'
  | 'correlation'
  | 'efficiency'
  | 'ledger'
  | 'explorer'
  | 'guide';

export type HeatSource = 'TSK' | 'TSM' | 'TSJ' | 'TRD' | 'BENCH';

export type SampleStatus = 'IN_TESTING' | 'EQBS_BOOKED' | 'NEW_HEAT' | 'COMPLETED';

export interface SampleRequestItem {
  id: string;
  date: string;
  heatId: string;
  source: HeatSource;
  grade: string;
  gpmsId: string;
  labs: string;
  test: string;
  result: string;
  progressSteps: number;
  status: SampleStatus;
  statusLabel: string;
  done: boolean;
  doneAt: string;
  eqbsSlot: string;
  labInCharge: string;
  associate: string;
  stage5: string;
  stage6: string;
}

export interface LineageRecord {
  source: HeatSource;
  heatId: string;
  sampleId: string;
  researcher: string;
  projectId: string;
  labsEquipment: string;
  keyResult: string;
  tone: 'success' | 'warning';
}

export interface ExplorerRecord {
  sampleId: string;
  heatId: string;
  alloyFamily: string;
  chemistry: string;
  grade: string;
  gpmsId: string;
  propBand: string;
  microstructure: string;
  mechanical: string;
  equipment: string;
  date: string;
}

export interface ChemistryElementRow {
  symbol: string;
  label: string;
  target: number;
  min: number;
  max: number;
  step: number;
  maxOnly?: boolean;
}

export interface HeatCorrelationProfile {
  heatId: string;
  label: string;
  source: HeatSource;
  samplesMeta: string;
  projectMeta: string;
  cevBadge: string;
  specBadge: string;
  chemistry: { symbol: string; name: string; value: string; primary?: boolean }[];
  tests: {
    sampleId: string;
    equipment: string;
    ys: string;
    uts: string;
    el: string;
    hv10: string;
  }[];
  microBadge: string;
  ferrite: number;
  martensite: number;
  bainite: number;
  insight: string;
  scatterPoints: { cx: number; cy: number; label: string; highlight?: boolean }[];
}

export interface FacilityCard {
  id: string;
  shortName: string;
  fullName: string;
  lab: string;
  image: string;
  alt: string;
}

export const HUB_FACILITIES: FacilityCard[] = [
  {
    id: 'gleeble',
    shortName: 'Gleeble 3800',
    fullName: 'Gleeble 3800 Thermo-Mechanical Simulator (PDG)',
    lab: 'PDG',
    image: MATRIX_IMAGES.gleeble3800,
    alt: 'Thermo-mechanical simulator (Gleeble)',
  },
  {
    id: 'galv',
    shortName: 'Galv. Simulator',
    fullName: 'Hot Dip Galvanizing Simulator (SCG)',
    lab: 'SCG',
    image: MATRIX_IMAGES.galvSimulator,
    alt: 'Hot Dip Galvanizing Simulator',
  },
  {
    id: 'tensile',
    shortName: 'Tensile Testing',
    fullName: 'Servo-Hydraulic HSR Tensile 50 kN (PAG)',
    lab: 'PAG',
    image: MATRIX_IMAGES.tensileTesting,
    alt: 'Tensile testing facility',
  },
  {
    id: 'hydro',
    shortName: 'Hydroforming',
    fullName: 'Hydroforming Press (PAG)',
    lab: 'PAG',
    image: MATRIX_IMAGES.hydroformingPress,
    alt: 'Hydroforming press',
  },
  {
    id: 'coating',
    shortName: 'Pilot Coating',
    fullName: 'Pilot Coating Line (SCG)',
    lab: 'SCG',
    image: MATRIX_IMAGES.pilotCoating,
    alt: 'Pilot coating line',
  },
  {
    id: 'eis',
    shortName: 'EIS Corrosion',
    fullName: 'Electrochemical Impedance Spectroscopy (MCG/SCG)',
    lab: 'MCG / SCG',
    image: MATRIX_IMAGES.eisCorrosion,
    alt: 'Electrochemical Impedance Spectroscopy',
  },
];

export interface EqbsEquipment {
  id: string;
  name: string;
  code: string;
  lab: string;
  spec: string;
  defaultMethod: string;
  methods: string[];
  defaultDims: string;
  defaultTemp: string;
  defaultRate: string;
  defaultHistory: string;
  slots: string[];
  owners: string;
}

export const EQBS_CATALOG: EqbsEquipment[] = [
  {
    id: 'eq-104',
    name: 'Gleeble 3800 Simulator',
    code: 'PDG · EQ-104',
    lab: 'PDG',
    spec: '200 kN force · 10,000°C/s Joule heating · Hot compression & CCT',
    defaultMethod: 'Hot Compression & Dilatometry CCT (ASTM A1033)',
    methods: [
      'Hot Compression & Dilatometry CCT (ASTM A1033)',
      'Multi-Pass Plane Strain Compression',
      'Weld HAZ Thermal Cycle Simulation',
    ],
    defaultDims: 'Ø 10 mm × 15 mm cylinders · Qty: 6 blanks',
    defaultTemp: '950°C–1150°C @ 10°C/s, Hold 120s',
    defaultRate: '0.1 / 1.0 / 10 s⁻¹ · Cooling: 1–50°C/s',
    defaultHistory:
      'Reheated at 1220°C for 45 min, roughing + finishing mill rolled to 3.2 mm gauge, coiling temp 580°C (TSK HSM Line).',
    slots: [
      '28-Dec-2026 · 10:00–13:00 IST (Available)',
      '29-Dec-2026 · 14:00–17:00 IST (Available)',
      '30-Dec-2026 · 09:00–12:00 IST (Available)',
    ],
    owners: 'S. Chatterjee (In-Charge) · R. Verma (Assoc.)',
  },
  {
    id: 'eq-218',
    name: 'Spark OES Chemical Analyzer',
    code: 'MCG · EQ-218',
    lab: 'MCG',
    spec: '130–800 nm argon spark · Bulk wt% & ppm elemental analysis',
    defaultMethod: 'ASTM E415 Spark Atomic Emission Spectrometry',
    methods: [
      'ASTM E415 Spark Atomic Emission Spectrometry',
      'Trace Microalloy Verification (Nb/Ti/V/Mo)',
      'Ultra-Low Carbon Check (IF Grades)',
    ],
    defaultDims: '30 mm × 30 mm flat disc · Qty: 2 specimens',
    defaultTemp: 'Ambient 23°C · Argon purge 4.5 L/min',
    defaultRate: '3 burn spots per face · 40 s integration',
    defaultHistory: 'Surface belt-ground to 60-grit ZrO₂ finish prior to argon spark excitation.',
    slots: [
      '27-Dec-2026 · 09:30–11:00 IST (Available)',
      '28-Dec-2026 · 14:00–15:30 IST (Available)',
    ],
    owners: 'Dr. M. Das (In-Charge) · P. Roy (Assoc.)',
  },
  {
    id: 'eq-302',
    name: 'Servo-Hydraulic HSR Testing (50 kN)',
    code: 'PAG · EQ-302',
    lab: 'PAG',
    spec: 'Actuator up to 20 m/s · High strain rate AHSS crash validation',
    defaultMethod: 'ISO 26203-2 High Strain Rate Tensile',
    methods: [
      'ISO 26203-2 High Strain Rate Tensile',
      'Quasi-Static Tensile Reference (ISO 6892)',
      'Crash Energy Absorption Envelope',
    ],
    defaultDims: 'Flat dogbone 20 mm gauge · 1.2 mm thick · Qty: 9',
    defaultTemp: 'Ambient 25°C (Optional -40°C chamber)',
    defaultRate: '1 / 100 / 500 s⁻¹ engineering strain rate',
    defaultHistory: 'Cold-rolled & annealed AHSS DP980 coil sampled along rolling direction (RD).',
    slots: [
      '29-Dec-2026 · 10:00–13:00 IST (Available)',
      '30-Dec-2026 · 14:00–17:00 IST (Available)',
    ],
    owners: 'Dr. V. Joshi (In-Charge) · S. Gupta (Assoc.)',
  },
  {
    id: 'eq-409',
    name: 'Fronius MagicWave 4000 TIG/SMAW',
    code: 'WJG · EQ-409',
    lab: 'WJG',
    spec: '3–400 A, 10.1–33 V · Precision TIG & weld cladding trials',
    defaultMethod: 'Bead-on-Plate & HAZ Weldability Trial',
    methods: [
      'Bead-on-Plate & HAZ Weldability Trial',
      'Spot Weld LME Susceptibility Test',
      'Cross-Tension Joint Integrity (ISO 14272)',
    ],
    defaultDims: '150 mm × 100 mm coupons · Qty: 4 pairs',
    defaultTemp: 'Ambient · Optional 150°C preheat',
    defaultRate: 'Heat input 0.4–1.2 kJ/mm · Travel 180 mm/min',
    defaultHistory: 'Pickled and degreased sheet coupons with edge shear burrs removed.',
    slots: [
      '28-Dec-2026 · 10:00–12:30 IST (Available)',
      '31-Dec-2026 · 11:00–13:30 IST (Available)',
    ],
    owners: 'M. Das (In-Charge) · K. Rao (Assoc.)',
  },
  {
    id: 'eq-811',
    name: 'Plant QA Tensile & Charpy Lab',
    code: 'TSK QA · EQ-811',
    lab: 'TSK QA',
    spec: 'ASTM E8 / E23 · Coil head & tail mechanical verification',
    defaultMethod: 'ASTM E8 Sub-Size Sheet Tensile',
    methods: [
      'ASTM E8 Sub-Size Sheet Tensile',
      'ASTM E23 Charpy V-Notch Impact',
      'n-value & r-bar Formability Check',
    ],
    defaultDims: 'Standard JIS-5 / ASTM E8 blanks · Qty: 6',
    defaultTemp: 'Ambient 23°C (Charpy: -20°C / 0°C / 23°C)',
    defaultRate: 'Crosshead 2 mm/min elastic, 10 mm/min plastic',
    defaultHistory: 'Production coil head & tail samples linked directly to TSK Plant MIS.',
    slots: [
      '27-Dec-2026 · 15:00–17:00 IST (Available)',
      '28-Dec-2026 · 08:30–10:30 IST (Available)',
    ],
    owners: 'A. Tripathy (In-Charge) · R. Mohanty (Assoc.)',
  },
  {
    id: 'ext-iitm',
    name: 'IIT Madras High-Temp Creep Facility',
    code: 'EXT · IIT-M',
    lab: 'External',
    spec: 'External partner scope · Requires gate pass & sample dispatch',
    defaultMethod: 'ASTM E139 High-Temp Stress Rupture & Creep',
    methods: [
      'ASTM E139 High-Temp Stress Rupture & Creep',
      'Elevated Temp Low-Cycle Fatigue (LCF)',
      'Split Hopkinson Pressure Bar (SHPB)',
    ],
    defaultDims: 'M10 threaded cylindrical creep bars · Qty: 4',
    defaultTemp: '550°C–650°C isothermal furnace (±2°C)',
    defaultRate: 'Constant load 120–240 MPa up to 1000 h',
    defaultHistory: 'Requires R&D dispatch gate pass and sealed sample envelope.',
    slots: [
      '04-Jan-2027 · Dispatch Window (Available)',
      '11-Jan-2027 · Dispatch Window (Available)',
    ],
    owners: 'Dr. S. Raman (Partner Lead) · K. Subramanian',
  },
];

export const INITIAL_SAMPLES: SampleRequestItem[] = [
  {
    id: 'SMP-2026-TRD-0115',
    date: '25 Dec 2026',
    heatId: 'TRD-2026-IND-090',
    source: 'TRD',
    grade: 'New DP980 Lab Melt',
    gpmsId: 'POC: Idea-2026-114 (DP980)',
    labs: 'PDG Induction Melt · MCG OES',
    test: 'Induction Melt (50 kg) + Spark OES',
    result: 'Awaiting Cast Chemistry',
    progressSteps: 2,
    status: 'NEW_HEAT',
    statusLabel: 'New Heat Casting',
    done: false,
    doneAt: 'Pending',
    eqbsSlot: 'Induction Melt Queue #TRD-MELT-090',
    labInCharge: 'Dr. P. Kulkarni',
    associate: 'A. Sen (Melting Lab)',
    stage5: 'Melting Pending',
    stage6: 'Awaiting Cast',
  },
  {
    id: 'SMP-2026-TSK-0419D',
    date: '24 Dec 2026',
    heatId: 'TSK-H26-8841',
    source: 'TSK',
    grade: 'AHSS DP980 Coil',
    gpmsId: 'RD-2026-PA-0412',
    labs: 'WJG Fronius TIG · MCG Hardness',
    test: 'WJG Fronius TIG (HAZ Weld)',
    result: 'YS 610 / UTS 948 MPa · HV 295',
    progressSteps: 4,
    status: 'IN_TESTING',
    statusLabel: 'In Testing',
    done: false,
    doneAt: 'Pending',
    eqbsSlot: 'EQBS #EQBS-99441',
    labInCharge: 'M. Das (WJG)',
    associate: 'K. Rao',
    stage5: 'Active in WJG',
    stage6: 'Pending LIMS',
  },
  {
    id: 'SMP-2026-TSJ-0294',
    date: '22 Dec 2026',
    heatId: 'TSJ-H26-5104',
    source: 'TSJ',
    grade: 'IF-HS Auto Sheet',
    gpmsId: 'RD-2026-SC-0087',
    labs: 'WJG Fronius TIG · SCG Salt Spray',
    test: 'SCG Cyclic Salt Spray (480 h)',
    result: 'In Chamber (360/480 h)',
    progressSteps: 3,
    status: 'EQBS_BOOKED',
    statusLabel: 'EQBS Booked',
    done: false,
    doneAt: 'Pending',
    eqbsSlot: 'EQBS Slot #EQBS-99438 (28 Dec, 10:00)',
    labInCharge: 'M. Das (WJG)',
    associate: 'K. Rao',
    stage5: 'Queued in WJG',
    stage6: 'Pending LIMS',
  },
  {
    id: 'SMP-2026-TSK-0419C',
    date: '21 Dec 2026',
    heatId: 'TSK-H26-8841',
    source: 'TSK',
    grade: 'AHSS DP980 Coil',
    gpmsId: 'RD-2026-PA-0412',
    labs: 'PDG Gleeble 3800 · MCG OES',
    test: 'PDG Gleeble 3800 (25°C/s CCT)',
    result: 'Ac1 728°C · UTS 1012 MPa',
    progressSteps: 4,
    status: 'IN_TESTING',
    statusLabel: 'In Testing',
    done: true,
    doneAt: 'Done · 23 Dec, 16:40',
    eqbsSlot: 'EQBS Slot #EQBS-99412',
    labInCharge: 'Dr. S. Banerjee',
    associate: 'R. Verma (PDG Lab)',
    stage5: 'Active in PDG',
    stage6: 'Pending LIMS',
  },
  {
    id: 'SMP-2026-TSK-0419A',
    date: '19 Dec 2026',
    heatId: 'TSK-H26-8841',
    source: 'TSK',
    grade: 'AHSS DP980 Coil',
    gpmsId: 'RD-2026-PA-0412',
    labs: 'TSK Plant QA · MCG Spark OES',
    test: 'TSK QA Tensile + MCG Spark OES',
    result: 'YS 642 / UTS 994 MPa · El 14.8%',
    progressSteps: 6,
    status: 'COMPLETED',
    statusLabel: 'Completed',
    done: true,
    doneAt: 'Done · 20 Dec, 11:15',
    eqbsSlot: 'EQBS Slot #EQBS-99381',
    labInCharge: 'Dr. S. Banerjee',
    associate: 'R. Verma (PDG Lab)',
    stage5: 'Done · TSK QA + MCG',
    stage6: 'Synced to MaTRIx',
  },
  {
    id: 'SMP-2026-TRD-0112',
    date: '17 Dec 2026',
    heatId: 'TRD-2026-IND-090',
    source: 'TRD',
    grade: 'New DP980 Lab Melt',
    gpmsId: 'RD-2026-PA-0388',
    labs: 'PDG Strip Anneal · MCG XRD',
    test: 'Target Chemistry & CEV Check',
    result: 'CEV 0.562 · Bounds Valid',
    progressSteps: 6,
    status: 'COMPLETED',
    statusLabel: 'Completed',
    done: true,
    doneAt: 'Done · 17 Dec, 15:05',
    eqbsSlot: 'Completed via Present LIMS',
    labInCharge: 'Dr. S. Banerjee (PDG)',
    associate: 'Raw CSV & XRD Linked',
    stage5: 'Done · PDG + MCG',
    stage6: 'Synced to MaTRIx',
  },
  {
    id: 'SMP-2026-TSJ-0288',
    date: '15 Dec 2026',
    heatId: 'TSJ-H26-5104',
    source: 'TSJ',
    grade: 'IF-HS Auto Sheet',
    gpmsId: 'RD-2026-SC-0087',
    labs: 'TSJ QA Lab · SCG Coating',
    test: 'TSJ QA Tensile & r-bar Value',
    result: 'YS 168 / UTS 312 MPa · El 38.2%',
    progressSteps: 6,
    status: 'COMPLETED',
    statusLabel: 'Completed',
    done: true,
    doneAt: 'Done · 16 Dec, 14:30',
    eqbsSlot: 'Completed via Present LIMS',
    labInCharge: 'S. Nair (TSJ)',
    associate: 'K. Rao',
    stage5: 'Done · TSJ QA',
    stage6: 'Synced to MaTRIx',
  },
  {
    id: 'SMP-2026-TSM-0095',
    date: '12 Dec 2026',
    heatId: 'TSM-H26-3318',
    source: 'TSM',
    grade: 'Wear Plate (CMP-902)',
    gpmsId: 'Complaint #CMP-902',
    labs: 'PAG HSR 50 kN · IIT Madras',
    test: 'PAG HSR 50 kN + IIT Madras',
    result: 'UTS 1030 MPa · 84% Match',
    progressSteps: 6,
    status: 'COMPLETED',
    statusLabel: 'Completed',
    done: true,
    doneAt: 'Done · 14 Dec, 17:50',
    eqbsSlot: 'Completed via Present LIMS',
    labInCharge: 'Dr. V. Joshi (PAG)',
    associate: 'Raw CSV & Report Linked',
    stage5: 'Done · PAG + IIT',
    stage6: 'Synced to MaTRIx',
  },
  {
    id: 'SMP-2026-TSK-0402',
    date: '11 Dec 2026',
    heatId: 'TSK-H26-8790',
    source: 'TSK',
    grade: 'Benchmark: Auto OEM Grade',
    gpmsId: 'Benchmark: Auto OEM Grade',
    labs: 'TSK Plant QA Lab · MCG SEM',
    test: 'TSK Plant QA Tensile + MCG SEM',
    result: 'SEM Imaging In Progress',
    progressSteps: 5,
    status: 'IN_TESTING',
    statusLabel: 'In Testing',
    done: false,
    doneAt: 'Pending',
    eqbsSlot: 'EQBS Slot #EQBS-99395',
    labInCharge: 'Dr. M. Das (MCG)',
    associate: 'R. Verma',
    stage5: 'Active in MCG',
    stage6: 'Partial LIMS',
  },
];

export const INITIAL_LINEAGE: LineageRecord[] = [
  {
    source: 'TSK',
    heatId: 'TSK-H26-8841',
    sampleId: 'SMP-2026-TSK-0419',
    researcher: 'Dr. A. Mukherjee (P-48219)',
    projectId: 'RD-2026-PA-0412',
    labsEquipment: 'PDG Gleeble 3800 · MCG OES',
    keyResult: 'Ac1 728°C · 184.6 MPa',
    tone: 'success',
  },
  {
    source: 'TRD',
    heatId: 'TRD-2026-IND-090',
    sampleId: 'SMP-2026-TRD-0112',
    researcher: 'Dr. A. Mukherjee (P-48219)',
    projectId: 'POC: Idea-2026-114 (DP980)',
    labsEquipment: 'PDG Induction Melt · MCG OES',
    keyResult: 'CEV 0.562 · Chemistry Valid',
    tone: 'success',
  },
  {
    source: 'TSJ',
    heatId: 'TSJ-H26-5104',
    sampleId: 'SMP-2026-TSJ-0288',
    researcher: 'S. Nair (P-39104)',
    projectId: 'RD-2026-SC-0087',
    labsEquipment: 'SCG Salt Spray · WJG TIG',
    keyResult: 'Zero Weld Defects · Pass',
    tone: 'success',
  },
  {
    source: 'TSM',
    heatId: 'TSM-H26-3318',
    sampleId: 'SMP-2026-TSM-0095',
    researcher: 'Scientific Services (P-51208)',
    projectId: 'CCHP-2026-SS-0902 (Failure Analysis)',
    labsEquipment: 'PAG HSR 50 kN · IIT Madras',
    keyResult: 'MIS Linked · 84% Match',
    tone: 'warning',
  },
  {
    source: 'BENCH',
    heatId: 'TRD-2026-BNCH-014',
    sampleId: 'SMP-2026-BNCH-014',
    researcher: 'Scientific Services (P-51208)',
    projectId: 'Benchmark / Competitor Analysis',
    labsEquipment: 'MCG Spark OES · SEM-EDS',
    keyResult: 'Tentative → Verified DP980',
    tone: 'success',
  },
];

export const INITIAL_EXPLORER_RECORDS: ExplorerRecord[] = [
  {
    sampleId: 'SMP-2026-TSK-0419A',
    heatId: 'TSK-H26-8841',
    alloyFamily: '0.14C–2.10Mn–0.45Si–0.03Nb',
    chemistry: '0.142C · 2.11Mn · 0.44Si · 0.031Nb',
    grade: 'DP980-CR',
    gpmsId: 'RD-2026-PA-0412',
    propBand: 'Ferrite + Martensite (UTS 950–1050 MPa)',
    microstructure: '62% Ferrite + 31% Martensite + 7% Bainite',
    mechanical: 'YS 642 · UTS 994 MPa · El 14.8%',
    equipment: 'Gleeble 3800 · Spark OES',
    date: '20 Dec 2026',
  },
  {
    sampleId: 'SMP-2026-TSK-0419C',
    heatId: 'TSK-H26-8841',
    alloyFamily: '0.14C–2.10Mn–0.45Si–0.03Nb',
    chemistry: '0.142C · 2.11Mn · 0.44Si · 0.031Nb',
    grade: 'DP980-CR',
    gpmsId: 'RD-2026-PA-0412',
    propBand: 'Ferrite + Martensite (UTS 950–1050 MPa)',
    microstructure: '58% Ferrite + 34% Martensite + 8% Bainite',
    mechanical: 'Ac1 728°C · UTS 1012 MPa · HV 305',
    equipment: 'PDG Gleeble 3800 (25°C/s)',
    date: '23 Dec 2026',
  },
  {
    sampleId: 'SMP-2025-TRD-0411',
    heatId: 'TRD-2025-IND-211',
    alloyFamily: '0.14C–2.10Mn–0.45Si–0.03Nb',
    chemistry: '0.141C · 2.08Mn · 0.44Si · 0.031Nb',
    grade: 'DP980-CR',
    gpmsId: 'RD-2026-PA-0412',
    propBand: 'Ferrite + Martensite (UTS 950–1050 MPa)',
    microstructure: '60% Ferrite + 32% Martensite + 8% Bainite',
    mechanical: 'YS 648 · UTS 1005 MPa · El 14.5%',
    equipment: 'PDG Gleeble 3800 · Tensile',
    date: '14 Nov 2025',
  },
  {
    sampleId: 'SMP-2026-TRD-0112',
    heatId: 'TRD-2026-IND-090',
    alloyFamily: '0.14C–2.10Mn–0.45Si–0.03Nb',
    chemistry: '0.138C · 2.09Mn · 0.46Si · 0.029Nb',
    grade: 'DP980-CR',
    gpmsId: 'POC Idea-2026-114',
    propBand: 'Ferrite + Martensite (UTS 950–1050 MPa)',
    microstructure: '61% Ferrite + 33% Martensite + 6% Bainite',
    mechanical: 'CEV 0.562 · YS 635 · UTS 988 MPa',
    equipment: 'PDG Induction Melt · MCG OES',
    date: '17 Dec 2026',
  },
  {
    sampleId: 'SMP-2026-BNCH-014',
    heatId: 'TRD-2026-BNCH-014',
    alloyFamily: '0.14C–2.10Mn–0.45Si–0.03Nb',
    chemistry: '0.145C · 2.14Mn · 0.42Si · 0.028Nb (Verified)',
    grade: 'Competitor DP980-eq',
    gpmsId: 'Benchmark / Competitor',
    propBand: 'Ferrite + Martensite (UTS 950–1050 MPa)',
    microstructure: '59% Ferrite + 35% Martensite + 6% Bainite',
    mechanical: 'YS 655 · UTS 1018 MPa · El 14.1%',
    equipment: 'MCG Spark OES · SEM-EDS',
    date: '22 Dec 2026',
  },
  {
    sampleId: 'SMP-2026-TRD-0074',
    heatId: 'TRD-2026-IND-074',
    alloyFamily: '0.18C–1.50Mn–0.80Al–0.40Si',
    chemistry: '0.182C · 1.51Mn · 0.79Al · 0.41Si',
    grade: 'TRIP780-Al',
    gpmsId: 'RD-2026-PD-0198',
    propBand: 'Ferrite + Bainite + RA (UTS 750–850 MPa)',
    microstructure: '55% Ferrite + 30% Bainite + 15% Retained Austenite',
    mechanical: 'YS 490 · UTS 805 MPa · El 24.5%',
    equipment: 'PDG CAL/CGL Simulator · XRD',
    date: '10 Dec 2026',
  },
  {
    sampleId: 'SMP-2026-TSJ-0288',
    heatId: 'TSJ-H26-5104',
    alloyFamily: '0.002C–0.12Mn–0.04Ti (IF-HS)',
    chemistry: '0.0022C · 0.12Mn · 0.041Ti · 0.008P',
    grade: 'IF-HS Auto Sheet',
    gpmsId: 'RD-2026-SC-0087',
    propBand: 'Single-Phase Ferrite (UTS 300–350 MPa)',
    microstructure: '100% Equiaxed Ferrite (GS 12.4 µm)',
    mechanical: 'YS 168 · UTS 312 MPa · El 38.2%',
    equipment: 'TSJ QA Tensile · r-bar Value',
    date: '16 Dec 2026',
  },
  {
    sampleId: 'SMP-2026-TSM-0095',
    heatId: 'TSM-H26-3318',
    alloyFamily: '0.22C–1.45Mn–0.30Cr–0.002B',
    chemistry: '0.221C · 1.46Mn · 0.31Cr · 0.0022B',
    grade: 'Wear Plate (CMP-902)',
    gpmsId: 'CCHP-2026-SS-0902',
    propBand: 'Tempered Martensite (UTS 1000–1100 MPa)',
    microstructure: '92% Tempered Martensite + 8% Bainite',
    mechanical: 'YS 895 · UTS 1030 MPa · HV 340',
    equipment: 'PAG HSR 50 kN · IIT Madras',
    date: '14 Dec 2026',
  },
];

export const INITIAL_CHEMISTRY_ROWS: ChemistryElementRow[] = [
  { symbol: 'C', label: 'C (Carbon)', target: 0.14, min: 0.12, max: 0.16, step: 0.005 },
  { symbol: 'Mn', label: 'Mn (Manganese)', target: 2.1, min: 1.95, max: 2.25, step: 0.01 },
  { symbol: 'Si', label: 'Si (Silicon)', target: 0.45, min: 0.4, max: 0.5, step: 0.01 },
  { symbol: 'Cr', label: 'Cr (Chromium)', target: 0.3, min: 0.25, max: 0.35, step: 0.01 },
  { symbol: 'Mo', label: 'Mo (Molybdenum)', target: 0.12, min: 0.1, max: 0.15, step: 0.01 },
  { symbol: 'Nb', label: 'Nb (Niobium)', target: 0.03, min: 0.02, max: 0.04, step: 0.005 },
  { symbol: 'S', label: 'S (Sulfur max)', target: 0.005, min: 0, max: 0.008, step: 0.001, maxOnly: true },
  { symbol: 'P', label: 'P (Phosphorus max)', target: 0.01, min: 0, max: 0.015, step: 0.001, maxOnly: true },
];

export const HEAT_CORRELATION_PROFILES: Record<string, HeatCorrelationProfile> = {
  'TSK-H26-8841': {
    heatId: 'TSK-H26-8841',
    label: 'TSK-H26-8841 (TSK · AHSS DP980 Coil)',
    source: 'TSK',
    samplesMeta: '4 Samples · PDG, MCG, PAG, TSK QA',
    projectMeta: 'RD-2026-PA-0412',
    cevBadge: 'CEV (IIW): 0.562 · Chemistry Verified',
    specBadge: 'Within Spec',
    chemistry: [
      { symbol: 'C', name: 'Carbon', value: '0.142%', primary: true },
      { symbol: 'Mn', name: 'Manganese', value: '2.110%', primary: true },
      { symbol: 'Si', name: 'Silicon', value: '0.460%', primary: true },
      { symbol: 'Cr', name: 'Chromium', value: '0.350%' },
      { symbol: 'Al', name: 'Aluminum', value: '0.038%' },
      { symbol: 'Nb', name: 'Niobium', value: '0.032%' },
      { symbol: 'Ti', name: 'Titanium', value: '0.018%' },
      { symbol: 'P', name: 'Phosphorus', value: '0.011%' },
      { symbol: 'S', name: 'Sulfur', value: '0.004%' },
    ],
    tests: [
      { sampleId: 'SMP-2026-TSK-0419A', equipment: 'TSK QA Tensile (Coil Head)', ys: '642', uts: '994', el: '14.8%', hv10: '312' },
      { sampleId: 'SMP-2026-TSK-0419B', equipment: 'PAG HSR 50 kN (100/s Crash)', ys: '718', uts: '1062', el: '13.2%', hv10: '324' },
      { sampleId: 'SMP-2026-TSK-0419C', equipment: 'PDG Gleeble 3800 (25°C/s CCT)', ys: '655', uts: '1012', el: '14.1%', hv10: '318' },
      { sampleId: 'SMP-2026-TSK-0419D', equipment: 'WJG Fronius TIG (HAZ Zone)', ys: '610', uts: '948', el: '11.6%', hv10: '295' },
    ],
    microBadge: 'Grain Size: 8.4 µm · Ferrite-Martensite Dual Phase',
    ferrite: 62,
    martensite: 28,
    bainite: 10,
    insight:
      '2.11% Mn + 0.35% Cr hardenability yields 28% martensite (UTS 994–1062 MPa), while 0.032% Nb refines ferrite grains to 8.4 µm, sustaining 14.8% elongation.',
    scatterPoints: [
      { cx: 360, cy: 82, label: '0419A: 994 MPa / 14.8%' },
      { cx: 412, cy: 95, label: '0419B: 1062 MPa / 13.2%' },
      { cx: 375, cy: 86, label: '0419C: 1012 MPa / 14.1%' },
      { cx: 328, cy: 108, label: '0419D (HAZ): 948 MPa / 11.6%', highlight: true },
    ],
  },
  'TRD-2026-IND-089': {
    heatId: 'TRD-2026-IND-089',
    label: 'TRD-2026-IND-089 (TRD · Nb-Ti Lab Melt)',
    source: 'TRD',
    samplesMeta: '3 Samples · PDG Induction, MCG OES/SEM',
    projectMeta: 'POC: Idea-2026-114',
    cevBadge: 'CEV (IIW): 0.548 · Pilot Melt Verified',
    specBadge: 'Pilot Melt',
    chemistry: [
      { symbol: 'C', name: 'Carbon', value: '0.138%', primary: true },
      { symbol: 'Mn', name: 'Manganese', value: '2.090%', primary: true },
      { symbol: 'Si', name: 'Silicon', value: '0.460%', primary: true },
      { symbol: 'Cr', name: 'Chromium', value: '0.280%' },
      { symbol: 'Mo', name: 'Molybdenum', value: '0.115%' },
      { symbol: 'Nb', name: 'Niobium', value: '0.029%' },
      { symbol: 'Ti', name: 'Titanium', value: '0.021%' },
      { symbol: 'P', name: 'Phosphorus', value: '0.009%' },
      { symbol: 'S', name: 'Sulfur', value: '0.004%' },
    ],
    tests: [
      { sampleId: 'SMP-2026-TRD-0112A', equipment: 'PDG Strip Anneal (Lab Rolled)', ys: '662', uts: '1045', el: '13.9%', hv10: '328' },
      { sampleId: 'SMP-2026-TRD-0112B', equipment: 'MCG XRD Retained Austenite', ys: '635', uts: '988', el: '14.4%', hv10: '310' },
      { sampleId: 'SMP-2026-TRD-0112C', equipment: 'PDG Gleeble (35°C/s Quench)', ys: '690', uts: '1070', el: '12.5%', hv10: '335' },
    ],
    microBadge: 'Grain Size: 7.1 µm · Fine Dual-Phase',
    ferrite: 58,
    martensite: 34,
    bainite: 8,
    insight:
      'Higher 34% martensite fraction in the 50 kg induction melt raises UTS to 1045 MPa with 7.1 µm Nb-pinned prior austenite grains.',
    scatterPoints: [
      { cx: 398, cy: 90, label: '0112A: 1045 MPa / 13.9%' },
      { cx: 355, cy: 84, label: '0112B: 988 MPa / 14.4%' },
      { cx: 418, cy: 102, label: '0112C: 1070 MPa / 12.5%', highlight: true },
    ],
  },
  'TSJ-H26-5104': {
    heatId: 'TSJ-H26-5104',
    label: 'TSJ-H26-5104 (TSJ · IF-HS Auto Sheet)',
    source: 'TSJ',
    samplesMeta: '3 Samples · SCG, WJG, TSJ QA',
    projectMeta: 'RD-2026-SC-0087',
    cevBadge: 'CEV (IIW): 0.145 · Ultra-Low Carbon IF-HS',
    specBadge: 'Within Spec',
    chemistry: [
      { symbol: 'C', name: 'Carbon', value: '0.004%', primary: true },
      { symbol: 'Mn', name: 'Manganese', value: '0.120%', primary: true },
      { symbol: 'Si', name: 'Silicon', value: '0.015%', primary: true },
      { symbol: 'Ti', name: 'Titanium', value: '0.041%' },
      { symbol: 'Al', name: 'Aluminum', value: '0.032%' },
      { symbol: 'Nb', name: 'Niobium', value: '0.002%' },
      { symbol: 'N', name: 'Nitrogen', value: '0.003%' },
      { symbol: 'P', name: 'Phosphorus', value: '0.008%' },
      { symbol: 'S', name: 'Sulfur', value: '0.005%' },
    ],
    tests: [
      { sampleId: 'SMP-2026-TSJ-0288', equipment: 'TSJ QA Tensile & r-bar', ys: '168', uts: '312', el: '38.2%', hv10: '98' },
      { sampleId: 'SMP-2026-TSJ-0291', equipment: 'WJG TIG Weld Cross-Section', ys: '174', uts: '320', el: '36.8%', hv10: '104' },
      { sampleId: 'SMP-2026-TSJ-0294', equipment: 'SCG Galvanized Reference', ys: '171', uts: '318', el: '37.4%', hv10: '101' },
    ],
    microBadge: 'Grain Size: 14.2 µm · Equiaxed Ferrite',
    ferrite: 96,
    martensite: 0,
    bainite: 4,
    insight:
      'Ultra-low carbon (0.004%) Ti-stabilized interstitial-free matrix yields 96% equiaxed ferrite with >36% total elongation for deep drawing.',
    scatterPoints: [
      { cx: 112, cy: 36, label: '0288: 312 MPa / 38.2%' },
      { cx: 120, cy: 42, label: '0291: 320 MPa / 36.8%' },
      { cx: 118, cy: 39, label: '0294: 318 MPa / 37.4%', highlight: true },
    ],
  },
};

export const LAB_GROUP_UTIL = [
  { code: 'PDG', name: 'PDG — Product Development', util: 86, tat: '3.4d TAT', tone: 'warning' as const },
  { code: 'MCG', name: 'MCG — Material Characterization', util: 84, tat: '2.8d TAT', tone: 'success' as const },
  { code: 'PAG', name: 'PAG — Product Application', util: 79, tat: '3.1d TAT', tone: 'success' as const },
  { code: 'WJG', name: 'WJG — Welding & Joining', util: 72, tat: '2.9d TAT', tone: 'info' as const },
  { code: 'SCG', name: 'SCG — Surface Coating', util: 68, tat: '4.1d TAT', tone: 'info' as const },
];

export const LAB_EQUIP_UTIL = [
  { equip: 'Gleeble 3800 Simulator', grp: 'PDG', booked: '147 / 160 h', pct: 92, tat: '3.8 d', load: 'High Load' as const },
  { equip: 'Spark OES Chemical Analyzer', grp: 'MCG', booked: '141 / 160 h', pct: 88, tat: '1.4 d', load: 'High Load' as const },
  { equip: 'Induction Melting (25–100 kg)', grp: 'PDG', booked: '128 / 160 h', pct: 80, tat: '4.2 d', load: 'Optimal' as const },
  { equip: 'Servo-Hydraulic HSR (50 kN)', grp: 'PAG', booked: '126 / 160 h', pct: 79, tat: '3.1 d', load: 'Optimal' as const },
  { equip: 'FE-SEM / EBSD Microstructure', grp: 'MCG', booked: '125 / 160 h', pct: 78, tat: '3.5 d', load: 'Optimal' as const },
  { equip: 'Fronius MagicWave 4000 TIG', grp: 'WJG', booked: '115 / 160 h', pct: 72, tat: '2.9 d', load: 'Available' as const },
  { equip: 'Cyclic Salt Spray Chamber', grp: 'SCG', booked: '109 / 160 h', pct: 68, tat: '4.1 d', load: 'Available' as const },
];

export const GROUP_KPIS: Record<string, { util: string; tat: string; adh: string }> = {
  ALL: { util: '78.4%', tat: '3.2 Days', adh: '91.6%' },
  PDG: { util: '86.0%', tat: '3.4 Days', adh: '89.2%' },
  MCG: { util: '84.0%', tat: '2.8 Days', adh: '93.8%' },
  PAG: { util: '79.0%', tat: '3.1 Days', adh: '92.4%' },
  WJG: { util: '72.0%', tat: '2.9 Days', adh: '94.1%' },
  SCG: { util: '68.0%', tat: '4.1 Days', adh: '90.5%' },
};

export const MONTHLY_UTIL_TREND = [
  { month: 'Jul', util: 68, tests: 294, barH: 68, y: 72, lineY: 78 },
  { month: 'Aug', util: 71, tests: 318, barH: 75, y: 65, lineY: 72 },
  { month: 'Sep', util: 74, tests: 346, barH: 82, y: 58, lineY: 64 },
  { month: 'Oct', util: 75, tests: 369, barH: 88, y: 52, lineY: 60 },
  { month: 'Nov', util: 77, tests: 392, barH: 95, y: 45, lineY: 50 },
  { month: 'Dec', util: 78.4, tests: 418, barH: 106, y: 34, lineY: 42 },
];
