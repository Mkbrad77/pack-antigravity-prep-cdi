import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchPrepaIaContent, fetchPrepaIaProgress, savePrepaIaProgress } from '../apiClient';
import {
  buildMockSequence,
  cardText,
  collectWeakPoints,
  computeDayStats,
  getPrepaDueCards,
  ItemProgress,
  PrepaCard,
  PrepaCase,
  PrepaFiche,
  PrepaIaContent,
  PrepaOral,
  PrepaProgressMap,
  PrepaQcm,
  reviewPrepaCard,
} from '../domain/prepaIa';
import { UnifiedTask } from '../domain/types';
import { ReviewGrade } from '../domain/spacedRepetition';
import { PrepaIaMode } from '../domain/taskNavigation';

/**
 * Prépa IA (D-28) : la préparation aux entretiens ML, LLM et MLOps en 13 jours,
 * avec les modes de l'outil d'origine (fiches, flashcards, QCM, oraux, cas, projets,
 * discours, entretien blanc). La progression est enregistrée dans la base de l'appli.
 */

interface PrepaIaViewProps {
  todayIso: string;
  /** Séance du planning qui a ouvert la Prépa IA (D-29) et action pour la terminer. */
  activeTask?: UnifiedTask;
  onCompleteTask?: (task: UnifiedTask) => Promise<void>;
  initialDay?: number;
  initialMode?: PrepaIaMode;
  initialItemIds?: string[];
  activeTaskLabel?: string;
  navigationNonce?: number;
}

const MODES: Array<{ id: PrepaIaMode; label: string }> = [
  { id: 'apercu', label: "Vue d'ensemble" },
  { id: 'fiches', label: 'Cours' },
  { id: 'cartes', label: 'Flashcards' },
  { id: 'qcm', label: 'QCM' },
  { id: 'oral', label: 'Oral' },
  { id: 'cas', label: 'Cas pratiques' },
  { id: 'projets', label: 'Projets' },
  { id: 'discours', label: 'Discours' },
  { id: 'blanc', label: 'Entretien blanc' },
];

const DAY_MODES: PrepaIaMode[] = ['fiches', 'qcm', 'oral', 'cas'];

const pre: React.CSSProperties = { whiteSpace: 'pre-wrap', lineHeight: 1.55 };
const label: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: 'var(--text-muted)',
  marginBottom: '0.35rem',
};

function useTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    if (!running) return;
    ref.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      if (ref.current) window.clearInterval(ref.current);
    };
  }, [running]);
  const reset = () => {
    setRunning(false);
    setSeconds(0);
  };
  const text = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return { seconds, running, text, start: () => setRunning(true), stop: () => setRunning(false), reset };
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <div style={label}>{title}</div>
    {children}
  </div>
);

