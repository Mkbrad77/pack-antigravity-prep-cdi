import { InterviewQuestionItem } from './types';

/**
 * Sélection des questions du simulateur d'entretien (D-33) : rôle visé puis niveau choisi.
 * S'il n'y a pas assez de questions au niveau demandé, le niveau voisin complète la série.
 */

export type SimulatorRole = 'DE' | 'AIE';
export type SimulatorSeniority = 'Junior' | 'Intermédiaire' | 'Senior';

const SENIORITY_KEY: Record<SimulatorSeniority, string> = {
  Junior: 'junior',
  Intermédiaire: 'intermediaire',
  Senior: 'senior',
};

/** Niveaux voisins, dans l'ordre où ils complètent une série trop courte. */
const NEIGHBOURS: Record<SimulatorSeniority, SimulatorSeniority[]> = {
  Junior: ['Intermédiaire', 'Senior'],
  Intermédiaire: ['Junior', 'Senior'],
  Senior: ['Intermédiaire', 'Junior'],
};

export function questionMatchesRole(q: InterviewQuestionItem, role: SimulatorRole): boolean {
  // D-29 : les questions MLE (ML Engineer) et DS (Data Science) rejoignent le parcours AI Engineer.
  if (role === 'DE') return q.role === 'DE' || q.role === 'COMMON';
  return q.role === 'AIE' || q.role === 'MLE' || q.role === 'DS' || q.role === 'COMMON';
}

function seniorityOf(q: InterviewQuestionItem): string {
  return (q.seniority || '').toLowerCase();
}

function shuffle<T>(list: T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface SimulatorSelection {
  questions: InterviewQuestionItem[];
  /** Niveaux voisins utilisés pour compléter la série (vide si le niveau demandé suffit). */
  completedWith: SimulatorSeniority[];
}

export function selectSimulatorQuestions(
  all: InterviewQuestionItem[],
  role: SimulatorRole,
  seniority: SimulatorSeniority,
  count: number,
  rand: () => number = Math.random
): SimulatorSelection {
  const pool = all.filter((q) => questionMatchesRole(q, role));
  const picked = shuffle(
    pool.filter((q) => seniorityOf(q) === SENIORITY_KEY[seniority]),
    rand
  ).slice(0, count);
  const completedWith: SimulatorSeniority[] = [];
  for (const level of NEIGHBOURS[seniority]) {
    if (picked.length >= count) break;
    const extra = shuffle(
      pool.filter((q) => seniorityOf(q) === SENIORITY_KEY[level] && !picked.includes(q)),
      rand
    ).slice(0, count - picked.length);
    if (extra.length) {
      picked.push(...extra);
      completedWith.push(level);
    }
  }
  return { questions: picked, completedWith };
}

/** Rôles du simulateur, alignés sur le planning (D-28 à D-33 : Snowflake et dbt, sans Spark ni Kafka). */
export const SIMULATOR_ROLE_SUMMARY: Record<SimulatorRole, string> = {
  DE: 'SQL avancé, pipelines ELT, Snowflake (micro-partitions, coûts), dbt (modèles incrémentaux, tests, snapshots), modélisation Kimball, médaillon, orchestration et observabilité.',
  AIE: 'LLM et prompting, RAG, fine-tuning, agents, MLOps, évaluation et industrialisation des modèles.',
};

/** Sujets de l'étude de cas finale du simulateur. */
export const SIMULATOR_CASE_STUDY: Record<SimulatorRole, string> = {
  DE: "Concevoir un pipeline ELT batch quotidien : les commandes et les clients de trois sources (une base PostgreSQL, des fichiers CSV déposés sur S3 et une API de paiements) arrivent dans Snowflake, puis sont transformés avec dbt en couches bronze, silver et gold. Définir le chargement (COPY INTO ou Snowpipe), les modèles incrémentaux et les snapshots, les tests et contrats de données, l'orchestration avec reprise sans doublon, les alertes de fraîcheur et la maîtrise des coûts (taille des entrepôts, auto-suspend).",
  AIE: "Concevoir une architecture RAG multi-documents pour 100 000 contrats PDF d'entreprise. Définir la stratégie de chunking, le modèle d'embeddings, le reranking et le pipeline d'évaluation des hallucinations.",
};
