import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import planningHebdo from '../../data/planning_hebdo.json';
import planningEntretiens from '../../data/planning_entretiens.json';
import catalogueJson from '../../data/catalogue_formations.json';
import podcastsJson from '../../data/podcasts_catalog.json';
import pythonExercises from '../../content/entretiens/python_exercises.json';
import sqlExercises from '../../content/entretiens/sql_exercises.json';
import {
  AppSettings,
  CatalogueData,
  CourseKey,
  PlanningEntretiensData,
  PlanningHebdoData,
  PodcastEpisode,
  UnifiedTask,
} from '../../src/domain/types';
import {
  budgetMinutes,
  buildUnifiedTasks,
  computeAdvanceMinutes,
  computeWeekLoadSummary,
  isOffBudgetTask,
  getAdvanceCapMinutes,
  getWeekMaxMinutes,
  reschedulePlanning,
  selectTasksToPullForward,
} from '../../src/domain/rescheduler';
import {
  ACTIVE_CERTS,
  BUY_AFTER_CONTRACT_COURSES,
  CERT_PHASES,
  CONTRACT_END_WEEK,
  DEFAULT_EXAM_DATES,
  isParkedCert,
  SCHOOL_WEEKS,
  TOTAL_WEEKS,
} from '../../src/domain/phases';
import { computeItemEstimatedMinutes, getItemIndicesForLectureRange } from '../../src/domain/progression';
import { getTaskActionGuide } from '../../src/domain/taskNavigation';
import { buildListeningPlan, summarizeTaskListening } from '../../src/domain/podcastSchedule';
import { DEFAULT_READINESS_RULES } from '../../src/domain/readiness';
import { LocalSqliteStore } from '../../src/server/db';
import { getDefaultNodeRuntime } from '../../src/server/apiRuntime';
import { handleApiRequest } from '../../src/server/api';

const plan = planningHebdo as unknown as PlanningHebdoData;
const practice = planningEntretiens as unknown as PlanningEntretiensData;
const catalogue = catalogueJson as unknown as CatalogueData;
const tasks = () => buildUnifiedTasks(plan, practice);
const course = (k: CourseKey) => catalogue.udemy_courses.find((c) => c.key === k)!;
const lectures = (k: CourseKey) => course(k).items.filter((i) => typeof i.n === 'number').map((i) => i.n as number);
const settings: AppSettings = {
  max_weekly_minutes: 840,
  holiday_weekly_minutes: 420,
  weekly_cert_budget_default_min: 780,
  weekly_interview_budget_default_min: 60,
  compression_factor: 0.5,
  min_compressed_minutes: 15,
  max_compressed_minutes: 30,
  time_factors: { ...catalogue.meta.time_factors },
  exam_dates: { ...DEFAULT_EXAM_DATES },
  readiness_rules: DEFAULT_READINESS_RULES,
  last_backup_at: null,
  active_week_override: null,
  simulated_today: '2026-12-11',
};
const PLANNED: CourseKey[] = ['merico', 'llm', 'eden', 'fastapi', 'bedrock', 'paulo', 'docker', 'n8n', 'datascience', 'cahier', 'consulting', 'presentation', 'liora'];
const lastWeekOf = (all: UnifiedTask[], k: CourseKey) => Math.max(...all.filter((t) => t.course_key === k).map((t) => t.original_week));
const firstWeekOf = (all: UnifiedTask[], k: CourseKey) => Math.min(...all.filter((t) => t.course_key === k).map((t) => t.original_week));

