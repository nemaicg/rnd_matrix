import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';
import {
  HEAT_CORRELATION_PROFILES,
  type HeatCorrelationProfile,
} from '../data/seedData';

const SIMILAR_GRADES = [
  {
    grade: 'DP980-CR',
    match: '94%',
    family: '0.14C–2.10Mn–0.45Si–0.03Nb',
    micro: '60% Ferrite + 32% Martensite + 8% Bainite',
    window: 'YS 635–660 / UTS 990–1045 MPa',
    heats: 'TSK-H26-8841, TRD-2025-IND-211',
  },
  {
    grade: 'CP1000-HD',
    match: '89%',
    family: '0.15C–2.05Mn–0.40Cr–0.03Ti',
    micro: '22% Ferrite + 54% Bainite + 24% Martensite',
    window: 'YS 780–840 / UTS 995–1080 MPa',
    heats: 'TSK-H26-8620, TRD-2026-IND-048',
  },
  {
    grade: 'TRIP780-Al',
    match: '84%',
    family: '0.18C–1.50Mn–0.80Al–0.40Si',
    micro: '55% Ferrite + 30% Bainite + 15% RA',
    window: 'YS 480–515 / UTS 785–825 MPa',
    heats: 'TRD-2026-IND-074',
  },
  {
    grade: 'DP780-Nb',
    match: '82%',
    family: '0.11C–1.85Mn–0.30Si–0.025Nb',
    micro: '72% Ferrite + 22% Martensite + 6% Bainite',
    window: 'YS 490–540 / UTS 790–845 MPa',
    heats: 'TSK-H25-7740, TSJ-H26-4912',
  },
];

