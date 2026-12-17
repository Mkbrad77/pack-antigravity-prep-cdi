import { describe, expect, it } from 'vitest';
import planningHebdo from '../../data/planning_hebdo.json';
import planningEntretiens from '../../data/planning_entretiens.json';
import resources from '../../data/snowflake_dbt_resources.json';
import { PlanningEntretiensData, PlanningHebdoData, SnowflakeDbtResourcesData } from '../../src/domain/types';
import { budgetMinutes, buildUnifiedTasks, getWeekMaxMinutes } from '../../src/domain/rescheduler';
import { getTaskActionGuide } from '../../src/domain/taskNavigation';

const plan = planningHebdo as unknown as PlanningHebdoData;
const tasks = buildUnifiedTasks(plan, planningEntretiens as unknown as PlanningEntretiensData);
const hub = resources as unknown as SnowflakeDbtResourcesData;

const weekLoad = (week: number, coreOnly = false) =>
  tasks
    .filter((t) => t.original_week === week && (!coreOnly || t.priority === 'core'))
    .reduce((sum, t) => sum + budgetMinutes(t), 0);

describe('Quickstarts Snowflake toutes les deux semaines (D-34)', () => {
  it('prévoit un Quickstart obligatoire chaque semaine paire de S2 à S26, aucun les semaines impaires', () => {
    for (let week = 1; week <= 26; week += 1) {
      const qs = tasks.filter((t) => t.original_week === week && t.priority === 'core' && /quickstart/i.test(t.type) && !/signup/.test(t.url || ''));
      if (week % 2 === 0) expect(qs.length, `S${week}`).toBeGreaterThan(0);
      else expect(qs.length, `S${week}`).toBe(0);
    }
  });

  it("démarre en S2 avec l'essai standard 30 jours et les guides Notebooks et UDF", () => {
    const s2 = tasks.filter((t) => t.original_week === 2 && /quickstart/i.test(t.type)).map((t) => t.url);
    expect(s2).toEqual([
      'https://quickstarts.snowflake.com/guide/getting_started_with_snowflake_notebooks/index.html',
      'https://quickstarts.snowflake.com/guide/getting_started_with_user_defined_sql_functions/index.html',
    ]);
  });

  it('respecte le plafond de chaque semaine (D-34 : 5 h en S1, 13 à 15 h, 7 h aux fêtes, 35 h en semaine école, 16 h après le contrat)', () => {
    const settings = { max_weekly_minutes: 840, holiday_weekly_minutes: 420 };
    for (const w of plan.weeks) {
      const cap = getWeekMaxMinutes(w.week, plan, settings).maxMinutes;
      expect(weekLoad(w.week), `S${w.week}`).toBeLessThanOrEqual(cap);
    }
  });

  it('ne laisse aucun identifiant de tâche en double', () => {
    const ids = tasks.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('indique le bon compte Snowflake dans le guide selon la semaine', () => {
    const qs = (week: number) => tasks.find((t) => t.original_week === week && /quickstart/i.test(t.type) && t.url && !/signup/.test(t.url))!;
    const step = (week: number) => getTaskActionGuide(qs(week)).steps[1];
    expect(step(2)).toContain('essai Snowflake standard 30 jours');
    expect(step(6)).toContain('120 jours');
    expect(step(20)).toContain('120 jours');
    expect(step(22)).toContain('Cortex Code');
    expect(step(26)).toContain('2e essai Snowflake standard');
  });

  it('aligne les semaines de la page Snowflake sur le planning', () => {
    const byUrl = new Map<string, number>();
    const norm = (u: string) => u.split('?')[0].split('#')[0].replace(/\/$/, '');
    for (const t of tasks) if (t.url) byUrl.set(norm(t.url), t.original_week);
    for (const qs of [...hub.dbt_snowflake_quickstarts, ...hub.snowflake_ml_quickstarts, ...hub.dbt_certification_resources]) {
      const week = byUrl.get(norm(qs.url));
      if (week !== undefined) expect(qs.recommended_week, qs.id).toBe(week);
    }
    for (const trial of hub.free_trials) {
      expect(trial.recommended_week).toBeGreaterThan(0);
      expect(trial.activation_advice.length).toBeGreaterThan(0);
    }
    expect(hub.free_trials.map((t) => t.recommended_week)).toEqual([2, 4, 21, 25]);
  });
});
