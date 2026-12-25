/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MatrixProvider, useMatrix } from './context/MatrixContext';
import { CorrelationScreen } from './screens/CorrelationScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { EfficiencyScreen } from './screens/EfficiencyScreen';
import { EqbsBookingScreen } from './screens/EqbsBookingScreen';
import { ExplorerScreen } from './screens/ExplorerScreen';
import { GuideScreen } from './screens/GuideScreen';
import { HubScreen } from './screens/HubScreen';
import { LedgerScreen } from './screens/LedgerScreen';
import { LimsEntryScreen } from './screens/LimsEntryScreen';
import { LineageScreen } from './screens/LineageScreen';
import { TrdHeatFormScreen } from './screens/TrdHeatFormScreen';

function MatrixRouter() {
  const { route } = useMatrix();

  switch (route) {
    case 'hub':
      return <HubScreen />;
    case 'trd-heat':
      return <TrdHeatFormScreen />;
    case 'eqbs':
      return <EqbsBookingScreen />;
    case 'lims':
      return <LimsEntryScreen />;
    case 'lineage':
      return <LineageScreen />;
    case 'dashboard':
      return <DashboardScreen />;
    case 'correlation':
      return <CorrelationScreen />;
    case 'efficiency':
      return <EfficiencyScreen />;
    case 'ledger':
      return <LedgerScreen />;
    case 'explorer':
      return <ExplorerScreen />;
    case 'guide':
      return <GuideScreen />;
    default:
      return <HubScreen />;
  }
}

export default function App() {
  return (
    <MatrixProvider>
      <MatrixRouter />
    </MatrixProvider>
  );
}
