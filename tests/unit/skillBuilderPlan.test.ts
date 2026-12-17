import { describe, expect, it } from 'vitest';
import planningHebdo from '../../data/planning_hebdo.json';
import planningEntretiens from '../../data/planning_entretiens.json';
import { PlanningEntretiensData, PlanningHebdoData } from '../../src/domain/types';
import { buildUnifiedTasks, getWeekMaxMinutes } from '../../src/domain/rescheduler';
import { getTaskActionGuide } from '../../src/domain/taskNavigation';

const tasks = buildUnifiedTasks(
  planningHebdo as unknown as PlanningHebdoData,
  planningEntretiens as unknown as PlanningEntretiensData
);

describe('formations AWS Skill Builder du planning', () => {
  it('place les revues officielles CLF-C02 (français) aux semaines validées, aucune revue DEA-C01 (mise de côté)', () => {
    const sb = tasks.filter((t) => t.skillbuilder && t.priority === 'core');
    const where = (name: string) => sb.filter((t) => t.skillbuilder!.items.some((i) => i.name.startsWith(name))).map((t) => `${t.cert_code}:S${t.original_week}`);
    // D-34 : chaque revue suit toujours les leçons du cours Merico qui couvrent le domaine.
    expect(where('Domain 1 Review')).toEqual(['CLF-C02:S2']);
    expect(where('Domain 2 Review')).toEqual(['CLF-C02:S5']);
    expect(where('Domain 3 Review')).toEqual(['CLF-C02:S5']);
    expect(where('Domain 4 Review')).toEqual(['CLF-C02:S5']);
    expect(tasks.filter((t) => t.cert_code === 'DEA-C01')).toEqual([]);
    for (const t of sb.filter((x) => x.type === 'skill_builder')) {
      expect(t.url).toBe('https://skillbuilder.aws/');
      expect(t.skillbuilder!.language).toBe(t.cert_code === 'CLF-C02' ? 'Français' : 'English');
    }
  });

  it('donne un guide avec le lien général, la page, les filtres et les titres exacts', () => {
    const d3 = tasks.find((t) => t.skillbuilder?.items.some((i) => i.name.startsWith('Domain 3 Review: AWS Certified Cloud Practitioner')))!;
    const g = getTaskActionGuide(d3);
    expect(g.primaryButton.externalUrl).toBe('https://skillbuilder.aws/');
    expect(g.steps.join(' ')).toContain('Gratuit');
    expect(g.steps.join(' ')).toContain('AWS Certified Cloud Practitioner (CLF-C02)');
    expect(d3.skillbuilder!.items.map((i) => i.name)).toEqual([
      'Domain 3 Review: AWS Certified Cloud Practitioner (CLF-C02 - Français)',
    ]);
  });

  it('les revues CLF-C02 sont toutes faites avant la semaine de l\'examen (S7)', () => {
    const clf = tasks.filter((t) => t.type === 'skill_builder' && t.cert_code === 'CLF-C02');
    expect(clf.length).toBe(4);
    for (const t of clf) expect(t.original_week, t.id).toBeLessThan(7);
  });

  it('aucune semaine ne dépasse son plafond (D-34 : 5 h en S1, 13 à 15 h, 7 h aux fêtes, 35 h en semaine école, 16 h après le contrat)', () => {
    const interview = new Map<number, number>();
    for (const w of (planningEntretiens as unknown as PlanningEntretiensData).weeks) {
      interview.set(w.week, w.tasks.reduce((a, t) => a + (t.est_min || 0), 0));
    }
    for (const w of (planningHebdo as unknown as PlanningHebdoData).weeks) {
      // D-36 : les écoutes de podcasts sont comptées à part, hors budget.
      const cert = w.tasks.reduce((a, t) => a + (t.type === 'podcast' ? 0 : t.est_min), 0);
      const cap = getWeekMaxMinutes(w.week, planningHebdo as unknown as PlanningHebdoData, { max_weekly_minutes: 660, holiday_weekly_minutes: 360 }).maxMinutes;
      expect(cert + (interview.get(w.week) || 0), `S${w.week}`).toBeLessThanOrEqual(cap);
    }
  });
});
