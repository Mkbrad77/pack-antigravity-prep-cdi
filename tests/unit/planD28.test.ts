import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import planningHebdo from '../../data/planning_hebdo.json';
import planningEntretiens from '../../data/planning_entretiens.json';
import prepaJson from '../../content/entretiens/prepa_ia.json';
import pythonExercises from '../../content/entretiens/python_exercises.json';
import { PlanningEntretiensData, PlanningHebdoData } from '../../src/domain/types';
import { buildUnifiedTasks, getWeekMaxMinutes } from '../../src/domain/rescheduler';
import { getTaskActionGuide } from '../../src/domain/taskNavigation';
import {
  cardText,
  collectWeakPoints,
  getPrepaDueCards,
  isDayStarted,
  PrepaIaContent,
  PrepaProgressMap,
  reviewPrepaCard,
} from '../../src/domain/prepaIa';
import { validateBackupPayload } from '../../src/domain/backupValidator';
import { LocalSqliteStore } from '../../src/server/db';

const plan = planningHebdo as unknown as PlanningHebdoData;
const interviews = planningEntretiens as unknown as PlanningEntretiensData;
const prepa = prepaJson as unknown as PrepaIaContent;
const tasks = buildUnifiedTasks(plan, interviews);
const interviewTasks = tasks.filter((t) => t.category === 'interview');
const settings = { max_weekly_minutes: 660, holiday_weekly_minutes: 360 };
const NO_INTERVIEW_WEEKS = [3, 4, 7, 12];

