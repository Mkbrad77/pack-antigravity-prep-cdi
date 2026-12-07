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

/**
 * Cartes à revoir aujourd'hui : cartes dues déjà suivies, puis nouvelles cartes des jours commencés
 * (au plus newLimit par séance, pour garder des séances de 10 minutes).
 */
export function getPrepaDueCards(
  content: PrepaIaContent,
  progress: PrepaProgressMap,
  todayIso: string,
  newLimit = 15
): { due: PrepaCard[]; fresh: PrepaCard[] } {
  const startedDays = new Set(content.days.map((d) => d.n).filter((n) => isDayStarted(content, progress, n)));
  const due = content.cards
    .filter((c) => progress[c.id]?.srs && progress[c.id]!.srs!.due_date <= todayIso)
    .sort((a, b) => progress[a.id]!.srs!.due_date.localeCompare(progress[b.id]!.srs!.due_date) || a.day - b.day);
  const fresh = content.cards.filter((c) => !progress[c.id]?.srs && startedDays.has(c.day)).slice(0, newLimit);
  return { due, fresh };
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
 * Points faibles pour l'entretien blanc : QCM ratés, cartes oubliées plusieurs fois, oraux notés 3 ou moins.
 */
export function collectWeakPoints(content: PrepaIaContent, progress: PrepaProgressMap) {
  return {
    qcm: content.qcm.filter((q) => (progress[q.id]?.misses ?? 0) > 0 || progress[q.id]?.correct === false),
    cards: content.cards.filter((c) => (progress[c.id]?.srs?.lapses ?? 0) >= 2),
    oral: content.oral.filter((o) => progress[o.id]?.score !== undefined && progress[o.id]!.score! <= 3),
  };
}
