import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';
import { INITIAL_CHEMISTRY_ROWS, type ChemistryElementRow } from '../data/seedData';

const EXTRA_MICROALLOYS: ChemistryElementRow[] = [
  { symbol: 'Ti', label: 'Ti (Titanium)', target: 0.02, min: 0.015, max: 0.025, step: 0.005 },
  { symbol: 'V', label: 'V (Vanadium)', target: 0.03, min: 0.02, max: 0.04, step: 0.005 },
  { symbol: 'Al', label: 'Al (Aluminum)', target: 0.035, min: 0.02, max: 0.05, step: 0.005 },
  { symbol: 'Ni', label: 'Ni (Nickel)', target: 0.15, min: 0.1, max: 0.2, step: 0.01 },
  { symbol: 'Cu', label: 'Cu (Copper)', target: 0.1, min: 0.05, max: 0.15, step: 0.01 },
  { symbol: 'B', label: 'B (Boron)', target: 0.002, min: 0.001, max: 0.003, step: 0.0005 },
];

export function TrdHeatFormScreen() {
  const { navigate, createTrdHeat, trdHeats } = useMatrix();
  const [facility, setFacility] = useState(
    'Induction Melting Furnace (25–100 kg, Vacuum/Inert, 1750°C)',
  );
  const [grade, setGrade] = useState('Experimental AHSS DP980 (Nb-Microalloyed)');
  const [weightKg, setWeightKg] = useState(50);
  const [gpmsId, setGpmsId] = useState('RD-2026-PA-0412 — Next-Gen AHSS Crashworthiness');
  const [rows, setRows] = useState<ChemistryElementRow[]>(INITIAL_CHEMISTRY_ROWS);
  const [submittedHeatId, setSubmittedHeatId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const map: Record<string, number> = {};
    let total = 0;
    let allValid = true;
    rows.forEach((r) => {
      map[r.symbol] = r.target;
      total += r.target;
      if (!(r.min <= r.target && r.target <= r.max)) allValid = false;
    });
    const cev =
      (map.C || 0) +
      (map.Mn || 0) / 6 +
      ((map.Cr || 0) + (map.Mo || 0) + (map.V || 0)) / 5 +
      ((map.Ni || 0) + (map.Cu || 0)) / 15;
    return {
      cev: cev.toFixed(3),
      totalAlloy: total.toFixed(2),
      feBalance: (100 - total).toFixed(1),
      allValid,
    };
  }, [rows]);

  const updateRow = (index: number, field: 'target' | 'min' | 'max', value: number) => {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: Number.isFinite(value) ? value : 0 } : r)),
    );
  };

  const handleAddElement = () => {
    const next = EXTRA_MICROALLOYS.find((e) => !rows.some((r) => r.symbol === e.symbol));
    if (next) setRows((prev) => [...prev, next]);
  };

  const handleSubmit = () => {
    const newHeatId = createTrdHeat({
      grade,
      facility,
      weightKg,
      gpmsId,
      cev: metrics.cev,
      totalAlloy: metrics.totalAlloy,
    });
    setSubmittedHeatId(newHeatId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextProposedId = `TRD-2026-IND-0${90 + trdHeats.length}`;

  return (
    <AppShell
      title="New TRD Heat ID — Alloy Composition & Tolerance Form"
      subtitle="Tata Steel R&D Laboratory (TRD) · New Heat Making Logged as a New Test Request (Full Alloy Composition Required)"
      showBack
      badges={[
        { icon: 'verified_user', label: 'AD SSO: Dr. Anirban Mukherjee (P-48219)', variant: 'success' },
        { icon: 'science', label: `Proposed ID: ${nextProposedId}`, variant: 'info' },
      ]}
    >
      {/* Pictorial Infographic: 5-Stage Melt Lifecycle */}
      <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface">
            TRD New Heat Lifecycle: From Target Alloy to Verified MaTRIx Heat ID
          </span>
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-info-container text-on-info-container font-mono text-mono-sm">
            5-Stage Melt Traceability
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-gutter-sm items-center">
          <div className="rounded-md bg-warning-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#B45309" />
              <path
                d="M18 8C15 13 12 15.5 12 20a6 6 0 0012 0c0-3.2-1.8-5.7-3.5-7.8-.4 1.6-1.3 2.5-2.5 2.8.5-2.3.4-4.7 0-7z"
                fill="#FEF3C7"
              />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-warning-container">1. Alloy Design</p>
              <p className="font-body text-body-sm text-on-warning-container">
                C, Mn, Si, Nb &amp; CEV bounds
              </p>
            </div>
          </div>
          <div className="rounded-md bg-light-error-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#BA1A1A" />
              <path d="M10 14h16l-2 12H12l-2-12z" fill="#FFDAD6" />
              <path d="M14 10h8v4h-8z" fill="#FFFFFF" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-light-on-error-container">2. Vacuum Melt</p>
              <p className="font-body text-body-sm text-light-on-error-container">
                1750°C Induction Cast
              </p>
            </div>
          </div>
          <div className="rounded-md bg-info-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0369A1" />
              <circle cx="18" cy="18" r="7" stroke="#E0F2FE" strokeWidth="2.5" />
              <path d="M18 11v4M18 21v4M11 18h4M21 18h4" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-info-container">3. Spark OES</p>
              <p className="font-body text-body-sm text-on-info-container">Post-cast wt% check</p>
            </div>
          </div>
          <div className="rounded-md bg-light-secondary-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0F2D52" />
              <path d="M11 13h14M11 18h10M11 23h14" stroke="#D7E0F4" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-light-on-secondary-container">
                4. TRD Heat ID
              </p>
              <p className="font-body text-body-sm text-light-on-secondary-container">
                {nextProposedId} locked
              </p>
            </div>
          </div>
          <div className="rounded-md bg-success-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#15803D" />
              <path
                d="M11 18.5l4.5 4.5 9.5-9.5"
                stroke="#DCFCE7"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-success-container">5. MaTRIx Sync</p>
              <p className="font-body text-body-sm text-on-success-container">
                Ready for EQBS &amp; LIMS
              </p>
            </div>
          </div>
        </div>
      </section>

      {submittedHeatId && (
        <div
          role="status"
          className="rounded-lg bg-success-container text-on-success-container border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              check_circle
            </span>
            <div>
              <p className="font-label text-label-lg">
                New TRD Heat ID Request Logged: <span className="font-mono">{submittedHeatId}</span>
              </p>
              <p className="font-body text-body-sm">
                Routed to R&amp;D Melting In-Charge &amp; MCG Spark OES Lab for post-cast chemistry
                verification.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-lowest text-on-success-container font-mono text-mono-sm underline cursor-pointer"
          >
            View in Dashboard →
          </button>
        </div>
      )}

      {/* Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-8 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                local_fire_department
              </span>
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  1. Pilot Melt &amp; Project Context
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Specify R&amp;D casting facility, batch weight, and GPMS 2.0 linkage
                </p>
              </div>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface">
              SOURCE: TRD
            </span>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                R&amp;D Melting / Casting Facility
              </span>
              <select
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-body text-light-on-surface"
              >
                <option>Induction Melting Furnace (25–100 kg, Vacuum/Inert, 1750°C)</option>
                <option>Vacuum Degassing / Melting Unit (10⁻⁵ mbar)</option>
                <option>R&amp;D Pilot Steel Casting Facility (New)</option>
                <option>R&amp;D Pilot Steel Casting Facility (Legacy)</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Target Steel Grade / Family
              </span>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-body text-light-on-surface"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Target Melt Weight (kg)
              </span>
              <input
                type="number"
                value={weightKg}
                min={5}
                max={500}
                onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono tabular-nums text-light-on-surface"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                GPMS 2.0 Project ID / Objective Ref
              </span>
              <input
                type="text"
                value={gpmsId}
                onChange={(e) => setGpmsId(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono text-light-on-surface"
              />
            </label>
          </div>
        </section>

        <aside className="lg:col-span-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Calculated Indices
            </h2>
            <span
              className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                metrics.allValid
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-light-error-container text-light-on-error-container'
              }`}
            >
              {metrics.allValid ? 'All Bounds Valid' : 'Check Bounds'}
            </span>
          </header>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Carbon Eq. (CEV)
              </span>
              <span className="font-mono text-headline-md tabular-nums text-light-primary">
                {metrics.cev}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                IIW Formula
              </span>
            </div>
            <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Total Alloying
              </span>
              <span className="font-mono text-headline-md tabular-nums text-light-on-surface">
                {metrics.totalAlloy}%
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Fe Balance ~{metrics.feBalance}%
              </span>
            </div>
          </div>

          <div className="rounded-md bg-info-container text-on-info-container p-gutter-sm flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              analytics
            </span>
            <p className="font-body text-body-sm">
              Post-cast ingot will auto-schedule{' '}
              <strong>Spark OES Chemical Analysis (MCG)</strong> to verify actual wt% against
              Min/Max limits.
            </p>
          </div>
        </aside>
      </div>

      {/* Alloy Composition Matrix */}
      <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              2. Full Alloy Composition &amp; Permissible Tolerance Range (wt%)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Heat not yet cast (logged as a New Test): Researcher must provide all alloy elements.
              Rule: Min ≤ Target Aim ≤ Max.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddElement}
            disabled={rows.length >= INITIAL_CHEMISTRY_ROWS.length + EXTRA_MICROALLOYS.length}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant disabled:opacity-50 transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              add_circle
            </span>
            <span className="font-label text-label-md">Add Microalloy Element</span>
          </button>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant">
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm">Element</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm">
                  Target Aim (wt%)
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm">
                  Min Permissible (wt%)
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm">
                  Max Permissible (wt%)
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm">
                  Tolerance Band
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm">Validation</th>
              </tr>
            </thead>
            <tbody className="font-mono text-mono-md tabular-nums divide-y divide-light-outline-variant">
              {rows.map((row, idx) => {
                const valid = row.min <= row.target && row.target <= row.max;
                const bandText = row.maxOnly
                  ? `≤${row.max.toFixed(3)}%`
                  : `±${((row.max - row.min) / 2).toFixed(3)}%`;
                return (
                  <tr key={row.symbol}>
                    <td className="py-gutter-sm px-gutter-md font-label text-label-md text-light-on-surface">
                      {row.label}
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <input
                        type="number"
                        step={row.step}
                        value={row.target}
                        onChange={(e) => updateRow(idx, 'target', parseFloat(e.target.value))}
                        className="w-28 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-md"
                      />
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <input
                        type="number"
                        step={row.step}
                        value={row.min}
                        onChange={(e) => updateRow(idx, 'min', parseFloat(e.target.value))}
                        className="w-28 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-md"
                      />
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <input
                        type="number"
                        step={row.step}
                        value={row.max}
                        onChange={(e) => updateRow(idx, 'max', parseFloat(e.target.value))}
                        className="w-28 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-md"
                      />
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant">
                      {bandText}
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                          valid
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-error-container text-light-on-error-container'
                        }`}
                      >
                        {valid ? 'Valid' : 'Out of Bounds'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Approved Heat IDs are immediately indexed in MaTRIx for downstream LIMS &amp; EQBS
            sample allocation.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('hub')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">Cancel</span>
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-primary-container text-light-on-primary-container hover:bg-light-primary transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-label-lg">Submit New TRD Heat ID Request</span>
            </button>
          </div>
        </footer>
      </section>
    </AppShell>
  );
}
