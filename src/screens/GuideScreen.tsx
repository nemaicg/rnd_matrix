import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';
import type { MatrixRoute } from '../data/seedData';

type ScenarioKey = 'gpms' | 'failure' | 'benchmark' | 'trd';
type HeatExampleKey = 'tsk' | 'trd' | 'bnch';

interface ScenarioConfig {
  id: ScenarioKey;
  title: string;
  subtitle: string;
  icon: string;
  learnings: string[];
  prescribed: { lab: string; test: string; purpose: string; priority: string }[];
}

const SCENARIOS: Record<ScenarioKey, ScenarioConfig> = {
  gpms: {
    id: 'gpms',
    title: 'GPMS 2.0 NPD',
    subtitle: 'New product development & automotive grade validation',
    icon: 'rocket_launch',
    learnings: [
      'TSK-H26-8841 (94% match) already has complete TSK QA tensile (YS 642 / UTS 994 MPa) and MCG Spark OES.',
      'Gleeble 25°C/s CCT curve confirms clean Ac1 728°C / Ac3 842°C transformation window without pearlite banding.',
      'Reuse baseline chemistry & quasi-static curves to save ~14 lab hours before booking crash-rate tests.',
    ],
    prescribed: [
      { lab: 'PAG', test: 'Servo-Hydraulic HSR Tensile (100/s)', purpose: 'Crash energy absorption delta', priority: 'High' },
      { lab: 'WJG', test: 'Fronius TIG HAZ Weldability', purpose: 'Spot & seam weld softening check', priority: 'Medium' },
      { lab: 'SCG', test: 'Cyclic Salt Spray (480 h)', purpose: 'Coating adhesion validation', priority: 'Standard' },
    ],
  },
  failure: {
    id: 'failure',
    title: 'Failure Analysis (CCHP)',
    subtitle: 'Root-cause investigation for customer complaints',
    icon: 'troubleshoot',
    learnings: [
      'Complaint #CMP-902 (TSM-H26-3318) links directly to Plant MIS slab/coil history for segregation audit.',
      'Prior Wear Plate records show elevated HV 340 hardness correlating with 92% tempered martensite.',
      'Always verify actual Spark OES wt% before comparing fracture toughness to reference grades.',
    ],
    prescribed: [
      { lab: 'MCG', test: 'FE-SEM / EDS Fractography', purpose: 'Identify inclusion or cleavage origin', priority: 'Critical' },
      { lab: 'MCG', test: 'Spark OES Check Analysis', purpose: 'Confirm C/Mn/P segregation band', priority: 'High' },
      { lab: 'TSK QA', test: 'Sub-Zero Charpy V-Notch (-20°C)', purpose: 'Verify ductile-to-brittle transition', priority: 'High' },
    ],
  },
  benchmark: {
    id: 'benchmark',
    title: 'Benchmark Sample Study',
    subtitle: 'Competitor tear-down & reverse engineering',
    icon: 'compare',
    learnings: [
      'TRD-2026-BNCH-014 enters with tentative chemistry until MCG Spark OES promotes it to Verified.',
      'Once verified, MaTRIx automatically maps nearest Tata Steel equivalent (DP980-CR, 94% match).',
      'Retain EBSD phase maps under the same Heat ID to avoid redundant tear-down tests next quarter.',
    ],
    prescribed: [
      { lab: 'MCG', test: 'ASTM E415 Spark OES + ICP', purpose: 'Promote Tentative → Verified chemistry', priority: 'Critical' },
      { lab: 'MCG', test: 'EBSD Grain & Phase Mapping', purpose: 'Quantify Ferrite / Martensite / RA %', priority: 'High' },
      { lab: 'PAG', test: 'Quasi-Static Tensile + r-bar', purpose: 'Benchmark formability envelope', priority: 'Medium' },
    ],
  },
  trd: {
    id: 'trd',
    title: 'New R&D Heat (TRD)',
    subtitle: '50–100 kg induction melt & alloy tolerance trials',
    icon: 'local_fire_department',
    learnings: [
      'Assign a unique TRD Heat ID before melting so cast chemistry, rolling logs & lab tests share one key.',
      'Monitor IIW CEV live in the TRD Heat Form (target ≤ 0.58 for weldable AHSS DP980 trials).',
      'Compare target bounds against TRD-2025-IND-211 to cut duplicate dilatometry runs.',
    ],
    prescribed: [
      { lab: 'PDG', test: 'Induction Melt (50 kg) + Cast', purpose: 'Produce pilot ingot & slab blanks', priority: 'Critical' },
      { lab: 'MCG', test: 'Spark OES Chemistry Verification', purpose: 'Validate actual vs. target tolerances', priority: 'Critical' },
      { lab: 'PDG', test: 'Gleeble 3800 Hot Compression', purpose: 'Build processing window & CCT map', priority: 'High' },
    ],
  },
};

