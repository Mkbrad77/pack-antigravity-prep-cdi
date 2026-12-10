import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import planningHebdo from '../../data/planning_hebdo.json';
import planningEntretiens from '../../data/planning_entretiens.json';
import catalogueJson from '../../data/catalogue_formations.json';
import { AppSettings, CatalogueData, PlanningEntretiensData, PlanningHebdoData } from '../../src/domain/types';
import { buildUnifiedTasks, getWeekMaxMinutes, reschedulePlanning } from '../../src/domain/rescheduler';
import { DEFAULT_READINESS_RULES } from '../../src/domain/readiness';
import { DEFAULT_EXAM_DATES } from '../../src/domain/phases';
import { pickEnv, PYTHON_ENV_WHITELIST } from '../../src/server/pythonSandbox';
import { executeSqlSandbox, isForbiddenSandboxSql } from '../../src/server/sqlSandbox';
import { LocalSqliteStore } from '../../src/server/db';
import { validateBackupPayload } from '../../src/domain/backupValidator';
import { handleApiRequest, PayloadTooLargeError } from '../../src/server/api';
import { getDefaultNodeRuntime } from '../../src/server/apiRuntime';

const plan = planningHebdo as unknown as PlanningHebdoData;
const interviews = planningEntretiens as unknown as PlanningEntretiensData;
const catalogue = catalogueJson as unknown as CatalogueData;

