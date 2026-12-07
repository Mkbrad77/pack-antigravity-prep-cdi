import { describe, expect, it } from 'vitest';
import planningHebdo from '../../data/planning_hebdo.json';
import planningEntretiens from '../../data/planning_entretiens.json';
import catalogueJson from '../../data/catalogue_formations.json';
import podcastsJson from '../../data/podcasts_catalog.json';
import { CatalogueData, CourseKey, PlanningEntretiensData, PlanningHebdoData, PodcastEpisode } from '../../src/domain/types';
import { buildUnifiedTasks, getWeekMaxMinutes } from '../../src/domain/rescheduler';
import { CERT_PHASES, CONTRACT_END_WEEK, DEFAULT_EXAM_DATES, SCHOOL_WEEKS, TOTAL_WEEKS } from '../../src/domain/phases';
import { computeItemEstimatedMinutes, getItemIndicesForLectureRange } from '../../src/domain/progression';
import { getTaskActionGuide } from '../../src/domain/taskNavigation';

const plan = planningHebdo as unknown as PlanningHebdoData;
const interviews = planningEntretiens as unknown as PlanningEntretiensData;
const catalogue = catalogueJson as unknown as CatalogueData;
const tasks = buildUnifiedTasks(plan, interviews);
const course = (k: CourseKey) => catalogue.udemy_courses.find((c) => c.key === k)!;
const lectures = (k: CourseKey) => course(k).items.filter((i) => typeof i.n === 'number').map((i) => i.n as number);
const settings = { max_weekly_minutes: 660, holiday_weekly_minutes: 360 };

/** Nombre de tâches qui couvrent chaque leçon d'un cours. */
function coverage(k: CourseKey) {
  const seen = new Map<number, number>();
  for (const t of tasks) {
    if (t.course_key !== k || t.first_lecture === undefined || t.last_lecture === undefined) continue;
    for (let n = t.first_lecture; n <= t.last_lecture; n++) seen.set(n, (seen.get(n) || 0) + 1);
  }
  return seen;
}