const PLAYBOOK_STEPS: { num: string; title: string; desc: string; cta: string; target: MatrixRoute }[] = [
  { num: '01', title: 'Register Heat Anchor', desc: 'Select plant MIS heat or mint a new TRD Heat ID with CEV bounds.', cta: 'Open TRD Form', target: 'trd-heat' },
  { num: '02', title: 'Search Prior Results', desc: 'Check 5-lens Explorer for ≥80% similar chemistry or grades first.', cta: 'Open Explorer', target: 'explorer' },
  { num: '03', title: 'Book Delta Tests in EQBS', desc: 'Schedule only missing lab characterizations with parameters.', cta: 'Book EQBS', target: 'eqbs' },
  { num: '04', title: 'Track & Stamp Execution', desc: 'Monitor live queue and mark test rows Done in the Heat Ledger.', cta: 'Open Ledger', target: 'ledger' },
  { num: '05', title: 'Correlate & Decide', desc: 'Link chemistry, microstructure & mechanical envelopes in one view.', cta: 'Correlate', target: 'correlation' },
];

const FLOW_EXAMPLES: Record<
  HeatExampleKey,
  {
    label: string;
    heatId: string;
    source: string;
    researchers: { name: string; project: string; focus: string }[];
    procedure: string;
    outcome: string;
  }
> = {
  tsk: {
    label: 'TSK-H26-8841 (Plant Coil)',
    heatId: 'TSK-H26-8841',
    source: 'Plant MIS Production Heat · AHSS DP980 Coil',
    researchers: [
      { name: 'Dr. A. Mukherjee (P-48219)', project: 'RD-2026-PA-0412', focus: 'Gleeble 25°C/s CCT' },
      { name: 'Dr. V. Joshi (PAG)', project: 'Auto Crash Envelope', focus: 'HSR 100/s Tensile' },
      { name: 'M. Das (WJG)', project: 'Weldability Audit', focus: 'Fronius TIG HAZ' },
    ],
    procedure: 'TSK QA Tensile → MCG Spark OES → PDG Gleeble 3800 → WJG TIG Cross-Section',
    outcome: 'YS 642 / UTS 994 MPa · El 14.8% · CEV 0.562 Verified across 3 parallel research tracks.',
  },
  trd: {
    label: 'TRD-2026-IND-090 (Pilot Melt)',
    heatId: 'TRD-2026-IND-090',
    source: 'R&D 50 kg Induction Melt · Nb-Ti Microalloy',
    researchers: [
      { name: 'Dr. A. Mukherjee (P-48219)', project: 'POC Idea-2026-114', focus: 'Target Chemistry & CEV' },
      { name: 'Dr. P. Kulkarni (PDG)', project: 'Pilot Ingot Casting', focus: 'Strip Rolling + Anneal' },
      { name: 'Dr. M. Das (MCG)', project: 'OES + XRD Check', focus: 'Phase Fraction Audit' },
    ],
    procedure: 'TRD Tolerance Form → PDG Induction Melt → MCG OES Gate → MaTRIx DB Sync',
    outcome: 'CEV 0.562 Bounds Valid · Predicted UTS 1008 MPa · Ready for plant scale-up gate.',
  },
  bnch: {
    label: 'TRD-2026-BNCH-014 (Benchmark)',
    heatId: 'TRD-2026-BNCH-014',
    source: 'Competitor OEM Sheet · Reverse Engineering',
    researchers: [
      { name: 'Scientific Services (P-51208)', project: 'Benchmark Tear-Down', focus: 'Sample Intake & Tagging' },
      { name: 'P. Roy (MCG)', project: 'Spark OES Verification', focus: 'Tentative → Verified' },
      { name: 'S. Chatterjee (PDG)', project: 'Gap Analysis', focus: 'Compare vs. DP980-CR' },
    ],
    procedure: 'Intake (Tentative Chem.) → MCG OES Promotion Gate → SEM-EDS → Similarity Match',
    outcome: 'Promoted to Verified DP980-eq · 94% Chemistry Match to Tata Steel TSK-H26-8841.',
  },
};

