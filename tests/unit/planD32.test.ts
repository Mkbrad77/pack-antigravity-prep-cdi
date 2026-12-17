import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import planningHebdo from '../../data/planning_hebdo.json';
import planningEntretiens from '../../data/planning_entretiens.json';
import catalogueJson from '../../data/catalogue_formations.json';
import {
  AppSettings,
  CatalogueData,
  PlanningEntretiensData,
  PlanningHebdoData,
  UnifiedTask,
} from '../../src/domain/types';
import { budgetMinutes, buildUnifiedTasks, getWeekMaxMinutes, reschedulePlanning } from '../../src/domain/rescheduler';
import { DEFAULT_READINESS_RULES, evaluateCertificationReadiness } from '../../src/domain/readiness';
import { ACTIVE_CERTS, CERT_PHASES, DEFAULT_EXAM_DATES, certForWeek } from '../../src/domain/phases';
import { computeAllCertificationsProgress } from '../../src/domain/progression';
import { getTaskActionGuide } from '../../src/domain/taskNavigation';
import { resolveTarget } from '../../src/ui/navigation';
import { validateBackupPayload } from '../../src/domain/backupValidator';
import { LocalSqliteStore } from '../../src/server/db';

const plan = planningHebdo as unknown as PlanningHebdoData;
const interviews = planningEntretiens as unknown as PlanningEntretiensData;
const catalogue = catalogueJson as unknown as CatalogueData;