describe('D-34 : planning Wavestone (départ le vendredi 11 décembre 2026)', () => {
  it('garde 26 semaines du 7 décembre 2026 au 6 juin 2027, avec seulement 5 h en S1 (vendredi à dimanche)', () => {
    expect(plan.weeks).toHaveLength(TOTAL_WEEKS);
    expect(plan.weeks[0].start).toBe('2026-12-07');
    expect(plan.weeks[TOTAL_WEEKS - 1].end).toBe('2027-06-06');
    expect(practice.weeks.map((w) => w.start)).toEqual(plan.weeks.map((w) => w.start));
    expect(getWeekMaxMinutes(1, plan, settings).maxMinutes).toBe(300);
    const s1 = tasks().filter((t) => t.original_week === 1);
    for (const t of s1) expect(t.recommended_day, t.id).toMatch(/^(Vendredi|Samedi|Dimanche)/);
  });

  it('respecte les budgets validés : 13 à 15 h jusqu’au 2 avril, 7 h aux fêtes, 35 h en semaine école, 16 h après le contrat', () => {
    const all = tasks();
    for (const w of plan.weeks) {
      const cap = getWeekMaxMinutes(w.week, plan, settings).maxMinutes;
      // D-36 : les écoutes de podcasts sont comptées à part, hors budget.
      const total = all.filter((t) => t.original_week === w.week && t.type !== 'podcast').reduce((a, t) => a + t.initial_est_min, 0);
      expect(total, `S${w.week}`).toBeLessThanOrEqual(cap);
      if (w.week === 1) continue;
      if ([3, 4].includes(w.week)) expect(cap, `S${w.week}`).toBe(420);
      // D-35 : la Prépa IA (environ 1 h) peut relever le budget des semaines école et après le contrat.
      else if (SCHOOL_WEEKS.includes(w.week)) {
        expect(cap, `S${w.week}`).toBeGreaterThanOrEqual(2100);
        expect(cap, `S${w.week}`).toBeLessThanOrEqual(2160);
      } else if (w.week > CONTRACT_END_WEEK) {
        expect(cap, `S${w.week}`).toBeGreaterThanOrEqual(960);
        expect(cap, `S${w.week}`).toBeLessThanOrEqual(1030);
      }
      else {
        expect(cap, `S${w.week}`).toBeGreaterThanOrEqual(780);
        expect(cap, `S${w.week}`).toBeLessThanOrEqual(900);
      }
    }
  });

  it('garde deux examens : CLF-C02 le vendredi 22/01 (S7) et Docker DCA le vendredi 16/04 (S19) ; dbt et DEA-C01 mises de côté', () => {
    expect(ACTIVE_CERTS).toEqual(['CLF-C02', 'DCA']);
    expect(isParkedCert('DBT')).toBe(true);
    expect(isParkedCert('DEA-C01')).toBe(true);
    expect(DEFAULT_EXAM_DATES).toEqual({ 'CLF-C02': '2027-01-22', DBT: '', DCA: '2027-04-16', 'DEA-C01': '' });
    const exams = tasks().filter((t) => t.type === 'certification');
    expect(exams.map((t) => `${t.cert_code}:S${t.original_week}`)).toEqual(['CLF-C02:S7', 'DCA:S19']);
    expect(CERT_PHASES['CLF-C02'].examWeek).toBe(7);
    expect(CERT_PHASES.DCA.examWeek).toBe(19);
    const all = tasks();
    expect(all.filter((t) => t.cert_code === 'DBT' || t.course_key === 'toth' || t.course_key === 'weigel')).toEqual([]);
    expect(all.filter((t) => t.cert_code === 'DEA-C01' || t.course_key === 'maarek' || t.course_key === 'nikolai')).toEqual([]);
    for (const k of ['toth', 'weigel', 'maarek', 'nikolai'] as CourseKey[]) expect(course(k).parked, k).toBe(true);
  });

  it('couvre chaque leçon des 13 cours planifiés exactement une fois (Merico jusqu’à la leçon 203)', () => {
    const all = tasks();
    for (const k of PLANNED) {
      const seen = new Map<number, number>();
      for (const t of all) {
        if (t.course_key !== k || t.first_lecture === undefined || t.last_lecture === undefined) continue;
        for (let n = t.first_lecture; n <= t.last_lecture; n++) seen.set(n, (seen.get(n) || 0) + 1);
      }
      const doneLectures = new Set(course(k).items.filter((i) => i.done && typeof i.n === 'number').map((i) => i.n as number));
      for (const n of lectures(k).filter((x) => k !== 'merico' || x <= 203)) {
        // Les leçons d'Eden Marco déjà faites peuvent être hors plage (début du cours) ou incluses dans une plage.
        if (doneLectures.has(n) && !seen.has(n)) continue;
        expect(seen.get(n), `${k} leçon ${n}`).toBe(1);
      }
    }
  });

  it("reprend le cours d'Eden Marco là où Auren s'est arrêté (29 éléments déjà faits)", () => {
    const eden = course('eden');
    expect(eden.items.filter((i) => i.done)).toHaveLength(29);
    expect(eden.items).toHaveLength(217);
    const first = tasks().filter((t) => t.course_key === 'eden').sort((a, b) => a.first_lecture! - b.first_lecture!)[0];
    // La leçon 4 n'est pas cochée sur Udemy : la reprise commence là.
    expect(first.first_lecture).toBe(4);
    for (const k of PLANNED.filter((x) => x !== 'eden')) expect(course(k).items.filter((i) => i.done), k).toEqual([]);
  });

  it('calcule les minutes des tâches de cours avec la formule de l’appli (vidéo x coefficient / vitesse, plus quiz et exercices)', () => {
    const m = catalogue.meta;
    for (const t of tasks().filter((x) => x.course_key && x.type === 'udemy')) {
      const c = course(t.course_key!);
      const idx = new Set(getItemIndicesForLectureRange(c, t.first_lecture!, t.last_lecture!));
      const est = c.items
        .filter((i) => idx.has(i.i) && !i.done)
        .reduce((a, i) => a + computeItemEstimatedMinutes(i, c.key, m.time_factors, m.quiz_minutes, m.exercise_minutes, m.playback_speed?.[c.key] ?? 1), 0);
      expect(Math.abs(t.initial_est_min - est), t.id).toBeLessThanOrEqual(1);
    }
  });

  it('finit la CLF avant l’examen, Liora avant le 27 mars, l’IA, Docker et n8n avant le 2 avril, et tout avant le 6 juin', () => {
    const all = tasks();
    expect(lastWeekOf(all, 'merico')).toBeLessThanOrEqual(7);
    expect(lastWeekOf(all, 'liora')).toBeLessThanOrEqual(16);
    for (const k of ['llm', 'eden', 'fastapi', 'bedrock', 'paulo', 'docker', 'n8n'] as CourseKey[]) {
      expect(lastWeekOf(all, k), k).toBeLessThanOrEqual(CONTRACT_END_WEEK);
    }
    expect(lastWeekOf(all, 'docker')).toBeLessThan(19);
    for (const k of PLANNED) expect(lastWeekOf(all, k), k).toBeLessThanOrEqual(TOTAL_WEEKS);
    // Ordre validé : Ed Donner, Eden Marco, FastAPI, Bedrock, Paulo Dichone, Docker, n8n.
    const order: CourseKey[] = ['llm', 'eden', 'fastapi', 'bedrock', 'paulo', 'docker', 'n8n'];
    for (let i = 1; i < order.length; i++) {
      expect(firstWeekOf(all, order[i]), order[i]).toBeGreaterThanOrEqual(lastWeekOf(all, order[i - 1]));
    }
    // Les cours à racheter viennent après le contrat, les cours de consulting juste avant Wavestone.
    for (const k of BUY_AFTER_CONTRACT_COURSES) expect(firstWeekOf(all, k), k).toBeGreaterThan(CONTRACT_END_WEEK);
    expect(firstWeekOf(all, 'consulting')).toBeGreaterThanOrEqual(22);
    expect(lastWeekOf(all, 'presentation')).toBe(26);
  });

  it('commence les sprints Liora en décembre (sprint 10 dès S2) et en garde la moitié des semaines école', () => {
    const all = tasks();
    const lioraMin = (w: number) => all.filter((t) => t.original_week === w && t.course_key === 'liora').reduce((a, t) => a + t.initial_est_min, 0);
    expect(firstWeekOf(all, 'liora')).toBe(2);
    expect(lioraMin(2) + lioraMin(3) + lioraMin(4)).toBeGreaterThanOrEqual(400);
    for (const w of SCHOOL_WEEKS) {
      expect(lioraMin(w), `S${w}`).toBeGreaterThanOrEqual(850);
      expect(lioraMin(w), `S${w}`).toBeLessThanOrEqual(1100);
    }
    expect(all.filter((t) => t.course_key === 'liora').reduce((a, t) => a + t.initial_est_min, 0)).toBe(5280);
    // En semaine normale, une séance Liora ne dépasse pas 2 h, sauf un exercice plus long fait d'un bloc.
    for (const t of all.filter((x) => x.course_key === 'liora' && !SCHOOL_WEEKS.includes(x.original_week))) {
      if (t.initial_est_min > 120) expect(t.first_lecture, t.id).toBe(t.last_lecture);
    }
  });

  it("suit l'ordre du cours d'Ed Donner jour par jour", () => {
    const llm = tasks().filter((t) => t.course_key === 'llm').sort((a, b) => a.first_lecture! - b.first_lecture!);
    let expected = 1;
    for (const t of llm) {
      expect(t.first_lecture, t.id).toBe(expected);
      expect(t.title, t.id).toMatch(/semaine \d+, jour \d+/);
      expected = t.last_lecture! + 1;
    }
    expect(expected).toBe(211);
  });

  it('planifie le projet vitrine en 6 étapes de S23 à S26 (30 h), hors certification', () => {
    const projet = tasks().filter((t) => t.type === 'projet');
    expect(projet).toHaveLength(6);
    expect(projet.reduce((a, t) => a + t.initial_est_min, 0)).toBe(1800);
    for (const t of projet) {
      expect(t.original_week, t.id).toBeGreaterThanOrEqual(23);
      expect(t.cert_code, t.id).toBeUndefined();
      expect(getTaskActionGuide(t).primaryButton.tab, t.id).toBe('planning');
    }
  });

  it('garde 2 séances de 30 min de Python et de SQL chaque semaine, sur tous les exercices', () => {
    const py = new Set((pythonExercises as Array<{ id: string }>).map((e) => e.id));
    const sql = new Set((sqlExercises as Array<{ id: string }>).map((e) => e.id));
    const seenPy = new Set<string>();
    const seenSql = new Set<string>();
    for (const w of practice.weeks) {
      const sessions = w.tasks.filter((t) => t.practice);
      expect(sessions.map((t) => t.practice!.kind), `S${w.week}`).toEqual(['python', 'sql']);
      expect(sessions.map((t) => t.id), `S${w.week}`).toEqual([`W${String(w.week).padStart(2, '0')}-I1`, `W${String(w.week).padStart(2, '0')}-I2`]);
      for (const t of sessions) {
        expect(t.est_min).toBe(30);
        expect(t.prepa_ia).toBeUndefined();
        for (const id of t.practice!.exercise_ids) {
          expect((t.practice!.kind === 'python' ? py : sql).has(id), `${t.id} ${id}`).toBe(true);
          (t.practice!.kind === 'python' ? seenPy : seenSql).add(id);
        }
      }
    }
    expect(seenPy.size).toBe(py.size);
    expect(seenSql.size).toBe(sql.size);
    const t = tasks().find((x) => x.id === 'W02-I2')!;
    const g = getTaskActionGuide(t);
    expect(g.primaryButton.tab).toBe('interviews');
    expect(g.primaryButton.interviewSubTab).toBe('sql');
    expect(g.primaryButton.interviewExerciseIds).toEqual(t.practice!.exercise_ids);
  });

  it('place un Quickstart Snowflake toutes les deux semaines et garde le calendrier des comptes d’essai', () => {
    const all = tasks();
    for (let w = 1; w <= TOTAL_WEEKS; w++) {
      const qs = all.filter((t) => t.original_week === w && t.type === 'quickstart' && !/signup/.test(t.url || ''));
      expect(qs.length > 0, `S${w}`).toBe(w % 2 === 0);
    }
    expect(all.find((t) => /2e essai Snowflake standard/.test(t.title))!.original_week).toBe(25);
    expect(all.find((t) => /essai Snowflake 120 jours/.test(t.title))!.original_week).toBe(4);
  });

  it('met les 16 podcasts dbt de côté et cale les 12 podcasts CLF entre S2 et S7 (D-36)', () => {
    const eps = (podcastsJson as unknown as { episodes: PodcastEpisode[] }).episodes;
    for (const ep of eps.filter((e) => e.cert_code === 'DBT' || e.cert_code === 'DEA-C01')) {
      expect(ep.parked, ep.id).toBe(true);
      expect(ep.primary_week, ep.id).toBe(0);
    }
    for (const ep of eps.filter((e) => e.cert_code === 'CLF-C02')) {
      expect(ep.primary_week, ep.id).toBeGreaterThanOrEqual(2);
      expect(Math.max(...ep.review_weeks), ep.id).toBeLessThanOrEqual(7);
    }
  });

  it('donne un guide Udemy avec le cours et ses leçons pour les nouveaux cours', () => {
    for (const k of ['eden', 'paulo', 'fastapi', 'bedrock', 'consulting', 'presentation'] as CourseKey[]) {
      const t = tasks().find((x) => x.course_key === k)!;
      const g = getTaskActionGuide(t);
      expect(g.secondaryButton?.courseKey, k).toBe(k);
      expect(g.whereLabel, k).toContain('Sur Udemy');
      expect(g.steps.join(' '), k).toContain('cochées automatiquement');
    }
  });
});

