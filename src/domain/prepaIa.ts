import { reviewFlashcardSM2, ReviewGrade } from './spacedRepetition';
import { Flashcard } from './types';

/**
 * Prépa IA (D-28) : fiches de cours, flashcards, QCM, oraux, cas pratiques, projets,
 * discours et entretien blanc, en 13 jours. Contenu : content/entretiens/prepa_ia.json.
 */

export interface PrepaDay {
  n: number;
  t: string;
  s: string;
  /** Projet personnel relié au jour. */
  p: string;
}

export interface PrepaFiche {
  id: string;
  day: number;
  t: string;
  obj: string;
  how: string[];
  ex: string;
  voc: Array<[string, string]>;
  fx: Array<[string, string]>;
  plus: string;
  moins: string;
  use: string;
  cmp: Array<[string, string]>;
  itw: string[];
  oral: string;
  lien: string;
  src: Array<[string, string]>;
  ana: string;
  cas: [string, string];
}

export interface PrepaCard {
  id: string;
  day: number;
  f: string;
  b: string;
  /** Question tirée d'un test technique en ligne. */
  test?: boolean;
}

export interface PrepaQcm {
  id: string;
  day: number;
  q: string;
  o: string[];
  a: number;
  x: string;
  test?: boolean;
}

export interface PrepaOral {
  id: string;
  day: number;
  q: string;
  pts: string[];
  m: string;
}

export interface PrepaCase {
  id: string;
  day: number;
  t: string;
  /** Type de cas (Code, Conception, Diagnostic...). */
  k: string;
  s: string;
  code?: string;
  steps: Array<[string, string, string]>;
}

export interface PrepaProject {
  id: string;
  t: string;
  intro: string;
  fields: Array<[string, string]>;
  pitch: string;
  values: Record<string, string>;
}

export interface PrepaSpeechBlock {
  t: string;
  d: string;
  pts: string[];
}

export interface PrepaIaContent {
  meta: { title: string; note: string };
  days: PrepaDay[];
  fiches: PrepaFiche[];
  cards: PrepaCard[];
  qcm: PrepaQcm[];
  oral: PrepaOral[];
  cases: PrepaCase[];
  projects: PrepaProject[];
  speech: PrepaSpeechBlock[];
  pitch_ids: string[];
}

/** Progression d'une carte (algorithme SM-2 de l'appli). */
export interface CardProgress {
  repetitions: number;
  interval_days: number;
  ease_factor: number;
  due_date: string;
  last_reviewed_at: string | null;
  lapses?: number;
  /** Jour de la première révision : sert à limiter les nouvelles cartes par jour (D-29). */
  introduced_on?: string;
}

export interface ItemProgress {
  /** Fiche lue. */
  read?: boolean;
  /** Carte suivie en répétition espacée. */
  srs?: CardProgress;
  /** Carte modifiée par Auren. */
  edit?: { f?: string; b?: string };
  /** QCM : dernière réponse et nombre d'erreurs. */
  answer?: number;
  correct?: boolean;
  misses?: number;
  /** Oral : brouillon de réponse, points cochés, note sur 5. */
  draft?: string;
  checked?: number[];
  score?: number;
  /** Cas pratique : étapes dévoilées. */
  revealed?: number;
  /** Projet : valeurs des champs. */
  values?: Record<string, string>;
  at?: string;
}

export type PrepaProgressMap = Record<string, ItemProgress>;

export function dayOfItem(content: PrepaIaContent, itemId: string): number | null {
  const all = [...content.fiches, ...content.cards, ...content.qcm, ...content.oral, ...content.cases];
  return all.find((x) => x.id === itemId)?.day ?? null;
}

/** Un jour est commencé dès qu'une fiche est lue ou qu'un QCM, un oral ou un cas a été travaillé. */
export function isDayStarted(content: PrepaIaContent, progress: PrepaProgressMap, day: number): boolean {
  const ids = [
    ...content.fiches.filter((x) => x.day === day).map((x) => x.id),
    ...content.qcm.filter((x) => x.day === day).map((x) => x.id),
    ...content.oral.filter((x) => x.day === day).map((x) => x.id),
    ...content.cases.filter((x) => x.day === day).map((x) => x.id),
  ];
  return ids.some((id) => {
    const p = progress[id];
    return Boolean(p && (p.read || p.answer !== undefined || p.score !== undefined || (p.revealed ?? 0) > 0));
  });
}

/** Recto et verso affichés : la version modifiée par Auren quand elle existe. */
export function cardText(card: PrepaCard, progress: PrepaProgressMap): { f: string; b: string } {
  const e = progress[card.id]?.edit;
  return { f: e?.f?.trim() ? e.f : card.f, b: e?.b?.trim() ? e.b : card.b };
}

/** Nouvelles cartes par jour (D-29 : 5 minutes de flashcards par jour sur le téléphone). */
export const PREPA_NEW_CARDS_PER_DAY = 8;

/**
 * Cartes à revoir aujourd'hui : cartes dues déjà suivies, puis nouvelles cartes des jours commencés.
 * Les nouvelles cartes sont limitées à newLimit par jour : celles déjà introduites aujourd'hui sont décomptées.
 */