const baseSettings: AppSettings = {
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

function assertAllWeekCapsRespected(tasks: UnifiedTask[]) {
  for (let w = 1; w <= plan.weeks.length; w++) {
    const used = tasks
      .filter((t) => t.target_week === w && t.status !== 'skipped')
      .reduce((acc, t) => acc + budgetMinutes(t), 0);
    const cap = getWeekMaxMinutes(w, plan, baseSettings).maxMinutes;
    expect(used, `Semaine S${w} (${used} min) dépasse le plafond (${cap} min)`).toBeLessThanOrEqual(cap);
  }
}

function isDockerTask(t: UnifiedTask): boolean {
  return (
    t.cert_code === 'DCA' ||
    t.course_key === 'docker' ||
    /\bDCA\b|DOCKER|MIRANTIS/i.test(t.title)
  );
}

describe('D-32 : Docker DCA reconnu comme examen par le moteur de replanification', () => {
  it('déclare la phase DCA (S14 à S19 depuis D-34), sa date d examen (2027-04-16) et son statut actif', () => {
    expect(ACTIVE_CERTS).toContain('DCA');
    expect(CERT_PHASES.DCA).toEqual({
      code: 'DCA',
      fromWeek: 14,
      toWeek: 19,
      examWeek: 19,
      label: 'S14 à S19',
    });
    expect(DEFAULT_EXAM_DATES.DCA).toBe('2027-04-16');
    for (let w = 14; w <= 19; w++) {
      expect(certForWeek(w)).toBe('DCA');
    }
    expect(certForWeek(20)).toBeNull();
  });

  it('respecte le plafond de toutes les semaines (S1 à S26) sur le planning initial', () => {
    const tasks = buildUnifiedTasks(plan, interviews);
    assertAllWeekCapsRespected(tasks);
  });

  it('ne reporte jamais une leçon Docker de S17 après la semaine d examen S19', () => {
    const tasks = buildUnifiedTasks(plan, interviews);
    const dockerS17 = tasks.find((t) => t.target_week === 17 && t.course_key === 'docker');
    expect(dockerS17).toBeDefined();

    const res = reschedulePlanning(tasks, plan, baseSettings, {
      type: 'postpone_task',
      taskId: dockerS17!.id,
      fromWeek: 17,
    });

    const moved = res.updatedTasks.find((t) => t.id === dockerS17!.id);
    expect(moved).toBeDefined();
    expect(moved!.target_week).toBeGreaterThanOrEqual(17);
    expect(moved!.target_week).toBeLessThanOrEqual(CERT_PHASES.DCA.examWeek);
    assertAllWeekCapsRespected(res.updatedTasks);
  });

  it('maintient toutes les tâches DCA au plus tard en S19 après une semaine manquée S16', () => {
    const tasks = buildUnifiedTasks(plan, interviews);
    const res = reschedulePlanning(tasks, plan, baseSettings, {
      type: 'missed_week',
      week: 16,
    });

    const dcaTasks = res.updatedTasks.filter(
      (t) => t.status !== 'skipped' && isDockerTask(t) && t.original_week <= CERT_PHASES.DCA.examWeek
    );
    expect(dcaTasks.length).toBeGreaterThan(0);
    for (const t of dcaTasks) {
      expect(
        t.target_week,
        `Tâche DCA ${t.id} (« ${t.title} ») déplacée en S${t.target_week} (> S19)`
      ).toBeLessThanOrEqual(CERT_PHASES.DCA.examWeek);
    }

    const dcaExam = res.updatedTasks.find((t) => t.id === 'W19-C2');
    expect(dcaExam?.target_week).toBe(19);
    assertAllWeekCapsRespected(res.updatedTasks);
  });

  it('conserve le guidage Udemy Docker pour les leçons et le guide d examen pour W19-C2, sans onglet DCA vide', () => {
    const tasks = buildUnifiedTasks(plan, interviews);
    for (const id of ['W14-C6', 'W16-C2', 'W17-C2']) {
      const task = tasks.find((t) => t.id === id);
      expect(task, `Tâche ${id} absente`).toBeDefined();
      const guide = getTaskActionGuide(task!);
      expect(guide.primaryButton.tab).toBe('courses');
      expect(guide.primaryButton.externalUrl).toMatch(/udemy\.com/i);
      expect(guide.secondaryButton?.tab).toBe('courses');
      expect(guide.secondaryButton?.courseKey).toBe('docker');
    }

    const examTask = tasks.find((t) => t.id === 'W19-C2');
    expect(examTask).toBeDefined();
    const examGuide = getTaskActionGuide(examTask!);
    expect(examGuide.primaryButton.tab).toBe('planning');
    expect(examGuide.primaryButton.externalUrl).toBeTruthy();

    // Aucun onglet DCA vide dans Cours > Certifications : redirection vers Cours > Udemy
    const resolved = resolveTarget({ tab: 'certifications', certCode: 'DCA', label: 'Docker DCA' });
    expect(resolved.dest).toBe('cours');
    expect(resolved.coursSection).toBe('UDEMY');
  });

  it('gère low_mock_score DCA en S18 et exam_failure DCA en S19 sous tous les plafonds sans déplacer CLF ni dbt', () => {
    const initial = buildUnifiedTasks(plan, interviews);

    const lowMock = reschedulePlanning(initial, plan, baseSettings, {
      type: 'low_mock_score',
      week: 18,
      certCode: 'DCA',
      scorePct: 72,
    });
    expect(lowMock.updatedTasks.find((t) => t.id === 'W07-C5')?.target_week).toBe(7);
    expect(lowMock.updatedTasks.find((t) => t.id === 'W12-C4')?.target_week).toBe(12);
    expect(lowMock.updatedTasks.find((t) => t.id === 'W19-C2')?.target_week).toBe(20);
    expect(lowMock.updatedExamDates.DCA).toBe('2027-04-23');
    assertAllWeekCapsRespected(lowMock.updatedTasks);

    const failure = reschedulePlanning(initial, plan, baseSettings, {
      type: 'exam_failure',
      week: 19,
      certCode: 'DCA',
      rawScore: 60,
      failedDateIso: baseSettings.exam_dates.DCA,
    });
    expect(failure.updatedTasks.find((t) => t.id === 'W07-C5')?.target_week).toBe(7);
    expect(failure.updatedTasks.find((t) => t.id === 'W12-C4')?.target_week).toBe(12);
    expect(failure.updatedTasks.find((t) => t.id === 'W19-C2')?.target_week).toBe(21);
    expect(failure.updatedExamDates.DCA).toBe('2027-04-30');
    assertAllWeekCapsRespected(failure.updatedTasks);
  });

  it('calcule la progression et la préparation DCA sans inventer de seuil Mirantis', () => {
    const tasks = buildUnifiedTasks(plan, interviews);
    const prog = computeAllCertificationsProgress(catalogue, {}, tasks);
    expect(prog.certifications.DCA).toBeDefined();
    expect(prog.certifications.DCA.certCode).toBe('DCA');
    expect(prog.certifications.DCA.combinedWeightedPercent).toBe(0);
    expect(prog.certifications.DCA.tasksTotalCount).toBeGreaterThan(0);

    const readiness = evaluateCertificationReadiness('DCA', [], DEFAULT_READINESS_RULES);
    expect(readiness.certCode).toBe('DCA');
    expect(readiness.isReady).toBe(false);
    expect(readiness.ruleExplanation).toMatch(/Mirantis/i);
  });

  it('applique la migration v14 sur une base v13 sans DCA tout en préservant les dates personnalisées et reste compatible avec les anciennes sauvegardes', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prep-cdi-d32-'));
    const dbPath = path.join(tmpDir, 'v13.sqlite');
    try {
      // 1. Créer une base complète puis la ramener artificiellement en v13 sans exam_dates.DCA
      const seedStore = new LocalSqliteStore(dbPath);
      seedStore.close();

      const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite') as {
        DatabaseSync: new (filePath: string) => {
          prepare: (sql: string) => {
            get: (...args: unknown[]) => unknown;
            run: (...args: unknown[]) => unknown;
          };
          close: () => void;
        };
      };
      const raw = new DatabaseSync(dbPath);
      const row = raw
        .prepare('SELECT value_json FROM settings WHERE key = ?')
        .get('app_settings') as { value_json: string };
      const parsed = JSON.parse(row.value_json) as Record<string, unknown>;
      parsed.exam_dates = {
        'CLF-C02': '2027-01-29',
        DBT: '2027-03-05',
        'DEA-C01': '',
      };
      raw
        .prepare('UPDATE settings SET value_json = ? WHERE key = ?')
        .run(JSON.stringify(parsed), 'app_settings');
      raw.prepare('DELETE FROM schema_migrations WHERE version = 14').run();
      raw.close();

      // 2. Réouvrir : la migration v14 doit s exécuter, ajouter DCA et conserver les dates existantes
      const migratedStore = new LocalSqliteStore(dbPath);
      const migratedSettings = migratedStore.getSettings();
      expect(migratedSettings.exam_dates.DCA).toBe('2027-04-16');
      expect(migratedSettings.exam_dates['CLF-C02']).toBe('2027-01-29');
      expect(migratedSettings.exam_dates.DBT).toBe('2027-03-05');

      // 3. Compatibilité d une sauvegarde exportée sans exam_dates.DCA
      const backup = migratedStore.exportBackup();
      const legacyBackup = JSON.parse(JSON.stringify(backup));
      delete legacyBackup.data.settings.exam_dates.DCA;
      const validation = validateBackupPayload(legacyBackup);
      expect(validation.valid).toBe(true);

      migratedStore.importBackup(legacyBackup);
      const restoredSettings = migratedStore.getSettings();
      expect(restoredSettings.exam_dates.DCA).toBe('2027-04-16');
      expect(restoredSettings.exam_dates['CLF-C02']).toBe('2027-01-29');
      migratedStore.close();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