describe('D-35 : Prépa IA légère, fiches et QCM chaque semaine', () => {
  const prepa = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'content/entretiens/prepa_ia.json'), 'utf-8')) as {
    fiches: Array<{ id: string; day: number }>;
    qcm: Array<{ day: number }>;
  };
  const prepaTasks = practice.weeks.flatMap((w) => w.tasks.filter((t) => t.prepa_ia).map((t) => ({ ...t, week: w.week })));

  it('lit les 75 fiches une seule fois, dans l’ordre des jours, de S2 à S22 (ni les fêtes ni les semaines d’examen)', () => {
    const read = prepaTasks.flatMap((t) => t.prepa_ia!.fiches);
    expect(read).toEqual(prepa.fiches.map((f) => f.id));
    const weeks = new Set(prepaTasks.map((t) => t.week));
    for (const w of [1, 3, 4, 7, 19]) expect(weeks.has(w), `S${w}`).toBe(false);
    expect(Math.min(...weeks)).toBe(2);
    expect(Math.max(...weeks)).toBe(22);
    for (const t of prepaTasks) if (t.prepa_ia!.fiches.length) expect(t.prepa_ia!.mode, t.id).toBe('fiches');
  });

  it('fait le QCM de chaque jour au plus une semaine de Prépa après ses fiches, avec des rappels, et garde une charge légère', () => {
    const qcmDays = [...new Set(prepa.qcm.map((q) => q.day))].sort((a, b) => a - b);
    const done = prepaTasks.filter((t) => t.prepa_ia!.qcm);
    for (const d of qcmDays) expect(done.some((t) => t.prepa_ia!.day === d), `QCM jour ${d}`).toBe(true);
    expect(done.filter((t) => /rappel/.test(t.title)).length).toBeGreaterThanOrEqual(3);
    const byWeek = new Map<number, number>();
    for (const t of prepaTasks) byWeek.set(t.week, (byWeek.get(t.week) || 0) + t.est_min);
    for (const [w, min] of byWeek) expect(min, `S${w}`).toBeLessThanOrEqual(70);
    // Un QCM presque chaque semaine : toutes sauf les 2 premières semaines de Prépa et S9.
    const withQcm = [...byWeek.keys()].filter((w) => done.some((t) => t.week === w));
    expect(withQcm.length).toBeGreaterThanOrEqual(byWeek.size - 3);
  });

  it('ouvre la Prépa IA au bon jour et sur la bonne partie (fiches ou QCM)', () => {
    const all = tasks();
    const fichesTask = all.find((t) => t.prepa_ia && t.prepa_ia.fiches.length > 0)!;
    const g = getTaskActionGuide(fichesTask);
    expect(g.primaryButton.interviewSubTab).toBe('prepa');
    expect(g.primaryButton.prepaMode).toBe('fiches');
    expect(g.primaryButton.prepaItemIds).toEqual(fichesTask.prepa_ia!.fiches);
    expect(g.primaryButton.prepaTaskId).toBe(fichesTask.id);
    const qcmTask = all.find((t) => t.prepa_ia?.qcm)!;
    const gq = getTaskActionGuide(qcmTask);
    expect(gq.primaryButton.prepaMode).toBe('qcm');
    expect(gq.primaryButton.prepaDay).toBe(qcmTask.prepa_ia!.day);
  });
});

