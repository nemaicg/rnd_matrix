import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { AppShell } from '../components/AppShell';
import { useMatrix } from '../context/MatrixContext';

interface AttachmentItem {
  name: string;
  size: string;
  type: string;
}

const DEFAULT_ATTACHMENTS: AttachmentItem[] = [
  { name: 'gleeble_3800_raw_curve_0419C.csv', size: '1.42 MB', type: 'CSV' },
  { name: 'dilatometry_cct_phase_report.pdf', size: '648 KB', type: 'PDF' },
  { name: 'spark_oes_burn_avg_TSK8841.xlsx', size: '214 KB', type: 'XLSX' },
];

export function LimsEntryScreen() {
  const { samples, selectedSampleId, setSelectedSampleId, commitLimsResult, navigate } = useMatrix();

  const activeSample = useMemo(() => {
    return (
      samples.find((s) => s.id === selectedSampleId) ||
      samples.find((s) => s.status === 'IN_TESTING') ||
      samples[0]
    );
  }, [samples, selectedSampleId]);

  const [ac1Ac3, setAc1Ac3] = useState('728 / 842 °C');
  const [flowStress, setFlowStress] = useState('184.6 MPa');
  const [carbonMn, setCarbonMn] = useState('0.142 / 2.11');
  const [remarks, setRemarks] = useState(
    'Clean martensite-bainite split at 25°C/s cooling rate; zero specimen barreling.',
  );
  const [promoteChem, setPromoteChem] = useState(true);
  const [attachments, setAttachments] = useState<AttachmentItem[]>(DEFAULT_ATTACHMENTS);
  const [committedBanner, setCommittedBanner] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const added: AttachmentItem[] = Array.from(files).map((f) => {
      const ext = f.name.split('.').pop()?.toUpperCase() || 'FILE';
      const kb = Math.max(1, Math.round(f.size / 1024));
      return {
        name: f.name,
        size: kb > 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb} KB`,
        type: ext,
      };
    });
    setAttachments((prev) => [...added, ...prev]);
    e.target.value = '';
  };

  const removeAttachment = (name: string) => {
    setAttachments((prev) => prev.filter((a) => a.name !== name));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeSample) return;
    commitLimsResult({
      sampleId: activeSample.id,
      heatId: activeSample.heatId,
      ac1Ac3: ac1Ac3.trim() || '728 / 842 °C',
      flowStress: flowStress.trim() || '184.6 MPa',
      carbonMn: carbonMn.trim() || '0.142 / 2.11',
      remarks: remarks.trim(),
      promoteChem,
    });
    setCommittedBanner(
      `Committed LIMS results for ${activeSample.id} (${activeSample.heatId})${
        promoteChem ? ' · Chemistry promoted to Verified' : ''
      }.`,
    );
  };

  const pipelineStages = [
    { step: '1', label: 'Raw Lab Output', desc: 'Instrument CSV & OES spectra', icon: 'upload_file' },
    { step: '2', label: 'Foreign-Key Lock', desc: 'Heat ID ↔ Sample ID bound', icon: 'lock' },
    { step: '3', label: 'Chemistry Gate', desc: 'Tentative → Verified check', icon: 'verified_user' },
    { step: '4', label: 'MaTRIx DB Sync', desc: 'Instant lineage & ledger update', icon: 'cloud_done' },
  ];

  return (
    <AppShell
      icon="fact_check"
      title="MaTRIx — LIMS Result Entry & Heat-Sample Linkage"
      subtitle="Immutable foreign-key result commit, chemistry promotion gate & raw instrument file attachment"
      badges={[
        { icon: 'badge', label: 'Associate: R. Verma (PDG Lab)', variant: 'info' },
        { icon: 'sync', label: 'Present LIMS → MaTRIx DB', variant: 'success' },
      ]}
    >
      {/* 4-Stage Pipeline Infographic */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
              schema
            </span>
            <span>LIMS-to-MaTRIx Verified Ingestion Pipeline</span>
          </h2>
          <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-info-container text-on-info-container">
            100% Audit-Locked Writes
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
          {pipelineStages.map((stage, idx) => (
            <div
              key={stage.step}
              className="relative flex items-start gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant"
            >
              <div className="w-8 h-8 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  {stage.icon}
                </span>
              </div>
              <div className="min-w-0">
                <div className="font-label text-label-md font-semibold text-light-on-surface">
                  {stage.step}. {stage.label}
                </div>
                <div className="font-body text-body-sm text-light-on-surface-variant">{stage.desc}</div>
              </div>
              {idx < pipelineStages.length - 1 && (
                <span
                  className="hidden lg:inline-flex material-symbols-outlined text-light-outline absolute -right-3 top-1/2 -translate-y-1/2 z-10 bg-light-surface-container-lowest rounded-full"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {committedBanner && (
        <div
          role="status"
          className="bg-success-container text-on-success-container border border-success rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              check_circle
            </span>
            <div>
              <p className="font-label text-label-lg font-semibold">Result Committed & Synced to MaTRIx</p>
              <p className="font-body text-body-sm">{committedBanner}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('lineage')}
              className="px-gutter-md py-gutter-xs rounded-md bg-success text-on-success font-label text-label-md cursor-pointer hover:opacity-90 transition-opacity"
            >
              View Heat Lineage →
            </button>
            <button
              type="button"
              onClick={() => navigate('explorer')}
              className="px-gutter-md py-gutter-xs rounded-md bg-light-surface-container-lowest text-on-success-container border border-success font-label text-label-md cursor-pointer hover:bg-light-surface-container-low"
            >
              Open Explorer
            </button>
          </div>
        </div>
      )}

      {/* Immutable Foreign-Key Context Banner */}
      <section className="bg-light-primary-container text-light-on-primary-container rounded-lg p-gutter-md border border-light-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-light-secondary-container" aria-hidden="true">
              lock
            </span>
            <h2 className="font-headline text-headline-sm">Immutable Foreign-Key Context</h2>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-info-container text-on-info-container font-mono text-mono-sm">
              FK Locked
            </span>
          </div>
          <label className="flex items-center gap-gutter-sm font-label text-label-md text-light-secondary-container">
            <span>Select Active Sample:</span>
            <select
              value={activeSample?.id || ''}
              onChange={(e) => {
                setSelectedSampleId(e.target.value);
                setCommittedBanner(null);
              }}
              className="px-gutter-sm py-gutter-xs rounded-md bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm border border-light-outline-variant cursor-pointer"
            >
              {samples.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.heatId} ({s.statusLabel})
                </option>
              ))}
            </select>
          </label>
        </div>

        {activeSample && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
            <div className="bg-light-primary/60 border border-light-outline/40 rounded-md p-gutter-sm">
              <div className="font-label text-label-sm text-light-secondary-container">Parent Heat ID (Immutable)</div>
              <div className="font-mono text-mono-md font-semibold mt-gutter-xs tabular-nums">
                {activeSample.heatId}
              </div>
            </div>
            <div className="bg-light-primary/60 border border-light-outline/40 rounded-md p-gutter-sm">
              <div className="font-label text-label-sm text-light-secondary-container">Linked Sample ID</div>
              <div className="font-mono text-mono-md font-semibold mt-gutter-xs tabular-nums">
                {activeSample.id}
              </div>
            </div>
            <div className="bg-light-primary/60 border border-light-outline/40 rounded-md p-gutter-sm">
              <div className="font-label text-label-sm text-light-secondary-container">GPMS / Project Anchor</div>
              <div className="font-body text-body-sm font-semibold mt-gutter-xs truncate">
                {activeSample.gpmsId}
              </div>
            </div>
            <div className="bg-light-primary/60 border border-light-outline/40 rounded-md p-gutter-sm">
              <div className="font-label text-label-sm text-light-secondary-container">EQBS Booking / Status</div>
              <div className="font-body text-body-sm font-semibold mt-gutter-xs truncate">
                {activeSample.eqbsSlot}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Main Entry Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
        {/* Chemistry Promotion Gate */}
        <section className="bg-warning-container/60 border border-warning rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-sm max-w-3xl">
            <span className="material-symbols-outlined text-warning text-headline-md shrink-0" aria-hidden="true">
              verified_user
            </span>
            <div>
              <h3 className="font-headline text-headline-sm text-on-warning-container">
                Benchmark / CCHP Chemistry Promotion Gate
              </h3>
              <p className="font-body text-body-sm text-on-warning-container mt-gutter-xs">
                When committing Spark OES chemistry for Benchmark or Complaint (CCHP) samples, MaTRIx verifies
                actual wt% bounds before elevating tentative composition records to Verified status across all
                linked Heat Correlation views.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-gutter-sm bg-light-surface-container-lowest px-gutter-md py-gutter-sm rounded-md border border-warning cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={promoteChem}
              onChange={(e) => setPromoteChem(e.target.checked)}
              className="w-4 h-4 accent-light-primary cursor-pointer"
            />
            <span className="font-label text-label-md text-light-on-surface font-medium">
              Promote Tentative → Verified Chemistry on Commit
            </span>
          </label>
        </section>

        {/* Editable LIMS Results Table */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
          <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm bg-light-surface-container-low">
            <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                science
              </span>
              <span>Measured Test Parameters & Spec Verification</span>
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Assigned Lab: {activeSample?.labs || 'PDG Gleeble 3800 · MCG OES'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                  <th className="py-gutter-sm px-gutter-md">Test Parameter / Property</th>
                  <th className="py-gutter-sm px-gutter-md">Method / Standard</th>
                  <th className="py-gutter-sm px-gutter-md">Target Spec Band</th>
                  <th className="py-gutter-sm px-gutter-md w-64">Measured Value (Editable)</th>
                  <th className="py-gutter-sm px-gutter-md">Gate Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                <tr className="hover:bg-light-surface-container-low/50">
                  <td className="py-gutter-sm px-gutter-md font-medium text-light-on-surface">
                    Ac1 / Ac3 Transformation Temp (°C)
                  </td>
                  <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant text-body-sm">
                    ASTM A1033 Dilatometry
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    720–735 / 835–855
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <input
                      type="text"
                      value={ac1Ac3}
                      onChange={(e) => setAc1Ac3(e.target.value)}
                      aria-label="Ac1 and Ac3 transformation temperature"
                      className="w-full px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm tabular-nums text-light-on-surface"
                    />
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        check
                      </span>
                      In Spec
                    </span>
                  </td>
                </tr>

                <tr className="hover:bg-light-surface-container-low/50">
                  <td className="py-gutter-sm px-gutter-md font-medium text-light-on-surface">
                    Peak Flow Stress @ 1050°C (MPa)
                  </td>
                  <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant text-body-sm">
                    Gleeble Hot Compression (1 s⁻¹)
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    175–195 MPa
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <input
                      type="text"
                      value={flowStress}
                      onChange={(e) => setFlowStress(e.target.value)}
                      aria-label="Peak flow stress at 1050 degrees C"
                      className="w-full px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm tabular-nums text-light-on-surface"
                    />
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        check
                      </span>
                      In Spec
                    </span>
                  </td>
                </tr>

                <tr className="hover:bg-light-surface-container-low/50">
                  <td className="py-gutter-sm px-gutter-md font-medium text-light-on-surface">
                    Actual Carbon / Manganese (wt%)
                  </td>
                  <td className="py-gutter-sm px-gutter-md text-light-on-surface-variant text-body-sm">
                    ASTM E415 Spark OES
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    0.12–0.16 / 1.95–2.25
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <input
                      type="text"
                      value={carbonMn}
                      onChange={(e) => setCarbonMn(e.target.value)}
                      aria-label="Actual Carbon and Manganese weight percent"
                      className="w-full px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm tabular-nums text-light-on-surface"
                    />
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-info-container text-on-info-container font-label text-label-sm">
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        verified
                      </span>
                      {promoteChem ? 'Promote Verified' : 'Tentative'}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Raw Files & Observations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                  attach_file
                </span>
                <span>Raw Instrument Files & Reports</span>
              </h2>
              <label className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-md cursor-pointer hover:opacity-90">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  upload
                </span>
                <span>Attach Files</span>
                <input type="file" multiple onChange={handleFileChange} className="sr-only" />
              </label>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              {attachments.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-xs rounded-md bg-light-surface-container-low border border-light-outline-variant"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className="px-gutter-xs py-0.5 rounded bg-light-primary-container text-light-on-primary-container font-mono text-mono-sm shrink-0">
                      {file.type}
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-mono-sm text-light-on-surface truncate">{file.name}</div>
                      <div className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {file.size}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttachment(file.name)}
                    aria-label={`Remove ${file.name}`}
                    className="p-gutter-xs text-light-on-surface-variant hover:text-light-error cursor-pointer rounded"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              ))}
              {attachments.length === 0 && (
                <p className="font-body text-body-sm text-light-on-surface-variant py-gutter-sm">
                  No raw files attached yet. Use &ldquo;Attach Files&rdquo; to upload CSV, PDF, or XLSX exports.
                </p>
              )}
            </div>
          </section>

          <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                notes
              </span>
              <span>Lab Associate Observations</span>
            </h2>
            <textarea
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full p-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md text-light-on-surface"
              placeholder="Record microstructure observations, cooling rate notes, or anomalies..."
            />
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Logged by R. Verma (PDG Lab) · Linked to {activeSample?.heatId}
              </span>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    cloud_upload
                  </span>
                  <span>Commit & Sync to MaTRIx DB</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </form>
    </AppShell>
  );
}
