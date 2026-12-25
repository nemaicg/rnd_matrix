import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useMatrix } from '../context/MatrixContext';
import { MATRIX_IMAGES } from '../data/assets';
import { HUB_FACILITIES, type HeatSource, type MatrixRoute } from '../data/seedData';

type HubTab = 'request' | 'tracking' | 'results';
type ModulePillar = 'all' | 'initiate' | 'track' | 'analyze';
type SourceKey = 'TSK' | 'TSM' | 'TSJ' | 'TRD_PAST' | 'TRD_NEW' | 'BENCH';

interface ModuleCardDef {
  id: MatrixRoute;
  title: string;
  tag: string;
  tagTone: 'warning' | 'info' | 'success';
  icon: string;
  pillar: Exclude<ModulePillar, 'all'>;
  desc: string;
}

const MODULE_CARDS: ModuleCardDef[] = [
  {
    id: 'trd-heat',
    title: 'New TRD Heat ID Form',
    tag: 'TRD',
    tagTone: 'warning',
    icon: 'science',
    pillar: 'initiate',
    desc: 'Register new R&D lab heats, alloy chemistry wt%, and tolerance bounds.',
  },
  {
    id: 'eqbs',
    title: 'Equipment Booking (EQBS)',
    tag: 'EQBS',
    tagTone: 'info',
    icon: 'precision_manufacturing',
    pillar: 'initiate',
    desc: 'Reserve PDG, SCG, MCG, PAG, WJG slots & configure test parameters.',
  },
  {
    id: 'lims',
    title: 'LIMS Result Entry',
    tag: 'LIMS',
    tagTone: 'success',
    icon: 'fact_check',
    pillar: 'initiate',
    desc: 'Enter lab test outcomes bound immutably to Heat ID & GPMS project.',
  },
  {
    id: 'dashboard',
    title: 'Researcher Dashboard',
    tag: 'STATUS',
    tagTone: 'info',
    icon: 'dashboard',
    pillar: 'track',
    desc: 'Monitor active test requests, sample queue & lab associate updates.',
  },
  {
    id: 'ledger',
    title: 'Date-Wise Heat Test Ledger',
    tag: 'LIVE',
    tagTone: 'success',
    icon: 'receipt_long',
    pillar: 'track',
    desc: 'Live date-wise & heat-grouped testing log across all R&D and plant labs.',
  },
  {
    id: 'lineage',
    title: 'Heat-to-Sample Lineage',
    tag: 'TRACE',
    tagTone: 'info',
    icon: 'account_tree',
    pillar: 'track',
    desc: 'End-to-end genealogy from Parent Heat ID to every child sample & test.',
  },
  {
    id: 'explorer',
    title: '5-Way Test Results Explorer',
    tag: 'QUERY',
    tagTone: 'info',
    icon: 'manage_search',
    pillar: 'analyze',
    desc: 'Search & compare by Heat, Alloy, Grade, GPMS Project, or Properties.',
  },
  {
    id: 'correlation',
    title: 'Chemistry & Property Correlation',
    tag: 'INTEL',
    tagTone: 'warning',
    icon: 'analytics',
    pillar: 'analyze',
    desc: 'Correlate composition, microstructure phases & mechanical performance.',
  },
  {
    id: 'efficiency',
    title: 'Lab Efficiency & Utilization',
    tag: 'KPI',
    tagTone: 'success',
    icon: 'speed',
    pillar: 'analyze',
    desc: 'Equipment utilization, lab turnaround SLAs & bottleneck analytics.',
  },
];