describe('D-34 : mode avance', () => {
  it("compte comme avance les tâches des semaines suivantes déjà faites", () => {
    const all = tasks().map((t) => (t.original_week === 3 && t.course_key === 'merico' ? { ...t, status: 'done' as const } : t));
    const expected = all.filter((t) => t.original_week === 3 && t.course_key === 'merico').reduce((a, t) => a + t.effective_est_min, 0);
    expect(computeAdvanceMinutes(all, 2)).toBe(expected);
    expect(computeAdvanceMinutes(tasks(), 2)).toBe(0);
  });

  it('avant le 2 avril, remonte d’abord les cours à racheter (Consulting en premier), sans dépasser 15 h dans la semaine', () => {
    // Semaine 17 : la plus légère avant la fin du contrat.
    const all = tasks();
    const picked = selectTasksToPullForward(all, 17, plan, settings);
    expect(picked.length).toBeGreaterThan(0);
    expect(BUY_AFTER_CONTRACT_COURSES).toContain(picked[0].course_key);
    expect(getAdvanceCapMinutes(17, plan, settings)).toBe(900);
    const res = reschedulePlanning(all, plan, settings, { type: 'pull_forward', week: 17 });
    expect(res.changes.length).toBe(picked.length);
    for (const c of res.changes) {
      expect(c.action).toBe('advance');
      expect(c.toWeek).toBe(17);
    }
    expect(res.weekSummaries[17].totalActiveMinutes).toBeLessThanOrEqual(900);
    expect(res.updatedExamDates).toEqual(settings.exam_dates);
  });

  it('suit l’ordre des leçons et ne remonte jamais un examen ni une séance de pratique', () => {
    const all = tasks();
    const res = reschedulePlanning(all, plan, settings, { type: 'pull_forward', week: 20, maxMinutes: 5000 });
    for (const c of res.changes) {
      const t = res.updatedTasks.find((x) => x.id === c.taskId)!;
      expect(t.type).not.toBe('certification');
      expect(t.category).not.toBe('interview');
    }
    const byCourse = new Map<string, number[]>();
    for (const c of res.changes) {
      const t = res.updatedTasks.find((x) => x.id === c.taskId)!;
      if (t.course_key) byCourse.set(t.course_key, [...(byCourse.get(t.course_key) || []), t.first_lecture!]);
    }
    for (const [k, firsts] of byCourse) {
      const next = all.filter((t) => t.course_key === k && t.original_week > 20).sort((a, b) => a.first_lecture! - b.first_lecture!);
      expect(firsts, k).toEqual(next.slice(0, firsts.length).map((t) => t.first_lecture));
    }
  });

  it('enregistre l’avance en base (historique « advance ») via l’API', async () => {
    const store = new LocalSqliteStore(':memory:');
    const res = await handleApiRequest(store, getDefaultNodeRuntime(), 'POST', '/api/reschedule', async () => ({
      trigger: { type: 'pull_forward', week: 17 },
    }));
    expect(res.status).toBe(200);
    const report = (res.payload as { rescheduleReport: { changes: Array<{ taskId: string; action: string }> } }).rescheduleReport;
    expect(report.changes.length).toBeGreaterThan(0);
    const states = store.getTaskStatesMap();
    for (const c of report.changes) expect(states[c.taskId].target_week).toBe(17);
    expect(store.getTaskHistory().some((h) => h.action === 'advance')).toBe(true);
  });
});

