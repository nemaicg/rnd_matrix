import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';
import { EQBS_CATALOG } from '../data/seedData';

export function EqbsBookingScreen() {
  const { navigate, selectedSampleId, recordEqbsBooking } = useMatrix();
  const [checkedIds, setCheckedIds] = useState<string[]>(['eq-104', 'eq-218']);
  const [activeId, setActiveId] = useState<string>('eq-104');
  const activeEq = EQBS_CATALOG.find((e) => e.id === activeId) ?? EQBS_CATALOG[0];

  const [method, setMethod] = useState<string>(activeEq.defaultMethod);
  const [dims, setDims] = useState<string>(activeEq.defaultDims);
  const [temp, setTemp] = useState<string>(activeEq.defaultTemp);
  const [rate, setRate] = useState<string>(activeEq.defaultRate);
  const [history, setHistory] = useState<string>(activeEq.defaultHistory);
  const [slot, setSlot] = useState<string>(activeEq.slots[0]);
  const [bookingId, setBookingId] = useState<string | null>(null);

  const selectInstrument = (id: string) => {
    setActiveId(id);
    const eq = EQBS_CATALOG.find((e) => e.id === id);
    if (eq) {
      setMethod(eq.defaultMethod);
      setDims(eq.defaultDims);
      setTemp(eq.defaultTemp);
      setRate(eq.defaultRate);
      setHistory(eq.defaultHistory);
      setSlot(eq.slots[0]);
    }
    setBookingId(null);
  };

  const toggleChecked = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    selectInstrument(id);
  };

  const handleConfirm = () => {
    const id = recordEqbsBooking(selectedSampleId || 'SMP-2026-TSK-0419', activeEq.name, slot);
    setBookingId(id);
  };

  return (
    <AppShell
      title="Tata Steel R&D MaTRIx — Equipment Booking & Test Parameters (EQBS)"
      subtitle="Present LIMS & EQBS/EQBX Operating Within MaTRIx · Request Creation, Equipment Specs & Available Slot Booking"
      icon="precision_manufacturing"
      badges={[
        { icon: 'verified_user', label: 'AD SSO: Dr. Anirban Mukherjee (P-48219)', variant: 'success' },
        { icon: 'event_available', label: 'Present LIMS + EQBS/EQBX Active', variant: 'success' },
      ]}
    >
      {/* 5-Lab Allocation Infographic */}
      <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface">
            EQBS/EQBX Multi-Lab Capacity &amp; Test Allocation Map
          </span>
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-mono text-mono-sm">
            Live Slot Telemetry
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm">
          <div className="rounded-md bg-warning-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#B45309" />
              <path d="M10 24l5-10 4 6 3-4 4 8H10z" fill="#FEF3C7" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-warning-container">PDG · Thermal</p>
              <p className="font-body text-body-sm text-on-warning-container">
                Gleeble 3800 (82% load)
              </p>
            </div>
          </div>
          <div className="rounded-md bg-info-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0369A1" />
              <circle cx="18" cy="18" r="6" fill="#E0F2FE" />
              <circle cx="18" cy="18" r="2.5" fill="#0369A1" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-info-container">MCG · Micro</p>
              <p className="font-body text-body-sm text-on-info-container">
                FEG-SEM &amp; OES (76% load)
              </p>
            </div>
          </div>
          <div className="rounded-md bg-success-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#15803D" />
              <path d="M12 24V12h4v12h-4zm8 0V16h4v8h-4z" fill="#DCFCE7" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-on-success-container">PAG · Mech</p>
              <p className="font-body text-body-sm text-on-success-container">
                HSR &amp; HER (88% load)
              </p>
            </div>
          </div>
          <div className="rounded-md bg-light-secondary-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0F2D52" />
              <path d="M10 14h16v3H10zm0 6h16v3H10z" fill="#D7E0F4" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-light-on-secondary-container">
                SCG · Coating
              </p>
              <p className="font-body text-body-sm text-light-on-secondary-container">
                Pilot HDG &amp; EIS (64% load)
              </p>
            </div>
          </div>
          <div className="rounded-md bg-light-error-container border border-light-outline-variant p-gutter-sm flex items-center gap-gutter-sm">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#BA1A1A" />
              <path d="M19 9l-7 10h6l-1 8 7-10h-6l1-8z" fill="#FFDAD6" />
            </svg>
            <div>
              <p className="font-label text-label-sm text-light-on-error-container">
                WJG · Joining
              </p>
              <p className="font-body text-body-sm text-light-on-error-container">
                Spot Weld &amp; LME (71% load)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Context Strip */}
      <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <div>
            <span className="block font-label text-label-sm text-light-on-surface-variant">
              Source Heat ID
            </span>
            <span className="font-mono text-mono-md text-light-primary">
              TSK-H26-8841 (Kalinganagar MIS)
            </span>
          </div>
          <div>
            <span className="block font-label text-label-sm text-light-on-surface-variant">
              Generated Sample ID
            </span>
            <span className="font-mono text-mono-md text-light-on-surface">
              SMP-2026-TSK-0419
            </span>
          </div>
          <div>
            <span className="block font-label text-label-sm text-light-on-surface-variant">
              GPMS 2.0 Project
            </span>
            <span className="font-mono text-mono-md text-light-on-surface">RD-2026-PA-0412</span>
          </div>
        </div>
        <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
          Similarity: 74% (Proceed)
        </span>
      </section>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: Equipment Catalog */}
        <section className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
          <header className="pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              1. Equipment Catalog (Filtered by Allocation)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Populated from R&amp;D Group Equipment Sheets (PDG, SCG, MCG, PAG, WJG) + Plant QA
              &amp; External Labs
            </p>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            {EQBS_CATALOG.map((eq) => {
              const isChecked = checkedIds.includes(eq.id);
              const isActive = activeId === eq.id;
              return (
                <div
                  key={eq.id}
                  onClick={() => selectInstrument(eq.id)}
                  className={`rounded-md p-gutter-sm flex items-start gap-gutter-sm cursor-pointer transition-colors ${
                    isActive
                      ? 'border-2 border-light-primary bg-light-secondary-container'
                      : 'border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      e.stopPropagation();
                      toggleChecked(eq.id);
                    }}
                    aria-label={`Select ${eq.name}`}
                    className="mt-gutter-xs rounded-sm border-light-outline text-light-primary cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span
                        className={`font-label text-label-md ${
                          isActive ? 'text-light-on-secondary-container' : 'text-light-on-surface'
                        }`}
                      >
                        {eq.name}
                      </span>
                      <span className="px-gutter-xs py-0.5 rounded-sm bg-light-surface-container-lowest font-mono text-mono-sm text-light-primary shrink-0">
                        {eq.code}
                      </span>
                    </div>
                    <p
                      className={`font-body text-body-sm ${
                        isActive
                          ? 'text-light-on-secondary-container'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {eq.spec}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Parameters & Slot Reservation */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
            <header className="pb-gutter-sm border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                2. Equipment-Specific Test Requirements
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Active configuration for {activeEq.name} ({activeEq.code})
              </p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Test Method / Standard
                </span>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-body text-light-on-surface"
                >
                  {activeEq.methods.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Sample Dimensions &amp; Quantity
                </span>
                <input
                  type="text"
                  value={dims}
                  onChange={(e) => setDims(e.target.value)}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-body text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Test Temperature &amp; Heating Rate
                </span>
                <input
                  type="text"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Strain Rate &amp; Cooling Schedule
                </span>
                <input
                  type="text"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono text-light-on-surface"
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Previous Thermo-Mechanical Processing History
              </span>
              <textarea
                rows={2}
                value={history}
                onChange={(e) => setHistory(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-body text-light-on-surface"
              />
            </label>
          </article>

          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
            <header className="pb-gutter-sm border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  3. EQBS Slot Reservation &amp; Lab Notification
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Reserve available time slots per selected instrument
                </p>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface">
                EQBS Live
              </span>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  EQBS Available Slot ({activeEq.name})
                </span>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md font-mono text-light-on-surface"
                >
                  {activeEq.slots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Assigned Lab In-Charge &amp; Associate
                </span>
                <input
                  type="text"
                  value={activeEq.owners}
                  disabled
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-body-md font-body text-light-on-surface-variant cursor-not-allowed"
                />
              </label>
            </div>

            {bookingId && (
              <div
                role="status"
                className="rounded-md bg-success-container text-on-success-container p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm"
              >
                <span className="font-body text-body-sm">
                  <strong>EQBS Slot Reserved (#{bookingId})</strong> — Notifications dispatched to{' '}
                  {activeEq.lab} Lab In-Charge and Associate.
                </span>
                <button
                  type="button"
                  onClick={() => navigate('lims')}
                  className="font-label text-label-sm underline cursor-pointer"
                >
                  Proceed to LIMS Entry →
                </button>
              </div>
            )}

            <footer className="flex flex-wrap items-center justify-end gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-primary-container text-light-on-primary-container hover:bg-light-primary transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  event_available
                </span>
                <span className="font-label text-label-lg">
                  Confirm EQBS Booking &amp; Notify Labs
                </span>
              </button>
            </footer>
          </article>
        </section>
      </div>
    </AppShell>
  );
}
