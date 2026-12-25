import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';
import type { SampleStatus } from '../data/seedData';

const STATUS_FILTERS: { id: 'ALL' | SampleStatus; label: string }[] = [
  { id: 'ALL', label: 'All Samples' },
  { id: 'IN_TESTING', label: 'In Testing' },
  { id: 'EQBS_BOOKED', label: 'EQBS Booked' },
  { id: 'NEW_HEAT', label: 'New Heat Casting' },
  { id: 'COMPLETED', label: 'Completed' },
];

const STATUS_BADGE: Record<SampleStatus, string> = {
  COMPLETED: 'bg-success-container text-on-success-container',
  IN_TESTING: 'bg-info-container text-on-info-container',
  EQBS_BOOKED: 'bg-warning-container text-on-warning-container',
  NEW_HEAT: 'bg-light-secondary-container text-light-on-secondary-container',
};

export function DashboardScreen() {
  const { samples, selectedSampleId, setSelectedSampleId, navigate } = useMatrix();
  const [statusFilter, setStatusFilter] = useState<'ALL' | SampleStatus>('ALL');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    return {
      total: samples.length,
      newHeat: samples.filter((s) => s.status === 'NEW_HEAT').length,
      eqbsBooked: samples.filter((s) => s.status === 'EQBS_BOOKED').length,
      inTesting: samples.filter((s) => s.status === 'IN_TESTING').length,
      completed: samples.filter((s) => s.status === 'COMPLETED').length,
    };
  }, [samples]);

  const filteredSamples = useMemo(() => {
    const q = search.trim().toLowerCase();
    return samples.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.heatId.toLowerCase().includes(q) ||
        s.grade.toLowerCase().includes(q) ||
        s.gpmsId.toLowerCase().includes(q) ||
        s.test.toLowerCase().includes(q)
      );
    });
  }, [samples, statusFilter, search]);

  const activeSample = useMemo(() => {
    return samples.find((s) => s.id === selectedSampleId) || filteredSamples[0] || samples[0];
  }, [samples, selectedSampleId, filteredSamples]);

  const stepperStages = useMemo(() => {
    if (!activeSample) return [];
    return [
      { label: 'Heat Intake', detail: activeSample.heatId },
      { label: 'GPMS / Spec', detail: activeSample.gpmsId },
      { label: 'EQBS Booked', detail: activeSample.eqbsSlot },
      { label: 'Sample Prep', detail: activeSample.labInCharge },
      { label: 'Lab Testing', detail: activeSample.stage5 },
      { label: 'LIMS Sync', detail: activeSample.stage6 },
    ];
  }, [activeSample]);

  return (
    <AppShell
      icon="dashboard"
      title="MaTRIx — Researcher Sample Testing Status Dashboard"
      subtitle="End-to-end sample tracking across EQBS bookings, lab execution & LIMS verification"
      badges={[
        { icon: 'person', label: 'AD SSO: Dr. Anirban Mukherjee (P-48219)', variant: 'info' },
        { icon: 'sync', label: 'LIMS + EQBS Live Sync', variant: 'success' },
      ]}
    >
      {/* Testing Pipeline Funnel Infographic */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
              filter_alt
            </span>
            <span>Testing Pipeline Funnel</span>
          </h2>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              bolt
            </span>
            <span>42% Faster Turnaround</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
          {[
            { label: '1. New Heat / Intake', count: counts.newHeat, color: 'bg-light-secondary-container text-light-on-secondary-container' },
            { label: '2. EQBS Slot Booked', count: counts.eqbsBooked, color: 'bg-warning-container text-on-warning-container' },
            { label: '3. Active Lab Testing', count: counts.inTesting, color: 'bg-info-container text-on-info-container' },
            { label: '4. Completed & Synced', count: counts.completed, color: 'bg-success-container text-on-success-container' },
          ].map((stage) => (
            <div key={stage.label} className={`rounded-md p-gutter-sm flex items-center justify-between ${stage.color}`}>
              <span className="font-label text-label-md font-medium">{stage.label}</span>
              <span className="font-headline text-headline-md tabular-nums">{stage.count}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="font-label text-label-md text-light-on-surface-variant">Total Active Requests</div>
          <div className="font-headline text-headline-lg text-light-primary tabular-nums mt-gutter-xs">
            {counts.total}
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            Synced across 5 R&D groups
          </div>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="font-label text-label-md text-light-on-surface-variant">In Lab Execution</div>
          <div className="font-headline text-headline-lg text-info tabular-nums mt-gutter-xs">
            {counts.inTesting}
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            PDG, WJG & MCG benches
          </div>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="font-label text-label-md text-light-on-surface-variant">EQBS Booked / Queued</div>
          <div className="font-headline text-headline-lg text-warning tabular-nums mt-gutter-xs">
            {counts.eqbsBooked + counts.newHeat}
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            {counts.eqbsBooked} booked · {counts.newHeat} casting
          </div>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="font-label text-label-md text-light-on-surface-variant">Completed in MaTRIx</div>
          <div className="font-headline text-headline-lg text-success tabular-nums mt-gutter-xs">
            {counts.completed}
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            {counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0}% completion rate
          </div>
        </div>
      </section>

      {/* Filters & Samples Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
        <div className="p-gutter-md border-b border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {STATUS_FILTERS.map((sf) => {
              const active = statusFilter === sf.id;
              return (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => setStatusFilter(sf.id)}
                  className={`px-gutter-sm py-gutter-xs rounded-md font-label text-label-md cursor-pointer transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container/50'
                  }`}
                >
                  {sf.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div className="relative">
              <span
                className="material-symbols-outlined text-light-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 text-body-lg"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter samples, heat, grade..."
                className="pl-9 pr-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
              />
            </div>
            <button
              type="button"
              onClick={() => navigate('hub')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer hover:bg-light-primary-container whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                add
              </span>
              <span>New Test Request</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                <th className="py-gutter-sm px-gutter-md">Sample ID</th>
                <th className="py-gutter-sm px-gutter-md">Heat ID</th>
                <th className="py-gutter-sm px-gutter-md">Grade / Project</th>
                <th className="py-gutter-sm px-gutter-md">Assigned Test</th>
                <th className="py-gutter-sm px-gutter-md">Progress</th>
                <th className="py-gutter-sm px-gutter-md">Status</th>
                <th className="py-gutter-sm px-gutter-md">Latest Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              {filteredSamples.map((sample) => {
                const isSelected = activeSample?.id === sample.id;
                const pct = Math.round((sample.progressSteps / 6) * 100);
                return (
                  <tr
                    key={sample.id}
                    onClick={() => setSelectedSampleId(sample.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-light-secondary-container/50'
                        : 'hover:bg-light-surface-container-low/60'
                    }`}
                  >
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm font-semibold text-light-primary tabular-nums whitespace-nowrap">
                      {sample.id}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      {sample.heatId}
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <div className="font-medium text-light-on-surface">{sample.grade}</div>
                      <div className="text-body-sm text-light-on-surface-variant">{sample.gpmsId}</div>
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant">{sample.test}</td>
                    <td className="py-gutter-sm px-gutter-md min-w-32">
                      <div className="flex items-center gap-gutter-xs">
                        <div className="flex-1 h-2 bg-light-surface-container-high rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              sample.status === 'COMPLETED' ? 'bg-success' : 'bg-info'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                          {sample.progressSteps}/6
                        </span>
                      </div>
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${
                          STATUS_BADGE[sample.status]
                        }`}
                      >
                        {sample.statusLabel}
                      </span>
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface">
                      {sample.result}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Tracking Detail Panel with 6-Stage Horizontal Stepper */}
      {activeSample && (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                  timeline
                </span>
                <span>Tracking Detail: {activeSample.id}</span>
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Heat <span className="font-mono">{activeSample.heatId}</span> · In-Charge:{' '}
                {activeSample.labInCharge} · Associate: {activeSample.associate}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('eqbs')}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  event_available
                </span>
                <span>View EQBS Slot</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('lims')}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  fact_check
                </span>
                <span>Open LIMS Results</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('correlation')}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                <span>Correlation →</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-sm">
            {stepperStages.map((step, idx) => {
              const stepNum = idx + 1;
              const completed = stepNum <= activeSample.progressSteps;
              const current = stepNum === activeSample.progressSteps && activeSample.progressSteps < 6;
              return (
                <div
                  key={step.label}
                  className={`rounded-md p-gutter-sm border ${
                    completed
                      ? current
                        ? 'bg-info-container/60 border-info text-on-info-container'
                        : 'bg-success-container/60 border-success text-on-success-container'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-gutter-xs mb-gutter-xs">
                    <span className="font-mono text-mono-sm font-semibold tabular-nums">
                      Step {stepNum}
                    </span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {completed ? (current ? 'pending' : 'check_circle') : 'radio_button_unchecked'}
                    </span>
                  </div>
                  <div className="font-label text-label-md font-semibold">{step.label}</div>
                  <div className="font-body text-body-sm truncate mt-0.5" title={step.detail}>
                    {step.detail}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </AppShell>
  );
}
