import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import {
  GROUP_KPIS,
  LAB_EQUIP_UTIL,
  LAB_GROUP_UTIL,
  MONTHLY_UTIL_TREND,
} from '../data/seedData';

const SNAPSHOT_LABS = [
  { code: 'PDG', util: '82%' },
  { code: 'PAG', util: '88%' },
  { code: 'MCG', util: '76%' },
  { code: 'WJG', util: '71%' },
  { code: 'SCG', util: '64%' },
];

const GROUP_FILTERS = ['ALL', 'PDG', 'MCG', 'PAG', 'WJG', 'SCG'] as const;

export function EfficiencyScreen() {
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  const kpi = GROUP_KPIS[selectedGroup] || GROUP_KPIS.ALL;

  const filteredEquipment = useMemo(() => {
    if (selectedGroup === 'ALL') return LAB_EQUIP_UTIL;
    return LAB_EQUIP_UTIL.filter((row) => row.grp === selectedGroup);
  }, [selectedGroup]);

  const activeMonthPoint = hoveredMonth !== null ? MONTHLY_UTIL_TREND[hoveredMonth] : MONTHLY_UTIL_TREND[5];

  return (
    <AppShell
      icon="speed"
      title="MaTRIx — R&D Lab Testing Efficiency & Equipment Utilization"
      subtitle="Real-time EQBS capacity telemetry, turnaround velocity & repeat-test avoidance analytics"
      badges={[
        { icon: 'calendar_month', label: 'EQBS Telemetry: Q4 2026', variant: 'info' },
        { icon: 'sync', label: 'Present LIMS Synced', variant: 'success' },
      ]}
    >
      {/* 5-Lab Capacity Snapshot Bar */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
              factory
            </span>
            <span>5-Lab Real-Time Capacity Snapshot</span>
          </h2>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm font-semibold">
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              savings
            </span>
            <span>38 Repeat Tests Avoided = 142 Lab Hours Saved</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
          {SNAPSHOT_LABS.map((lab) => {
            const active = selectedGroup === lab.code;
            return (
              <button
                key={lab.code}
                type="button"
                onClick={() => setSelectedGroup(active ? 'ALL' : lab.code)}
                className={`rounded-md p-gutter-sm border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-primary-container text-light-on-primary-container border-light-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-secondary-container/60'
                }`}
              >
                <div className="font-label text-label-sm opacity-80">{lab.code} Lab</div>
                <div className="font-headline text-headline-md tabular-nums">{lab.util}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Group Filter Pills */}
      <div className="flex flex-wrap items-center gap-gutter-xs">
        <span className="font-label text-label-md text-light-on-surface-variant mr-gutter-xs">
          Filter Research Group:
        </span>
        {GROUP_FILTERS.map((grp) => {
          const active = selectedGroup === grp;
          return (
            <button
              key={grp}
              type="button"
              onClick={() => setSelectedGroup(grp)}
              className={`px-gutter-md py-gutter-xs rounded-md font-label text-label-md transition-colors cursor-pointer ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container/50'
              }`}
            >
              {grp === 'ALL' ? 'All Groups' : grp}
            </button>
          );
        })}
      </div>

      {/* 4 Dynamic KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="font-label text-label-md text-light-on-surface-variant">
            Equipment Utilization ({selectedGroup})
          </div>
          <div className="font-headline text-headline-lg text-light-primary tabular-nums mt-gutter-xs">
            {kpi.util}
          </div>
          <div className="font-body text-body-sm text-success mt-gutter-xs">Target optimal band: 75–85%</div>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="font-label text-label-md text-light-on-surface-variant">
            Average Test Turnaround
          </div>
          <div className="font-headline text-headline-lg text-info tabular-nums mt-gutter-xs">
            {kpi.tat}
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            Booking → Verified LIMS sync
          </div>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="font-label text-label-md text-light-on-surface-variant">
            EQBS Slot Adherence
          </div>
          <div className="font-headline text-headline-lg text-success tabular-nums mt-gutter-xs">
            {kpi.adh}
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            On-time specimen arrival rate
          </div>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
          <div className="font-label text-label-md text-light-on-surface-variant">
            Repeat Tests Avoided (Q4)
          </div>
          <div className="font-headline text-headline-lg text-warning tabular-nums mt-gutter-xs">
            38
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            142 lab hours reclaimed via MaTRIx
          </div>
        </div>
      </section>

      {/* Row 2: Research Group Utilization Bars (5-col) + Equipment Table (7-col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            % Utilization by Research Group
          </h2>
          <div className="flex flex-col gap-gutter-sm">
            {LAB_GROUP_UTIL.map((grp) => {
              const barColor =
                grp.tone === 'warning'
                  ? 'bg-warning'
                  : grp.tone === 'success'
                    ? 'bg-success'
                    : 'bg-info';
              const isSelected = selectedGroup === grp.code;
              return (
                <button
                  key={grp.code}
                  type="button"
                  onClick={() => setSelectedGroup(isSelected ? 'ALL' : grp.code)}
                  className={`text-left p-gutter-xs rounded-md transition-colors cursor-pointer ${
                    isSelected ? 'bg-light-secondary-container/50' : 'hover:bg-light-surface-container-low'
                  }`}
                >
                  <div className="flex items-center justify-between font-label text-label-md mb-1">
                    <span className="text-light-on-surface font-medium">{grp.name}</span>
                    <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                      {grp.util}% · {grp.tat}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-light-surface-container-high rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${grp.util}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
          <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Equipment-Level % Utilization & Turnaround
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {filteredEquipment.length} Instruments
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                  <th className="py-gutter-sm px-gutter-md">Equipment</th>
                  <th className="py-gutter-sm px-gutter-md">Group</th>
                  <th className="py-gutter-sm px-gutter-md">Booked / Cap.</th>
                  <th className="py-gutter-sm px-gutter-md text-right">Util %</th>
                  <th className="py-gutter-sm px-gutter-md text-right">Avg TAT</th>
                  <th className="py-gutter-sm px-gutter-md">Load Band</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredEquipment.map((eq) => {
                  const badgeCls =
                    eq.load === 'High Load'
                      ? 'bg-warning-container text-on-warning-container'
                      : eq.load === 'Optimal'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-info-container text-on-info-container';
                  return (
                    <tr key={eq.equip} className="hover:bg-light-surface-container-low/60">
                      <td className="py-gutter-sm px-gutter-md font-medium text-light-on-surface">
                        {eq.equip}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-primary">
                        {eq.grp}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {eq.booked}
                      </td>
                      <td className="py-gutter-sm px-gutter-md text-right font-mono font-semibold tabular-nums">
                        {eq.pct}%
                      </td>
                      <td className="py-gutter-sm px-gutter-md text-right font-mono tabular-nums text-light-on-surface-variant">
                        {eq.tat}
                      </td>
                      <td className="py-gutter-sm px-gutter-md">
                        <span className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${badgeCls}`}>
                          {eq.load}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Row 3: Monthly Testing Throughput & Utilization Trend SVG */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              H2 2026 Monthly Testing Throughput & Utilization Trend
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Hover any month column to inspect completed test volume and overall utilization rate.
            </p>
          </div>
          <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-md bg-light-primary-container text-light-on-primary-container font-mono text-mono-sm tabular-nums">
            <span>{activeMonthPoint.month} 2026:</span>
            <strong>{activeMonthPoint.tests} Tests</strong>
            <span>·</span>
            <strong>{activeMonthPoint.util}% Util.</strong>
          </div>
        </div>

        <div className="bg-light-surface-container-low rounded-md border border-light-outline-variant p-gutter-md">
          <svg viewBox="0 0 620 175" className="w-full h-48" role="img" aria-label="H2 2026 Monthly Utilization Trend">
            {[30, 65, 100, 140].map((y) => (
              <line key={y} x1={40} x2={590} y1={y} y2={y} stroke="#c4c6cf" strokeDasharray="3 3" strokeWidth={1} />
            ))}
            <line x1={40} x2={590} y1={140} y2={140} stroke="#43474e" strokeWidth={1.5} />

            {/* Bars */}
            {MONTHLY_UTIL_TREND.map((m, i) => {
              const x = 68 + i * 86;
              const isHovered = hoveredMonth === i;
              return (
                <g
                  key={m.month}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredMonth(i)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  onClick={() => setHoveredMonth(i)}
                >
                  <rect
                    x={x}
                    y={m.y}
                    width={42}
                    height={140 - m.y}
                    rx={4}
                    fill={isHovered ? '#001835' : '#0f2d52'}
                    opacity={isHovered ? 1 : 0.78}
                  />
                  <text x={x + 21} y={158} fontSize={11} fill="#1a1c1e" textAnchor="middle" fontWeight="600">
                    {m.month}
                  </text>
                  <text x={x + 21} y={m.y - 6} fontSize={10} fill="#43474e" textAnchor="middle">
                    {m.tests}
                  </text>
                </g>
              );
            })}

            {/* Utilization Trend Polyline */}
            <polyline
              fill="none"
              stroke="#15803d"
              strokeWidth={2.5}
              points={MONTHLY_UTIL_TREND.map((m, i) => `${89 + i * 86},${m.lineY}`).join(' ')}
            />
            {MONTHLY_UTIL_TREND.map((m, i) => (
              <circle
                key={`pt-${m.month}`}
                cx={89 + i * 86}
                cy={m.lineY}
                r={hoveredMonth === i ? 6 : 4.5}
                fill="#15803d"
                stroke="#ffffff"
                strokeWidth={2}
              />
            ))}
          </svg>
        </div>
      </section>
    </AppShell>
  );
}
