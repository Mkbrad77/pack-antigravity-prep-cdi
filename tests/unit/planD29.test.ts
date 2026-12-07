import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import planningHebdo from '../../data/planning_hebdo.json';
import planningEntretiens from '../../data/planning_entretiens.json';
import prepaJson from '../../content/entretiens/prepa_ia.json';
import catalogueJson from '../../data/catalogue_formations.json';
import { CatalogueData, PlanningEntretiensData, PlanningHebdoData } from '../../src/domain/types';
import { buildUnifiedTasks, reschedulePlanning } from '../../src/domain/rescheduler';
import { getTaskActionGuide } from '../../src/domain/taskNavigation';
import { computeAllCertificationsProgress } from '../../src/domain/progression';
import {
  buildMockSequence,
  collectWeakPoints,
  getPrepaDueCards,
  PrepaIaContent,
  PrepaProgressMap,
  reviewPrepaCard,
} from '../../src/domain/prepaIa';
import { isForbiddenSandboxSql } from '../../src/server/sqlSandbox';
import { validateBackupPayload } from '../../src/domain/backupValidator';
import { LocalSqliteStore } from '../../src/server/db';
import { DEFAULT_READINESS_RULES } from '../../src/domain/readiness';
import { DEFAULT_EXAM_DATES } from '../../src/domain/phases';

const plan = planningHebdo as unknown as PlanningHebdoData;
const interviews = planningEntretiens as unknown as PlanningEntretiensData;
const prepa = prepaJson as unknown as PrepaIaContent;
const catalogue = catalogueJson as unknown as CatalogueData;
const tasks = () => buildUnifiedTasks(plan, interviews);
const settings = {
  max_weekly_minutes: 660,
  holiday_weekly_minutes: 360,
  weekly_cert_budget_default_min: 480,
  weekly_interview_budget_default_min: 120,
  compression_factor: 0.5,
  min_compressed_minutes: 15,
  max_compressed_minutes: 30,
  time_factors: { ...catalogue.meta.time_factors },
  exam_dates: { ...DEFAULT_EXAM_DATES },
  readiness_rules: DEFAULT_READINESS_RULES,
  last_backup_at: null,
  active_week_override: 1,
  simulated_today: '2026-12-07',
};

describe('D-29 : sécurité et sauvegarde', () => {
  it("le serveur local n'écoute plus que sur la machine (127.0.0.1)", () => {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8'));
    expect(pkg.scripts.dev).toContain('127.0.0.1');
    expect(pkg.scripts.start).toContain('127.0.0.1');
    expect(JSON.stringify(pkg.scripts)).not.toContain('0.0.0.0');
  });

  it("le bac à sable SQL refuse d'ouvrir un autre fichier de base", () => {
    expect(isForbiddenSandboxSql("ATTACH DATABASE 'storage/user_data.sqlite' AS u")).toBe(true);
    expect(isForbiddenSandboxSql("vacuum into '/tmp/x.db'")).toBe(true);
    expect(isForbiddenSandboxSql("SELECT load_extension('x')")).toBe(true);
    expect(isForbiddenSandboxSql('SELECT customer_id, SUM(amount) FROM orders GROUP BY customer_id')).toBe(false);
  });

  it('sauvegarde, restaure et réinitialise aussi les écoutes, les simulations et les compétences', () => {
    const store = new LocalSqliteStore(':memory:');
    store.upsertPodcastProgress({ episode_id: 'CLF-01', listen_count: 2 });
    store.saveInterviewSimulation({ id: 'sim-1', role: 'DE', seniority: 'junior', total_score: 70, duration_seconds: 900, details_json: '{}' });
    store.recordCompetencyAttempt({ competency_id: 'sql_analytics', session_id: 's1', success: true });
    const backup = store.exportBackup();
    expect(backup.data.interview_simulations).toHaveLength(1);
    expect(backup.data.competency_records).toHaveLength(1);
    expect(backup.data.podcast_progress).toHaveLength(1);
    expect(validateBackupPayload(backup).valid).toBe(true);
    store.resetAllUserData();
    expect(store.getInterviewSimulations()).toHaveLength(0);
    store.importBackup(backup);
    expect(store.getInterviewSimulations()).toHaveLength(1);
    expect(store.getPodcastProgressMap()['CLF-01'].listen_count).toBe(2);
    expect(store.getCompetenciesStatus().sql_analytics.successCount).toBe(1);
    expect(validateBackupPayload({ ...backup, data: { ...backup.data, competency_records: {} } }).valid).toBe(false);
  });
});