describe('D-28 : Prépa IA intégrée au planning entretiens (2 h par semaine)', () => {
  it('reprend tout le contenu de la Prépa IA : 75 fiches, 323 cartes, 146 QCM, 39 oraux, 13 cas, 3 projets, 7 blocs de discours', () => {
    expect(prepa.days).toHaveLength(13);
    expect(prepa.fiches).toHaveLength(75);
    expect(prepa.cards).toHaveLength(323);
    expect(prepa.qcm).toHaveLength(146);
    expect(prepa.oral).toHaveLength(39);
    expect(prepa.cases).toHaveLength(13);
    expect(prepa.projects.map((p) => p.id)).toEqual(['aurix', 'bef', 'zama']);
    expect(prepa.speech).toHaveLength(7);
  });

  it("ne mentionne plus aucune entreprise ni aucun interlocuteur d'une candidature précise", () => {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'content/entretiens/prepa_ia.json'), 'utf-8');
    expect(raw).not.toMatch(/onepoint|maxime|wajdi|hackerrank|sandro/i);
    expect(prepa.cards.some((c) => c.f.startsWith('Test '))).toBe(false);
    expect(prepa.speech[6].t).toBe('Pourquoi cette entreprise');
  });

  it('garde les cartes modifiées par Auren et ses champs de projets déjà remplis', () => {
    const c40 = prepa.cards.find((c) => c.id === 'c4_0')!;
    expect(c40.b).toContain("On multiplie chaque entrée (x) par son importance (W)");
    expect(prepa.cards.find((c) => c.id === 'c4_27')!.f).toContain('alignement temporel');
    expect(prepa.projects.find((p) => p.id === 'aurix')!.values.modele).toContain('Mistral 7B');
    expect(Object.keys(prepa.projects.find((p) => p.id === 'bef')!.values)).toHaveLength(6);
  });

  it("donne 2 h par semaine d'entretiens jusqu'en S22 (S23 à S26 renforcées en D-29), rien aux fêtes ni les semaines d'examen, flashcards chaque semaine", () => {
    for (const w of interviews.weeks) {
      const total = w.tasks.reduce((a, t) => a + t.est_min, 0);
      if (NO_INTERVIEW_WEEKS.includes(w.week)) {
        expect(w.tasks, `S${w.week}`).toEqual([]);
        continue;
      }
      expect(total, `S${w.week}`).toBeLessThanOrEqual(w.week >= 23 ? 180 : 120);
      expect(total, `S${w.week}`).toBeGreaterThanOrEqual(w.week === 26 ? 60 : 95);
      expect(w.interview_budget_min).toBe(total);
      const last = w.tasks[w.tasks.length - 1];
      expect(last.prepa_ia?.mode, `S${w.week}`).toBe('cartes');
      expect(last.est_min).toBe(10);
      for (const t of w.tasks) expect(t.est_min, t.id).toBeLessThanOrEqual(60);
    }
  });

  it('couvre chaque fiche, chaque QCM, chaque oral et chaque cas une seule fois, dans l’ordre des jours', () => {
    const fiches: string[] = [];
    const orals: string[] = [];
    const cases: string[] = [];
    const qcmDays: number[] = [];
    const daysInOrder: number[] = [];
    for (const t of interviewTasks) {
      const ref = t.prepa_ia;
      if (!ref) continue;
      fiches.push(...ref.fiches);
      orals.push(...ref.oral);
      cases.push(...ref.cases);
      if (ref.qcm && ref.mode !== 'revision') qcmDays.push(ref.day);
      if (ref.day > 0) daysInOrder.push(ref.day);
    }
    expect([...fiches].sort()).toEqual(prepa.fiches.map((f) => f.id).sort());
    expect([...orals].sort()).toEqual(prepa.oral.map((o) => o.id).sort());
    expect([...cases].sort()).toEqual(prepa.cases.map((k) => k.id).sort());
    expect(qcmDays).toEqual([1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12]);
    for (let i = 1; i < daysInOrder.length; i++) expect(daysInOrder[i]).toBeGreaterThanOrEqual(daysInOrder[i - 1]);
    expect(interviewTasks.find((t) => t.prepa_ia?.mode === 'blanc')!.original_week).toBe(25);
    expect(interviewTasks.find((t) => t.prepa_ia?.mode === 'projets')!.original_week).toBe(25);
  });

  it('ouvre la Prépa IA au bon jour et sur la bonne partie depuis chaque séance', () => {
    for (const t of interviewTasks.filter((x) => x.prepa_ia)) {
      const g = getTaskActionGuide(t);
      expect(g.primaryButton.interviewSubTab, t.id).toBe('prepa');
      expect(g.primaryButton.prepaDay, t.id).toBe(t.prepa_ia!.day);
      expect(g.primaryButton.prepaMode, t.id).toBeTruthy();
      expect(g.recommendedDay, t.id).toBe(t.recommended_day);
    }
    const first = interviewTasks.find((t) => t.id === 'W01-I1')!;
    const g = getTaskActionGuide(first);
    expect(g.primaryButton.prepaMode).toBe('fiches');
    expect(g.primaryButton.prepaItemIds).toEqual(['f1_0', 'f1_1', 'f1_2', 'f1_3', 'f1_4']);
  });

  it('garde les séances SQL, Python et dbt / Snowflake avec leurs exercices, sans exercice retiré', () => {
    const exIds = new Set((pythonExercises as Array<{ id: string }>).map((e) => e.id));
    const legacy = interviewTasks.filter((t) => !t.prepa_ia);
    expect(legacy).toHaveLength(31);
    for (const t of legacy) {
      expect(t.plan_ref, t.id).toBeTruthy();
      const g = getTaskActionGuide(t);
      expect(g.primaryButton.interviewSubTab, t.id).toBe('courses');
      for (const e of g.exercisesBadgeList || []) if (e.type === 'python') expect(exIds.has(e.id), `${t.id} ${e.id}`).toBe(true);
      expect(g.recommendedDay, t.id).toBe(t.recommended_day);
    }
    const titles = legacy.map((t) => t.title).join(' ');
    expect(titles).not.toMatch(/Spark|Kafka|orientée objet|Concurrence/);
    expect(titles).toMatch(/Kimball/);
    expect(titles).toMatch(/SCD/);
    expect(titles).toMatch(/médaillon/);
  });

  it('relève seulement les plafonds des semaines qui en ont besoin, sans dépasser aucun plafond', () => {
    expect(getWeekMaxMinutes(1, plan, settings).maxMinutes).toBe(720);
    expect(getWeekMaxMinutes(2, plan, settings).maxMinutes).toBe(720);
    expect(getWeekMaxMinutes(5, plan, settings).maxMinutes).toBe(2160);
    expect(getWeekMaxMinutes(11, plan, settings).maxMinutes).toBe(690);
    expect(getWeekMaxMinutes(13, plan, settings).maxMinutes).toBe(690);
    expect(getWeekMaxMinutes(14, plan, settings).maxMinutes).toBe(660);
    expect(getWeekMaxMinutes(18, plan, settings).maxMinutes).toBe(1200);
    for (const w of plan.weeks) {
      const total = tasks.filter((t) => t.original_week === w.week).reduce((a, t) => a + t.initial_est_min, 0);
      expect(total, `S${w.week}`).toBeLessThanOrEqual(getWeekMaxMinutes(w.week, plan, settings).maxMinutes);
    }
  });

  it('a retiré 3 cours et 21 exercices Python peu utiles en entretien', () => {
    const dir = path.resolve(process.cwd(), 'content/entretiens/courses/python');
    for (const f of ['05_concurrence_gil_asyncio_multiprocessing', '06_memoire_gc_slots_profilage', '09_packaging_clean_architecture_patterns']) {
      expect(fs.existsSync(path.join(dir, `${f}.md`))).toBe(false);
    }
    const ids = (pythonExercises as Array<{ id: string }>).map((e) => e.id);
    expect(ids).toHaveLength(49);
    for (const gone of ['py-004', 'py-030', 'py-049', 'py-058', 'py-067']) expect(ids).not.toContain(gone);
    for (const kept of ['py-047', 'py-061', 'py-064', 'py-066', 'py-069']) expect(ids).toContain(kept);
  });
});