describe('Planning D-27 : remise à zéro, 26 semaines du 7 décembre 2026 au 6 juin 2027', () => {
  it('compte 26 semaines consécutives à partir du lundi 7 décembre 2026', () => {
    expect(plan.weeks).toHaveLength(TOTAL_WEEKS);
    expect(plan.weeks[0].start).toBe('2026-12-07');
    expect(plan.weeks[TOTAL_WEEKS - 1].end).toBe('2027-06-06');
    expect(interviews.weeks.map((w) => w.start)).toEqual(plan.weeks.map((w) => w.start));
  });

  it('place les examens CLF-C02 (vendredi 22/01, S7), dbt (vendredi 26/02, S12) et Docker DCA, sans DEA-C01', () => {
    expect(DEFAULT_EXAM_DATES).toEqual({ 'CLF-C02': '2027-01-22', DBT: '2027-02-26', DCA: '2027-04-16', 'DEA-C01': '' });
    const exams = tasks.filter((t) => t.type === 'certification');
    expect(exams.map((t) => `${t.cert_code ?? 'DCA'}:S${t.original_week}`)).toEqual(['CLF-C02:S7', 'DBT:S12', 'DCA:S19']);
    expect(CERT_PHASES['CLF-C02'].examWeek).toBe(7);
    expect(CERT_PHASES.DBT.examWeek).toBe(12);
    const dca = plan.metadata!.exams!.find((e) => e.code === 'DCA')!;
    expect(dca.target_date).toBe('2027-04-16');
    expect(exams[2].title).toContain('16 avril 2027');
    expect(exams[2].recommended_day).toBe('Vendredi 16 avril');
    expect(tasks.filter((t) => t.cert_code === 'DEA-C01' || t.course_key === 'maarek' || t.course_key === 'nikolai')).toEqual([]);
  });

  it('repart de zéro : aucune leçon cochée dans le catalogue', () => {
    for (const c of catalogue.udemy_courses) expect(c.items.filter((i) => i.done), c.key).toEqual([]);
    expect(course('maarek').parked).toBe(true);
    expect(course('nikolai').parked).toBe(true);
  });

  it('couvre chaque leçon des cours planifiés exactement une fois', () => {
    const full: CourseKey[] = ['merico', 'llm', 'docker', 'n8n', 'cahier', 'datascience', 'liora'];
    for (const k of full) {
      const seen = coverage(k);
      for (const n of lectures(k).filter((x) => k !== 'merico' || x <= 203)) {
        expect(seen.get(n), `${k} leçon ${n}`).toBe(1);
      }
    }
    expect(lectures('llm')).toHaveLength(210);
    expect(lectures('liora')).toHaveLength(68);
  });

  it('finit CLF-C02 et dbt avant leurs examens, le reste avant le vendredi 4 juin 2027', () => {
    const lastWeekOf = (k: CourseKey) => Math.max(...tasks.filter((t) => t.course_key === k).map((t) => t.original_week));
    expect(lastWeekOf('merico')).toBeLessThanOrEqual(7);
    expect(lastWeekOf('toth')).toBeLessThan(12);
    expect(lastWeekOf('weigel')).toBeLessThanOrEqual(12);
    for (const k of ['llm', 'docker', 'n8n', 'cahier', 'datascience', 'liora'] as CourseKey[]) {
      expect(lastWeekOf(k), k).toBeLessThanOrEqual(TOTAL_WEEKS);
    }
    // LLM Engineering (priorité 1 des nouveaux cours) est fini avant la fin du contrat (Udemy gratuit).
    expect(lastWeekOf('llm')).toBeLessThanOrEqual(CONTRACT_END_WEEK);
    // L'examen DCA suit la fin du cours Docker.
    expect(lastWeekOf('docker')).toBeLessThan(19);
  });

  it("suit l'ordre du cours LLM Engineering jour par jour", () => {
    const llm = tasks.filter((t) => t.course_key === 'llm').sort((a, b) => a.original_week - b.original_week || a.first_lecture! - b.first_lecture!);
    const dayStarts = new Set<number>();
    let prev = '';
    for (const it of course('llm').items) {
      const key = `${it.course_week}-${it.course_day}`;
      if (key !== prev) dayStarts.add(it.n as number);
      prev = key;
    }
    let expected = 1;
    for (const t of llm) {
      expect(t.first_lecture, t.id).toBe(expected);
      expect(dayStarts.has(t.first_lecture!), t.id).toBe(true);
      expect(t.title, t.id).toMatch(/semaine \d+, jour \d+/);
      expected = t.last_lecture! + 1;
    }
    expect(expected).toBe(211);
  });

  it('calcule les minutes des nouveaux cours à partir du catalogue (vidéo x coefficient / vitesse, plus quiz et exercices)', () => {
    const m = catalogue.meta;
    for (const t of tasks.filter((x) => x.course_key && ['llm', 'docker', 'n8n', 'cahier', 'datascience', 'liora'].includes(x.course_key))) {
      const c = course(t.course_key!);
      const idx = new Set(getItemIndicesForLectureRange(c, t.first_lecture!, t.last_lecture!));
      const est = c.items
        .filter((i) => idx.has(i.i))
        .reduce((a, i) => a + computeItemEstimatedMinutes(i, c.key, m.time_factors, m.quiz_minutes, m.exercise_minutes, m.playback_speed?.[c.key] ?? 1), 0);
      expect(Math.abs(t.initial_est_min - est), t.id).toBeLessThanOrEqual(6);
    }
  });

  it('garde chaque semaine sous son plafond : 11 h, 6 h aux fêtes, 35 h en semaine école, 20 h après le contrat (25 h au plus)', () => {
    for (const w of plan.weeks) {
      const cap = getWeekMaxMinutes(w.week, plan, settings).maxMinutes;
      const total = tasks.filter((t) => t.original_week === w.week).reduce((a, t) => a + t.initial_est_min, 0);
      expect(total, `S${w.week}`).toBeLessThanOrEqual(cap);
      expect(total, `S${w.week}`).toBeLessThanOrEqual(w.week_kind === 'post_contract' ? 1500 : cap);
      if (w.week <= CONTRACT_END_WEEK && !SCHOOL_WEEKS.includes(w.week)) expect(cap, `S${w.week}`).toBeLessThanOrEqual(720);
    }
    expect([3, 4].map((w) => getWeekMaxMinutes(w, plan, settings).maxMinutes)).toEqual([360, 360]);
  });

  it('consacre la moitié des semaines école aux sprints Liora et finit les sprints avant la fin du contrat', () => {
    const lioraMin = (w: number) => tasks.filter((t) => t.original_week === w && t.course_key === 'liora').reduce((a, t) => a + t.initial_est_min, 0);
    for (const w of SCHOOL_WEEKS) {
      expect(lioraMin(w), `S${w}`).toBeGreaterThanOrEqual(1000);
      expect(lioraMin(w), `S${w}`).toBeLessThanOrEqual(1100);
    }
    const total = tasks.filter((t) => t.course_key === 'liora').reduce((a, t) => a + t.initial_est_min, 0);
    expect(total).toBe(5280);
    expect(Math.max(...tasks.filter((t) => t.course_key === 'liora').map((t) => t.original_week))).toBeLessThanOrEqual(CONTRACT_END_WEEK);
    const guide = getTaskActionGuide(tasks.find((t) => t.course_key === 'liora')!);
    expect(guide.primaryButton.coursesSubTab).toBe('liora');
  });

  it("garde les entretiens (2 698 min depuis D-29), sans séance à Noël ni les semaines d'examen CLF et dbt", () => {
    const total = interviews.weeks.reduce((a, w) => a + w.tasks.reduce((b, t) => b + t.est_min, 0), 0);
    expect(total).toBe(2698);
    for (const w of [3, 4, 7, 12]) expect(interviews.weeks.find((x) => x.week === w)!.tasks, `S${w}`).toEqual([]);
    for (const w of interviews.weeks) for (const t of w.tasks) expect(t.id.startsWith(`W${String(w.week).padStart(2, '0')}-I`), t.id).toBe(true);
  });

  it('met les 16 podcasts DEA-C01 de côté et cale ceux de CLF et dbt avant leurs examens', () => {
    const eps = (podcastsJson as unknown as { episodes: PodcastEpisode[] }).episodes;
    for (const ep of eps.filter((e) => e.cert_code === 'DEA-C01')) {
      expect(ep.parked, ep.id).toBe(true);
      expect(ep.primary_week, ep.id).toBe(0);
    }
    for (const ep of eps.filter((e) => e.cert_code === 'CLF-C02')) expect(Math.max(...ep.review_weeks), ep.id).toBeLessThanOrEqual(7);
    for (const ep of eps.filter((e) => e.cert_code === 'DBT')) {
      expect(ep.primary_week, ep.id).toBeGreaterThanOrEqual(7);
      expect(Math.max(...ep.review_weeks), ep.id).toBeLessThanOrEqual(12);
    }
  });

  it('donne un guide Udemy avec le lien du cours pour les nouveaux cours', () => {
    const t = tasks.find((x) => x.course_key === 'docker')!;
    const g = getTaskActionGuide(t);
    expect(g.primaryButton.externalUrl).toBe('https://devoteamlearning.udemy.com/course/docker-certified-associate/');
    expect(g.secondaryButton?.courseKey).toBe('docker');
    expect(g.steps.join(' ')).toContain('cochées automatiquement');
  });
});
