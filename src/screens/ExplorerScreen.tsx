import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';
import type { ExplorerRecord } from '../data/seedData';

type ExplorerLens = 'heat' | 'alloy' | 'grade' | 'gpms' | 'props';

const LENS_CONFIG: { id: ExplorerLens; label: string; icon: string; desc: string }[] = [
  { id: 'heat', label: 'Heat ID', icon: 'local_fire_department', desc: 'Group by parent melt ID' },
  { id: 'alloy', label: 'Similar Alloy', icon: 'science', desc: 'Compare wt% chemistry families' },
  { id: 'grade', label: 'Steel Grade', icon: 'layers', desc: 'DP980, TRIP780, IF-HS bands' },
  { id: 'gpms', label: 'GPMS 2.0 Project', icon: 'folder_managed', desc: 'NPD, POC & CCHP links' },
  { id: 'props', label: 'Microstructure & Mech.', icon: 'analytics', desc: 'Phase & UTS property bands' },
];

function getGroupKey(record: ExplorerRecord, lens: ExplorerLens): string {
  switch (lens) {
    case 'heat':
      return record.heatId;
    case 'alloy':
      return record.alloyFamily;
    case 'grade':
      return record.grade;
    case 'gpms':
      return record.gpmsId;
    case 'props':
      return record.propBand;
  }
}

export function ExplorerScreen() {
  const { explorerRecords, navigate } = useMatrix();
  const [lens, setLens] = useState<ExplorerLens>('alloy');
  const [search, setSearch] = useState('');
  const [chipFilter, setChipFilter] = useState<string>('ALL');

  const chipCounts = useMemo(() => {
    const map = new Map<string, number>();
    explorerRecords.forEach((rec) => {
      const key = getGroupKey(rec, lens);
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries());
  }, [explorerRecords, lens]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return explorerRecords.filter((rec) => {
      const key = getGroupKey(rec, lens);
      if (chipFilter !== 'ALL' && key !== chipFilter) return false;
      if (!q) return true;
      return (
        rec.sampleId.toLowerCase().includes(q) ||
        rec.heatId.toLowerCase().includes(q) ||
        rec.alloyFamily.toLowerCase().includes(q) ||
        rec.chemistry.toLowerCase().includes(q) ||
        rec.grade.toLowerCase().includes(q) ||
        rec.gpmsId.toLowerCase().includes(q) ||
        rec.microstructure.toLowerCase().includes(q) ||
        rec.mechanical.toLowerCase().includes(q)
      );
    });
  }, [explorerRecords, lens, chipFilter, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, ExplorerRecord[]>();
    filtered.forEach((rec) => {
      const key = getGroupKey(rec, lens);
      const list = map.get(key) || [];
      list.push(rec);
      map.set(key, list);
    });
    return Array.from(map.entries());
  }, [filtered, lens]);

  return (
    <AppShell
      icon="manage_search"
      title="MaTRIx — Easy Test Results Explorer"
      subtitle="Multi-lens discovery by Heat ID, Similar Alloy, Steel Grade, GPMS 2.0 Project & Properties"
      badges={[
        { icon: 'database', label: `${filtered.length} Historical Records`, variant: 'info' },
        { icon: 'verified', label: 'MaTRIx Intelligence Index', variant: 'success' },
      ]}
    >
      {/* 5-Lens Discovery Infographic / Tabs */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
              view_carousel
            </span>
            <span>5-Lens Discovery Engine — Choose Grouping View</span>
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {grouped.length} Groups Found
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm">
          {LENS_CONFIG.map((item) => {
            const active = lens === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setLens(item.id);
                  setChipFilter('ALL');
                }}
                className={`text-left p-gutter-sm rounded-md border transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-primary-container text-light-on-primary-container border-light-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-secondary-container/60'
                }`}
              >
                <div className="flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-md font-semibold">{item.label}</span>
                </div>
                <div
                  className={`font-body text-body-sm mt-gutter-xs ${
                    active ? 'text-light-secondary-container' : 'text-light-on-surface-variant'
                  }`}
                >
                  {item.desc}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search + Dynamic Quick Filter Chips */}
      <section className="flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="relative flex-1 min-w-64">
            <span
              className="material-symbols-outlined text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 text-body-lg"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chemistry (e.g. 0.14C), Heat ID, Grade, GPMS Project, or UTS..."
              className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setChipFilter('ALL');
            }}
            className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low cursor-pointer"
          >
            Reset Filters
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setChipFilter('ALL')}
            className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm cursor-pointer ${
              chipFilter === 'ALL'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container/50'
            }`}
          >
            All ({explorerRecords.length})
          </button>
          {chipCounts.map(([key, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setChipFilter(key)}
              className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm cursor-pointer ${
                chipFilter === key
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container/50'
              }`}
            >
              {key} ({count})
            </button>
          ))}
        </div>
      </section>

      {/* Grouped Result Cards */}
      <div className="flex flex-col gap-gutter-md">
        {grouped.map(([groupKey, records]) => (
          <section
            key={groupKey}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden"
          >
            <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-headline text-headline-sm text-light-primary">{groupKey}</span>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-info-container text-on-info-container font-mono text-mono-sm tabular-nums">
                  {records.length} {records.length === 1 ? 'Record' : 'Records'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('correlation')}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                Correlate →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant bg-light-surface-container-low/50">
                    <th className="py-gutter-xs px-gutter-md">Sample ID</th>
                    <th className="py-gutter-xs px-gutter-md">Heat ID</th>
                    <th className="py-gutter-xs px-gutter-md">Verified Chemistry (wt%)</th>
                    <th className="py-gutter-xs px-gutter-md">Grade / Project</th>
                    <th className="py-gutter-xs px-gutter-md">Microstructure</th>
                    <th className="py-gutter-xs px-gutter-md">Mechanical Results</th>
                    <th className="py-gutter-xs px-gutter-md text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                  {records.map((rec) => (
                    <tr key={rec.sampleId} className="hover:bg-light-surface-container-low/50">
                      <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm font-semibold text-light-primary whitespace-nowrap">
                        {rec.sampleId}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface whitespace-nowrap">
                        {rec.heatId}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant">
                        {rec.chemistry}
                      </td>
                      <td className="py-gutter-sm px-gutter-md">
                        <div className="font-medium text-light-on-surface">{rec.grade}</div>
                        <div className="text-body-sm text-light-on-surface-variant">{rec.gpmsId}</div>
                      </td>
                      <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant">
                        {rec.microstructure}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface">
                        {rec.mechanical}
                      </td>
                      <td className="py-gutter-sm px-gutter-md text-right">
                        <button
                          type="button"
                          onClick={() => navigate('correlation')}
                          className="px-gutter-sm py-gutter-xs rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:opacity-90 cursor-pointer whitespace-nowrap"
                        >
                          Correlate →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        {grouped.length === 0 && (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl text-center">
            <span className="material-symbols-outlined text-headline-lg text-light-outline" aria-hidden="true">
              search_off
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
              No historical MaTRIx records match your filter. Try resetting or switching discovery lenses.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