export function getPrepaDueCards(
  content: PrepaIaContent,
  progress: PrepaProgressMap,
  todayIso: string,
  newLimit = PREPA_NEW_CARDS_PER_DAY
): { due: PrepaCard[]; fresh: PrepaCard[]; introducedToday: number } {
  const startedDays = new Set(content.days.map((d) => d.n).filter((n) => isDayStarted(content, progress, n)));
  const due = content.cards
    .filter((c) => progress[c.id]?.srs && progress[c.id]!.srs!.due_date <= todayIso)
    .sort((a, b) => progress[a.id]!.srs!.due_date.localeCompare(progress[b.id]!.srs!.due_date) || a.day - b.day);
  const introducedToday = content.cards.filter((c) => progress[c.id]?.srs?.introduced_on === todayIso).length;
  const remaining = Math.max(0, newLimit - introducedToday);
  const fresh = content.cards.filter((c) => !progress[c.id]?.srs && startedDays.has(c.day)).slice(0, remaining);
  return { due, fresh, introducedToday };
}

/** Révision SM-2 d'une carte de la Prépa IA (même algorithme que la révision espacée de l'appli). */
export function reviewPrepaCard(current: CardProgress | undefined, grade: ReviewGrade, todayIso: string): CardProgress {
  const base: Flashcard = {
    id: 'prepa',
    topic_id: 'prepa_ia',
    cert_code: 'INTERVIEW',
    front: '',
    back: '',
    provenance: 'officielle',
    source_url: '',
    repetitions: current?.repetitions ?? 0,
    interval_days: current?.interval_days ?? 0,
    ease_factor: current?.ease_factor ?? 2.5,
    due_date: current?.due_date ?? todayIso,
    last_reviewed_at: current?.last_reviewed_at ?? null,
    is_demo: 0,
    created_at: todayIso,
  };
  const next = reviewFlashcardSM2(base, grade, todayIso);
  return {
    repetitions: next.repetitions,
    interval_days: next.interval_days,
    ease_factor: next.ease_factor,
    due_date: next.due_date,
    last_reviewed_at: next.last_reviewed_at,
    lapses: (current?.lapses ?? 0) + (grade < 3 ? 1 : 0),
    introduced_on: current?.introduced_on ?? (current ? current.last_reviewed_at ?? todayIso : todayIso),
  };
}

export interface DayStats {
  fiches: { done: number; total: number };
  qcm: { done: number; correct: number; total: number };
  oral: { done: number; total: number };
  cases: { done: number; total: number };
  cards: { seen: number; total: number };
}

export function computeDayStats(content: PrepaIaContent, progress: PrepaProgressMap, day: number): DayStats {
  const of = <T extends { day: number; id: string }>(list: T[]) => list.filter((x) => x.day === day);
  const fiches = of(content.fiches);
  const qcm = of(content.qcm);
  const oral = of(content.oral);
  const cases = of(content.cases);
  const cards = of(content.cards);
  return {
    fiches: { done: fiches.filter((x) => progress[x.id]?.read).length, total: fiches.length },
    qcm: {
      done: qcm.filter((x) => progress[x.id]?.answer !== undefined).length,
      correct: qcm.filter((x) => progress[x.id]?.correct).length,
      total: qcm.length,
    },
    oral: { done: oral.filter((x) => progress[x.id]?.score !== undefined).length, total: oral.length },
    cases: {
      done: cases.filter((x) => (progress[x.id]?.revealed ?? 0) >= x.steps.length).length,
      total: cases.length,
    },
    cards: { seen: cards.filter((x) => progress[x.id]?.srs).length, total: cards.length },
  };
}

/**
 * Points faibles : QCM dont la dernière réponse est fausse, cartes oubliées au moins deux fois et pas
 * encore consolidées (intervalle de moins de 14 jours), oraux notés 3 ou moins. Un point sort de la
 * liste dès qu'il est maîtrisé (D-29).
 */
export function collectWeakPoints(content: PrepaIaContent, progress: PrepaProgressMap) {
  return {
    qcm: content.qcm.filter((q) => progress[q.id]?.correct === false),
    cards: content.cards.filter((c) => {
      const s = progress[c.id]?.srs;
      return Boolean(s && (s.lapses ?? 0) >= 2 && s.interval_days < 14);
    }),
    oral: content.oral.filter((o) => progress[o.id]?.score !== undefined && progress[o.id]!.score! <= 3),
  };
}

/**
 * Questions de l'entretien blanc (D-29). Version complète : présentation de 2 minutes, deux projets,
 * une question technique par jour de cours (jours 1 à 4 et 6 à 12), question de fin, puis jusqu'à
 * deux oraux mal notés. Version courte (days) : présentation et une question par jour demandé,
 * en commençant par les oraux mal notés.
 */
export function buildMockSequence(content: PrepaIaContent, progress: PrepaProgressMap, days?: number[]): PrepaOral[] {
  const byId = (id: string) => content.oral.find((o) => o.id === id);
  const weak = new Set(collectWeakPoints(content, progress).oral.map((o) => o.id));
  const pickForDay = (d: number) => {
    const pool = content.oral.filter((o) => o.day === d && !content.pitch_ids.includes(o.id));
    return pool.find((o) => weak.has(o.id)) || pool.find((o) => progress[o.id]?.score === undefined) || pool[0];
  };
  const intro = byId('o13_0');
  if (days && days.length) {
    return [intro, ...days.map(pickForDay)].filter(Boolean) as PrepaOral[];
  }
  const projects = ['o4_3', 'o2_3'].map(byId);
  const technical = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12].map(pickForDay);
  const closing = byId('o13_1');
  const chosen = new Set([intro, ...projects, ...technical, closing].filter(Boolean).map((o) => o!.id));
  const extraWeak = content.oral.filter((o) => weak.has(o.id) && !chosen.has(o.id)).slice(0, 2);
  return [intro, ...projects, ...technical, closing, ...extraWeak].filter(Boolean) as PrepaOral[];
}