export function GuideScreen() {
  const { navigate } = useMatrix();
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>('gpms');
  const [exampleKey, setExampleKey] = useState<HeatExampleKey>('tsk');

  const scenario = SCENARIOS[scenarioKey];
  const example = FLOW_EXAMPLES[exampleKey];

  return (
    <AppShell
      showLogo
      showBack
      title="MaTRIx — Researcher Playbook & Decision Guide"
      subtitle="Step-by-step test prescription, reuse decision gate & multi-project heat traceability"
      badges={[{ icon: 'person', label: 'Dr. A. Mukherjee (P-48219)', variant: 'info' }]}
    >
      {/* 4 Research Objective Scenario Selectors */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
        <h2 className="font-headline text-headline-sm text-light-on-surface mb-gutter-sm flex items-center gap-gutter-xs">
          <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
            explore
          </span>
          <span>Step 0 — Select Your Research Objective</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
          {(Object.keys(SCENARIOS) as ScenarioKey[]).map((key) => {
            const sc = SCENARIOS[key];
            const active = scenarioKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setScenarioKey(key)}
                className={`text-left p-gutter-md rounded-md border transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-primary-container text-light-on-primary-container border-light-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-secondary-container/60'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  {sc.icon}
                </span>
                <div className="font-headline text-headline-sm mt-gutter-xs">{sc.title}</div>
                <div
                  className={`font-body text-body-sm mt-gutter-xs ${
                    active ? 'text-light-secondary-container' : 'text-light-on-surface-variant'
                  }`}
                >
                  {sc.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5-Step Playbook Grid */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          5-Step MaTRIx Testing Playbook
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm">
          {PLAYBOOK_STEPS.map((st) => (
            <div
              key={st.num}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm"
            >
              <div>
                <span className="font-mono text-mono-sm font-semibold px-gutter-xs py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container">
                  STEP {st.num}
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface mt-gutter-xs">
                  {st.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                  {st.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(st.target)}
                className="w-full py-gutter-xs px-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                {st.cta} →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3-Card Decision Gate */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <div className="bg-success-container/60 border border-success rounded-lg p-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-sm text-on-success-container">Already Done</span>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success font-mono text-mono-sm">
              &gt;95% Match
            </span>
          </div>
          <p className="font-body text-body-sm text-on-success-container mt-gutter-xs">
            Reuse verified chemistry, tensile, and CCT results straight from MaTRIx LIMS. Zero lab hours
            consumed and instant citation into GPMS 2.0.
          </p>
        </div>

        <div className="bg-warning-container/60 border border-warning rounded-lg p-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-sm text-on-warning-container">Repeat / Delta</span>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning text-on-warning font-mono text-mono-sm">
              80–95% Match
            </span>
          </div>
          <p className="font-body text-body-sm text-on-warning-container mt-gutter-xs">
            Skip redundant baseline runs. Book only missing delta conditions (e.g., high strain rate crash or
            HAZ weldability) via EQBS.
          </p>
        </div>

        <div className="bg-info-container/60 border border-info rounded-lg p-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-sm text-on-info-container">
              New Testing Required
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-info text-on-info font-mono text-mono-sm">
              &lt;80% Match
            </span>
          </div>
          <p className="font-body text-body-sm text-on-info-container mt-gutter-xs">
            Register a new TRD Heat ID or Benchmark anchor and execute the full Spark OES + mechanical +
            microstructure characterization suite.
          </p>
        </div>
      </section>

      {/* Split Section: Learnings & Prescribed Additional Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-xs">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Learnings from Prior & Similar Heats
            </h2>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              {scenario.title}
            </span>
          </div>
          <ul className="flex flex-col gap-gutter-sm">
            {scenario.learnings.map((item) => (
              <li
                key={item}
                className="flex items-start gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface"
              >
                <span className="material-symbols-outlined text-success text-body-lg shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
          <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Prescribed Additional Tests — {scenario.title}
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Direct EQBS Routing
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low/60 border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                  <th className="py-gutter-sm px-gutter-md">Lab</th>
                  <th className="py-gutter-sm px-gutter-md">Recommended Test</th>
                  <th className="py-gutter-sm px-gutter-md">Purpose</th>
                  <th className="py-gutter-sm px-gutter-md">Priority</th>
                  <th className="py-gutter-sm px-gutter-md text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {scenario.prescribed.map((row) => (
                  <tr key={row.test} className="hover:bg-light-surface-container-low/50">
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm font-semibold text-light-primary">
                      {row.lab}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-medium text-light-on-surface">
                      {row.test}
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant">
                      {row.purpose}
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                          row.priority === 'Critical'
                            ? 'bg-light-error-container text-light-on-error-container'
                            : row.priority === 'High'
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-info-container text-on-info-container'
                        }`}
                      >
                        {row.priority}
                      </span>
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-right">
                      <button
                        type="button"
                        onClick={() => navigate('eqbs')}
                        className="px-gutter-sm py-gutter-xs rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
                      >
                        Book EQBS →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Section 6: Informatic Flowchart */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                account_tree
              </span>
              <span>Section 6 — One Heat, Multiple Researchers Informatic Flowchart</span>
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Switch example heat anchors to see how MaTRIx connects parallel projects and lab procedures.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {(Object.keys(FLOW_EXAMPLES) as HeatExampleKey[]).map((key) => {
              const active = exampleKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setExampleKey(key)}
                  className={`px-gutter-sm py-gutter-xs rounded-md font-mono text-mono-sm cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-secondary-container/60'
                  }`}
                >
                  {FLOW_EXAMPLES[key].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          <div className="lg:col-span-3 bg-light-primary-container text-light-on-primary-container rounded-lg p-gutter-md flex flex-col justify-center">
            <span className="font-label text-label-sm uppercase text-light-secondary-container">
              Heat Anchor
            </span>
            <div className="font-mono text-headline-sm font-semibold mt-gutter-xs tabular-nums">
              {example.heatId}
            </div>
            <p className="font-body text-body-sm text-light-secondary-container mt-gutter-xs">
              {example.source}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant font-semibold">
              3 Linked Researchers & Projects
            </span>
            {example.researchers.map((r) => (
              <div
                key={r.name}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-sm"
              >
                <div className="font-label text-label-md font-semibold text-light-on-surface">{r.name}</div>
                <div className="font-body text-body-sm text-light-on-surface-variant">
                  {r.project} · {r.focus}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2 bg-info-container/60 border border-info rounded-lg p-gutter-md flex flex-col justify-center">
            <span className="font-label text-label-sm font-semibold text-on-info-container">
              Test Procedure
            </span>
            <p className="font-body text-body-sm text-on-info-container mt-gutter-xs">
              {example.procedure}
            </p>
          </div>

          <div className="lg:col-span-3 bg-success-container/70 border border-success rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <div>
              <span className="font-label text-label-sm font-semibold text-on-success-container">
                Unified Correlation
              </span>
              <p className="font-body text-body-sm text-on-success-container mt-gutter-xs">
                {example.outcome}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('lineage')}
              className="w-full py-gutter-xs px-gutter-sm rounded-md bg-success text-on-success font-label text-label-md cursor-pointer hover:opacity-90"
            >
              Inspect in Lineage →
            </button>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
