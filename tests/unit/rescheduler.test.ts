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
  max_weekly_minutes: 840,
  holiday_weekly_minutes: 420,
  weekly_cert_budget_default_min: 780,
  weekly_interview_budget_default_min: 60,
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
    eden: 1.4,
    paulo: 1.4,
    fastapi: 1.4,
    bedrock: 1.5,
    consulting: 1.3,
    presentation: 1.2,
  },
  exam_dates: {
    'CLF-C02': '2027-01-22',
    DBT: '',
    DCA: '2027-04-16',
    'DEA-C01': '',
  },
  readiness_rules: DEFAULT_READINESS_RULES,
  last_backup_at: null,
  active_week_override: 1,
  simulated_today: '2026-12-07',
};

describe('Moteur de replanification dynamique (planning D-34 : CLF 22/01, Docker DCA 16/04, dbt et DEA-C01 mises de côté, 26 semaines)', () => {
  const tasks = () => buildUnifiedTasks(planningHebdo, planningEntretiens);
  const capOf = (w: number) => getWeekMaxMinutes(w, planningHebdo, defaultSettings).maxMinutes;
  const lastWeek = planningHebdo.weeks.length;

  it('plafonds par semaine (D-34) : 5 h en S1, 13 à 15 h en semaine normale, 7 h aux fêtes, 35 h en semaine école, 16 h après le contrat', () => {
    expect(lastWeek).toBe(26);
    expect(capOf(1)).toBe(300);
    expect(capOf(2)).toBe(891);
    expect(capOf(7)).toBe(780);
    expect(capOf(3)).toBe(420);
    expect(capOf(4)).toBe(420);
    for (const w of [5, 6, 9, 10]) expect(capOf(w), `S${w}`).toBeGreaterThanOrEqual(2100);
    for (let w = 11; w <= 17; w++) expect(capOf(w), `S${w}`).toBeLessThanOrEqual(900);
    for (let w = 18; w <= 26; w++) expect(capOf(w), `S${w}`).toBeGreaterThanOrEqual(960);
  });

  it("Scénario 1 : séance de pratique ratée en S2 -> reportée sur une semaine qui a la place (les fêtes en dernier recours), sans dépasser aucun plafond", () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'postpone_task',
      taskId: 'W02-I1',
      fromWeek: 2,
    });
    const moved = result.updatedTasks.find((t) => t.id === 'W02-I1')!;
    expect(moved.status).toBe('postponed');
    expect([3, 4]).not.toContain(moved.target_week);
    expect(moved.target_week).toBeGreaterThan(2);
    for (let w = 1; w <= lastWeek; w++) {
      expect(result.weekSummaries[w].totalActiveMinutes, `S${w}`).toBeLessThanOrEqual(capOf(w));
    }
  });

  it('Scénario 2 : semaine 5 (école) entière ratée -> pratique compressée, tâches reportées sans dépasser les plafonds, examens inchangés', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'missed_week',
      week: 5,
      reason: 'Semaine 5 non réalisée pour cause de maladie',
    });
    const practice = result.updatedTasks.find((t) => t.id === 'W05-I1')!;
    expect(practice.effective_est_min).toBeLessThanOrEqual(30);
    const moved = result.changes.filter((c) => c.action === 'postpone');
    expect(moved.length).toBeGreaterThan(0);
    for (const c of moved) expect(c.toWeek).toBeGreaterThan(5);
    expect(result.updatedExamDates['CLF-C02']).toBe('2027-01-22');
    expect(result.updatedExamDates['DCA']).toBe('2027-04-16');
  });

  it("Scénario 3 : fatigue la semaine de l'examen DCA (S19) -> pratique réduite à 20 min de relecture", () => {
    const before = computeWeekLoadSummary(19, tasks(), planningHebdo, defaultSettings).totalActiveMinutes;
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'exam_week_fatigue',
      week: 19,
    });
    const w19i1 = result.updatedTasks.find((t) => t.id === 'W19-I1')!;
    expect(w19i1.status).toBe('compressed');
    expect(w19i1.effective_est_min).toBe(20);
    expect(result.weekSummaries[19].totalActiveMinutes).toBeLessThan(before);
  });

  it('Scénario 4 : score blanc Docker DCA < 80 % en S18 -> examen DCA +7 jours (23/04, S20)', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'low_mock_score',
      week: 18,
      certCode: 'DCA',
      scorePct: 72,
    });
    expect(result.updatedExamDates['DCA']).toBe('2027-04-23');
    expect(result.updatedExamDates['CLF-C02']).toBe('2027-01-22');
    const exam = result.updatedTasks.find((t) => t.type === 'certification' && t.cert_code === 'DCA')!;
    expect(exam.target_week).toBe(20);
  });

  it("Scénario 5 : échec à l'examen CLF du 22/01 -> repassage à J+14 (05/02, S9)", () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'exam_failure',
      week: 7,
      certCode: 'CLF-C02',
      rawScore: 650,
      failedDateIso: '2027-01-22',
    });
    expect(result.updatedExamDates['CLF-C02']).toBe('2027-02-05');
    const exam = result.updatedTasks.find((t) => t.type === 'certification' && t.cert_code === 'CLF-C02')!;
    expect(exam.target_week).toBe(9);
  });

  it('Scénario 6 : score blanc CLF < 80 % en S6 -> examen CLF +7 jours (29/01, S8), DCA inchangé', () => {
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
      type: 'low_mock_score',
      week: 6,
      certCode: 'CLF-C02',
      scorePct: 70,
    });
    expect(result.updatedExamDates['CLF-C02']).toBe('2027-01-29');
    expect(result.updatedExamDates['DCA']).toBe('2027-04-16');
    expect(result.updatedTasks.find((t) => t.type === 'certification' && t.cert_code === 'CLF-C02')!.target_week).toBe(8);
  });

  it('Scénario 7 : semaine de Noël (S3, 7 h) -> déjà sous le plafond, rien à supprimer', () => {
    const before = computeWeekLoadSummary(3, tasks(), planningHebdo, defaultSettings);
    expect(before.maxMinutes).toBe(420);
    expect(before.totalActiveMinutes).toBeLessThanOrEqual(420);
    const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, { type: 'enforce_light_week', week: 3 });
    expect(result.changes).toHaveLength(0);
    expect(result.weekSummaries[3].totalActiveMinutes).toBe(before.totalActiveMinutes);
  });

  it('Scénario 8 : DEA-C01 et dbt mises de côté -> un score blanc ne change rien au planning', () => {
    for (const certCode of ['DEA-C01', 'DBT'] as const) {
      const result = reschedulePlanning(tasks(), planningHebdo, defaultSettings, {
        type: 'low_mock_score',
        week: 15,
        certCode,
        scorePct: 70,
      });
      expect(result.changes, certCode).toHaveLength(0);
      expect(result.updatedExamDates).toEqual(defaultSettings.exam_dates);
      expect(result.explanationFr.join(' ')).toContain('mise de côté');
    }
  });
});