describe('D-29 : corrections de la Prépa IA', () => {
  it('limite vraiment les nouvelles cartes à 8 par jour, même après plusieurs notes', () => {
    const progress: PrepaProgressMap = { f1_0: { read: true } };
    const today = '2026-12-08';
    for (let i = 0; i < 8; i++) {
      const { fresh } = getPrepaDueCards(prepa, progress, today);
      expect(fresh.length).toBe(8 - i);
      progress[fresh[0].id] = { srs: reviewPrepaCard(undefined, 4, today) };
    }
    expect(getPrepaDueCards(prepa, progress, today).fresh).toHaveLength(0);
    expect(getPrepaDueCards(prepa, progress, '2026-12-09').fresh).toHaveLength(8);
  });

  it("retire un point faible dès qu'il est maîtrisé", () => {
    const progress: PrepaProgressMap = {
      q1_0: { answer: 0, correct: false, misses: 1 },
      q1_1: { answer: 1, correct: true, misses: 2 },
      c1_0: { srs: { repetitions: 3, interval_days: 20, ease_factor: 2.3, due_date: '2027-01-01', last_reviewed_at: '2026-12-10', lapses: 3 } },
      c1_1: { srs: { repetitions: 0, interval_days: 1, ease_factor: 2.1, due_date: '2026-12-11', last_reviewed_at: '2026-12-10', lapses: 2 } },
    };
    const weak = collectWeakPoints(prepa, progress);
    expect(weak.qcm.map((q) => q.id)).toEqual(['q1_0']);
    expect(weak.cards.map((c) => c.id)).toEqual(['c1_1']);
  });

  it("construit un entretien blanc sans doublon de présentation, avec les jours 2, 8 et 12, et une version courte des jours 1 à 4", () => {
    const full = buildMockSequence(prepa, {});
    const ids = full.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain('o1_3');
    expect(ids[0]).toBe('o13_0');
    for (const d of [2, 8, 12]) expect(full.some((o) => o.day === d), `J${d}`).toBe(true);
    const weakFirst = buildMockSequence(prepa, { o2_2: { score: 2 } }, [1, 2, 3, 4]);
    expect(weakFirst.map((o) => o.day)).toEqual([13, 1, 2, 3, 4]);
    expect(weakFirst[2].id).toBe('o2_2');
  });

  it('affiche un bouton par activité pour les séances qui en ont 3 ou 4', () => {
    const multi = tasks().filter((t) => t.prepa_ia && [t.prepa_ia.fiches.length > 0, t.prepa_ia.qcm, t.prepa_ia.oral.length > 0, t.prepa_ia.cases.length > 0].filter(Boolean).length >= 3);
    expect(multi.length).toBeGreaterThanOrEqual(8);
    for (const t of multi) {
      const g = getTaskActionGuide(t);
      const n = 1 + (g.secondaryButton ? 1 : 0) + (g.extraButtons?.length ?? 0);
      expect(n, t.id).toBeGreaterThanOrEqual(3);
      expect(g.primaryButton.prepaTaskId).toBe(t.id);
    }
  });

  it('ne contient plus de tiret cadratin et corrige les fiches signalées (MWAA, AI Act, jour 12)', () => {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'content/entretiens/prepa_ia.json'), 'utf-8');
    expect(raw).not.toContain('—');
    const f = (id: string) => prepa.fiches.find((x) => x.id === id)!;
    expect(f('f10_6').how.join(' ')).toContain('MWAA');
    expect(f('f11_4').how.join(' ')).toContain('2 décembre 2027');
    expect(f('f11_4').src.some(([, u]) => u.includes('eur-lex.europa.eu'))).toBe(true);
    for (const id of ['f12_0', 'f12_1', 'f12_2', 'f12_3']) {
      expect(f(id).cmp.length, id).toBeGreaterThan(0);
      expect(f(id).src.length, id).toBeGreaterThan(0);
      expect(f(id).moins.length, id).toBeGreaterThan(0);
    }
  });
});

