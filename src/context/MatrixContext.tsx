import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  INITIAL_EXPLORER_RECORDS,
  INITIAL_LINEAGE,
  INITIAL_SAMPLES,
  type ExplorerRecord,
  type HeatSource,
  type LineageRecord,
  type MatrixRoute,
  type SampleRequestItem,
} from '../data/seedData';

interface CreatedTrdHeat {
  heatId: string;
  grade: string;
  facility: string;
  weightKg: number;
  gpmsId: string;
  cev: string;
  totalAlloy: string;
}

interface MatrixContextValue {
  route: MatrixRoute;
  navigate: (next: MatrixRoute) => void;
  samples: SampleRequestItem[];
  lineage: LineageRecord[];
  explorerRecords: ExplorerRecord[];
  trdHeats: CreatedTrdHeat[];
  selectedSampleId: string;
  setSelectedSampleId: (id: string) => void;
  toggleSampleDone: (id: string) => void;
  addTestRequest: (payload: {
    source: HeatSource;
    heatId: string;
    gpmsId: string;
    labs: string[];
    equipment: string;
    eqbsSlot: string;
    grade?: string;
  }) => string;
  createTrdHeat: (payload: Omit<CreatedTrdHeat, 'heatId'>) => string;
  recordEqbsBooking: (sampleId: string, eqName: string, slot: string) => string;
  commitLimsResult: (payload: {
    sampleId: string;
    heatId: string;
    ac1Ac3: string;
    flowStress: string;
    carbonMn: string;
    remarks: string;
    promoteChem: boolean;
  }) => void;
}

const STORAGE_KEY = 'matrix_rd_state_v1';

const MatrixContext = createContext<MatrixContextValue | null>(null);

interface PersistedState {
  samples: SampleRequestItem[];
  lineage: LineageRecord[];
  explorerRecords: ExplorerRecord[];
  trdHeats: CreatedTrdHeat[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.samples) && parsed.samples.length > 0) {
        return {
          samples: parsed.samples,
          lineage: Array.isArray(parsed.lineage) ? parsed.lineage : INITIAL_LINEAGE,
          explorerRecords: Array.isArray(parsed.explorerRecords)
            ? parsed.explorerRecords
            : INITIAL_EXPLORER_RECORDS,
          trdHeats: Array.isArray(parsed.trdHeats) ? parsed.trdHeats : [],
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    samples: INITIAL_SAMPLES,
    lineage: INITIAL_LINEAGE,
    explorerRecords: INITIAL_EXPLORER_RECORDS,
    trdHeats: [],
  };
}

