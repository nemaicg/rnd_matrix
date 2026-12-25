import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';
import type { SampleRequestItem } from '../data/seedData';

export function LedgerScreen() {
  const { samples, toggleSampleDone, navigate } = useMatrix();
  const [heatFilter, setHeatFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const uniqueHeats = useMemo(() => {
    return Array.from(new Set(samples.map((s) => s.heatId)));
  }, [samples]);

  const doneCount = useMemo(() => samples.filter((s) => s.done).length, [samples]);

  const filteredSamples = useMemo(() => {
    const q = search.trim().toLowerCase();
    return samples.filter((s) => {
      if (heatFilter !== 'ALL' && s.heatId !== heatFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.heatId.toLowerCase().includes(q) ||
        s.test.toLowerCase().includes(q) ||
        s.result.toLowerCase().includes(q)
      );
    });
  }, [samples, heatFilter, search]);

  const groupedByHeat = useMemo(() => {
    const map = new Map<string, SampleRequestItem[]>();
    filteredSamples.forEach((s) => {
      const existing = map.get(s.heatId) || [];
      existing.push(s);
      map.set(s.heatId, existing);
    });
    return Array.from(map.entries()).map(([heatId, items]) => ({
      heatId,
      source: items[0].source,
      grade: items[0].grade,
      gpmsId: items[0].gpmsId,
      items,
      done: items.filter((i) => i.done).length,
    }));
  }, [filteredSamples]);

  return (
    <AppShell
      icon="checklist"
      title="MaTRIx — Date-Wise Test Ledger & Heat-Grouped Data"
      subtitle="Daily execution checklist, live completion stamping & heat-rolled test results"
      badges={[
        { icon: 'task_alt', label: `${doneCount} / ${samples.length} Tests Done`, variant: 'success' },
        { icon: 'sync', label: 'Live MaTRIx Sync', variant: 'info' },
      ]}
    >
      {/* 3-Stage Infographic */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant">
          <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
            calendar_today
          </span>
          <div>
            <div className="font-label text-label-md font-semibold">1. Daily Intake</div>
            <div className="font-body text-body-sm text-light-on-surface-variant">
              Chronological queue across 5 labs
            </div>
          </div>
        </div>
        <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant">
          <span className="material-symbols-outlined text-info text-headline-md" aria-hidden="true">
            check_box
          </span>
          <div>
            <div className="font-label text-label-md font-semibold">2. Associate Check-Off</div>
            <div className="font-body text-body-sm text-light-on-surface-variant">
              Tick Done to stamp completion time
            </div>
          </div>
        </div>
        <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-success-container/60 border border-success">
          <span className="material-symbols-outlined text-success text-headline-md" aria-hidden="true">
            inventory
          </span>
          <div>
            <div className="font-label text-label-md font-semibold text-on-success-container">
              3. Heat Roll-Up Sync
            </div>
            <div className="font-body text-body-sm text-on-success-container">
              Updates Dashboard & Heat Ledger live
            </div>
          </div>
        </div>
      </section>

      {/* Heat Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setHeatFilter('ALL')}
            className={`px-gutter-sm py-gutter-xs rounded-md font-label text-label-md cursor-pointer ${
              heatFilter === 'ALL'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container/50'
            }`}
          >
            All Heats ({uniqueHeats.length})
          </button>
          {uniqueHeats.map((heat) => (
            <button
              key={heat}
              type="button"
              onClick={() => setHeatFilter(heat)}
              className={`px-gutter-sm py-gutter-xs rounded-md font-mono text-mono-sm cursor-pointer ${
                heatFilter === heat
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container/50'
              }`}
            >
              {heat}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search sample, test, result..."
          className="px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface min-w-56"
        />
      </div>

      {/* Section 1: Date-Wise Ledger */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
        <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Section 1 — Date-Wise Execution Ledger
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {filteredSamples.length} Rows
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                <th className="py-gutter-sm px-gutter-md w-14 text-center">Done</th>
                <th className="py-gutter-sm px-gutter-md">Date</th>
                <th className="py-gutter-sm px-gutter-md">Heat ID</th>
                <th className="py-gutter-sm px-gutter-md">Sample ID</th>
                <th className="py-gutter-sm px-gutter-md">Test / Equipment</th>
                <th className="py-gutter-sm px-gutter-md">Result Summary</th>
                <th className="py-gutter-sm px-gutter-md">Completion Stamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              {filteredSamples.map((row) => (
                <tr
                  key={row.id}
                  className={row.done ? 'bg-success-container/20' : 'hover:bg-light-surface-container-low/60'}
                >
                  <td className="py-gutter-sm px-gutter-md text-center">
                    <input
                      type="checkbox"
                      checked={row.done}
                      onChange={() => toggleSampleDone(row.id)}
                      aria-label={`Mark ${row.id} done`}
                      className="w-4 h-4 accent-success cursor-pointer"
                    />
                  </td>
                  <td className="py-gutter-sm px-gutter-md whitespace-nowrap text-light-on-surface-variant tabular-nums">
                    {row.date}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm font-semibold text-light-primary whitespace-nowrap tabular-nums">
                    {row.heatId}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface whitespace-nowrap tabular-nums">
                    {row.id}
                  </td>
                  <td className="py-gutter-sm px-gutter-md text-light-on-surface">{row.test}</td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface">
                    {row.result}
                  </td>
                  <td className="py-gutter-sm px-gutter-md whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                        row.done
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {row.doneAt}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Heat-Grouped Roll-Up Cards */}
      <section className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Section 2 — Heat-Grouped Data Roll-Up
          </h2>
          <button
            type="button"
            onClick={() => navigate('correlation')}
            className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
          >
            View Heat Correlation →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          {groupedByHeat.map((group) => (
            <div
              key={group.heatId}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden"
            >
              <div className="px-gutter-md py-gutter-sm bg-light-primary-container text-light-on-primary-container flex flex-wrap items-center justify-between gap-gutter-sm">
                <div>
                  <div className="flex items-center gap-gutter-xs">
                    <span className="font-mono text-mono-md font-semibold tabular-nums">
                      {group.heatId}
                    </span>
                    <span className="px-gutter-xs py-0.5 rounded bg-info-container text-on-info-container font-mono text-mono-sm">
                      {group.source}
                    </span>
                  </div>
                  <div className="font-body text-body-sm text-light-secondary-container">
                    {group.grade} · {group.gpmsId}
                  </div>
                </div>
                <span
                  className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm font-semibold tabular-nums ${
                    group.done === group.items.length
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  {group.done} / {group.items.length} Done
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                      <th className="py-gutter-xs px-gutter-sm">Sample</th>
                      <th className="py-gutter-xs px-gutter-sm">Test</th>
                      <th className="py-gutter-xs px-gutter-sm">Result</th>
                      <th className="py-gutter-xs px-gutter-sm text-center">Done</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                    {group.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-gutter-xs px-gutter-sm font-mono text-mono-sm text-light-primary whitespace-nowrap">
                          {item.id.split('-').slice(-2).join('-')}
                        </td>
                        <td className="py-gutter-xs px-gutter-sm text-light-on-surface">{item.test}</td>
                        <td className="py-gutter-xs px-gutter-sm font-mono text-mono-sm text-light-on-surface-variant">
                          {item.result}
                        </td>
                        <td className="py-gutter-xs px-gutter-sm text-center">
                          <input
                            type="checkbox"
                            checked={item.done}
                            onChange={() => toggleSampleDone(item.id)}
                            aria-label={`Toggle ${item.id}`}
                            className="w-4 h-4 accent-success cursor-pointer"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