describe('D-29 : planning entretiens et moteur', () => {
  it('ajoute 4 séances Data Engineering proches de Snowflake et dbt en S23 à S26, sans Spark ni Kafka', () => {
    const de = tasks().filter((t) => t.category === 'interview' && ['W14-I3', 'W15-I4', 'D29-ORCH', 'D29-ELT'].includes(t.plan_ref || ''));
    expect(de.map((t) => t.original_week)).toEqual([23, 25, 26, 26]);
    for (const t of de) {
      const g = getTaskActionGuide(t);
      expect(g.primaryButton.interviewCategory, t.id).toBe('de');
    }
    const titles = tasks().filter((t) => t.category === 'interview').map((t) => t.title).join(' ');
    expect(titles).not.toMatch(/Spark|Kafka/);
  });

  it('place un mini entretien blanc en S13 et le blanc complet en S25, suivi des points faibles en S26', () => {
    const all = tasks();
    const j5 = all.find((t) => t.prepa_ia?.mode === 'revision')!;
    expect(j5.original_week).toBe(13);
    expect(getTaskActionGuide(j5).secondaryButton?.prepaMode).toBe('blanc');
    expect(all.find((t) => t.prepa_ia?.mode === 'blanc')!.original_week).toBe(25);
    expect(all.find((t) => t.prepa_ia?.mode === 'points')!.original_week).toBe(26);
  });

  it("ne reporte jamais une tâche de certification après son examen, et n'utilise les fêtes qu'en dernier recours", () => {
    const t0 = tasks();
    const clfTask = t0.find((t) => t.cert_code === 'CLF-C02' && t.original_week === 6 && t.priority === 'core' && t.type !== 'certification')!;
    const result = reschedulePlanning(t0, plan, settings, { type: 'postpone_task', taskId: clfTask.id, fromWeek: 6 });
    const moved = result.updatedTasks.find((t) => t.id === clfTask.id)!;
    expect(moved.target_week).toBeLessThanOrEqual(7);
  });

  it('compte les cours Toth et Weigel dans la progression dbt, et sort les Quickstarts après l’examen de la préparation dbt', () => {
    const t = tasks();
    expect(t.find((x) => x.id === 'W23-C1')!.cert_code).toBeUndefined();
    expect(t.find((x) => x.id === 'W26-C1')!.cert_code).toBeUndefined();
    const progress = computeAllCertificationsProgress(catalogue, {}, t);
    const toth = progress.courses.toth.estimatedMinutesTotal;
    const weigel = progress.courses.weigel.estimatedMinutesTotal;
    expect(progress.certifications.DBT.estimatedMinutesTotal).toBe(toth + weigel);
  });

  it('les cours Python ne citent plus que des exercices qui existent', () => {
    const ids = new Set((JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'content/entretiens/python_exercises.json'), 'utf-8')) as Array<{ id: string }>).map((e) => e.id));
    const dir = path.resolve(process.cwd(), 'content/entretiens/courses/python');
    for (const f of fs.readdirSync(dir)) {
      for (const m of fs.readFileSync(path.join(dir, f), 'utf-8').matchAll(/`(py-\d{3})`/g)) {
        expect(ids.has(m[1]), `${f} ${m[1]}`).toBe(true);
      }
    }
  });
});
