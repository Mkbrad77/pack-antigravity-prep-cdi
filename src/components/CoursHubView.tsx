import React from 'react';
import { AppStateResponse } from '../apiClient';
import { CertCode } from '../domain/types';
import { TaskNavigationTarget } from '../domain/taskNavigation';
import { CERT_PHASES } from '../domain/phases';
import { certColor, CoursSection } from '../ui/navigation';
import { CertificationsView } from './CertificationsView';
import { CoursesView } from './CoursesView';
import { LioraView } from './LioraView';

interface CoursHubViewProps {
  state: AppStateResponse;
  section: CoursSection;
  onSectionChange: (section: CoursSection) => void;
  onRefreshState: (next: AppStateResponse) => void;
  navTarget: TaskNavigationTarget | null;
  navigationNonce: number;
}

const SECTIONS: Array<{ id: CoursSection; label: string; hint: string }> = [
  { id: 'CLF-C02', label: 'AWS CLF-C02', hint: CERT_PHASES['CLF-C02'].label },
  { id: 'UDEMY', label: 'Udemy', hint: '12 cours' },
  { id: 'LIORA', label: 'École Liora', hint: 'Sprints 10 à 14' },
  { id: 'SNOWFLAKE', label: 'Snowflake', hint: 'Quickstarts' },
  { id: 'DBT', label: 'dbt', hint: 'De côté' },
  { id: 'DEA-C01', label: 'AWS DEA-C01', hint: 'De côté' },
];

// Écran « Cours » : une page par certification (DEA-C01 et dbt mises de côté, D-27 et D-34), les cours Udemy,
// les sprints de l'école Liora et les ressources Snowflake/dbt.
export const CoursHubView: React.FC<CoursHubViewProps> = ({
  state,
  section,
  onSectionChange,
  onRefreshState,
  navTarget,
  navigationNonce,
}) => {
  const isCert = section === 'CLF-C02' || section === 'DBT' || section === 'DEA-C01';

  return (
    <div data-testid="cours-view" className="stack">
      <div className="segmented" role="tablist" aria-label="Choisir un cours">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={section === s.id}
            className="segment"
            data-testid={`cours-section-${s.id}`}
            onClick={() => onSectionChange(s.id)}
            style={{ ['--cert-color' as string]: certColor(s.id) } as React.CSSProperties}
          >
            <span className="cert-dot" aria-hidden="true" />
            <span>{s.label}</span>
            <span className="segment-count hide-mobile">{s.hint}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {isCert && (
          <CertificationsView
            state={state}
            onRefreshState={onRefreshState}
            lockedCertCode={section as CertCode}
            initialSubTab={navTarget?.certCode === section ? navTarget?.certSubTab : undefined}
            navigationNonce={navigationNonce}
          />
        )}
        {section === 'LIORA' && <LioraView state={state} onRefreshState={onRefreshState} />}
        {section === 'SNOWFLAKE' && (
          <CoursesView mode="snowflake" state={state} onRefreshState={onRefreshState} navigationNonce={navigationNonce} />
        )}
        {section === 'UDEMY' && (
          <CoursesView
            mode="udemy"
            state={state}
            onRefreshState={onRefreshState}
            initialCourseKey={navTarget?.courseKey}
            navigationNonce={navigationNonce}
          />
        )}
      </div>
    </div>
  );
};