export function MatrixProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<MatrixRoute>('hub');
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [selectedSampleId, setSelectedSampleId] = useState<string>('SMP-2026-TSK-0419C');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const navigate = (next: MatrixRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSampleDone = (id: string) => {
    const nowLabel = `Done · ${new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    })}, Now`;
    setState((prev) => ({
      ...prev,
      samples: prev.samples.map((s) =>
        s.id === id
          ? {
              ...s,
              done: !s.done,
              doneAt: !s.done ? nowLabel : 'Pending',
              status: !s.done ? 'COMPLETED' : 'IN_TESTING',
              statusLabel: !s.done ? 'Completed' : 'In Testing',
              progressSteps: !s.done ? 6 : 4,
              stage6: !s.done ? 'Synced to MaTRIx' : 'Pending LIMS',
            }
          : s,
      ),
    }));
  };

  const addTestRequest: MatrixContextValue['addTestRequest'] = (payload) => {
    const serial = 420 + state.samples.length;
    const eqbsCode = `EQBS-${99420 + state.samples.length}`;
    const sampleId = `SMP-2026-${payload.source}-0${serial}`;
    const cleanHeat = payload.heatId.split(' ')[0];
    const labsLabel = payload.labs.length > 0 ? payload.labs.join(' · ') : 'PDG · MCG';
    const newItem: SampleRequestItem = {
      id: sampleId,
      date: '25 Dec 2026',
      heatId: cleanHeat,
      source: payload.source,
      grade: payload.grade || (payload.source === 'BENCH' ? 'Benchmark Grade' : 'DP980-CR'),
      gpmsId: payload.gpmsId.split(' — ')[0],
      labs: `${labsLabel} · ${payload.equipment.split(' (')[0]}`,
      test: payload.equipment,
      result: 'Queued for Execution',
      progressSteps: 3,
      status: 'EQBS_BOOKED',
      statusLabel: 'EQBS Booked',
      done: false,
      doneAt: 'Pending',
      eqbsSlot: `${eqbsCode} (${payload.eqbsSlot})`,
      labInCharge: 'Dr. S. Banerjee',
      associate: 'R. Verma (PDG Lab)',
      stage5: `Queued in ${payload.labs[0] || 'PDG'}`,
      stage6: 'Pending LIMS',
    };

    const newLineage: LineageRecord = {
      source: payload.source,
      heatId: cleanHeat,
      sampleId,
      researcher: 'Dr. A. Mukherjee (P-48219)',
      projectId: payload.gpmsId.split(' — ')[0],
      labsEquipment: `${labsLabel} · ${payload.equipment.split(' (')[0]}`,
      keyResult: `${eqbsCode} Booked`,
      tone: 'success',
    };

    setState((prev) => ({
      ...prev,
      samples: [newItem, ...prev.samples],
      lineage: [newLineage, ...prev.lineage],
    }));
    setSelectedSampleId(sampleId);
    return eqbsCode;
  };

  const createTrdHeat: MatrixContextValue['createTrdHeat'] = (payload) => {
    const nextNum = 90 + state.trdHeats.length;
    const heatId = `TRD-2026-IND-0${nextNum}`;
    const sampleId = `SMP-2026-TRD-0${120 + state.trdHeats.length}`;
    const newHeat: CreatedTrdHeat = { heatId, ...payload };

    const newSample: SampleRequestItem = {
      id: sampleId,
      date: '25 Dec 2026',
      heatId,
      source: 'TRD',
      grade: payload.grade,
      gpmsId: payload.gpmsId.split(' — ')[0],
      labs: 'PDG Induction Melt · MCG OES',
      test: `${payload.facility.split(' (')[0]} (${payload.weightKg} kg)`,
      result: `CEV ${payload.cev} · Bounds Valid`,
      progressSteps: 2,
      status: 'NEW_HEAT',
      statusLabel: 'New Heat Casting',
      done: false,
      doneAt: 'Pending',
      eqbsSlot: `TRD-MELT-0${nextNum}`,
      labInCharge: 'Dr. P. Kulkarni',
      associate: 'A. Sen (Melting Lab)',
      stage5: 'Melting Pending',
      stage6: 'Awaiting Cast',
    };

    const newLineage: LineageRecord = {
      source: 'TRD',
      heatId,
      sampleId,
      researcher: 'Dr. A. Mukherjee (P-48219)',
      projectId: payload.gpmsId.split(' — ')[0],
      labsEquipment: 'PDG Induction Melt · MCG OES',
      keyResult: `CEV ${payload.cev} · Total ${payload.totalAlloy}%`,
      tone: 'success',
    };

    setState((prev) => ({
      ...prev,
      trdHeats: [newHeat, ...prev.trdHeats],
      samples: [newSample, ...prev.samples],
      lineage: [newLineage, ...prev.lineage],
    }));
    return heatId;
  };

  const recordEqbsBooking: MatrixContextValue['recordEqbsBooking'] = (sampleId, eqName, slot) => {
    const bookingId = `EQBS-${99412 + state.samples.length}`;
    setState((prev) => ({
      ...prev,
      samples: prev.samples.map((s) =>
        s.id === sampleId
          ? {
              ...s,
              status: 'EQBS_BOOKED',
              statusLabel: 'EQBS Booked',
              progressSteps: Math.max(s.progressSteps, 4),
              eqbsSlot: `#${bookingId} (${slot})`,
              test: `${eqName} · ${slot}`,
              stage5: 'Booked in EQBS',
            }
          : s,
      ),
    }));
    return bookingId;
  };

  const commitLimsResult: MatrixContextValue['commitLimsResult'] = (payload) => {
    const resultSummary = `Ac1/Ac3 ${payload.ac1Ac3} · ${payload.flowStress}`;
    setState((prev) => {
      const existingExp = prev.explorerRecords.some((r) => r.sampleId === payload.sampleId);
      const updatedSamples = prev.samples.map((s) =>
        s.id === payload.sampleId || (s.heatId === payload.heatId && s.status === 'IN_TESTING')
          ? {
              ...s,
              done: true,
              doneAt: 'Done · 25 Dec, LIMS Synced',
              status: 'COMPLETED' as const,
              statusLabel: 'Completed',
              progressSteps: 6,
              result: resultSummary,
              stage5: 'LIMS Verified',
              stage6: 'Synced to MaTRIx',
            }
          : s,
      );
      const newExplorerRecord: ExplorerRecord = {
        sampleId: payload.sampleId,
        heatId: payload.heatId,
        alloyFamily: '0.14C–2.10Mn–0.45Si–0.03Nb',
        chemistry: payload.promoteChem
          ? `${payload.carbonMn} (Verified OES)`
          : `${payload.carbonMn}`,
        grade: 'DP980-CR',
        gpmsId: 'RD-2026-PA-0412',
        propBand: 'Ferrite + Martensite (UTS 950–1050 MPa)',
        microstructure: '62% Ferrite + 31% Martensite + 7% Bainite',
        mechanical: resultSummary,
        equipment: 'Gleeble 3800 · Spark OES',
        date: '25 Dec 2026',
      };
      return {
        ...prev,
        samples: updatedSamples,
        explorerRecords: existingExp
          ? prev.explorerRecords.map((r) =>
              r.sampleId === payload.sampleId ? { ...r, ...newExplorerRecord } : r,
            )
          : [newExplorerRecord, ...prev.explorerRecords],
      };
    });
  };

  const value = useMemo<MatrixContextValue>(
    () => ({
      route,
      navigate,
      samples: state.samples,
      lineage: state.lineage,
      explorerRecords: state.explorerRecords,
      trdHeats: state.trdHeats,
      selectedSampleId,
      setSelectedSampleId,
      toggleSampleDone,
      addTestRequest,
      createTrdHeat,
      recordEqbsBooking,
      commitLimsResult,
    }),
    [route, state, selectedSampleId],
  );

  return <MatrixContext.Provider value={value}>{children}</MatrixContext.Provider>;
}

export function useMatrix() {
  const ctx = useContext(MatrixContext);
  if (!ctx) throw new Error('useMatrix must be used within MatrixProvider');
  return ctx;
}