describe('D-34 : migration v15 de la base', () => {
  it("coche les 29 éléments d'Eden Marco, garde les leçons et retire dbt des dates d'examen sans écraser un choix manuel", () => {
    const store = new LocalSqliteStore(':memory:');
    const done = (store.db.prepare("SELECT COUNT(*) AS n FROM lesson_progress WHERE course_key = 'eden' AND done = 1").get() as { n: number }).n;
    expect(done).toBe(29);
    const s = store.getSettings();
    expect(s.exam_dates.DBT).toBe('');
    expect(s.exam_dates['CLF-C02']).toBe('2027-01-22');
    expect(s.exam_dates.DCA).toBe('2027-04-16');
    expect(s.max_weekly_minutes).toBe(840);
    const versions = (store.db.prepare('SELECT version FROM schema_migrations ORDER BY version').all() as Array<{ version: number }>).map((r) => r.version);
    expect(versions).toContain(15);
  });

  it('ne mentionne plus le planning dbt ni la préparation aux entretiens dans le guide utilisateur', () => {
    const guide = fs.readFileSync(path.resolve(process.cwd(), 'docs/GUIDE_UTILISATEUR.md'), 'utf-8');
    expect(guide).toContain('D-34');
    expect(guide).toMatch(/Avancer/);
    expect(guide).not.toMatch(/\u2014/);
  });
});

