import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  AppSettings,
  PlanningEntretiensData,
  PlanningHebdoData,
} from '../../src/domain/types';
import {
  buildUnifiedTasks,
  computeWeekLoadSummary,
  getWeekMaxMinutes,
  reschedulePlanning,
} from '../../src/domain/rescheduler';
import { DEFAULT_READINESS_RULES } from '../../src/domain/readiness';

const rootDir = process.cwd();
const planningHebdo: PlanningHebdoData = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'data', 'planning_hebdo.json'), 'utf-8')
);
const planningEntretiens: PlanningEntretiensData = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'data', 'planning_entretiens.json'), 'utf-8')
);

const defaultSettings: AppSettings = {
  max_weekly_minutes: 660,
  holiday_weekly_minutes: 360,
  weekly_cert_budget_default_min: 480,
  weekly_interview_budget_default_min: 120,
  compression_factor: 0.5,
  min_compressed_minutes: 15,
  max_compressed_minutes: 30,
  time_factors: {
    merico: 1.15,
    maarek: 1.4,
    nikolai: 1.3,
    toth: 1.4,
    weigel: 1.2,
    llm: 1.4,
    docker: 1.3,
    n8n: 1.4,
    cahier: 1.15,
    datascience: 1.3,
    liora: 1,
  },
  exam_dates: {
    'CLF-C02': '2027-01-22',
    DBT: '2027-02-26',
    DCA: '2027-04-16',
    'DEA-C01': '',
  },
  readiness_rules: DEFAULT_READINESS_RULES,
  last_backup_at: null,
  active_week_override: 1,
  simulated_today: '2026-12-07',
};