describe('D-28 : logique de la Prépa IA', () => {
  it('ne propose les nouvelles cartes que des jours commencés, puis suit les cartes en SM-2', () => {
    const progress: PrepaProgressMap = {};
    expect(getPrepaDueCards(prepa, progress, '2026-12-07').fresh).toHaveLength(0);
    progress.f1_0 = { read: true };
    expect(isDayStarted(prepa, progress, 1)).toBe(true);
    const { fresh } = getPrepaDueCards(prepa, progress, '2026-12-07');
    expect(fresh.length).toBe(8);
    expect(fresh.every((c) => c.day === 1)).toBe(true);
    const s1 = reviewPrepaCard(undefined, 4, '2026-12-07');
    expect(s1.due_date).toBe('2026-12-08');
    const s2 = reviewPrepaCard(s1, 4, '2026-12-08');
    expect(s2.due_date).toBe('2026-12-14');
    const lapsed = reviewPrepaCard(reviewPrepaCard(s2, 0, '2026-12-14'), 0, '2026-12-15');
    expect(lapsed.lapses).toBe(2);
    progress.c1_0 = { srs: lapsed };
    expect(getPrepaDueCards(prepa, progress, '2026-12-16').due.map((c) => c.id)).toEqual(['c1_0']);
    expect(collectWeakPoints(prepa, progress).cards.map((c) => c.id)).toEqual(['c1_0']);
  });

  it('affiche la version modifiée d’une carte quand elle existe', () => {
    const card = prepa.cards[0];
    expect(cardText(card, {}).f).toBe(card.f);
    expect(cardText(card, { [card.id]: { edit: { f: 'Ma question', b: '' } } })).toEqual({ f: 'Ma question', b: card.b });
  });

  it('enregistre la progression en base et la garde dans les sauvegardes', () => {
    const store = new LocalSqliteStore(':memory:');
    store.savePrepaIaProgress('f1_0', { read: true });
    store.savePrepaIaProgress('proj:aurix', { values: { tache: 'x' } });
    expect(store.getPrepaIaProgress()).toEqual({ f1_0: { read: true }, 'proj:aurix': { values: { tache: 'x' } } });
    const backup = store.exportBackup();
    expect(validateBackupPayload(backup).valid).toBe(true);
    store.savePrepaIaProgress('f1_0', null);
    expect(store.getPrepaIaProgress()).toEqual({ 'proj:aurix': { values: { tache: 'x' } } });
    store.importBackup(backup);
    expect(store.getPrepaIaProgress().f1_0).toEqual({ read: true });
    expect(validateBackupPayload({ ...backup, data: { ...backup.data, prepa_ia_progress: [] } }).valid).toBe(false);
  });
});