export function CorrelationScreen() {
  const { trdHeats, navigate } = useMatrix();
  const [selectedHeatId, setSelectedHeatId] = useState<string>('TSK-H26-8841');
  const [hoveredPoint, setHoveredPoint] = useState<{ cx: number; cy: number; label: string } | null>(null);

  const allProfiles = useMemo<Record<string, HeatCorrelationProfile>>(() => {
    const combined: Record<string, HeatCorrelationProfile> = { ...HEAT_CORRELATION_PROFILES };
    trdHeats.forEach((heat) => {
      if (!combined[heat.heatId]) {
        combined[heat.heatId] = {
          heatId: heat.heatId,
          label: `${heat.heatId} (TRD · ${heat.grade})`,
          source: 'TRD',
          samplesMeta: `1 Pilot Melt (${heat.weightKg} kg) · PDG Induction`,
          projectMeta: heat.gpmsId.split(' — ')[0],
          cevBadge: `CEV (IIW): ${heat.cev} · Total Alloy ${heat.totalAlloy}%`,
          specBadge: 'New Pilot Melt',
          chemistry: [
            { symbol: 'C', name: 'Carbon', value: '0.140%', primary: true },
            { symbol: 'Mn', name: 'Manganese', value: '2.100%', primary: true },
            { symbol: 'Si', name: 'Silicon', value: '0.450%', primary: true },
            { symbol: 'Cr', name: 'Chromium', value: '0.300%' },
            { symbol: 'Mo', name: 'Molybdenum', value: '0.120%' },
            { symbol: 'Nb', name: 'Niobium', value: '0.030%' },
            { symbol: 'P', name: 'Phosphorus', value: '0.010%' },
            { symbol: 'S', name: 'Sulfur', value: '0.005%' },
            { symbol: 'Fe', name: 'Balance', value: '96.84%' },
          ],
          tests: [
            {
              sampleId: `SMP-${heat.heatId.slice(-3)}A`,
              equipment: `${heat.facility.split(' (')[0]} (Target)`,
              ys: '645',
              uts: '1008',
              el: '14.2%',
              hv10: '315',
            },
          ],
          microBadge: 'Predicted: Fine Dual-Phase Ferrite-Martensite',
          ferrite: 60,
          martensite: 32,
          bainite: 8,
          insight: `Target chemistry for ${heat.heatId} (${heat.grade}) yields predicted CEV ${heat.cev}, aligned closely with validated DP980 dual-phase curves.`,
          scatterPoints: [{ cx: 372, cy: 86, label: `${heat.heatId}: 1008 MPa / 14.2% (Predicted)`, highlight: true }],
        };
      }
    });
    return combined;
  }, [trdHeats]);

  const profileKeys = Object.keys(allProfiles);
  const profile = allProfiles[selectedHeatId] || allProfiles['TSK-H26-8841'];

  const isIfGrade = profile.heatId === 'TSJ-H26-5104';

  return (
    <AppShell
      icon="hub"
      title="MaTRIx — Heat Chemistry, Mechanical & Microstructure Correlation"
      subtitle="Unified ICME correlation linking wt% chemistry, multi-lab mechanical tests & phase fractions"
      badges={[
        { icon: 'person', label: 'AD SSO: Dr. Anirban Mukherjee (P-48219)', variant: 'info' },
        { icon: 'auto_awesome', label: 'MaTRIx Intelligence Engine', variant: 'success' },
      ]}
    >
      {/* 3-Stage ICME Infographic */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
              schema
            </span>
            <span>Process–Chemistry–Structure–Property (ICME) Link</span>
          </h2>
          <label className="flex items-center gap-gutter-sm font-label text-label-md text-light-on-surface">
            <span>Select Heat ID:</span>
            <select
              value={profile.heatId}
              onChange={(e) => {
                setSelectedHeatId(e.target.value);
                setHoveredPoint(null);
              }}
              className="px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm text-light-primary cursor-pointer"
            >
              {profileKeys.map((key) => (
                <option key={key} value={key}>
                  {allProfiles[key].label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant">
            <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
              science
            </span>
            <div>
              <div className="font-label text-label-md font-semibold">1. Chemistry (wt% + CEV)</div>
              <div className="font-body text-body-sm text-light-on-surface-variant">{profile.cevBadge}</div>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant">
            <span className="material-symbols-outlined text-info text-headline-md" aria-hidden="true">
              blur_on
            </span>
            <div>
              <div className="font-label text-label-md font-semibold">2. Microstructure (Phase %)</div>
              <div className="font-body text-body-sm text-light-on-surface-variant">{profile.microBadge}</div>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-success-container/60 border border-success">
            <span className="material-symbols-outlined text-success text-headline-md" aria-hidden="true">
              monitoring
            </span>
            <div>
              <div className="font-label text-label-md font-semibold text-on-success-container">
                3. Mechanical Envelope (YS/UTS/El)
              </div>
              <div className="font-body text-body-sm text-on-success-container">{profile.samplesMeta}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Row 1: Chemistry Grid (5-col) + Multi-Lab Mechanical Tests (7-col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-xs">
            <h2 className="font-headline text-headline-sm text-light-on-surface">Heat Chemistry (wt%)</h2>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              {profile.specBadge}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-gutter-sm">
            {profile.chemistry.map((el) => (
              <div
                key={el.symbol}
                className={`rounded-md p-gutter-sm border ${
                  el.primary
                    ? 'bg-light-secondary-container/50 border-light-primary/40'
                    : 'bg-light-surface-container-low border-light-outline-variant'
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-headline text-headline-sm text-light-primary">{el.symbol}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">{el.name}</span>
                </div>
                <div className="font-mono text-mono-md font-semibold text-light-on-surface tabular-nums mt-gutter-xs">
                  {el.value}
                </div>
              </div>
            ))}
          </div>
          <div className="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container-low rounded-md px-gutter-sm py-gutter-xs border border-light-outline-variant">
            {profile.cevBadge} · Project: {profile.projectMeta}
          </div>
        </section>

        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden flex flex-col">
          <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Different Test Results from Same Heat ({profile.heatId})
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {profile.tests.length} Linked Tests
            </span>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                  <th className="py-gutter-sm px-gutter-md">Sample ID</th>
                  <th className="py-gutter-sm px-gutter-md">Equipment / Condition</th>
                  <th className="py-gutter-sm px-gutter-md text-right">YS (MPa)</th>
                  <th className="py-gutter-sm px-gutter-md text-right">UTS (MPa)</th>
                  <th className="py-gutter-sm px-gutter-md text-right">El (%)</th>
                  <th className="py-gutter-sm px-gutter-md text-right">HV10</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {profile.tests.map((t) => (
                  <tr key={t.sampleId} className="hover:bg-light-surface-container-low/60">
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm font-semibold text-light-primary tabular-nums whitespace-nowrap">
                      {t.sampleId}
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-light-on-surface">{t.equipment}</td>
                    <td className="py-gutter-sm px-gutter-md text-right font-mono tabular-nums">{t.ys}</td>
                    <td className="py-gutter-sm px-gutter-md text-right font-mono font-semibold tabular-nums">
                      {t.uts}
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-right font-mono tabular-nums">{t.el}</td>
                    <td className="py-gutter-sm px-gutter-md text-right font-mono tabular-nums">{t.hv10}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Row 2: Microstructure Phase Bars (5-col) + Scatter Envelope (7-col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Microstructure Phase Fractions
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">{profile.microBadge}</p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {[
              { label: 'Ferrite (α)', value: profile.ferrite, barClass: 'bg-info' },
              { label: 'Martensite (α′)', value: profile.martensite, barClass: 'bg-light-primary' },
              { label: 'Bainite + Retained Austenite', value: profile.bainite, barClass: 'bg-warning' },
            ].map((phase) => (
              <div key={phase.label} className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between font-label text-label-md">
                  <span className="text-light-on-surface">{phase.label}</span>
                  <span className="font-mono font-semibold tabular-nums text-light-on-surface">
                    {phase.value}%
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-surface-enter ${phase.barClass}`}
                    style={{ width: `${phase.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-info-container/60 border border-info rounded-md p-gutter-sm flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-info shrink-0" aria-hidden="true">
              lightbulb
            </span>
            <p className="font-body text-body-sm text-on-info-container">{profile.insight}</p>
          </div>
        </section>

        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Strength–Ductility Envelope (UTS vs. Total Elongation)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Hover plotted sample markers to inspect exact measured coordinates.
              </p>
            </div>
            <div className="flex items-center gap-gutter-md font-label text-label-sm text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-light-primary inline-block" />
                <span>Linked Samples</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-warning inline-block" />
                <span>HAZ / Highlight</span>
              </span>
            </div>
          </div>

          <div className="relative bg-light-surface-container-low rounded-md border border-light-outline-variant p-gutter-sm">
            <svg
              viewBox="0 0 540 190"
              className="w-full h-52 overflow-visible"
              role="img"
              aria-label={`Strength ductility scatter plot for ${profile.heatId}`}
            >
              {/* Grid lines */}
              {[30, 70, 110, 150].map((y) => (
                <line key={y} x1={55} x2={515} y1={y} y2={y} stroke="#c4c6cf" strokeDasharray="3 3" strokeWidth={1} />
              ))}
              {[55, 170, 285, 400, 515].map((x) => (
                <line key={x} x1={x} x2={x} y1={20} y2={155} stroke="#e0e2eb" strokeWidth={1} />
              ))}

              {/* Axes */}
              <line x1={55} x2={515} y1={155} y2={155} stroke="#43474e" strokeWidth={1.5} />
              <line x1={55} x2={55} y1={20} y2={155} stroke="#43474e" strokeWidth={1.5} />

              {/* Axis Labels */}
              {isIfGrade ? (
                <>
                  <text x={55} y={172} fontSize={10} fill="#43474e" textAnchor="middle">250</text>
                  <text x={170} y={172} fontSize={10} fill="#43474e" textAnchor="middle">450</text>
                  <text x={285} y={172} fontSize={10} fill="#43474e" textAnchor="middle">650</text>
                  <text x={400} y={172} fontSize={10} fill="#43474e" textAnchor="middle">850</text>
                  <text x={515} y={172} fontSize={10} fill="#43474e" textAnchor="middle">1050</text>
                  <text x={46} y={35} fontSize={10} fill="#43474e" textAnchor="end">40%</text>
                  <text x={46} y={75} fontSize={10} fill="#43474e" textAnchor="end">30%</text>
                  <text x={46} y={115} fontSize={10} fill="#43474e" textAnchor="end">20%</text>
                  <text x={46} y={155} fontSize={10} fill="#43474e" textAnchor="end">10%</text>
                  <ellipse cx={116} cy={40} rx={36} ry={22} fill="#0369a1" fillOpacity={0.14} stroke="#0369a1" strokeDasharray="4 2" />
                  <text x={116} y={74} fontSize={10} fill="#0c4a6e" textAnchor="middle" fontWeight="600">IF-HS Avg</text>
                </>
              ) : (
                <>
                  <text x={55} y={172} fontSize={10} fill="#43474e" textAnchor="middle">600</text>
                  <text x={170} y={172} fontSize={10} fill="#43474e" textAnchor="middle">750</text>
                  <text x={285} y={172} fontSize={10} fill="#43474e" textAnchor="middle">900</text>
                  <text x={400} y={172} fontSize={10} fill="#43474e" textAnchor="middle">1050</text>
                  <text x={515} y={172} fontSize={10} fill="#43474e" textAnchor="middle">1200</text>
                  <text x={46} y={35} fontSize={10} fill="#43474e" textAnchor="end">24%</text>
                  <text x={46} y={75} fontSize={10} fill="#43474e" textAnchor="end">18%</text>
                  <text x={46} y={115} fontSize={10} fill="#43474e" textAnchor="end">12%</text>
                  <text x={46} y={155} fontSize={10} fill="#43474e" textAnchor="end">6%</text>

                  {/* Benchmark Envelopes */}
                  <ellipse cx={210} cy={62} rx={52} ry={24} fill="#0369a1" fillOpacity={0.1} stroke="#0369a1" strokeDasharray="4 2" />
                  <text x={210} y={34} fontSize={10} fill="#0c4a6e" textAnchor="middle" fontWeight="600">DP780-Nb Avg</text>

                  <ellipse cx={378} cy={88} rx={62} ry={28} fill="#15803d" fillOpacity={0.12} stroke="#15803d" strokeDasharray="4 2" />
                  <text x={378} y={54} fontSize={10} fill="#14532d" textAnchor="middle" fontWeight="600">DP980-CR Avg</text>
                </>
              )}

              <text x={285} y={187} fontSize={11} fill="#1a1c1e" textAnchor="middle" fontWeight="600">
                Ultimate Tensile Strength (UTS, MPa)
              </text>
              <text
                x={14}
                y={88}
                fontSize={11}
                fill="#1a1c1e"
                textAnchor="middle"
                fontWeight="600"
                transform="rotate(-90 14 88)"
              >
                Total El (%)
              </text>

              {/* Interactive Data Points */}
              {profile.scatterPoints.map((pt) => (
                <g
                  key={pt.label}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  onClick={() => setHoveredPoint(pt)}
                >
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r={hoveredPoint?.label === pt.label ? 9 : 6.5}
                    fill={pt.highlight ? '#b45309' : '#001835'}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                </g>
              ))}
            </svg>

            {hoveredPoint && (
              <div className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md bg-light-primary text-light-on-primary font-mono text-mono-sm">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  my_location
                </span>
                <span>{hoveredPoint.label}</span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Row 3: Similar Alloy Steel Grades */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
        <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Well-Connected Similar Alloy Steel Grades
          </h2>
          <button
            type="button"
            onClick={() => navigate('explorer')}
            className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
          >
            Open Easy Test Results Explorer →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                <th className="py-gutter-sm px-gutter-md">Grade</th>
                <th className="py-gutter-sm px-gutter-md">Similarity</th>
                <th className="py-gutter-sm px-gutter-md">Alloy Family</th>
                <th className="py-gutter-sm px-gutter-md">Typical Microstructure</th>
                <th className="py-gutter-sm px-gutter-md">Mechanical Window</th>
                <th className="py-gutter-sm px-gutter-md">Linked Heats</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              {SIMILAR_GRADES.map((g) => (
                <tr key={g.grade} className="hover:bg-light-surface-container-low/60">
                  <td className="py-gutter-sm px-gutter-md font-headline text-headline-sm text-light-primary">
                    {g.grade}
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-mono text-mono-sm font-semibold tabular-nums">
                      {g.match}
                    </span>
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface">
                    {g.family}
                  </td>
                  <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant">{g.micro}</td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {g.window}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-primary">
                    {g.heats}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