export const PrepaIaView: React.FC<PrepaIaViewProps> = ({
  todayIso,
  activeTask,
  onCompleteTask,
  initialDay,
  initialMode,
  initialItemIds,
  activeTaskLabel,
  navigationNonce,
}) => {
  const [content, setContent] = useState<PrepaIaContent | null>(null);
  const [progress, setProgress] = useState<PrepaProgressMap>({});
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [day, setDay] = useState<number>(initialDay && initialDay > 0 ? initialDay : 1);
  const [mode, setMode] = useState<PrepaIaMode>(initialMode || 'fiches');
  const [mockScope, setMockScope] = useState<'complet' | 'court'>(
    initialMode === 'blanc' && initialDay === 5 ? 'court' : 'complet'
  );
  const [focusIds, setFocusIds] = useState<string[]>(initialItemIds || []);
  const [showBanner, setShowBanner] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    Promise.all([fetchPrepaIaContent(), fetchPrepaIaProgress()])
      .then(([c, p]) => {
        setContent(c);
        setProgress(p);
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  useEffect(() => {
    if (initialDay && initialDay > 0) setDay(initialDay);
    if (initialMode) setMode(initialMode);
    setMockScope(initialMode === 'blanc' && initialDay === 5 ? 'court' : 'complet');
    setFocusIds(initialItemIds || []);
    setShowBanner(true);
  }, [initialDay, initialMode, initialItemIds, navigationNonce]);

  const progressRef = useRef<PrepaProgressMap>({});
  progressRef.current = progress;

  const update = useCallback((itemId: string, patch: Partial<ItemProgress> | null) => {
    const prev = progressRef.current;
    const next = { ...prev };
    if (patch === null) delete next[itemId];
    else next[itemId] = { ...(prev[itemId] || {}), ...patch, at: new Date().toISOString() };
    progressRef.current = next;
    setProgress(next);
    savePrepaIaProgress(itemId, patch === null ? null : next[itemId])
      .then(() => setSaveError(null))
      .catch((err) => setSaveError(err instanceof Error ? err.message : String(err)));
  }, []);

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }
  if (!content) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
        <p className="muted">Chargement de la Prépa IA…</p>
      </div>
    );
  }

  const dayMeta = content.days.find((d) => d.n === day);
  const showDays = DAY_MODES.includes(mode) || mode === 'revision';
  const goTo = (m: PrepaIaMode, d?: number, ids: string[] = []) => {
    if (d) setDay(d);
    if (m === 'blanc') setMockScope(d === 5 ? 'court' : 'complet');
    setMode(m);
    setFocusIds(ids);
    window.scrollTo({ top: 0 });
  };
  const sessionDone = activeTask?.prepa_ia ? isSessionDone(content, progress, activeTask, todayIso) : false;
  const taskOpen = activeTask && activeTask.status !== 'done' && activeTask.status !== 'skipped';

  return (
    <div className="stack" data-testid="prepa-ia-view">
      {activeTaskLabel && showBanner && (
        <div className="callout callout-info small row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }} data-testid="prepa-session-banner">
          <span>
            Séance en cours : <strong>{activeTaskLabel}</strong>
            {sessionDone && taskOpen ? ' · Tout est fait pour cette séance.' : ''}
            {activeTask && !taskOpen ? ' · Séance terminée.' : ''}
          </span>
          <span className="cluster">
            {activeTask && taskOpen && onCompleteTask && (
              <button
                type="button"
                className={`btn btn-sm ${sessionDone ? 'btn-success' : 'btn-secondary'}`}
                disabled={completing}
                onClick={async () => {
                  setCompleting(true);
                  try {
                    await onCompleteTask(activeTask);
                  } finally {
                    setCompleting(false);
                  }
                }}
              >
                Marquer {activeTask.id} terminée
              </button>
            )}
            <button type="button" className="btn btn-sm btn-ghost" aria-label="Fermer le bandeau de séance" onClick={() => setShowBanner(false)}>
              ✕
            </button>
          </span>
        </div>
      )}
      {saveError && (
        <div className="alert alert-warning small" role="alert">
          Progression non enregistrée : {saveError}
        </div>
      )}

      <div className="chips scroll" role="group" aria-label="Modes de la Prépa IA">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="chip"
            aria-pressed={mode === m.id || (m.id === 'qcm' && mode === 'revision')}
            data-testid={`prepa-mode-${m.id}`}
            onClick={() => {
              if (m.id === 'blanc') setMockScope('complet');
              setMode(m.id);
              setFocusIds([]);
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {showDays && (
        <div className="chips scroll" role="group" aria-label="Jours de la Prépa IA">
          {content.days
            .filter((d) => d.n !== 13)
            .map((d) => {
              if (d.n === 5) {
                return (
                  <button
                    key={d.n}
                    type="button"
                    className="chip"
                    aria-pressed={mode === 'revision'}
                    title="Révision des jours 1 à 4"
                    onClick={() => setMode('revision')}
                  >
                    J5 révision
                  </button>
                );
              }
              const st = computeDayStats(content, progress, d.n);
              const done = st.fiches.total > 0 && st.fiches.done === st.fiches.total;
              return (
                <button
                  key={d.n}
                  type="button"
                  className="chip"
                  aria-pressed={day === d.n && mode !== 'revision'}
                  title={d.t}
                  onClick={() => {
                    setDay(d.n);
                    setFocusIds([]);
                    if (mode === 'revision') setMode('qcm');
                  }}
                >
                  J{d.n}
                  {done ? ' ✓' : ''}
                </button>
              );
            })}
        </div>
      )}

      {showDays && mode !== 'revision' && dayMeta && <DayHeader content={content} progress={progress} day={day} />}

      {mode === 'fiches' && (
        <FichesMode
          fiches={content.fiches.filter((f) => f.day === day)}
          progress={progress}
          focusIds={focusIds}
          onRead={(id, read) => update(id, { read })}
        />
      )}
      {mode === 'apercu' && <OverviewMode content={content} progress={progress} todayIso={todayIso} onOpen={goTo} />}
      {mode === 'cartes' && (
        <CardsMode content={content} progress={progress} todayIso={todayIso} day={day} update={update} onStartDay={(d) => goTo('fiches', d)} />
      )}
      {mode === 'qcm' && (
        <QcmMode key={`qcm-${day}`} questions={content.qcm.filter((q) => q.day === day)} progress={progress} update={update} title={`QCM du jour ${day}`} />
      )}
      {mode === 'revision' && (
        <QcmMode
          key="revision"
          questions={revisionQuestions(content, progress)}
          progress={progress}
          update={update}
          title="Quiz de rappel des jours 1 à 4"
        />
      )}
      {mode === 'oral' && (
        <OralMode
          key={`oral-${day}-${focusIds.join(',')}`}
          orals={content.oral.filter((o) => o.day === day)}
          focusIds={focusIds}
          progress={progress}
          update={update}
        />
      )}
      {mode === 'cas' && (
        <CasesMode
          key={`cas-${day}`}
          cases={content.cases.filter((k) => k.day === day)}
          focusIds={focusIds}
          progress={progress}
          update={update}
        />
      )}
      {mode === 'projets' && <ProjectsMode content={content} progress={progress} update={update} />}
      {mode === 'discours' && <SpeechMode content={content} />}
      {mode === 'blanc' && (
        <MockMode
          key={`blanc-${mockScope}-${navigationNonce ?? 0}`}
          content={content}
          progress={progress}
          update={update}
          scope={mockScope}
          onChangeScope={setMockScope}
          days={mockScope === 'court' ? [1, 2, 3, 4] : undefined}
          onOpen={goTo}
        />
      )}
    </div>
  );
};

function revisionQuestions(content: PrepaIaContent, progress: PrepaProgressMap): PrepaQcm[] {
  const pool = content.qcm.filter((q) => q.day >= 1 && q.day <= 4);
  const missed = pool.filter((q) => (progress[q.id]?.misses ?? 0) > 0 || progress[q.id]?.correct === false);
  const rest = pool.filter((q) => !missed.includes(q));
  // Mélange stable : une question sur trois de chaque jour, pour un quiz de 20 questions environ.
  const spread = [1, 2, 3, 4].flatMap((d) => rest.filter((q) => q.day === d).filter((_, i) => i % 3 === 0));
  return [...missed, ...spread].slice(0, 20);
}

function isSessionDone(content: PrepaIaContent, progress: PrepaProgressMap, task: UnifiedTask, todayIso: string): boolean {
  const ref = task.prepa_ia!;
  if (ref.mode === 'cartes') {
    const { due, fresh } = getPrepaDueCards(content, progress, todayIso);
    return due.length + fresh.length === 0;
  }
  if (ref.mode === 'points') return collectWeakPoints(content, progress).oral.length + collectWeakPoints(content, progress).qcm.length === 0;
  if (ref.mode === 'projets' || ref.mode === 'blanc' || ref.mode === 'revision') return false;
  const fichesOk = ref.fiches.every((id) => progress[id]?.read);
  const qcmOk = !ref.qcm || content.qcm.filter((q) => q.day === ref.day).every((q) => progress[q.id]?.answer !== undefined);
  const oralOk = ref.oral.every((id) => progress[id]?.score !== undefined);
  const casesOk = ref.cases.every((id) => {
    const k = content.cases.find((c) => c.id === id);
    return k ? (progress[id]?.revealed ?? 0) >= k.steps.length : true;
  });
  return fichesOk && qcmOk && oralOk && casesOk;
}

const OverviewMode: React.FC<{
  content: PrepaIaContent;
  progress: PrepaProgressMap;
  todayIso: string;
  onOpen: (m: PrepaIaMode, d?: number, ids?: string[]) => void;
}> = ({ content, progress, todayIso, onOpen }) => {
  const { due, fresh } = getPrepaDueCards(content, progress, todayIso);
  const weak = collectWeakPoints(content, progress);
  const nWeak = weak.qcm.length + weak.cards.length + weak.oral.length;
  return (
    <div className="stack">
      <div className="grid-3">
        <button type="button" className="card card-sm" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => onOpen('cartes')}>
          <div className="muted small">Flashcards du jour</div>
          <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{due.length + fresh.length}</div>
          <div className="muted small">5 min par jour sur ton téléphone</div>
        </button>
        <button type="button" className="card card-sm" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => onOpen('blanc')}>
          <div className="muted small">Points faibles</div>
          <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{nWeak}</div>
          <div className="muted small">À retravailler avant l'entretien blanc</div>
        </button>
        <button type="button" className="card card-sm" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => onOpen('projets')}>
          <div className="muted small">Projets et discours</div>
          <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{content.projects.length}</div>
          <div className="muted small">AURIX, Blue EnerFreeze, Zama</div>
        </button>
      </div>
      <div className="stack-sm" role="list" aria-label="Avancement des 13 jours">
        {content.days.map((d) => {
          const st = computeDayStats(content, progress, d.n);
          const total = st.fiches.total + st.qcm.total + st.oral.total + st.cases.total;
          const doneN = st.fiches.done + st.qcm.done + st.oral.done + st.cases.done;
          const pct = total ? Math.round((doneN / total) * 100) : 0;
          const mode: PrepaIaMode = d.n === 5 ? 'revision' : d.n === 13 ? 'blanc' : 'fiches';
          return (
            <button
              key={d.n}
              type="button"
              role="listitem"
              className="card card-sm"
              style={{ textAlign: 'left', cursor: 'pointer' }}
              onClick={() => onOpen(mode, d.n === 13 ? undefined : d.n)}
            >
              <div className="row-between" style={{ gap: '0.75rem' }}>
                <span>
                  <strong>J{d.n}</strong> {d.t}
                </span>
                <span className="muted small">{total ? `${pct} %` : d.n === 5 ? 'Révision' : 'Entretien blanc'}</span>
              </div>
              {total > 0 && (
                <div className="progress-track" style={{ marginTop: '0.4rem' }} aria-hidden>
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              )}
            </button>
          );
        })}
      </div>
      <div className="card">
        <WeakPoints weak={weak} onOpen={onOpen} />
      </div>
    </div>
  );
};

