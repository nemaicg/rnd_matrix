import type { ReactNode } from 'react';
import { MATRIX_IMAGES } from '../data/assets';
import type { MatrixRoute } from '../data/seedData';
import { useMatrix } from '../context/MatrixContext';
import { SafeImage } from './SafeImage';

interface NavItem {
  id: MatrixRoute;
  label: string;
}

const WORKFLOW_NAV: NavItem[] = [
  { id: 'hub', label: 'Front Page' },
  { id: 'trd-heat', label: 'New TRD Heat' },
  { id: 'eqbs', label: 'EQBS Booking' },
  { id: 'lims', label: 'LIMS Entry' },
  { id: 'lineage', label: 'Lineage' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'correlation', label: 'Correlation' },
  { id: 'efficiency', label: 'Lab Efficiency' },
  { id: 'ledger', label: 'Heat Ledger' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'guide', label: 'Guide' },
];

interface HeaderBadge {
  icon: string;
  label: string;
  variant: 'success' | 'info';
}

interface AppShellProps {
  title: string;
  subtitle: string;
  icon?: string;
  showLogo?: boolean;
  showBack?: boolean;
  badges?: HeaderBadge[];
  children: ReactNode;
}

export function AppShell({
  title,
  subtitle,
  icon = 'dashboard',
  showLogo = false,
  showBack = false,
  badges = [],
  children,
}: AppShellProps) {
  const { route, navigate } = useMatrix();

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body flex flex-col">
      {/* Top Application Header matching Stitch MaTRIx designs */}
      <header className="bg-light-primary-container text-light-on-primary-container px-gutter-lg py-gutter-md border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            {showBack && (
              <button
                type="button"
                onClick={() => navigate('hub')}
                aria-label="Back to MaTRIx Front Page"
                className="inline-flex items-center justify-center p-gutter-sm rounded-md bg-light-primary text-light-on-primary border border-light-outline-variant hover:bg-light-secondary transition-colors duration-state-change shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  arrow_back
                </span>
              </button>
            )}

            {showLogo ? (
              <button
                type="button"
                onClick={() => navigate('hub')}
                aria-label="Go to MaTRIx Front Page"
                className="w-12 h-12 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shrink-0 cursor-pointer"
              >
                <SafeImage
                  src={MATRIX_IMAGES.logo}
                  alt="Tata Steel Logo"
                  fallbackIcon="factory"
                  className="w-full h-full object-cover"
                />
              </button>
            ) : (
              <div className="flex items-center justify-center p-gutter-sm rounded-md bg-light-primary text-light-on-primary border border-light-outline-variant shrink-0">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  {icon}
                </span>
              </div>
            )}

            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-light-on-primary-container text-balance">
                {title}
              </h1>
              <p className="font-body text-body-sm text-light-secondary-container truncate">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            {badges.map((badge) => (
              <span
                key={badge.label}
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full text-label-sm font-label whitespace-nowrap shrink-0 ${
                  badge.variant === 'success'
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-info-container text-on-info-container'
                }`}
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  {badge.icon}
                </span>
                <span>{badge.label}</span>
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* Unified MaTRIx Module Navigation Strip */}
      <nav
        aria-label="MaTRIx Workflow Navigation"
        className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg py-gutter-sm sticky top-0 z-30"
      >
        <div className="max-w-7xl mx-auto flex items-center gap-gutter-xs overflow-x-auto">
          {WORKFLOW_NAV.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(item.id)}
                className={`px-gutter-md py-gutter-xs rounded-md font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto p-gutter-lg flex flex-col gap-gutter-lg flex-1">
        {children}
      </main>
    </div>
  );
}