describe('D-36 : podcasts CLF chaque semaine jusqu’à l’examen, comptés à part (hors budget)', () => {
  const eps = (podcastsJson as unknown as { episodes: PodcastEpisode[] }).episodes.map((e) => ({ ...e, listen_count: 0 }));
  const clf = eps.filter((e) => e.cert_code === 'CLF-C02');
  const speed = (n: number) => (n === 1 ? 1 : n === 4 ? 1.5 : 1.25);
  const listens = buildListeningPlan(clf);

  it('prévoit une tâche d’écoute chaque semaine de S2 à S7, et aucune ailleurs', () => {
    const all = tasks();
    for (const w of plan.weeks) {
      const pods = all.filter((t) => t.original_week === w.week && t.type === 'podcast');
      expect(pods.length, `S${w.week}`).toBe(w.week >= 2 && w.week <= 7 ? 1 : 0);
    }
  });

  it('chaque tâche cite toutes les écoutes de sa semaine, avec leur vraie durée (1x, 1.25x, 1.5x)', () => {
    let total = 0;
    for (const t of tasks().filter((x) => x.type === 'podcast')) {
      const inWeek = listens.filter((l) => l.week === t.original_week);
      const summary = summarizeTaskListening(clf, t.title, t.original_week)!;
      expect(summary.weekTotal, t.id).toBe(inWeek.length);
      const est = inWeek.reduce((a, l) => a + (clf.find((e) => e.id === l.episodeId) as unknown as { est_min: number }).est_min / speed(l.listen), 0);
      expect(Math.abs(t.initial_est_min - est), t.id).toBeLessThanOrEqual(1);
      expect(t.priority, t.id).toBe('core');
      total += t.initial_est_min;
    }
    expect(total).toBe(834);
  });

  it('4 écoutes par épisode (3 pour 02 et 12), la 1re avant la dernière semaine et la dernière avant l’examen', () => {
    for (const ep of clf) {
      const own = listens.filter((l) => l.episodeId === ep.id);
      const goal = ['CLF-AUDIO-02', 'CLF-AUDIO-12'].includes(ep.id) ? 3 : 4;
      expect(own.map((l) => l.listen), ep.id).toEqual(Array.from({ length: goal }, (_, i) => i + 1));
      expect(own.every((l) => !l.bonus && l.day !== null), ep.id).toBe(true);
      const last = own[own.length - 1];
      expect(last.week * 10 + (last.day as number), ep.id).toBeLessThanOrEqual(7 * 10 + 3);
      expect(own[0].week, ep.id).toBe(ep.primary_week);
    }
    // Pas d’écoute le jour de Noël (S3 vendredi) ni le 1er janvier (S4 vendredi).
    expect(listens.filter((l) => [3, 4].includes(l.week) && l.day === 4)).toEqual([]);
  });

  it('suit l’ordre des leçons Merico : sécurité et facturation en S5, stockage et bases de données en S4', () => {
    const first = (id: string) => listens.find((l) => l.episodeId === id && l.listen === 1)!.week;
    expect(['CLF-AUDIO-01', 'CLF-AUDIO-04', 'CLF-AUDIO-06'].map(first)).toEqual([2, 2, 2]);
    expect(['CLF-AUDIO-07', 'CLF-AUDIO-10'].map(first)).toEqual([3, 3]);
    expect(['CLF-AUDIO-08', 'CLF-AUDIO-09'].map(first)).toEqual([4, 4]);
    expect(['CLF-AUDIO-02', 'CLF-AUDIO-03', 'CLF-AUDIO-05', 'CLF-AUDIO-11'].map(first)).toEqual([5, 5, 5, 5]);
    expect(first('CLF-AUDIO-12')).toBe(6);
  });

  it('ne compte pas l’écoute dans le budget, la surcharge ni le mode avance', () => {
    const all = tasks();
    for (let w = 2; w <= 7; w++) {
      const s = computeWeekLoadSummary(w, all, plan, settings);
      const pod = all.filter((t) => t.original_week === w && t.type === 'podcast').reduce((a, t) => a + t.effective_est_min, 0);
      const desk = all.filter((t) => t.original_week === w && t.type !== 'podcast').reduce((a, t) => a + t.effective_est_min, 0);
      expect(s.listeningMinutes, `S${w}`).toBe(pod);
      expect(s.totalActiveMinutes, `S${w}`).toBe(desk);
      expect(s.totalActiveMinutes, `S${w}`).toBeLessThanOrEqual(s.maxMinutes);
    }
    // Budgets D-34 rendus en S2 et S5 (la Prépa IA y tient sans les podcasts).
    expect(getWeekMaxMinutes(2, plan, settings).maxMinutes).toBe(840);
    expect(getWeekMaxMinutes(5, plan, settings).maxMinutes).toBe(2100);
    expect(budgetMinutes(all.find((t) => t.id === 'W03-C4')!)).toBe(0);
    expect(isOffBudgetTask(all.find((t) => t.id === 'W03-C1')!)).toBe(false);

    // Une écoute faite en avance ne compte pas comme avance, et le mode avance ne remonte jamais une écoute.
    const withDone = all.map((t) => (t.id === 'W03-C4' ? { ...t, status: 'done' as const } : t));
    expect(computeAdvanceMinutes(withDone, 2)).toBe(0);
    const pulled = selectTasksToPullForward(all, 2, plan, settings, 5000);
    expect(pulled.some((t) => t.type === 'podcast')).toBe(false);
  });

  it('garde la relecture des fiches express en bonus de S7, sans podcast dedans', () => {
    const b1 = tasks().find((t) => t.id === 'W07-B1')!;
    expect(b1.priority).toBe('bonus');
    expect(b1.title).not.toMatch(/AUDIO/);
    expect(b1.initial_est_min).toBe(25);
  });
});