const FLOW_STEPS = [
  {
    step: 1,
    title: '1. AD SSO & Researcher',
    badge: 'P-48219',
    badgeClass: 'bg-success-container text-on-success-container',
    desc: 'Auto-captured from Tata Steel Active Directory ID.',
  },
  {
    step: 2,
    title: '2. Sample Source & Heat ID',
    badge: 'MIS / TRD',
    badgeClass: 'bg-info-container text-on-info-container',
    desc: 'Plant MIS (TSK/TSM/TSJ), R&D Lab (TRD), or Benchmark tentative chemistry.',
  },
  {
    step: 3,
    title: '3. GPMS 2.0 / CCHP Link',
    badge: 'PROJECT',
    badgeClass: 'bg-info-container text-on-info-container',
    desc: 'Bind GPMS Project ID, Scientific Services CCHP ID, or Fallback Objective.',
  },
  {
    step: 4,
    title: '4. Prior Test & Alloy Gate',
    badge: 'CHECK',
    badgeClass: 'bg-warning-container text-on-warning-container',
    desc: 'Checks prior tests by peers & similar R&D heats before allowing repeat.',
  },
  {
    step: 5,
    title: '5. Facility & EQBS Booking',
    badge: 'EQBS/LIMS',
    badgeClass: 'bg-info-container text-on-info-container',
    desc: 'Allot R&D/Plant/External labs, pick facility & reserve EQBS slot.',
  },
  {
    step: 6,
    title: '6. MaTRIx DB Linkage',
    badge: 'IMMUTABLE',
    badgeClass: 'bg-light-primary text-light-on-primary',
    desc: 'Heat ID ↔ Researcher ↔ GPMS/CCHP ↔ LIMS Results.',
  },
];

const ALL_LABS = ['PDG', 'SCG', 'MCG', 'PAG', 'WJG', 'Plant QA', 'External'];

