import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';
import type { HeatSource } from '../data/seedData';

const SOURCE_FILTERS: { id: 'ALL' | HeatSource; label: string }[] = [
  { id: 'ALL', label: 'All Sources' },
  { id: 'TSK', label: 'TSK' },
  { id: 'TSM', label: 'TSM' },
  { id: 'TSJ', label: 'TSJ' },
  { id: 'TRD', label: 'TRD' },
  { id: 'BENCH', label: 'BENCH' },
];

export function LineageScreen() {
  const { lineage, navigate } = useMatrix();
  const [sourceFilter, setSourceFilter] = useState<'ALL' | HeatSource>('ALL');
  const [search, setSearch] = useState('');
  const [activeHeatId, setActiveHeatId] = useState<string>(lineage[0]?.heatId || 'TSK-H26-8841');

  const filteredLineage = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lineage.filter((row) => {
      if (sourceFilter !== 'ALL' && row.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        row.heatId.toLowerCase().includes(q) ||
        row.sampleId.toLowerCase().includes(q) ||
        row.researcher.toLowerCase().includes(q) ||
        row.projectId.toLowerCase().includes(q) ||
        row.labsEquipment.toLowerCase().includes(q) ||
        row.keyResult.toLowerCase().includes(q)
      );
    });
  }, [lineage, sourceFilter, search]);

  const activeRow = useMemo(() => {
    return lineage.find((r) => r.heatId === activeHeatId) || filteredLineage[0] || lineage[0];
  }, [lineage, activeHeatId, filteredLineage]);

  const childSamples = useMemo(() => {
    if (activeRow?.heatId === 'TSK-H26-8841') {
      return [
        { id: 'SMP-0419', label: 'PAG Tensile', detail: 'HSR 50 kN · 994 MPa' },
        { id: 'SMP-0420', label: 'PDG Gleeble', detail: '25°C/s CCT · Ac1 728°C' },
        { id: 'SMP-0421', label: 'MCG EBSD', detail: '8.4 µm Grain Size' },
        { id: 'SMP-0422', label: 'WJG Weld', detail: 'Fronius TIG · HV 295' },
      ];
    }
    const baseNum = activeRow?.sampleId.split('-').pop() || '0101';
    return [
      { id: `SMP-${baseNum}A`, label: 'PAG Tensile', detail: 'Mechanical Envelope' },
      { id: `SMP-${baseNum}B`, label: 'PDG Gleeble', detail: 'Thermal Simulation' },
      { id: `SMP-${baseNum}C`, label: 'MCG EBSD', detail: 'Spark OES + SEM' },
      { id: `SMP-${baseNum}D`, label: 'WJG Weld', detail: 'HAZ & Hardness' },
    ];
  }, [activeRow]);

  return (
    <AppShell
      icon="account_tree"
      title="MaTRIx — Heat-to-Sample Lineage & Test Intelligence"
      subtitle="1:N relational traceability connecting Plant MIS, TRD melts, EQBS bookings & LIMS results"
      badges={[
        { icon: 'database', label: 'MaTRIx Repository: 14,820 Linked Tests', variant: 'info' },
        { icon: 'verified', label: 'Foreign-Key Integrity: Live', variant: 'success' },
      ]}
    >
      {/* 1:N Foreign-Key Graph Infographic */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                hub
              </span>
              <span>1:N Foreign-Key Traceability Graph</span>
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Click any row in the lineage table below to inspect its parent Heat ID and child sample fan-out.
            </p>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              info
            </span>
            <span>Plant Heat IDs: Plant MIS Production Data · Full Plant Data Linkage: Phase 2</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-center">
          {/* Root Heat Node */}
          <div className="lg:col-span-3 bg-light-primary-container text-light-on-primary-container rounded-lg p-gutter-md border border-light-outline-variant">
            <div className="flex items-center justify-between gap-gutter-xs mb-gutter-xs">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary-container">
                Root Parent Key (1)
              </span>
              <span className="px-gutter-xs py-0.5 rounded bg-info-container text-on-info-container font-mono text-mono-sm">
                {activeRow?.source || 'TSK'}
              </span>
            </div>
            <div className="font-mono text-headline-sm font-semibold tabular-nums">
              {activeRow?.heatId || 'TSK-H26-8841'}
            </div>
            <div className="font-body text-body-sm text-light-secondary-container mt-gutter-xs">
              {activeRow?.projectId || 'RD-2026-PA-0412'}
            </div>
            <div className="font-body text-body-sm text-light-secondary-container mt-gutter-xs truncate">
              {activeRow?.researcher}
            </div>
          </div>

          {/* Connector Arrow */}
          <div className="hidden lg:flex lg:col-span-1 justify-center">
            <span className="material-symbols-outlined text-headline-lg text-light-primary" aria-hidden="true">
              east
            </span>
          </div>

          {/* Child Sample Nodes */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            {childSamples.map((child) => (
              <div
                key={child.id}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-mono text-mono-sm font-semibold text-light-primary tabular-nums">
                    {child.id}
                  </span>
                  <span className="px-gutter-xs py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {child.label}
                  </span>
                </div>
                <div className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                  {child.detail}
                </div>
              </div>
            ))}
          </div>

          {/* Connector Arrow */}
          <div className="hidden lg:flex lg:col-span-1 justify-center">
            <span className="material-symbols-outlined text-headline-lg text-success" aria-hidden="true">
              east
            </span>
          </div>

          {/* Unified Lineage Output */}
          <div className="lg:col-span-2 bg-success-container text-on-success-container border border-success rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs font-label text-label-sm font-semibold">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                verified
              </span>
              <span>Unified Lineage</span>
            </div>
            <div className="font-headline text-headline-sm">GPMS 2.0 + CCHP</div>
            <div className="font-body text-body-sm">{activeRow?.keyResult}</div>
            <button
              type="button"
              onClick={() => navigate('correlation')}
              className="mt-gutter-xs inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md bg-success text-on-success font-label text-label-md cursor-pointer hover:opacity-90"
            >
              <span>Correlate →</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filters & Traceability Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
        <div className="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md bg-light-surface-container-low">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {SOURCE_FILTERS.map((sf) => {
              const active = sourceFilter === sf.id;
              return (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => setSourceFilter(sf.id)}
                  className={`px-gutter-sm py-gutter-xs rounded-md font-label text-label-md transition-colors cursor-pointer ${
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

          <div className="relative min-w-64 flex-1 sm:flex-initial">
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
              placeholder="Search Heat ID, Sample, Project..."
              className="w-full pl-9 pr-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                <th className="py-gutter-sm px-gutter-md">Source</th>
                <th className="py-gutter-sm px-gutter-md">Parent Heat ID</th>
                <th className="py-gutter-sm px-gutter-md">Sample ID</th>
                <th className="py-gutter-sm px-gutter-md">Researcher & P-No</th>
                <th className="py-gutter-sm px-gutter-md">GPMS / CCHP Project</th>
                <th className="py-gutter-sm px-gutter-md">Labs & Equipment</th>
                <th className="py-gutter-sm px-gutter-md">Key Linked Result</th>
                <th className="py-gutter-sm px-gutter-md text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              {filteredLineage.map((row) => {
                const isSelected = activeRow?.sampleId === row.sampleId;
                return (
                  <tr
                    key={`${row.heatId}-${row.sampleId}`}
                    onClick={() => setActiveHeatId(row.heatId)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-light-secondary-container/50'
                        : 'hover:bg-light-surface-container-low/60'
                    }`}
                  >
                    <td className="py-gutter-sm px-gutter-md">
                      <span className="px-gutter-sm py-gutter-xs rounded bg-light-primary-container text-light-on-primary-container font-mono text-mono-sm">
                        {row.source}
                      </span>
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm font-semibold text-light-primary tabular-nums whitespace-nowrap">
                      {row.heatId}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      {row.sampleId}
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-light-on-surface">{row.researcher}</td>
                    <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant">{row.projectId}</td>
                    <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant">{row.labsEquipment}</td>
                    <td className="py-gutter-sm px-gutter-md">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${
                          row.tone === 'success'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {row.keyResult}
                      </span>
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('correlation');
                        }}
                        className="font-label text-label-md text-light-primary hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Correlate →
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredLineage.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-gutter-lg text-center text-light-on-surface-variant font-body text-body-md">
                    No lineage records match the current source filter or search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
