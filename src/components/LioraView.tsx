import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ChevronDown, GraduationCap } from 'lucide-react';
import { apiClient, AppStateResponse } from '../apiClient';
import { UdemyCourse } from '../domain/types';
import { getEffectiveTodayIso } from '../domain/dates';

interface LioraViewProps {
  state: AppStateResponse;
  onRefreshState: (nextState: AppStateResponse) => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  } catch {
    return iso;
  }
}

function formatHours(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`;
}

// Section « École Liora » (D-27) : les sprints 10 à 14 de la formation AI Engineering (MLOps),
// leurs dates officielles, les semaines école et la progression exercice par exercice.
export const LioraView: React.FC<LioraViewProps> = ({ state, onRefreshState }) => {
  const [course, setCourse] = useState<UdemyCourse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [openSprint, setOpenSprint] = useState<string | null>(null);
  const todayIso = getEffectiveTodayIso(state.settings);

  const load = async () => {
    setLoading(true);
    try {
      setCourse(await apiClient.fetchCourseDetails('liora'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = state.progress.courses.liora;
  const lioraTasks = useMemo(
    () => state.tasks.filter((t) => t.course_key === 'liora' || t.type === 'liora').sort((a, b) => a.target_week - b.target_week),
    [state.tasks]
  );
  const plannedWeeks = Array.from(new Set(lioraTasks.map((t) => t.target_week)));

  const toggle = async (itemIndex: number, done: boolean) => {
    const next = await apiClient.setLessonsDoneRange('liora', [itemIndex], done);
    onRefreshState(next);
    await load();
  };

  if (!stats) {
    return <div className="empty-state">Les sprints Liora ne sont pas encore dans le catalogue.</div>;
  }

  const firstOpenSprint = stats.blocks.find((b) => b.weightedPercent < 100)?.blockId ?? null;
  const shownSprint = openSprint ?? firstOpenSprint;

  return (
    <div data-testid="liora-view" className="stack">
      <section className="card card-accent" style={{ ['--cert-color' as string]: 'var(--cert-liora)' } as React.CSSProperties}>
        <div className="row-between" style={{ alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{ minWidth: 0, flex: '1 1 260px' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <GraduationCap size={20} aria-hidden /> {stats.title}
            </h2>
            <p className="muted small" style={{ margin: '0.25rem 0 0' }}>
              Sprints 10 à 14, {formatHours(stats.estimatedMinutesTotal)} selon la plateforme. Le planning en place la moitié de
              chaque semaine école (environ 3 h 30 par jour), puis le reste en semaines {plannedWeeks.filter((w) => ![5, 6, 9, 10].includes(w)).map((w) => `S${w}`).join(', ') || 'suivantes'}.
            </p>
          </div>
          <div className="cluster" style={{ gap: '0.75rem', flexWrap: 'nowrap' }}>
            <div className="ring" style={{ ['--pct' as string]: stats.weightedPercent } as React.CSSProperties} aria-hidden="true">
              {stats.weightedPercent}%
            </div>
            <div className="small">
              <div>
                <strong className="mono">{stats.doneItems}</strong>/{stats.totalItems} exercices
              </div>
              <div className="muted mono">
                {formatHours(stats.estimatedMinutesDone)} / {formatHours(stats.estimatedMinutesTotal)}
              </div>
            </div>
          </div>
        </div>
        <div className="cluster" style={{ marginTop: '0.85rem', gap: '0.5rem' }}>
          <CalendarDays size={16} aria-hidden />
          <span className="small" style={{ fontWeight: 600 }}>Semaines école :</span>
          {(course?.school_weeks ?? [
            { start: '2027-01-04', end: '2027-01-15' },
            { start: '2027-02-01', end: '2027-02-12' },
          ]).map((sw) => (
            <span key={sw.start} className={`badge ${todayIso >= sw.start && todayIso <= sw.end ? 'badge-info' : 'badge-neutral'}`}>
              {formatShortDate(sw.start)} au {formatShortDate(sw.end)}
            </span>
          ))}
        </div>
      </section>

      {stats.blocks.map((b) => {
        const meta = course?.blocks.find((x) => x.id === b.blockId) as (UdemyCourse['blocks'][number] & { start?: string; end?: string }) | undefined;
        const late = meta?.end ? meta.end < todayIso && b.weightedPercent < 100 : false;
        const current = meta?.start && meta?.end ? todayIso >= meta.start && todayIso <= meta.end : false;
        const done = b.weightedPercent >= 100;
        const items = (course?.items || []).filter((it) => it.block === b.blockId);
        const modules = (course?.modules || []).filter((m) => `SP${m.sprint}` === b.blockId);
        const isOpen = shownSprint === b.blockId;
        const weeks = Array.from(
          new Set(lioraTasks.filter((t) => (t.first_lecture ?? 0) >= b.firstLecture && (t.last_lecture ?? 0) <= b.lastLecture).map((t) => t.target_week))
        );
        return (
          <details
            key={b.blockId}
            className="disclosure"
            open={isOpen}
            data-testid={`liora-sprint-${b.blockId}`}
            onToggle={(e) => {
              const open = (e.currentTarget as HTMLDetailsElement).open;
              if (open && shownSprint !== b.blockId) setOpenSprint(b.blockId);
              if (!open && shownSprint === b.blockId) setOpenSprint('');
            }}
            style={{ ['--cert-color' as string]: 'var(--cert-liora)', borderLeft: '4px solid var(--cert-color)' } as React.CSSProperties}
          >
            <summary style={{ alignItems: 'flex-start', flexWrap: 'wrap', rowGap: '0.4rem' }}>
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: '1 1 260px', gap: '0.15rem' }}>
                <span className="cluster" style={{ gap: '0.45rem' }}>
                  <strong>{b.label}</strong>
                  {done && <span className="badge badge-success">Terminé</span>}
                  {!done && late && <span className="badge badge-warning">En retard</span>}
                  {!done && current && <span className="badge badge-info">En cours</span>}
                </span>
                <span className="muted small">
                  {meta?.start && meta?.end ? `Dates de l'école : ${formatShortDate(meta.start)} au ${formatShortDate(meta.end)}` : ''}
                  {weeks.length > 0 ? `, planifié en ${weeks.map((w) => `S${w}`).join(', ')}` : ''}
                </span>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', minWidth: '150px', flex: '0 1 220px' }}>
                <span className="row-between small">
                  <span className="mono">
                    {b.doneItems}/{b.totalItems}
                  </span>
                  <span className="mono muted">{formatHours(b.estimatedMinutesTotal)}</span>
                </span>
                <span className="progress-track" style={{ display: 'block', margin: 0 }} aria-hidden="true">
                  <span className="progress-fill" style={{ display: 'block', width: `${b.weightedPercent}%`, background: 'var(--accent-green)' }} />
                </span>
              </span>
              <ChevronDown size={18} className="chevron" aria-hidden style={{ alignSelf: 'center' }} />
            </summary>
            {isOpen && (
              <div className="disclosure-body stack-sm">
                {loading && (
                  <p className="muted small" role="status">
                    Chargement des exercices…
                  </p>
                )}
                {modules.map((m) => (
                  <div key={m.name} className="stack-sm">
                    <h3 style={{ margin: '0.25rem 0 0', fontSize: '0.98rem' }}>
                      {m.name} <span className="muted small mono">{formatHours(m.minutes)}</span>
                    </h3>
                    <ul className="stack-sm" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                      {items
                        .filter((it) => typeof it.n === 'number' && it.n >= m.first && it.n <= m.last)
                        .map((it) => (
                          <li key={it.i}>
                            <label className="check-row" style={{ justifyContent: 'space-between', width: '100%' }}>
                              <span className="cluster" style={{ gap: '0.5rem', flexWrap: 'nowrap' }}>
                                <input
                                  type="checkbox"
                                  data-testid={`liora-checkbox-${it.i}`}
                                  checked={Boolean(it.done)}
                                  onChange={(e) => toggle(it.i, e.target.checked)}
                                />
                                <span>{it.title.replace(/^\d+\. [^:]+ : /, '')}</span>
                                {it.done && <CheckCircle2 size={16} aria-hidden style={{ color: 'var(--accent-green)' }} />}
                              </span>
                              <span className="mono small muted" style={{ whiteSpace: 'nowrap' }}>
                                {it.minutes} min
                              </span>
                            </label>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </details>
        );
      })}
    </div>
  );
};