describe('Moteur de replanification dynamique (planning D-27 : CLF 22/01, dbt 26/02, DEA-C01 mise de côté, 26 semaines)', () => {
  const tasks = () => buildUnifiedTasks(planningHebdo, planningEntretiens);
  const capOf = (w: number) => getWeekMaxMinutes(w, planningHebdo, defaultSettings).maxMinutes;
  const lastWeek = planningHebdo.weeks.length;

  it('plafonds par type de semaine : 11 h (12 h en S1 et S2, 11 h 30 en S11 et S13), 6 h aux fêtes, 35 h en semaine école Liora (36 h en S5), 20 h après le contrat', () => {
    expect(lastWeek).toBe(26);
    expect(capOf(1)).toBe(720);
    expect(capOf(2)).toBe(720);
    expect(capOf(11)).toBe(690);
    expect(capOf(13)).toBe(690);
    expect(capOf(7)).toBe(660);
    expect(capOf(3)).toBe(360);
    expect(capOf(4)).toBe(360);
    expect(capOf(5)).toBe(2160);
    expect(capOf(6)).toBe(2100);
    expect(capOf(10)).toBe(2100);
    expect(capOf(17)).toBe(660);
    expect(capOf(18)).toBe(1200);
    expect(capOf(26)).toBe(1200);
  });

  it('Scénario 1 : séance d\'entretien ratée en S2 -> reportée sur la première semaine normale qui a la place (les fêtes en dernier recours), sans dépasser aucun plafond', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'postpone_task',
      taskId: 'W02-I1',
      fromWeek: 2,
    });
    const moved = result.updatedTasks.find((t) => t.id === 'W02-I1')!;
    expect(moved.status).toBe('postponed');
    // D-29 : S3 et S4 (fêtes) ne servent qu'en dernier recours.
    expect([3, 4]).not.toContain(moved.target_week);
    expect(moved.target_week).toBeGreaterThan(2);
    expect(result.changes).toHaveLength(1);
    for (let w = 1; w <= lastWeek; w++) {
      expect(result.weekSummaries[w].totalActiveMinutes, `S${w}`).toBeLessThanOrEqual(capOf(w));
    }
  });

  it('Scénario 2 : semaine 5 (école) entière ratée -> entretiens compressés, tâches reportées sans dépasser les plafonds', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'missed_week',
      week: 5,
      reason: 'Semaine 5 non réalisée pour cause de maladie',
    });
    const interview = result.updatedTasks.find((t) => t.id === 'W05-I1')!;
    expect(interview.status).toBe('compressed');
    expect(interview.effective_est_min).toBeLessThanOrEqual(30);
    const moved = result.changes.filter((c) => c.action === 'postpone');
    expect(moved.length).toBeGreaterThan(0);
    for (const c of moved) expect(c.toWeek).toBeGreaterThan(5);
    for (let w = 1; w <= lastWeek; w++) {
      expect(result.weekSummaries[w].totalActiveMinutes, `S${w}`).toBeLessThanOrEqual(capOf(w));
    }
    expect(result.updatedExamDates['CLF-C02']).toBe('2027-01-22');
    expect(result.updatedExamDates['DBT']).toBe('2027-02-26');
  });

  it('Scénario 3 : fatigue la semaine avant l\'examen dbt (S11) -> entretiens réduits à 20 min de relecture', () => {
    const before = computeWeekLoadSummary(11, tasks(), planningHebdo, defaultSettings).totalActiveMinutes;
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'exam_week_fatigue',
      week: 11,
    });
    const w11i1 = result.updatedTasks.find((t) => t.id === 'W11-I1')!;
    expect(w11i1.status).toBe('compressed');
    expect(w11i1.effective_est_min).toBe(20);
    expect(result.weekSummaries[11].totalActiveMinutes).toBeLessThan(before);
  });

  it('Scénario 4 : score blanc dbt < 80 % en S10 -> examen dbt +7 jours (05/03, S13) et séance bonus promue', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'low_mock_score',
      week: 10,
      certCode: 'DBT',
      scorePct: 72,
    });
    expect(result.updatedExamDates['DBT']).toBe('2027-03-05');
    expect(result.updatedExamDates['CLF-C02']).toBe('2027-01-22');
    const exam = result.updatedTasks.find((t) => t.type === 'certification' && t.cert_code === 'DBT')!;
    expect(exam.target_week).toBe(13);
    const promoted = result.changes.find((c) => c.action === 'promote');
    expect(promoted).toBeDefined();
    const t = result.updatedTasks.find((x) => x.id === promoted!.taskId)!;
    expect(t.cert_code).toBe('DBT');
    expect(t.priority).toBe('core');
  });

  it('Scénario 5 : échec à l\'examen dbt du 26/02 -> repassage à J+14 (12/03, S14)', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'exam_failure',
      week: 12,
      certCode: 'DBT',
      rawScore: 62,
      failedDateIso: '2027-02-26',
    });
    expect(result.updatedExamDates['DBT']).toBe('2027-03-12');
    const dbtExam = result.updatedTasks.find((t) => t.type === 'certification' && t.cert_code === 'DBT')!;
    expect(dbtExam.target_week).toBe(14);
  });

  it('Scénario 6 : score blanc CLF < 80 % en S6 -> examen CLF +7 jours (29/01, S8), dbt inchangé', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'low_mock_score',
      week: 6,
      certCode: 'CLF-C02',
      scorePct: 70,
    });
    expect(result.updatedExamDates['CLF-C02']).toBe('2027-01-29');
    expect(result.updatedExamDates['DBT']).toBe('2027-02-26');
    expect(result.updatedTasks.find((t) => t.type === 'certification' && t.cert_code === 'CLF-C02')!.target_week).toBe(8);
  });

  it('Scénario 7 : semaine de Noël (S3, 6 h) -> déjà sous le plafond, rien à supprimer', () => {
    const before = computeWeekLoadSummary(3, tasks(), planningHebdo, defaultSettings);
    expect(before.maxMinutes).toBe(360);
    expect(before.totalActiveMinutes).toBeLessThanOrEqual(360);
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, { type: 'enforce_light_week', week: 3 });
    expect(result.changes).toHaveLength(0);
    expect(result.weekSummaries[3].totalActiveMinutes).toBe(before.totalActiveMinutes);
  });

  it('Scénario 8 : DEA-C01 mise de côté -> un score blanc DEA ne change rien au planning', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'low_mock_score',
      week: 15,
      certCode: 'DEA-C01',
      scorePct: 70,
    });
    expect(result.changes).toHaveLength(0);
    expect(result.updatedExamDates).toEqual(defaultSettings.exam_dates);
    expect(result.explanationFr.join(' ')).toContain('mise de côté');
  });
});