const DayHeader: React.FC<{ content: PrepaIaContent; progress: PrepaProgressMap; day: number }> = ({ content, progress, day }) => {
  const d = content.days.find((x) => x.n === day)!;
  const st = computeDayStats(content, progress, day);
  return (
    <div className="card card-sm">
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <div style={{ fontWeight: 700 }}>
            Jour {d.n} : {d.t}
          </div>
          <div className="muted small">
            {d.s}
            {d.p ? ` · Projet relié : ${d.p}` : ''}
          </div>
        </div>
        <div className="muted small">
          Fiches {st.fiches.done}/{st.fiches.total} · QCM {st.qcm.correct}/{st.qcm.total} · Oraux {st.oral.done}/{st.oral.total} · Cas {st.cases.done}/
          {st.cases.total} · Cartes {st.cards.seen}/{st.cards.total}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Fiches

const FichesMode: React.FC<{
  fiches: PrepaFiche[];
  progress: PrepaProgressMap;
  focusIds: string[];
  onRead: (id: string, read: boolean) => void;
}> = ({ fiches, progress, focusIds, onRead }) => {
  const firstFocus = fiches.find((f) => focusIds.includes(f.id) && !progress[f.id]?.read) || fiches.find((f) => focusIds.includes(f.id));
  const [openId, setOpenId] = useState<string | null>(firstFocus?.id ?? null);
  useEffect(() => {
    setOpenId(firstFocus?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fiches, focusIds.join(',')]);

  const idx = fiches.findIndex((f) => f.id === openId);
  const fiche = idx >= 0 ? fiches[idx] : null;

  if (!fiche) {
    return (
      <div className="stack-sm">
        {fiches.map((f, i) => (
          <button
            key={f.id}
            type="button"
            className="card card-sm"
            style={{ textAlign: 'left', cursor: 'pointer', borderColor: focusIds.includes(f.id) ? 'var(--accent-indigo)' : undefined }}
            onClick={() => setOpenId(f.id)}
          >
            <div className="row-between">
              <span>
                <span className="muted mono">{i + 1}.</span> <strong>{f.t}</strong>
              </span>
              <span className={`badge ${progress[f.id]?.read ? 'badge-success' : 'badge-neutral'}`}>{progress[f.id]?.read ? 'Lue' : 'À lire'}</span>
            </div>
          </button>
        ))}
      </div>
    );
  }
  return (
    <FicheDetail
      key={fiche.id}
      fiche={fiche}
      index={idx}
      total={fiches.length}
      read={Boolean(progress[fiche.id]?.read)}
      onBack={() => setOpenId(null)}
      onPrev={idx > 0 ? () => setOpenId(fiches[idx - 1].id) : undefined}
      onNext={idx < fiches.length - 1 ? () => setOpenId(fiches[idx + 1].id) : undefined}
      onRead={(r) => onRead(fiche.id, r)}
    />
  );
};

const FicheDetail: React.FC<{
  fiche: PrepaFiche;
  index: number;
  total: number;
  read: boolean;
  onBack: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onRead: (read: boolean) => void;
}> = ({ fiche, index, total, read, onBack, onPrev, onNext, onRead }) => {
  const [showOral, setShowOral] = useState(false);
  const [showCas, setShowCas] = useState(false);
  return (
    <article className="card stack" data-testid={`prepa-fiche-${fiche.id}`}>
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <button type="button" className="btn btn-sm btn-ghost" onClick={onBack}>
          ← Toutes les fiches
        </button>
        <span className="muted small">
          Fiche {index + 1} sur {total}
        </span>
      </div>
      <h3 style={{ margin: 0 }}>{fiche.t}</h3>
      <Section title="Objectif">
        <p style={pre}>{fiche.obj}</p>
      </Section>
      <Section title="Fonctionnement, étape par étape">
        <ol style={{ paddingLeft: '1.2rem', margin: 0 }} className="stack-sm">
          {fiche.how.map((h, i) => (
            <li key={i} style={pre}>
              {h}
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Exemple concret">
        <p style={pre}>{fiche.ex}</p>
      </Section>
      {fiche.ana && (
        <Section title="Analogie">
          <p style={pre}>{fiche.ana}</p>
        </Section>
      )}
      {fiche.voc.length > 0 && (
        <Section title="Vocabulaire (français et anglais)">
          <div className="table-wrapper">
            <table>
              <tbody>
                {fiche.voc.map(([k, v]) => (
                  <tr key={k}>
                    <td style={{ fontWeight: 600, verticalAlign: 'top', paddingRight: '0.75rem' }}>{k}</td>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
      {fiche.fx.length > 0 && (
        <Section title="Formules expliquées">
          <div className="stack-sm">
            {fiche.fx.map(([f, e]) => (
              <div key={f}>
                <div className="code-terminal-box mono" style={{ padding: '0.5rem 0.75rem' }}>
                  {f}
                </div>
                <div className="small" style={{ ...pre, marginTop: '0.3rem' }}>
                  {e}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
      <div className="grid-3">
        <Section title="Avantages">
          <p className="small" style={pre}>
            {fiche.plus}
          </p>
        </Section>
        <Section title="Limites">
          <p className="small" style={pre}>
            {fiche.moins}
          </p>
        </Section>
        <Section title="Cas d'usage">
          <p className="small" style={pre}>
            {fiche.use}
          </p>
        </Section>
      </div>
      {fiche.cmp.length > 0 && (
        <Section title="Comparaison avec les notions proches">
          <ul style={{ paddingLeft: '1.2rem', margin: 0 }} className="stack-sm">
            {fiche.cmp.map(([k, v]) => (
              <li key={k}>
                <strong>{k}</strong> : {v}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {fiche.itw.length > 0 && (
        <Section title="Points clés d'entretien">
          <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
            {fiche.itw.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </Section>
      )}
      <Section title="Réponse orale (redis-la d'abord à voix haute)">
        {showOral ? (
          <div className="callout" style={pre}>
            {fiche.oral}
          </div>
        ) : (
          <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowOral(true)}>
            Voir la réponse orale
          </button>
        )}
      </Section>
      {fiche.lien && (
        <Section title="Lien avec tes projets">
          <p className="small" style={pre}>
            {fiche.lien}
          </p>
        </Section>
      )}
      {fiche.cas && fiche.cas[0] && (
        <Section title="Question d'entretien">
          <p style={pre}>{fiche.cas[0]}</p>
          {showCas ? (
            <div className="callout callout-success" style={pre}>
              {fiche.cas[1]}
            </div>
          ) : (
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowCas(true)}>
              Voir une bonne réponse
            </button>
          )}
        </Section>
      )}
      {fiche.src.length > 0 && (
        <Section title="Sources">
          <ul style={{ paddingLeft: '1.2rem', margin: 0 }} className="small">
            {fiche.src.map(([t, u]) => (
              <li key={u}>
                <a href={u} target="_blank" rel="noopener noreferrer">
                  {t}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
        <button type="button" className="btn btn-sm btn-secondary" disabled={!onPrev} onClick={onPrev}>
          ← Précédente
        </button>
        <button
          type="button"
          className={`btn btn-sm ${read ? 'btn-secondary' : 'btn-success'}`}
          data-testid="prepa-fiche-read"
          onClick={() => {
            onRead(!read);
            if (!read && onNext) onNext();
          }}
        >
          {read ? 'Marquer comme non lue' : onNext ? 'Lue, fiche suivante' : 'Marquer comme lue'}
        </button>
        <button type="button" className="btn btn-sm btn-secondary" disabled={!onNext} onClick={onNext}>
          Suivante →
        </button>
      </div>
    </article>
  );
};

// ---------------------------------------------------------------- Flashcards

const GRADES: Array<{ grade: ReviewGrade; label: string; cls: string }> = [
  { grade: 0, label: 'À revoir', cls: 'btn-danger' },
  { grade: 3, label: 'Difficile', cls: 'btn-warning' },
  { grade: 4, label: 'Correct', cls: 'btn-success' },
  { grade: 5, label: 'Facile', cls: 'btn-success' },
];

const CardsMode: React.FC<{
  content: PrepaIaContent;
  progress: PrepaProgressMap;
  todayIso: string;
  day: number;
  update: (id: string, patch: Partial<ItemProgress> | null) => void;
  onStartDay: (day: number) => void;
}> = ({ content, progress, todayIso, day, update, onStartDay }) => {
  const [browse, setBrowse] = useState(false);
  const [browseDay, setBrowseDay] = useState(day);
  const [flipped, setFlipped] = useState(false);
  const [browseIdx, setBrowseIdx] = useState(0);
  const [editing, setEditing] = useState(false);
  const { due, fresh, introducedToday } = useMemo(() => getPrepaDueCards(content, progress, todayIso), [content, progress, todayIso]);
  const nextDay = content.days.find((d) => d.n !== 5 && d.n !== 13 && computeDayStats(content, progress, d.n).fiches.done === 0)?.n ?? 1;
  const queue = [...due, ...fresh];
  const dayCards = content.cards.filter((c) => c.day === browseDay);
  const card: PrepaCard | undefined = browse ? dayCards[Math.min(browseIdx, dayCards.length - 1)] : queue[0];

  useEffect(() => {
    setFlipped(false);
    setEditing(false);
  }, [card?.id]);

  return (
    <div className="stack">
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <div className="segmented" role="tablist">
          <button type="button" className="segment" aria-selected={!browse} role="tab" onClick={() => setBrowse(false)}>
            Révision du jour ({queue.length})
          </button>
          <button type="button" className="segment" aria-selected={browse} role="tab" onClick={() => setBrowse(true)}>
            Parcourir un jour
          </button>
        </div>
        {browse && (
          <select
            className="select"
            aria-label="Choisir le jour des flashcards"
            value={browseDay}
            onChange={(e) => {
              setBrowseDay(Number(e.target.value));
              setBrowseIdx(0);
            }}
          >
            {content.days
              .filter((d) => content.cards.some((c) => c.day === d.n))
              .map((d) => (
                <option key={d.n} value={d.n}>
                  J{d.n} : {d.t}
                </option>
              ))}
          </select>
        )}
      </div>
      {!browse && (
        <p className="muted small" style={{ margin: 0 }}>
          {due.length} carte{due.length > 1 ? 's' : ''} due{due.length > 1 ? 's' : ''}, {fresh.length} nouvelle{fresh.length > 1 ? 's' : ''} ({introducedToday} déjà
          découverte{introducedToday > 1 ? 's' : ''} aujourd'hui, 8 au plus par jour). Idéal : 5 minutes par jour sur ton téléphone. Les nouvelles cartes viennent des jours
          déjà commencés (une fiche lue ou un exercice fait).
        </p>
      )}
      {!card ? (
        <div className="empty-state card stack-sm" style={{ alignItems: 'center' }}>
          <span>{browse ? 'Aucune carte pour ce jour.' : "Rien à revoir aujourd'hui."}</span>
          {!browse && (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onStartDay(nextDay)}>
              Lire les fiches du jour {nextDay} pour débloquer ses cartes
            </button>
          )}
        </div>
      ) : (
        <CardFace
          card={card}
          progress={progress}
          flipped={flipped}
          editing={editing}
          onFlip={() => setFlipped(true)}
          onEdit={() => setEditing(true)}
          onSaveEdit={(f, b) => {
            update(card.id, { edit: { f: f === card.f ? '' : f, b: b === card.b ? '' : b } });
            setEditing(false);
          }}
          footer={
            browse ? (
              <div className="row-between">
                <button type="button" className="btn btn-sm btn-secondary" disabled={browseIdx === 0} onClick={() => setBrowseIdx((i) => i - 1)}>
                  ←
                </button>
                <span className="muted small">
                  {Math.min(browseIdx, dayCards.length - 1) + 1} / {dayCards.length}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  disabled={browseIdx >= dayCards.length - 1}
                  onClick={() => setBrowseIdx((i) => i + 1)}
                >
                  →
                </button>
              </div>
            ) : flipped ? (
              <div className="cluster" style={{ justifyContent: 'center' }}>
                {GRADES.map((g) => (
                  <button
                    key={g.grade}
                    type="button"
                    className={`btn btn-sm ${g.cls}`}
                    onClick={() => update(card.id, { srs: reviewPrepaCard(progress[card.id]?.srs, g.grade, todayIso) })}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            ) : null
          }
        />
      )}
    </div>
  );
};

const CardFace: React.FC<{
  card: PrepaCard;
  progress: PrepaProgressMap;
  flipped: boolean;
  editing: boolean;
  onFlip: () => void;
  onEdit: () => void;
  onSaveEdit: (f: string, b: string) => void;
  footer: React.ReactNode;
}> = ({ card, progress, flipped, editing, onFlip, onEdit, onSaveEdit, footer }) => {
  const t = cardText(card, progress);
  const [f, setF] = useState(t.f);
  const [b, setB] = useState(t.b);
  useEffect(() => {
    setF(t.f);
    setB(t.b);
  }, [t.f, t.b, editing]);
  const srs = progress[card.id]?.srs;
  return (
    <div className="card stack" style={{ maxWidth: 760, width: '100%', margin: '0 auto' }}>
      <div className="row-between">
        <span className="badge badge-neutral">
          J{card.day}
          {card.test ? ' · test technique' : ''}
        </span>
        <span className="muted small">{srs ? `Prochaine révision : ${srs.due_date}` : 'Nouvelle carte'}</span>
      </div>
      {editing ? (
        <div className="stack-sm">
          <label className="form-label">Recto</label>
          <textarea className="textarea" rows={3} aria-label="Recto de la carte" value={f} onChange={(e) => setF(e.target.value)} />
          <label className="form-label">Verso</label>
          <textarea className="textarea" rows={8} aria-label="Verso de la carte" value={b} onChange={(e) => setB(e.target.value)} />
          <div className="cluster">
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onSaveEdit(f, b)}>
              Enregistrer
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => onSaveEdit(card.f, card.b)}>
              Revenir au texte d'origine
            </button>
          </div>
        </div>
      ) : (
        <>
          <div style={{ ...pre, fontWeight: 600, fontSize: '1.05rem' }}>{t.f}</div>
          {flipped ? (
            <div className="callout" style={pre}>
              {t.b}
            </div>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onFlip} data-testid="prepa-card-flip">
              Retourner la carte
            </button>
          )}
          {footer}
          <button type="button" className="btn btn-sm btn-ghost" style={{ alignSelf: 'flex-end' }} onClick={onEdit}>
            Modifier la carte
          </button>
        </>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- QCM

const QcmMode: React.FC<{
  questions: PrepaQcm[];
  progress: PrepaProgressMap;
  update: (id: string, patch: Partial<ItemProgress> | null) => void;
  title: string;
}> = ({ questions: initialQuestions, progress, update, title }) => {
  // Liste figée à l'ouverture (D-29) : noter une réponse ne doit pas réordonner le quiz en cours.
  const [questions] = useState(initialQuestions);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const q = questions[i];
  if (!questions.length) return <div className="empty-state card">Pas de QCM pour ce jour.</div>;
  if (!q) {
    return (
      <div className="card stack" style={{ textAlign: 'center' }}>
        <h3 style={{ margin: 0 }}>{title} terminé</h3>
        <p>
          Score : <strong>{score}</strong> / {questions.length}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => { setI(0); setScore(0); setPicked(null); }}>
          Recommencer
        </button>
      </div>
    );
  }
  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.a;
    if (ok) setScore((s) => s + 1);
    update(q.id, { answer: k, correct: ok, misses: (progress[q.id]?.misses ?? 0) + (ok ? 0 : 1) });
  };
  return (
    <div className="card stack" style={{ maxWidth: 800, width: '100%', margin: '0 auto' }}>
      <div className="row-between">
        <span className="muted small">
          {title} · question {i + 1} / {questions.length}
        </span>
        <span className="badge badge-neutral">
          J{q.day}
          {q.test ? ' · test technique' : ''}
        </span>
      </div>
      <div style={{ ...pre, fontWeight: 600 }}>{q.q}</div>
      <div className="stack-sm">
        {q.o.map((opt, k) => {
          const state = picked === null ? '' : k === q.a ? 'btn-success' : k === picked ? 'btn-danger' : 'btn-secondary';
          return (
            <button
              key={k}
              type="button"
              className={`btn ${state || 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal' }}
              onClick={() => choose(k)}
            >
              <span className="mono">{String.fromCharCode(65 + k)}.</span> {opt}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <>
          <div className={`callout ${picked === q.a ? 'callout-success' : 'callout-warning'}`} style={pre}>
            {picked === q.a ? 'Bonne réponse. ' : `Réponse attendue : ${String.fromCharCode(65 + q.a)}. `}
            {q.x}
          </div>
          <button type="button" className="btn btn-primary" onClick={() => { setI((n) => n + 1); setPicked(null); }}>
            {i + 1 < questions.length ? 'Question suivante' : 'Voir le score'}
          </button>
        </>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- Oral

const OralCard: React.FC<{
  oral: PrepaOral;
  progress: PrepaProgressMap;
  update: (id: string, patch: Partial<ItemProgress> | null) => void;
  limitSec?: number;
}> = ({ oral, progress, update, limitSec = 120 }) => {
  const p = progress[oral.id] || {};
  const timer = useTimer();
  const [draft, setDraft] = useState(p.draft || '');
  const [reveal, setReveal] = useState(false);
  const checked = new Set(p.checked || []);
  return (
    <div className="card stack" data-testid={`prepa-oral-${oral.id}`}>
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <strong style={pre}>{oral.q}</strong>
        <span className="cluster">
          <span
            className="mono"
            style={{ color: timer.seconds >= limitSec + 30 ? 'var(--accent-red)' : timer.seconds >= limitSec ? 'var(--accent-amber)' : undefined }}
          >
            {timer.text}
          </span>
          {timer.running ? (
            <button type="button" className="btn btn-sm btn-secondary" onClick={timer.stop}>
              Stop
            </button>
          ) : (
            <button type="button" className="btn btn-sm btn-primary" onClick={timer.start}>
              {timer.seconds ? 'Reprendre' : 'Démarrer'}
            </button>
          )}
          <button type="button" className="btn btn-sm btn-ghost" onClick={timer.reset}>
            Remettre à zéro
          </button>
        </span>
      </div>
      <p className="muted small" style={{ margin: 0 }}>
        Réponds à voix haute en {Math.round(limitSec / 60)} min environ (enregistre-toi si tu peux), note ici les mots-clés, puis compare.
      </p>
      <textarea
        aria-label={`Ta réponse : ${oral.q}`}
        className="textarea"
        rows={3}
        value={draft}
        placeholder="Tes mots-clés ou ta réponse"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => draft !== (p.draft || '') && update(oral.id, { draft })}
      />
      {!reveal ? (
        <button type="button" className="btn btn-sm btn-secondary" onClick={() => { setReveal(true); timer.stop(); }}>
          Voir les points attendus et la réponse modèle
        </button>
      ) : (
        <>
          <Section title="Points attendus (coche ceux que tu as dits)">
            <div className="stack-sm">
              {oral.pts.map((pt, k) => (
                <label key={k} className="check-row" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <input
                    type="checkbox"
                    checked={checked.has(k)}
                    onChange={(e) => {
                      const next = new Set(checked);
                      if (e.target.checked) next.add(k);
                      else next.delete(k);
                      update(oral.id, { checked: [...next].sort((a, b) => a - b) });
                    }}
                  />
                  <span>{pt}</span>
                </label>
              ))}
            </div>
          </Section>
          <Section title="Réponse modèle">
            <div className="callout" style={pre}>
              {oral.m}
            </div>
          </Section>
          <Section title="Auto-évaluation">
            <div className="cluster">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`btn btn-sm ${p.score === s ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => update(oral.id, { score: s })}
                  aria-pressed={p.score === s}
                >
                  {s}/5
                </button>
              ))}
            </div>
          </Section>
        </>
      )}
    </div>
  );
};

const OralMode: React.FC<{
  orals: PrepaOral[];
  focusIds: string[];
  progress: PrepaProgressMap;
  update: (id: string, patch: Partial<ItemProgress> | null) => void;
}> = ({ orals, focusIds, progress, update }) => {
  const list = focusIds.length ? orals.filter((o) => focusIds.includes(o.id)) : orals;
  const [idx, setIdx] = useState(0);
  if (!list.length) return <div className="empty-state card">Pas d'oral pour ce jour.</div>;
  const k = Math.min(idx, list.length - 1);
  const o = list[k];
  return (
    <div className="stack">
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <span className="muted small">
          Oral {k + 1} sur {list.length}
          {focusIds.length > 0 && list.length < orals.length ? ` (séance : ${list.length} sur les ${orals.length} oraux du jour)` : ''}
        </span>
        <span className="cluster">
          <button type="button" className="btn btn-sm btn-secondary" disabled={k === 0} onClick={() => setIdx(k - 1)}>
            ← Précédent
          </button>
          <button type="button" className="btn btn-sm btn-secondary" disabled={k >= list.length - 1} onClick={() => setIdx(k + 1)}>
            Suivant →
          </button>
        </span>
      </div>
      <OralCard key={o.id} oral={o} progress={progress} update={update} />
    </div>
  );
};

// ---------------------------------------------------------------- Cas pratiques

const CaseCard: React.FC<{
  kase: PrepaCase;
  progress: PrepaProgressMap;
  update: (id: string, patch: Partial<ItemProgress> | null) => void;
}> = ({ kase, progress, update }) => {
  const revealed = progress[kase.id]?.revealed ?? 0;
  const [visible, setVisible] = useState(Math.max(1, Math.min(kase.steps.length, revealed + 1)));
  return (
    <div className="card stack" data-testid={`prepa-case-${kase.id}`}>
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <strong>{kase.t}</strong>
        <span className="badge badge-neutral">{kase.k}</span>
      </div>
      <p style={pre}>{kase.s}</p>
      {kase.code && (
        <pre className="code-terminal-box mono" style={{ overflowX: 'auto', margin: 0 }}>
          {kase.code}
        </pre>
      )}
      {kase.steps.slice(0, visible).map(([name, question, answer], k) => (
        <div key={k} className="stack-sm" style={{ borderLeft: '3px solid var(--accent-indigo)', paddingLeft: '0.75rem' }}>
          <div style={label}>
            Étape {k + 1} : {name}
          </div>
          <div style={{ ...pre, fontWeight: 600 }}>{question}</div>
          {k < revealed ? (
            <div className="callout callout-success" style={pre}>
              {answer}
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                update(kase.id, { revealed: k + 1 });
                setVisible(Math.min(kase.steps.length, k + 2));
              }}
            >
              J'ai répondu, voir la correction
            </button>
          )}
        </div>
      ))}
      {revealed >= kase.steps.length && (
        <div className="row-between">
          <span className="badge badge-success">Cas terminé</span>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => { update(kase.id, { revealed: 0 }); setVisible(1); }}>
            Refaire le cas
          </button>
        </div>
      )}
    </div>
  );
};

const CasesMode: React.FC<{
  cases: PrepaCase[];
  focusIds: string[];
  progress: PrepaProgressMap;
  update: (id: string, patch: Partial<ItemProgress> | null) => void;
}> = ({ cases, focusIds, progress, update }) => {
  const list = focusIds.length ? cases.filter((k) => focusIds.includes(k.id)) : cases;
  if (!list.length) return <div className="empty-state card">Pas de cas pratique pour ce jour.</div>;
  return (
    <div className="stack">
      {list.map((k) => (
        <CaseCard key={k.id} kase={k} progress={progress} update={update} />
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- Projets

const ProjectsMode: React.FC<{
  content: PrepaIaContent;
  progress: PrepaProgressMap;
  update: (id: string, patch: Partial<ItemProgress> | null) => void;
}> = ({ content, progress, update }) => {
  const pitchOrals = content.oral.filter((o) => content.pitch_ids.includes(o.id));
  return (
    <div className="stack">
      {content.projects.map((p) => {
        const saved = progress[`proj:${p.id}`]?.values || {};
        return (
          <div key={p.id} className="card stack" data-testid={`prepa-project-${p.id}`}>
            <h3 style={{ margin: 0 }}>{p.t}</h3>
            <p className="small" style={pre}>
              {p.intro}
            </p>
            {p.fields.map(([key, lab]) => (
              <ProjectField
                key={key}
                label={lab}
                value={saved[key] ?? p.values[key] ?? ''}
                onSave={(v) => update(`proj:${p.id}`, { values: { ...(progress[`proj:${p.id}`]?.values || {}), [key]: v } })}
              />
            ))}
            <Section title="Pitch">
              <div className="callout" style={pre}>
                {p.pitch}
              </div>
            </Section>
          </div>
        );
      })}
      <h3 style={{ margin: '0.5rem 0 0' }}>Questions orales sur tes projets</h3>
      {pitchOrals.map((o) => (
        <OralCard key={o.id} oral={o} progress={progress} update={update} />
      ))}
    </div>
  );
};

const ProjectField: React.FC<{ label: string; value: string; onSave: (v: string) => void }> = ({ label: lab, value, onSave }) => {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <div>
      <label className="form-label">{lab}</label>
      <textarea className="textarea" aria-label={lab} rows={Math.min(8, Math.max(2, Math.ceil(v.length / 110)))} value={v} onChange={(e) => setV(e.target.value)} onBlur={() => v !== value && onSave(v)} />
    </div>
  );
};

// ---------------------------------------------------------------- Discours

const SpeechMode: React.FC<{ content: PrepaIaContent }> = ({ content }) => {
  const timer = useTimer();
  const model = content.oral.find((o) => o.id === 'o1_3');
  const [showModel, setShowModel] = useState(false);
  return (
    <div className="stack">
      <div className="card row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <strong>Ta présentation en {content.speech.length} blocs</strong>
          <div className="muted small">Objectif : 4 à 5 minutes, sans lire, en gardant l'ordre.</div>
        </div>
        <span className="cluster">
          <span className="mono" style={{ fontSize: '1.2rem', color: timer.seconds > 300 ? 'var(--accent-red)' : undefined }}>
            {timer.text}
          </span>
          {timer.running ? (
            <button type="button" className="btn btn-sm btn-secondary" onClick={timer.stop}>
              Stop
            </button>
          ) : (
            <button type="button" className="btn btn-sm btn-primary" onClick={timer.start}>
              Démarrer
            </button>
          )}
          <button type="button" className="btn btn-sm btn-ghost" onClick={timer.reset}>
            Remettre à zéro
          </button>
        </span>
      </div>
      {content.speech.map((b, i) => (
        <div key={i} className="card card-sm">
          <div className="row-between">
            <strong>
              {i + 1}. {b.t}
            </strong>
            <span className="badge badge-neutral">{b.d}</span>
          </div>
          <ul style={{ paddingLeft: '1.2rem', margin: '0.4rem 0 0' }}>
            {b.pts.map((pt, k) => (
              <li key={k}>{pt}</li>
            ))}
          </ul>
        </div>
      ))}
      {model && (
        <div className="card stack-sm">
          {showModel ? (
            <div className="callout" style={pre}>
              {model.m}
            </div>
          ) : (
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowModel(true)}>
              Voir une version rédigée
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- Entretien blanc

const MockMode: React.FC<{
  content: PrepaIaContent;
  progress: PrepaProgressMap;
  update: (id: string, patch: Partial<ItemProgress> | null) => void;
  scope: 'complet' | 'court';
  onChangeScope: (s: 'complet' | 'court') => void;
  /** Version courte : jours couverts (D-29, mini entretien blanc des jours 1 à 4). */
  days?: number[];
  onOpen: (m: PrepaIaMode, d?: number, ids?: string[]) => void;
}> = ({ content, progress, update, scope, onChangeScope, days, onOpen }) => {
  const short = Boolean(days && days.length);
  // Séquence figée au démarrage : noter une réponse ne doit pas la modifier en cours de route.
  const [seq, setSeq] = useState(() => buildMockSequence(content, progress, days));
  const [step, setStep] = useState(-1);
  const total = useTimer();
  const weak = collectWeakPoints(content, progress);
  const kase = short ? undefined : content.cases.find((k) => k.id === 'k12_0');

  if (step < 0) {
    return (
      <div className="card stack">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ margin: 0 }}>{short ? 'Mini entretien blanc (jours 1 à 4)' : 'Entretien blanc chronométré'}</h3>
          <div className="segmented" role="tablist" aria-label="Format de l'entretien blanc">
            <button
              type="button"
              role="tab"
              className="segment"
              aria-selected={scope === 'complet'}
              onClick={() => onChangeScope('complet')}
              data-testid="prepa-mock-scope-complet"
            >
              Entretien complet
            </button>
            <button
              type="button"
              role="tab"
              className="segment"
              aria-selected={scope === 'court'}
              onClick={() => onChangeScope('court')}
              data-testid="prepa-mock-scope-court"
            >
              Mini (jours 1 à 4)
            </button>
          </div>
        </div>
        <p style={{ margin: 0 }}>
          {short
            ? `${seq.length} questions à l'oral : ta présentation en 2 minutes, puis une question par jour, en commençant par tes oraux les plus faibles. Compte environ 25 minutes.`
            : `${seq.length} questions à l'oral (présentation, projets, une question technique par jour de cours, question de fin et tes oraux les plus faibles), puis un cas de conception de systèmes. Compte environ 60 minutes.`}{' '}
          Réponds sans regarder les fiches, puis auto-évalue chaque réponse.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => {
            setSeq(buildMockSequence(content, progress, days));
            setStep(0);
            total.reset();
            total.start();
          }}
          data-testid="prepa-mock-start"
        >
          Démarrer
        </button>
        <WeakPoints weak={weak} onOpen={onOpen} />
      </div>
    );
  }
  if (step < seq.length) {
    const o = seq[step];
    return (
      <div className="stack">
        <div className="row-between">
          <span className="muted small">
            Question {step + 1} / {seq.length + (kase ? 1 : 0)}
          </span>
          <span className="mono">Temps total {total.text}</span>
        </div>
        <OralCard key={o.id} oral={o} progress={progress} update={update} limitSec={120} />
        <button type="button" className="btn btn-primary" style={{ alignSelf: 'flex-end' }} onClick={() => setStep((s) => s + 1)}>
          Question suivante
        </button>
      </div>
    );
  }
  if (step === seq.length && kase) {
    return (
      <div className="stack">
        <div className="row-between">
          <span className="muted small">Cas final</span>
          <span className="mono">Temps total {total.text}</span>
        </div>
        <CaseCard kase={kase} progress={progress} update={update} />
        <button type="button" className="btn btn-primary" style={{ alignSelf: 'flex-end' }} onClick={() => { setStep((s) => s + 1); total.stop(); }}>
          Terminer
        </button>
      </div>
    );
  }
  const scores = seq.map((o) => progress[o.id]?.score).filter((s): s is number => typeof s === 'number');
  const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '-';
  return (
    <div className="card stack">
      <h3 style={{ margin: 0 }}>Bilan de l'entretien blanc</h3>
      <p style={{ margin: 0 }}>
        Durée : <strong>{total.text}</strong> · Note moyenne : <strong>{avg}/5</strong> sur {scores.length} réponses notées.
      </p>
      <WeakPoints weak={collectWeakPoints(content, progress)} onOpen={onOpen} />
      <button type="button" className="btn btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={() => setStep(-1)}>
        Revenir au début
      </button>
    </div>
  );
};

const WeakPoints: React.FC<{
  weak: ReturnType<typeof collectWeakPoints>;
  onOpen: (m: PrepaIaMode, d?: number, ids?: string[]) => void;
}> = ({ weak, onOpen }) => {
  const n = weak.qcm.length + weak.cards.length + weak.oral.length;
  if (!n) return <p className="muted small" style={{ margin: 0 }}>Aucun point faible enregistré pour l'instant.</p>;
  const item = (key: string, text: string, onClick: () => void) => (
    <li key={key}>
      <button type="button" className="btn btn-ghost btn-sm" style={{ textAlign: 'left', whiteSpace: 'normal', padding: '0.2rem 0.3rem' }} onClick={onClick}>
        {text}
      </button>
    </li>
  );
  return (
    <Section title={`Tes points faibles (${n}), clique pour les retravailler`}>
      <ul style={{ paddingLeft: '1.2rem', margin: 0 }} className="small stack-sm">
        {weak.oral.map((o) => item(o.id, `Oral J${o.day} : ${o.q}`, () => onOpen('oral', o.day, [o.id])))}
        {weak.qcm.map((q) => item(q.id, `QCM J${q.day} : ${q.q}`, () => onOpen('qcm', q.day)))}
        {weak.cards.map((c) => item(c.id, `Carte J${c.day} : ${c.f}`, () => onOpen('cartes', c.day)))}
      </ul>
    </Section>
  );
};