export function HubScreen() {
  const { navigate, samples, toggleSampleDone, addTestRequest, trdHeats } = useMatrix();
  const [hubTab, setHubTab] = useState<HubTab>('request');
  const [moduleFilter, setModuleFilter] = useState<ModulePillar>('all');
  const [flowStep, setFlowStep] = useState<number>(1);
  const [sourceKey, setSourceKey] = useState<SourceKey>('TRD_PAST');
  const [selectedHeat, setSelectedHeat] = useState<string>('TRD-2026-IND-089 (DP980 Lab Melt)');
  const [gpmsId, setGpmsId] = useState<string>('RD-2026-PA-0412 — Next-Gen AHSS');
  const [cchpRef, setCchpRef] = useState<string>('');
  const [selectedFacility, setSelectedFacility] = useState<string>(HUB_FACILITIES[0].fullName);
  const [selectedLabs, setSelectedLabs] = useState<string[]>(['PDG', 'MCG']);
  const [eqbsSlot, setEqbsSlot] = useState<string>('28-Dec-2026 · 10:00–13:00 IST');
  const [reviewConfirmed, setReviewConfirmed] = useState<boolean>(false);
  const [targetGrade, setTargetGrade] = useState<string>('DP980-CR');
  const [chemC, setChemC] = useState<string>('0.140');
  const [chemMn, setChemMn] = useState<string>('2.100');
  const [chemSi, setChemSi] = useState<string>('0.450');
  const [chemCrNb, setChemCrNb] = useState<string>('0.30 / 0.03');
  const [submitMessage, setSubmitMessage] = useState<string>('');

  const filteredModules = useMemo(
    () => (moduleFilter === 'all' ? MODULE_CARDS : MODULE_CARDS.filter((m) => m.pillar === moduleFilter)),
    [moduleFilter],
  );

  const heatOptions = useMemo(() => {
    if (sourceKey === 'TRD_NEW') return ['+ New TRD Heat ID Creation Request'];
    if (sourceKey === 'BENCH') return ['TRD-2026-BNCH-014 (New R&D Heat — Tentative)'];
    if (sourceKey === 'TRD_PAST') {
      const created = trdHeats.map((h) => `${h.heatId} (${h.grade})`);
      return [...created, 'TRD-2026-IND-089 (DP980 Lab Melt)', 'TRD-2026-IND-074 (TRIP780 Trial)'];
    }
    return [
      `${sourceKey}-H26-8841 (IF-Steel Coil)`,
      `${sourceKey}-H26-8819 (AHSS DP600)`,
      `${sourceKey}-H26-8790 (High-Strength Plate)`,
    ];
  }, [sourceKey, trdHeats]);

  const sourceBadgeText = useMemo(() => {
    if (sourceKey === 'TRD_NEW') return 'Source: New R&D Heat (New Test)';
    if (sourceKey === 'BENCH') return 'Source: Benchmark / Competitor R&D Heat';
    if (sourceKey === 'TRD_PAST') return 'Source: R&D Lab (TRD)';
    return `Source: ${sourceKey} Plant MIS`;
  }, [sourceKey]);

  const handleSelectSource = (next: SourceKey) => {
    setSourceKey(next);
    if (next === 'TRD_NEW') setSelectedHeat('+ New TRD Heat ID Creation Request');
    else if (next === 'BENCH') setSelectedHeat('TRD-2026-BNCH-014 (New R&D Heat — Tentative)');
    else if (next === 'TRD_PAST') setSelectedHeat('TRD-2026-IND-089 (DP980 Lab Melt)');
    else setSelectedHeat(`${next}-H26-8841 (IF-Steel Coil)`);
    setFlowStep(2);
    setSubmitMessage('');
  };

  const toggleLab = (lab: string) => {
    setSelectedLabs((prev) => (prev.includes(lab) ? prev.filter((l) => l !== lab) : [...prev, lab]));
  };

  const handleSubmit = () => {
    const heatSource: HeatSource =
      sourceKey === 'TSK' || sourceKey === 'TSM' || sourceKey === 'TSJ'
        ? sourceKey
        : sourceKey === 'BENCH'
          ? 'BENCH'
          : 'TRD';
    const eqbsCode = addTestRequest({
      source: heatSource,
      heatId: selectedHeat.startsWith('+') ? 'TRD-2026-IND-091' : selectedHeat,
      gpmsId: cchpRef.trim() || gpmsId,
      labs: selectedLabs,
      equipment: selectedFacility,
      eqbsSlot,
      grade: sourceKey === 'TRD_NEW' || sourceKey === 'BENCH' ? targetGrade : undefined,
    });
    setFlowStep(6);
    setSubmitMessage(`${eqbsCode} booked & linked to Heat ID.`);
  };

  const tagToneClass = (tone: ModuleCardDef['tagTone']) => {
    if (tone === 'warning') return 'bg-warning-container text-on-warning-container';
    if (tone === 'success') return 'bg-success-container text-on-success-container';
    return 'bg-info-container text-on-info-container';
  };

  return (
    <AppShell
      title="Tata Steel R&D MaTRIx — Materials Test Intelligence & Research eXchange"
      subtitle="Unified Front Page · All MaTRIx Objectives · Interactive Process Flowchart, Test Request & Heat Linkage"
      showLogo
      badges={[
        { icon: 'verified_user', label: 'Dr. A. Mukherjee (P-48219)', variant: 'success' },
        { icon: 'sync', label: 'Plant MIS · LIMS · EQBS · GPMS 2.0', variant: 'info' },
      ]}
    >
      {/* Secondary Workspace Tab Bar matching Hub design */}
      <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist">
          {(
            [
              { id: 'request', label: '1. Test Request & Flowchart' },
              { id: 'tracking', label: '2. Live Sample Tracking' },
              { id: 'results', label: '3. Results & Heat Intelligence' },
            ] as const
          ).map((tab) => {
            const active = hubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHubTab(tab.id)}
                className={`px-gutter-md py-gutter-xs rounded-md font-label text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('guide')}
            className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary hover:underline cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              menu_book
            </span>
            <span>Researcher Guide &amp; Prescription</span>
          </button>
          <a
            href="#module-directory"
            className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary hover:underline"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              apps
            </span>
            <span>All 9 MaTRIx Modules</span>
          </a>
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="font-label text-label-sm text-light-primary underline cursor-pointer"
          >
            My Testing Queue →
          </button>
        </div>
      </div>

      {/* Heritage Banner */}
      <section
        aria-label="Tata Steel India R&D Heritage"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch"
      >
        <div className="lg:col-span-8 relative overflow-hidden rounded-lg border border-light-outline-variant bg-light-primary p-gutter-lg flex flex-col justify-end min-h-40">
          <SafeImage
            src={MATRIX_IMAGES.jamshedpurPlant}
            alt="Tata Steel Jamshedpur Integrated Steel Plant at twilight"
            fallbackIcon="factory"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-light-primary/90 via-light-primary/70 to-light-primary/50" aria-hidden="true" />
          <div className="relative z-10 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-secondary-container">
              Tata Steel India R&amp;D · Jamshedpur · Kalinganagar · Meramandali
            </span>
            <h2 className="font-headline text-headline-md text-light-on-primary text-balance">
              Powering Indian &amp; Global Metallurgical Research from Jamshedpur to the World
            </h2>
            <p className="font-body text-body-sm text-light-secondary-container max-w-prose">
              Single-entry command center connecting Plant MIS heats, R&amp;D laboratory melts, EQBS
              equipment booking, LIMS results, and GPMS 2.0 objectives.
            </p>
          </div>
        </div>

        <article className="lg:col-span-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-md">
          <div className="flex items-center gap-gutter-xs shrink-0">
            <SafeImage
              src={MATRIX_IMAGES.jamsetjiStatue}
              alt="Statue of Founder Jamsetji Tata on weathering steel plinth"
              fallbackIcon="account_balance"
              className="w-16 h-24 object-cover object-top rounded-sm border border-light-outline-variant"
            />
            <SafeImage
              src={MATRIX_IMAGES.jamsetjiMemorial}
              alt="Jamsetji Nusserwanji Tata Memorial"
              fallbackIcon="museum"
              className="w-16 h-24 object-cover object-center rounded-sm border border-light-outline-variant"
            />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-primary">Homage to Our Founder</span>
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Jamsetji Nusserwanji Tata
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              Pioneer of Indian steel and scientific inquiry, whose vision built India’s self-reliant
              R&amp;D foundation for global excellence.
            </p>
          </div>
        </article>
      </section>

      {/* Pictorial Infographic: End-to-End Ecosystem */}
      <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface">
            MaTRIx End-to-End Ecosystem: From Heat Origin to GPMS 2.0 &amp; Structure-Property Intelligence
          </span>
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-mono text-mono-sm">
            Unified 5-Stage Loop
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm">
          <div className="rounded-md bg-light-secondary-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0F2D52" />
              <path d="M11 13h14M11 18h10M11 23h14" stroke="#D7E0F4" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-light-on-secondary-container">1. Heat Origin</p>
              <p className="font-body text-body-sm text-light-on-secondary-container">MIS, TRD &amp; Benchmark</p>
            </div>
          </div>
          <div className="rounded-md bg-warning-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#B45309" />
              <path d="M18 10l8 15H10l8-15z" fill="#FEF3C7" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-warning-container">2. Similarity Gate</p>
              <p className="font-body text-body-sm text-on-warning-container">&gt;95% Reuse / &lt;80% New</p>
            </div>
          </div>
          <div className="rounded-md bg-info-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0369A1" />
              <circle cx="18" cy="18" r="6" stroke="#E0F2FE" strokeWidth="2.4" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-info-container">3. EQBS Booking</p>
              <p className="font-body text-body-sm text-on-info-container">PDG, SCG, MCG, PAG, WJG</p>
            </div>
          </div>
          <div className="rounded-md bg-light-error-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#BA1A1A" />
              <path d="M12 12h12v12H12z" stroke="#FFDAD6" strokeWidth="2.2" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-light-on-error-container">4. LIMS Linkage</p>
              <p className="font-body text-body-sm text-light-on-error-container">Sample → Heat Foreign Key</p>
            </div>
          </div>
          <div className="rounded-md bg-success-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#15803D" />
              <path d="M11 18.5l4.5 4.5 9.5-9.5" stroke="#DCFCE7" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-success-container">5. GPMS 2.0 Insights</p>
              <p className="font-body text-body-sm text-on-success-container">NPD &amp; CCHP Correlation</p>
            </div>
          </div>
        </div>
      </section>

      {/* Module Directory */}
      <section
        id="module-directory"
        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
      >
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              MaTRIx Task &amp; Objective Navigator (All 9 Screens)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Filter by MaTRIx objective or jump directly to any specialized workflow screen
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs" role="group">
            {(
              [
                { id: 'all', label: 'All (9)' },
                { id: 'initiate', label: '1. Initiate & Book (3)' },
                { id: 'track', label: '2. Track & Trace (3)' },
                { id: 'analyze', label: '3. Intelligence & Labs (3)' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setModuleFilter(f.id)}
                className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                  moduleFilter === f.id
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm">
          {filteredModules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => navigate(mod.id)}
              className="text-left rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary p-gutter-sm flex items-start gap-gutter-sm transition-colors duration-state-change cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-light-primary mt-gutter-xs shrink-0"
                aria-hidden="true"
              >
                {mod.icon}
              </span>
              <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface truncate">
                    {mod.title}
                  </span>
                  <span
                    className={`px-gutter-xs py-0.5 rounded-sm font-mono text-mono-sm shrink-0 ${tagToneClass(
                      mod.tagTone,
                    )}`}
                  >
                    {mod.tag}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">{mod.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Tab 1: Flowchart + Simplified Request */}
      {hubTab === 'request' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left 4 cols: Interactive 6-Stage Flowchart */}
          <aside className="lg:col-span-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Process Flowchart
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Click a stage to focus its form step
                </p>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                6 STAGES
              </span>
            </header>

            {FLOW_STEPS.map((fs, idx) => {
              const active = flowStep === fs.step;
              return (
                <div key={fs.step} className="flex flex-col gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setFlowStep(fs.step)}
                    className={`text-left rounded-md p-gutter-sm transition-colors duration-state-change flex flex-col gap-gutter-xs cursor-pointer ${
                      fs.step === 6
                        ? active
                          ? 'bg-light-secondary-container border-2 border-light-primary'
                          : 'bg-light-secondary-container border border-light-outline-variant hover:border-light-primary'
                        : active
                          ? 'bg-light-surface-container-lowest border-2 border-light-primary'
                          : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span
                        className={`font-label text-label-md ${
                          active ? 'text-light-primary' : 'text-light-on-surface'
                        }`}
                      >
                        {fs.title}
                      </span>
                      <span
                        className={`px-gutter-xs py-0.5 rounded-sm font-mono text-mono-sm ${fs.badgeClass}`}
                      >
                        {fs.badge}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {fs.desc}
                    </p>
                  </button>
                  {idx < FLOW_STEPS.length - 1 && (
                    <div className="flex justify-center text-light-on-surface-variant" aria-hidden="true">
                      <span className="material-symbols-outlined text-body-md">arrow_downward</span>
                    </div>
                  )}
                </div>
              );
            })}
          </aside>

          {/* Right 8 cols: 2-Card Interactive Request */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {/* Card 1 */}
            <article
              className={`rounded-lg bg-light-surface-container-lowest p-gutter-md flex flex-col gap-gutter-md transition-colors ${
                flowStep >= 2 && flowStep <= 4
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant'
              }`}
            >
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
                <div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    1. Link Sample to Heat ID, Project &amp; Prior Check
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Connect every sample to its Plant MIS Heat ID (TSK/TSM/TSJ) or R&amp;D Laboratory
                    Heat ID (TRD / Benchmark)
                  </p>
                </div>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
                  {sourceBadgeText}
                </span>
              </header>

              {/* 2-Path Source Switcher */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-sm flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-light-primary">
                    Path A: Plant MIS Production Heat ID
                  </span>
                  <div className="grid grid-cols-3 gap-gutter-xs">
                    {(
                      [
                        { key: 'TSK', code: 'TSK', plant: 'Kalinganagar' },
                        { key: 'TSM', code: 'TSM', plant: 'Meramandali' },
                        { key: 'TSJ', code: 'TSJ', plant: 'Jamshedpur' },
                      ] as const
                    ).map((s) => {
                      const active = sourceKey === s.key;
                      return (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() => handleSelectSource(s.key)}
                          className={`rounded-sm px-gutter-sm py-gutter-xs text-center cursor-pointer transition-colors ${
                            active
                              ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary text-light-on-surface'
                          }`}
                        >
                          <span className="block font-label text-label-sm">{s.code}</span>
                          <span className="block font-body text-body-sm opacity-80">{s.plant}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-sm flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-light-primary">
                    Path B: R&amp;D Laboratory Heat ID
                  </span>
                  <div className="grid grid-cols-3 gap-gutter-xs">
                    {(
                      [
                        { key: 'TRD_PAST', code: 'TRD Past', sub: 'Existing Melt' },
                        { key: 'TRD_NEW', code: '+ New Heat', sub: 'New Test Req.' },
                        { key: 'BENCH', code: 'Benchmark', sub: 'Tentative Chem.' },
                      ] as const
                    ).map((s) => {
                      const active = sourceKey === s.key;
                      return (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() => handleSelectSource(s.key)}
                          className={`rounded-sm px-gutter-sm py-gutter-xs text-center cursor-pointer transition-colors ${
                            active
                              ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary text-light-on-surface'
                          }`}
                        >
                          <span className="block font-label text-label-sm">{s.code}</span>
                          <span className="block font-body text-body-sm opacity-80">{s.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Heat ID + GPMS / CCHP Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    Selected Heat ID
                  </span>
                  <select
                    value={selectedHeat}
                    onChange={(e) => setSelectedHeat(e.target.value)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono text-light-on-surface"
                  >
                    {heatOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    GPMS 2.0 Project ID / Objective
                  </span>
                  <select
                    value={gpmsId}
                    onChange={(e) => setGpmsId(e.target.value)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono text-light-on-surface"
                  >
                    <option>RD-2026-PA-0412 — Next-Gen AHSS</option>
                    <option>RD-2026-PD-0198 — High-Mn Wear Plate</option>
                    <option>CCHP-2026-SS-0902 — Customer Failure</option>
                    <option>POC / Idea-2026-114 — Pre-Work</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    CCHP / Reference ID (Optional)
                  </span>
                  <input
                    type="text"
                    value={cchpRef}
                    onChange={(e) => setCchpRef(e.target.value)}
                    placeholder="e.g. CCHP-2026-SS-0902"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono text-light-on-surface"
                  />
                </label>
              </div>

              {/* Conditional New Heat / Benchmark Chemistry Box */}
              {(sourceKey === 'TRD_NEW' || sourceKey === 'BENCH') && (
                <div className="rounded-md bg-warning-container border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-md text-on-warning-container">
                      {sourceKey === 'TRD_NEW'
                        ? 'New TRD Heat Making (New Test Request) — Full Alloy Composition (wt%)'
                        : 'Benchmark / Competitor Sample — Tentative Alloy Chemistry & Grade (Updated Post-OES)'}
                    </span>
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-on-warning-container">
                        CEV &amp; BOUNDS VALIDATED
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('trd-heat')}
                        className="font-label text-label-sm text-on-warning-container underline cursor-pointer"
                      >
                        Full Tolerance Form →
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-on-warning-container">
                        Target Grade
                      </span>
                      <input
                        type="text"
                        value={targetGrade}
                        onChange={(e) => setTargetGrade(e.target.value)}
                        className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-body-sm font-body"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-on-warning-container">
                        C (wt%)
                      </span>
                      <input
                        type="text"
                        value={chemC}
                        onChange={(e) => setChemC(e.target.value)}
                        className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-sm font-mono tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-on-warning-container">
                        Mn (wt%)
                      </span>
                      <input
                        type="text"
                        value={chemMn}
                        onChange={(e) => setChemMn(e.target.value)}
                        className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-sm font-mono tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-on-warning-container">
                        Si (wt%)
                      </span>
                      <input
                        type="text"
                        value={chemSi}
                        onChange={(e) => setChemSi(e.target.value)}
                        className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-sm font-mono tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-on-warning-container">
                        Cr / Nb (wt%)
                      </span>
                      <input
                        type="text"
                        value={chemCrNb}
                        onChange={(e) => setChemCrNb(e.target.value)}
                        className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-sm font-mono tabular-nums"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* Prior Test Check */}
              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-warning" aria-hidden="true">
                    info
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    <strong>Prior Test Check:</strong> Similar alloy{' '}
                    <span className="font-mono">TRD-2025-IND-211</span> (91% match) tested by Dr. S.
                    Nair (14 Nov 2025).
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => navigate('lineage')}
                    className="font-label text-label-sm text-light-primary underline cursor-pointer"
                  >
                    Inspect Prior Heat Lineage →
                  </button>
                  <label className="inline-flex items-center gap-gutter-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reviewConfirmed}
                      onChange={(e) => setReviewConfirmed(e.target.checked)}
                      className="rounded-sm border-light-outline text-light-primary"
                    />
                    <span className="font-label text-label-sm text-light-on-surface">
                      Reviewed old data — proceed with repeat
                    </span>
                  </label>
                </div>
              </div>
            </article>

            {/* Card 2: Facility & EQBS Booking */}
            <article
              className={`rounded-lg bg-light-surface-container-lowest p-gutter-md flex flex-col gap-gutter-md transition-colors ${
                flowStep >= 5 ? 'border-2 border-light-primary' : 'border border-light-outline-variant'
              }`}
            >
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
                <div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    2. Select R&amp;D Test Facility, Lab Group &amp; EQBS Slot
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    All Tata Steel R&amp;D facilities, Plant QA Labs, and External Labs available in
                    one view
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('eqbs')}
                  className="px-gutter-sm py-gutter-xs rounded-sm bg-info-container text-on-info-container font-mono text-mono-sm hover:underline cursor-pointer"
                >
                  Full EQBS Scheduler →
                </button>
              </header>

              {/* 6 Facility Photo Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-sm">
                {HUB_FACILITIES.map((fac) => {
                  const active = selectedFacility === fac.fullName;
                  return (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => {
                        setSelectedFacility(fac.fullName);
                        setFlowStep(5);
                      }}
                      className={`rounded-md p-gutter-xs text-left flex flex-col gap-gutter-xs transition-colors duration-state-change cursor-pointer ${
                        active
                          ? 'bg-light-secondary-container border-2 border-light-primary text-light-on-secondary-container'
                          : 'bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-light-on-surface'
                      }`}
                    >
                      <SafeImage
                        src={fac.image}
                        alt={fac.alt}
                        fallbackIcon="precision_manufacturing"
                        fallbackLabel={fac.lab}
                        className="w-full h-20 object-cover rounded-sm"
                      />
                      <span className="font-label text-label-sm">{fac.shortName}</span>
                      <span className="font-body text-body-sm opacity-80">{fac.lab}</span>
                    </button>
                  );
                })}
              </div>

              {/* Lab Groups + Equipment + Slot */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-primary">
                    Labs (Multi-Select)
                  </span>
                  <div className="flex flex-wrap gap-gutter-sm text-body-sm">
                    {ALL_LABS.map((lab) => (
                      <label key={lab} className="inline-flex items-center gap-gutter-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedLabs.includes(lab)}
                          onChange={() => toggleLab(lab)}
                          className="rounded-sm border-light-outline text-light-primary"
                        />
                        <span>{lab}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    Selected Test Equipment
                  </span>
                  <input
                    type="text"
                    value={selectedFacility}
                    onChange={(e) => setSelectedFacility(e.target.value)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-body text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    EQBS Available Slot
                  </span>
                  <input
                    type="text"
                    value={eqbsSlot}
                    onChange={(e) => setEqbsSlot(e.target.value)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono tabular-nums text-light-on-surface"
                  />
                </label>
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {submitMessage ? (
                    <span className="text-on-success-container">
                      <strong>Submitted!</strong> {submitMessage}
                    </span>
                  ) : (
                    'Auto-links Sample ID ↔ Heat ID ↔ Researcher P-48219 ↔ GPMS/CCHP ↔ EQBS/LIMS'
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-primary-container text-light-on-primary-container hover:bg-light-primary transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    send
                  </span>
                  <span className="font-label text-label-lg">
                    Submit Test Request &amp; Book EQBS
                  </span>
                </button>
              </footer>
            </article>
          </div>
        </section>
      )}

      {/* Tab 2: Live Sample Tracking */}
      {hubTab === 'tracking' && (
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Live Date-Wise Sample Tracking (Linked to Heat ID)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Tick when done to mark completion; every sample remains bound to its Plant MIS or
                R&amp;D Heat ID
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('lims')}
                className="font-label text-label-sm text-light-primary underline cursor-pointer"
              >
                Enter LIMS Results →
              </button>
              <button
                type="button"
                onClick={() => navigate('ledger')}
                className="font-label text-label-sm text-light-primary underline cursor-pointer"
              >
                Open Full Heat-Grouped Ledger →
              </button>
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant">
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">Done</th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">Date</th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">Sample ID</th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">
                    Heat ID (Source)
                  </th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">
                    Facility &amp; Test
                  </th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-sm">
                {samples.slice(0, 6).map((s) => (
                  <tr key={s.id} className="hover:bg-light-surface-container-low">
                    <td className="py-gutter-sm px-gutter-sm">
                      <input
                        type="checkbox"
                        checked={s.done}
                        onChange={() => toggleSampleDone(s.id)}
                        aria-label={`Mark ${s.id} done`}
                        className="rounded-sm border-light-outline text-success cursor-pointer"
                      />
                    </td>
                    <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm tabular-nums">
                      {s.date}
                    </td>
                    <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm text-light-primary">
                      {s.id}
                    </td>
                    <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm">
                      {s.heatId} ({s.source})
                    </td>
                    <td className="py-gutter-sm px-gutter-sm">{s.test}</td>
                    <td className="py-gutter-sm px-gutter-sm">
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                          s.done
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {s.done ? 'Done' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 3: Results & Heat Intelligence */}
      {hubTab === 'results' && (
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Unified Test Results &amp; Heat Correlation
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Results passed from LIMS grouped by Heat ID, Grade, Alloy, GPMS Project, or
                Microstructure
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('correlation')}
                className="font-label text-label-sm text-light-primary underline cursor-pointer"
              >
                Open Correlation Charts →
              </button>
              <button
                type="button"
                onClick={() => navigate('explorer')}
                className="font-label text-label-sm text-light-primary underline cursor-pointer"
              >
                Open 5-Way Test Results Explorer →
              </button>
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant">
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">
                    Heat ID &amp; Grade
                  </th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">
                    Chemistry (wt%)
                  </th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">
                    Microstructure
                  </th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">
                    Mechanical Properties
                  </th>
                  <th className="py-gutter-xs px-gutter-sm font-label text-label-sm">
                    GPMS / CCHP
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-sm">
                <tr>
                  <td className="py-gutter-sm px-gutter-sm">
                    <span className="block font-mono text-mono-sm text-light-primary">
                      TSK-H26-8841
                    </span>
                    <span className="block font-label text-label-sm">DP980-CR (Plant MIS)</span>
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm tabular-nums">
                    0.142C · 2.11Mn · 0.44Si
                  </td>
                  <td className="py-gutter-sm px-gutter-sm">
                    62% Ferrite + 31% Martensite + 7% Bainite
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm text-on-success-container tabular-nums">
                    YS 642 · UTS 994 MPa · El 14.8%
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm">
                    RD-2026-PA-0412
                  </td>
                </tr>
                <tr>
                  <td className="py-gutter-sm px-gutter-sm">
                    <span className="block font-mono text-mono-sm text-light-primary">
                      TRD-2026-IND-090
                    </span>
                    <span className="block font-label text-label-sm">DP980-CR (R&amp;D Lab)</span>
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm tabular-nums">
                    0.138C · 2.09Mn · 0.46Si
                  </td>
                  <td className="py-gutter-sm px-gutter-sm">
                    61% Ferrite + 33% Martensite + 6% Bainite
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm text-on-success-container tabular-nums">
                    CEV 0.562 · YS 635 · UTS 988 MPa
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm">
                    POC Idea-2026-114
                  </td>
                </tr>
                <tr>
                  <td className="py-gutter-sm px-gutter-sm">
                    <span className="block font-mono text-mono-sm text-light-primary">
                      TRD-2026-BNCH-014
                    </span>
                    <span className="block font-label text-label-sm">Competitor DP980-eq</span>
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm tabular-nums">
                    0.145C · 2.14Mn · 0.42Si
                  </td>
                  <td className="py-gutter-sm px-gutter-sm">
                    59% Ferrite + 35% Martensite + 6% Bainite
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm text-on-success-container tabular-nums">
                    YS 655 · UTS 1018 MPa · El 14.1%
                  </td>
                  <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm">Benchmark</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Heritage Footer Strip */}
      <footer className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <SafeImage
            src={MATRIX_IMAGES.jamsetjiMemorial}
            alt="Jamsetji Nusserwanji Tata Memorial at Jamshedpur"
            fallbackIcon="museum"
            className="w-16 h-12 object-cover rounded-sm border border-light-outline-variant shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-label text-label-md text-light-on-surface">
              In Homage to Jamsetji Nusserwanji Tata (1839–1904)
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Tata Steel India R&amp;D · Advancing Metallurgical Science for India and Global
              Research
            </span>
          </div>
        </div>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">
          MaTRIx · TATA STEEL R&amp;D
        </span>
      </footer>
    </AppShell>
  );
}
