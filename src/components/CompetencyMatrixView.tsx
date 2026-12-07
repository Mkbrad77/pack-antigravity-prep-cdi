import { BarChart3 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { fetchCompetenciesStatus, fetchPythonExercises } from '../apiClient';
import { CompetencyStatus } from '../domain/types';
import { ALL_COMPETENCIES, competencyPracticeTarget } from '../domain/competencies';
import { TaskNavigationTarget } from '../domain/taskNavigation';

interface CompetencyMatrixViewProps {
  /** Ouvre l'endroit où s'entraîner (D-33). Absent : pas de bouton. */
  onNavigate?: (target: TaskNavigationTarget) => void;
}

export const CompetencyMatrixView: React.FC<CompetencyMatrixViewProps> = ({ onNavigate }) => {
  const [pythonExercises, setPythonExercises] = useState<Array<{ id: string; category: string }>>([]);
  const [competenciesStatus, setCompetenciesStatus] = useState<Record<string, CompetencyStatus>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [filterDomain, setFilterDomain] = useState<'ALL' | 'DE' | 'AIE' | 'COMMON'>('ALL');

  useEffect(() => {
    fetchCompetenciesStatus()
      .then((status) => {
        setCompetenciesStatus(status);
      })
      .catch((err) => {
        console.error('Erreur chargement compétences :', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!onNavigate) return;
    fetchPythonExercises()
      .then((list) => setPythonExercises(list.map((e) => ({ id: e.id, category: e.category }))))
      .catch(() => setPythonExercises([]));
  }, [onNavigate]);

  const outOfPlanCount = ALL_COMPETENCIES.filter((c) => c.outOfPlan).length;

  const filtered = ALL_COMPETENCIES.filter((c) => {
    if (filterDomain === 'ALL') return true;
    return c.domain === filterDomain;
  });

  // Calcul du taux de reussite
  const masteredCount = ALL_COMPETENCIES.filter((c) => competenciesStatus[c.id]?.isMastered).length;
  const inProgressCount = ALL_COMPETENCIES.filter((c) => {
    const s = competenciesStatus[c.id];
    return s && !s.isMastered && s.totalAttempts > 0;
  }).length;
  const notStartedCount = ALL_COMPETENCIES.length - masteredCount - inProgressCount;
  const masteredPercent = Math.round((masteredCount / ALL_COMPETENCIES.length) * 100);

  if (loading) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
        <p className="muted">Chargement de la matrice de compétences…</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* En-tete */}
      <div className="card" style={{ padding: '1rem 1.25rem' }}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BarChart3 size={20} aria-hidden />
              <span>Matrice de validation des compétences clés</span>
            </h2>
            <div className="muted" style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Suivi objectif de maîtrise des {ALL_COMPETENCIES.length} compétences clés pour un CDI Data Engineer ou AI Engineer ({ALL_COMPETENCIES.length - outOfPlanCount} au planning, {outOfPlanCount} hors planning).
            </div>
          </div>

          {/* Indicateurs globaux */}
          <div className="badge badge-neutral" style={{ fontSize: '0.85rem', padding: '0.4rem 0.75rem' }}>
            <span className="muted" style={{ marginRight: '0.4rem' }}>Progression globale :</span>
            <strong style={{ color: 'var(--accent-blue)' }}>
              {masteredCount} / {ALL_COMPETENCIES.length} validées ({masteredPercent} %)
            </strong>
          </div>
        </div>
      </div>

      {/* Regle absolue de validation */}
      <div className="callout callout-info" style={{ fontSize: '0.82rem', lineHeight: 1.55 }}>
        <strong>Règle de validation :</strong> une compétence est marquée comme{' '}
        <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>Validée</span> uniquement si tu totalises{' '}
        <strong>au moins 3 réussites</strong> réparties sur <strong>au moins 2 sessions d'entraînement distinctes</strong>.
        Cette exigence garantit un vrai ancrage dans le temps, sans bachotage éphémère.
      </div>

      {/* Barre d onglets de filtrage */}
      <div className="card" style={{ padding: '0.75rem 1rem' }}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            <button
              type="button"
              onClick={() => setFilterDomain('ALL')}
              className={`btn btn-sm ${filterDomain === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Toutes ({ALL_COMPETENCIES.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterDomain('DE')}
              className={`btn btn-sm ${filterDomain === 'DE' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Data Engineering (9)
            </button>
            <button
              type="button"
              onClick={() => setFilterDomain('AIE')}
              className={`btn btn-sm ${filterDomain === 'AIE' ? 'btn-primary' : 'btn-secondary'}`}
            >
              AI Engineer & LLM (7)
            </button>
            <button
              type="button"
              onClick={() => setFilterDomain('COMMON')}
              className={`btn btn-sm ${filterDomain === 'COMMON' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Algorithmique, Software & System Design (4)
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-green)', display: 'inline-block' }}></span>
              <span className="muted">Validées : <strong style={{ color: 'var(--text-primary)' }}>{masteredCount}</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-amber)', display: 'inline-block' }}></span>
              <span className="muted">En cours : <strong style={{ color: 'var(--text-primary)' }}>{inProgressCount}</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--text-muted)', display: 'inline-block' }}></span>
              <span className="muted">À démarrer : <strong style={{ color: 'var(--text-primary)' }}>{notStartedCount}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Grille des competences */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
        {filtered.map((comp) => {
          const status = competenciesStatus[comp.id];
          const isMastered = status?.isMastered ?? false;
          const attempts = status?.totalAttempts ?? 0;
          const successes = status?.successCount ?? 0;
          const sessions = status?.distinctSessions ?? 0;

          let cardBorder = '1px solid var(--border-color)';
          let cardBg = 'var(--bg-card)';
          if (isMastered) {
            cardBorder = '1px solid var(--success-border)';
            cardBg = 'var(--success-bg)';
          } else if (attempts > 0) {
            cardBorder = '1px solid var(--warning-border)';
            cardBg = 'var(--warning-bg)';
          }

          return (
            <div
              key={comp.id}
              className="card"
              style={{
                padding: '1.25rem',
                border: cardBorder,
                backgroundColor: cardBg,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <div>
                <div className="row-between" style={{ alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span
                    className="badge badge-neutral"
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: comp.domain === 'DE' ? 'var(--accent-blue)' : comp.domain === 'AIE' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                    }}
                  >
                    {comp.domain === 'DE' ? 'Data Engineering' : comp.domain === 'AIE' ? 'AI Engineer' : 'Transverse'}
                  </span>

                  {isMastered ? (
                    <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>
                      Validée
                    </span>
                  ) : attempts > 0 ? (
                    <span className="badge badge-warning" style={{ fontSize: '0.75rem' }}>
                      En cours ({successes}/3)
                    </span>
                  ) : (
                    <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
                      À démarrer
                    </span>
                  )}
                </div>

                <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '0.95rem', color: 'var(--text-primary)' }}>{comp.name}</h3>
                {comp.outOfPlan && (
                  <span className="badge badge-neutral" style={{ fontSize: '0.75rem', marginBottom: '0.35rem', display: 'inline-block' }}>
                    Hors planning (D-28)
                  </span>
                )}
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{comp.description}</p>
              </div>

              {/* Jauge d ancrage memoriel */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.75rem' }}>
                <div className="row-between" style={{ fontSize: '0.75rem' }}>
                  <span className="muted">Critère : 3 réussites sur 2 sessions</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {successes}/3 réussites | {sessions}/2 sessions
                  </span>
                </div>

                <div
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    height: '6px',
                    borderRadius: '3px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      backgroundColor: isMastered ? 'var(--accent-green)' : successes > 0 ? 'var(--accent-amber)' : 'transparent',
                      width: `${Math.min(100, Math.round(((Math.min(successes, 3) + Math.min(sessions, 2)) / 5) * 100))}%`,
                      transition: 'width 0.3s ease',
                    }}
                  ></div>
                </div>

                {status?.lastRecordedAt && (
                  <div className="muted" style={{ fontSize: '0.75rem' }}>
                    Dernière pratique : {new Date(status.lastRecordedAt).toLocaleDateString('fr-FR')}
                  </div>
                )}
                {onNavigate && (
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    style={{ alignSelf: 'flex-start', marginTop: '0.35rem' }}
                    onClick={() => onNavigate(competencyPracticeTarget(comp, pythonExercises))}
                  >
                    S'entraîner
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
