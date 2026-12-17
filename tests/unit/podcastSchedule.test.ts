import { describe, expect, it } from 'vitest';
import catalog from '../../data/podcasts_catalog.json';
import { PodcastEpisode } from '../../src/domain/types';
import {
  episodeListenGoal,
  extractEpisodeIds,
  LISTEN_GOAL,
  getTodayListening,
  parseScheduleDays,
  summarizeTaskListening,
  weekdayIndex,
} from '../../src/domain/podcastSchedule';

const episodes = (catalog as unknown as { episodes: PodcastEpisode[] }).episodes.map((e) => ({ ...e, listen_count: 0 }));

describe('programme d\'écoute des podcasts', () => {
  it('lit les jours et numéros d\'écoute du catalogue (D-36 : calés sur les leçons Merico)', () => {
    const ep = episodes.find((e) => e.id === 'CLF-AUDIO-03')!;
    // Responsabilité partagée : Merico la traite en S5, 1re écoute en S5 et rappel à 1.5x en S7.
    expect(parseScheduleDays(ep).map((p) => [p.week, p.day, p.listen])).toEqual([
      [5, 1, 1],
      [5, 4, 2],
      [6, 1, 3],
      [7, 2, 4],
    ]);
  });

  it('place la veille d\'examen le jeudi et suit l\'objectif de chaque épisode (4, ou 3 pour 02 et 12)', () => {
    const p12 = parseScheduleDays(episodes.find((e) => e.id === 'CLF-AUDIO-12')!);
    expect(p12.map((p) => [p.week, p.day, p.listen, p.label])).toEqual([
      [6, 3, 1, ''],
      [6, 6, 2, ''],
      [7, 3, 3, "veille d'examen"],
    ]);
    expect(p12.every((p) => !p.bonus)).toBe(true);
    expect(episodeListenGoal(episodes.find((e) => e.id === 'CLF-AUDIO-02'))).toBe(3);
    expect(episodeListenGoal(episodes.find((e) => e.id === 'CLF-AUDIO-01'))).toBe(LISTEN_GOAL);
    expect(LISTEN_GOAL).toBe(4);
    // Une écoute au-delà de l'objectif reste un rappel bonus.
    const extra = parseScheduleDays({ id: 'X', primary_week: 2, listen_goal: 2, schedule_days: 'Semaine 2 : Lundi (Écoute 1), Mardi (Écoute 2), Jeudi (Écoute 3)' });
    expect(extra.map((p) => p.bonus)).toEqual([false, false, true]);
    // D-27 et D-34 : les épisodes DEA-C01 et dbt sont mis de côté, sans écoute planifiée.
    expect(parseScheduleDays(episodes.find((e) => e.id === 'DEA-AUDIO-16')!)).toEqual([]);
    expect(parseScheduleDays(episodes.find((e) => e.id === 'DBT-AUDIO-05')!)).toEqual([]);
  });

  it('chaque épisode du catalogue (hors DEA-C01 mise de côté) a au moins 3 écoutes prévues', () => {
    for (const ep of episodes.filter((e) => !e.parked)) {
      expect(parseScheduleDays(ep).filter((p) => !p.bonus).length, ep.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('extrait les épisodes cités par une tâche', () => {
    expect(extractEpisodeIds('CLF-AUDIO-01 à CLF-AUDIO-06 (Écoute 1)')).toHaveLength(6);
    expect(extractEpisodeIds('DEA-AUDIO-07, 09 & 10 (Écoute 1)')).toEqual(['DEA-AUDIO-07', 'DEA-AUDIO-09', 'DEA-AUDIO-10']);
    expect(extractEpisodeIds('3 modules dbt Learn + DBT-AUDIO-09 à 12')).toEqual(['DBT-AUDIO-09', 'DBT-AUDIO-10', 'DBT-AUDIO-11', 'DBT-AUDIO-12']);
    expect(extractEpisodeIds('DEA-AUDIO-06 & DEA-AUDIO-08')).toEqual(['DEA-AUDIO-06', 'DEA-AUDIO-08']);
    expect(extractEpisodeIds('leçons 200 à 203 + CLF-AUDIO-12')).toEqual(['CLF-AUDIO-12']);
  });

  it('donne les écoutes du jeudi 17 décembre (S2) et les retards du dimanche', () => {
    expect(weekdayIndex('2026-12-17')).toBe(3);
    expect(getTodayListening(episodes, 1, 0).today).toEqual([]);
    expect(getTodayListening(episodes, 2, 0).today).toEqual([]);
    expect(getTodayListening(episodes, 2, 3).today.map((i) => i.episodeId)).toEqual(['CLF-AUDIO-01']);
    const sun = getTodayListening(episodes, 2, 6);
    expect(sun.today.map((i) => i.episodeId)).toEqual(['CLF-AUDIO-04']);
    expect(sun.overdue.map((i) => `${i.episodeId}#${i.listen}`)).toEqual([
      'CLF-AUDIO-01#1',
      'CLF-AUDIO-04#1',
      'CLF-AUDIO-01#2',
      'CLF-AUDIO-06#1',
    ]);
  });

  it('résume la semaine de la tâche de podcasts de S2 (objectif 4 écoutes)', () => {
    const s = summarizeTaskListening(episodes, 'CLF-AUDIO-01, 04 & 06', 2)!;
    expect(s.episodeIds).toEqual(['CLF-AUDIO-01', 'CLF-AUDIO-04', 'CLF-AUDIO-06']);
    expect(s.weekTotal).toBe(5);
    expect(s.goalTotal).toBe(12);
    expect(s.later.length).toBe(7);
  });
});

describe('programme d\'écoute aligné sur le planning (D-27, D-36)', () => {
  it('écoute 1 de chaque épisode dans la semaine de la tâche qui le cite', async () => {
    const planning = (await import('../../data/planning_hebdo.json')).default as unknown as {
      weeks: Array<{ week: number; tasks: Array<{ type: string; title: string }> }>;
    };
    const firstWeek = new Map<string, number>();
    for (const w of planning.weeks) {
      for (const t of w.tasks) {
        if (t.type === 'podcast') {
          for (const id of extractEpisodeIds(t.title)) if (!firstWeek.has(id)) firstWeek.set(id, w.week);
        }
      }
    }
    for (const ep of episodes.filter((e) => !e.parked)) {
      expect(firstWeek.get(ep.id), ep.id).toBe(ep.primary_week);
      expect(parseScheduleDays(ep)[0].week, ep.id).toBe(ep.primary_week);
    }
  });
});