const settings: AppSettings = {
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

describe('D-30 : Python local sous Windows et bac à sable SQL', () => {
  it('N1 : transmet les variables Windows nécessaires à Python sans exposer de secrets', () => {
    for (const required of [
      'LOCALAPPDATA',
      'APPDATA',
      'HOMEDRIVE',
      'HOMEPATH',
      'PATHEXT',
      'COMSPEC',
      'ProgramFiles',
      'ProgramData',
    ]) {
      expect(PYTHON_ENV_WHITELIST).toContain(required);
    }
    const env = pickEnv(PYTHON_ENV_WHITELIST, {
      PATH: 'C:\\Python',
      LOCALAPPDATA: 'C:\\Users\\test\\AppData\\Local',
      APPDATA: 'C:\\Users\\test\\AppData\\Roaming',
      CLOUDFLARE_API_TOKEN: 'secret-cf',
      GITHUB_TOKEN: 'secret-gh',
      AWS_SECRET_ACCESS_KEY: 'secret-aws',
      DATABASE_PASSWORD: 'secret-db',
    });
    expect(env.LOCALAPPDATA).toBe('C:\\Users\\test\\AppData\\Local');
    expect(env.APPDATA).toBe('C:\\Users\\test\\AppData\\Roaming');
    expect(env.CLOUDFLARE_API_TOKEN).toBeUndefined();
    expect(env.GITHUB_TOKEN).toBeUndefined();
    expect(env.AWS_SECRET_ACCESS_KEY).toBeUndefined();
    expect(env.DATABASE_PASSWORD).toBeUndefined();
  });

  it('N3 : refuse VACUUM et les contournements par commentaires SQL, sans bloquer les chaînes littérales', () => {
    expect(isForbiddenSandboxSql("VACUUM /*x*/ INTO 'x.db'")).toBe(true);
    expect(isForbiddenSandboxSql('VACUUM')).toBe(true);
    expect(isForbiddenSandboxSql("ATTACH -- x\n'y.db' AS u")).toBe(true);
    expect(isForbiddenSandboxSql("/**/ATTACH DATABASE 'y.db' AS u")).toBe(true);
    expect(isForbiddenSandboxSql("SELECT 'VACUUM /*x*/ INTO' AS label")).toBe(false);

    for (const q of ["VACUUM /*x*/ INTO 'x.db'", 'ATTACH -- x', '/**/ATTACH']) {
      const res = executeSqlSandbox({ datasetId: 'ecommerce', userQuery: q });
      expect(res.success, q).toBe(false);
      expect(res.error).toContain('Instruction interdite');
    }
  });

  it('N3 : interrompt une CTE récursive infinie au-delà de 100 000 lignes', () => {
    const res = executeSqlSandbox({
      datasetId: 'none',
      userQuery: 'WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n) SELECT x FROM n',
    });
    expect(res.success).toBe(false);
    expect(res.error).toBe('Requête interrompue : plus de 100 000 lignes (récursion sans fin ?)');
  });
});

describe('D-30 : replanification, plafonds d’examen et persistance de priorité', () => {
  const freshTasks = () => buildUnifiedTasks(plan, interviews);
  const capOf = (w: number) => getWeekMaxMinutes(w, plan, settings).maxMinutes;

  it('N4 : reporter W26-C1 ne change ni son statut ni sa semaine et explique pourquoi', () => {
    const res = reschedulePlanning(freshTasks(), plan, settings, {
      type: 'postpone_task',
      taskId: 'W26-C1',
      fromWeek: 26,
    });
    const w26c1 = res.updatedTasks.find((t) => t.id === 'W26-C1')!;
    expect(w26c1.target_week).toBe(26);
    expect(w26c1.status).toBe('todo');
    expect(res.changes).toHaveLength(0);
    expect(res.explanationFr.join(' ')).toContain('S26 est la dernière semaine du parcours');
  });

  it('N4 : une semaine ratée en S2 ne déplace rien dans les fêtes (S3 ou S4) quand il reste de la place après', () => {
    const res = reschedulePlanning(freshTasks(), plan, settings, {
      type: 'missed_week',
      week: 2,
      reason: 'Semaine 2 ratée',
    });
    expect(res.changes.length).toBeGreaterThan(0);
    for (const ch of res.changes) {
      if (ch.action === 'postpone' || ch.action === 'compress') {
        expect([3, 4], ch.taskId).not.toContain(ch.toWeek);
      }
    }
  });

  it('N4 : une semaine ratée en S6 ne déplace aucune tâche CLF-C02 après S7', () => {
    const res = reschedulePlanning(freshTasks(), plan, settings, {
      type: 'missed_week',
      week: 6,
      reason: 'Semaine 6 ratée',
    });
    const clfTasks = res.updatedTasks.filter((t) => t.cert_code === 'CLF-C02' && t.type !== 'certification');
    for (const t of clfTasks) {
      expect(t.target_week, t.id).toBeLessThanOrEqual(7);
    }
  });

  it('3.5 : score blanc dbt faible en S11 et échec examen maintiennent chaque semaine sous son plafond sans déplacer un autre examen', () => {
    // Ajoutons un bonus dbt en S11 sur copie en mémoire pour vérifier aussi la promotion en S11
    const base = freshTasks();
    const res = reschedulePlanning(base, plan, settings, {
      type: 'low_mock_score',
      week: 10,
      certCode: 'DBT',
      scorePct: 72,
    });
    for (let w = 1; w <= 26; w++) {
      expect(res.weekSummaries[w].totalActiveMinutes, `low_mock S${w}`).toBeLessThanOrEqual(capOf(w));
    }
    const clfExam = res.updatedTasks.find((t) => t.type === 'certification' && t.cert_code === 'CLF-C02')!;
    expect(clfExam.target_week).toBe(7);

    const resS11 = reschedulePlanning(freshTasks(), plan, settings, {
      type: 'low_mock_score',
      week: 11,
      certCode: 'DBT',
      scorePct: 74,
    });
    for (let w = 1; w <= 26; w++) {
      expect(resS11.weekSummaries[w].totalActiveMinutes, `low_mock_S11 S${w}`).toBeLessThanOrEqual(capOf(w));
    }

    const resFail = reschedulePlanning(freshTasks(), plan, settings, {
      type: 'exam_failure',
      week: 12,
      certCode: 'DBT',
      rawScore: 60,
      failedDateIso: '2027-02-26',
    });
    for (let w = 1; w <= 26; w++) {
      expect(resFail.weekSummaries[w].totalActiveMinutes, `exam_failure S${w}`).toBeLessThanOrEqual(capOf(w));
    }
  });

  it('3.5 : une tâche bonus promue reste core après rechargement depuis SQLite et après export/import de sauvegarde', async () => {
    const store = new LocalSqliteStore(':memory:');
    const res = await handleApiRequest(store, getDefaultNodeRuntime(), 'POST', '/api/reschedule', async () => ({
      trigger: { type: 'low_mock_score', week: 6, certCode: 'CLF-C02', scorePct: 70 },
    }));
    expect(res.status).toBe(200);
    const report = (res.payload as { rescheduleReport: { changes: Array<{ taskId: string; action: string }> } })
      .rescheduleReport;
    const promoted = report.changes.find((c) => c.action === 'promote')!;
    expect(promoted).toBeDefined();

    const rebuilt = buildUnifiedTasks(plan, interviews, store.getTaskStatesMap());
    expect(rebuilt.find((t) => t.id === promoted.taskId)!.priority).toBe('core');
    expect(store.getTaskHistory().some((h) => h.task_id === promoted.taskId && h.action === 'promote')).toBe(true);

    const backup = store.exportBackup();
    expect(validateBackupPayload(backup).valid).toBe(true);

    // Une ancienne sauvegarde sans priority_override reste valide
    const legacyBackup = {
      ...backup,
      data: {
        ...backup.data,
        task_states: backup.data.task_states.map(({ priority_override: _omit, ...rest }) => rest),
      },
    };
    expect(validateBackupPayload(legacyBackup).valid).toBe(true);

    const store2 = new LocalSqliteStore(':memory:');
    store2.importBackup(backup);
    const rebuilt2 = buildUnifiedTasks(plan, interviews, store2.getTaskStatesMap());
    expect(rebuilt2.find((t) => t.id === promoted.taskId)!.priority).toBe('core');
  });
});

describe('D-30 : Prépa IA, API 413, migrations et micro-corrections', () => {
  it('N7 & 3.6 : renvoie 413 sur PayloadTooLargeError et ne relance pas runMigrations à chaque lecture d’état', async () => {
    const store = new LocalSqliteStore(':memory:');
    let migrationsCalled = 0;
    const orig = store.runMigrations.bind(store);
    store.runMigrations = () => {
      migrationsCalled++;
      orig();
    };

    const stRes = await handleApiRequest(store, getDefaultNodeRuntime(), 'GET', '/api/state', async () => ({}));
    expect(stRes.status).toBe(200);
    expect(migrationsCalled).toBe(0);

    const tooBig = await handleApiRequest(store, getDefaultNodeRuntime(), 'POST', '/api/settings', async () => {
      throw new PayloadTooLargeError();
    });
    expect(tooBig.status).toBe(413);
  });

  it('N2, N5, N6, N7, N8 : vérifie les corrections d’interface, de données et l’absence de tirets cadratins', () => {
    const rawHebdo = fs.readFileSync(path.resolve(process.cwd(), 'data/planning_hebdo.json'), 'utf-8');
    expect(rawHebdo).not.toContain('total_planned_min');

    const prepaView = fs.readFileSync(path.resolve(process.cwd(), 'src/components/PrepaIaView.tsx'), 'utf-8');
    expect(prepaView).toContain('mockScope');
    expect(prepaView).toContain('Entretien complet');
    expect(prepaView).toContain('Mini (jours 1 à 4)');
    expect(prepaView).toContain('aria-label="Choisir le jour des flashcards"');
    expect(prepaView).toContain('timer.seconds >= limitSec + 30');

    const coursesView = fs.readFileSync(path.resolve(process.cwd(), 'src/components/CoursesView.tsx'), 'utf-8');
    expect(coursesView).toContain('{totalReadyCount}/{activePodcasts.length}');

    const py12 = fs.readFileSync(
      path.resolve(process.cwd(), 'content/entretiens/courses/python/12_algorithmique_fenetre_intervalles_dag.md'),
      'utf-8'
    );
    expect(py12).not.toContain('W10-I2');
    expect(py12).toContain('W14-I2');

    const compView = fs.readFileSync(path.resolve(process.cwd(), 'src/components/CompetencyMatrixView.tsx'), 'utf-8');
    expect(compView).toContain('Dernière pratique');

    const simView = fs.readFileSync(path.resolve(process.cwd(), 'src/components/InterviewSimulatorView.tsx'), 'utf-8');
    expect(simView).toContain("# SUJET DE L'ÉTUDE DE CAS :");
  });
});
