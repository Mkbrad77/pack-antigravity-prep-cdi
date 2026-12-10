import type { InterviewCourseCategory, TaskNavigationTarget } from './taskNavigation';

/**
 * Compétences suivies dans la matrice (D-33) : chaque compétence ouvre un vrai endroit de
 * l'appli pour s'entraîner. Les compétences hors planning (D-28 : pas de Spark, de Kafka ni de
 * concurrence Python au programme) restent visibles mais sont signalées comme telles.
 */

export type CompetencyPractice =
  | { kind: 'python'; category: string }
  | { kind: 'sql' }
  | { kind: 'course'; category: InterviewCourseCategory }
  | { kind: 'prepa' }
  | { kind: 'simulator' };

export interface CompetencyDef {
  id: string;
  domain: 'DE' | 'AIE' | 'COMMON';
  name: string;
  description: string;
  practice: CompetencyPractice;
  /** Compétence non travaillée dans le planning actuel (D-28). */
  outOfPlan?: boolean;
}

export const ALL_COMPETENCIES: CompetencyDef[] = [
  // Data Engineering
  {
    id: 'sql_analytics',
    domain: 'DE',
    name: 'SQL analytique et fonctions de fenêtrage',
    description: 'Maîtrise de ROW_NUMBER, RANK, LAG/LEAD, agrégation glissante et anti-joins.',
    practice: { kind: 'sql' },
  },
  {
    id: 'sql_modeling',
    domain: 'DE',
    name: 'Modélisation dimensionnelle et Kimball',
    description: 'Tables de faits, dimensions à variation lente (SCD Type 1/2), schémas en étoile.',
    practice: { kind: 'course', category: 'de' },
  },
  {
    id: 'python_pandas_polars',
    domain: 'DE',
    name: 'Manipulation de données Python (Pandas & Polars)',
    description: 'Transformations vectorisées, groupby, gestion des types et de la mémoire.',
    practice: { kind: 'python', category: 'data_processing' },
  },
  {
    id: 'python_distributed',
    domain: 'DE',
    name: 'Calcul distribué et Spark',
    description: 'Partitionnement, limitation des shuffles, jointures broadcast.',
    practice: { kind: 'course', category: 'de' },
    outOfPlan: true,
  },
  {
    id: 'de_lakehouse',
    domain: 'DE',
    name: 'Architecture Lakehouse & Formats ouverts',
    description: 'Apache Iceberg, Delta Lake, Parquet, ACID transactions sur S3.',
    practice: { kind: 'course', category: 'de' },
  },
  {
    id: 'de_dbt',
    domain: 'DE',
    name: 'Transformations dbt & Tests de données',
    description: 'Modèles ref(), sources, tests génériques, tests singuliers et snapshots.',
    practice: { kind: 'course', category: 'de' },
    // D-34 : certification dbt mise de côté.
    outOfPlan: true,
  },
  {
    id: 'de_streaming',
    domain: 'DE',
    name: 'Ingestion en continu & Streaming (Kafka, Kinesis)',
    description: 'Sémantiques de livraison (at-least-once, exactly-once), fenêtrage temporel.',
    practice: { kind: 'course', category: 'de' },
    outOfPlan: true,
  },
  {
    id: 'de_data_quality',
    domain: 'DE',
    name: 'Data Quality & Circuit Breakers',
    description: 'Détection d\'anomalies en amont, circuit breakers, fraîcheur des données.',
    practice: { kind: 'python', category: 'data_quality' },
  },
  {
    id: 'de_cloud_aws',
    domain: 'DE',
    name: 'Services Cloud AWS Data (S3, Glue, Athena, Redshift)',
    description: 'Architecture serveur, IAM, KMS, optimisation des requêtes Athena/Redshift.',
    practice: { kind: 'course', category: 'de' },
  },

  // AI Engineering & LLM
  {
    id: 'aie_rag',
    domain: 'AIE',
    name: 'Architecture RAG & Vector Search',
    description: 'Chunking adapté, recherche hybride (BM25 + Dense), reranking et récupération.',
    practice: { kind: 'course', category: 'aie' },
  },
  {
    id: 'aie_embeddings',
    domain: 'AIE',
    name: 'Modèles d\'embeddings et similarité sémantique',
    description: 'Cosine similarity, dimensionnalité, index HNSW et compromis précision/latence.',
    practice: { kind: 'python', category: 'ml_metrics' },
  },
  {
    id: 'aie_finetuning',
    domain: 'AIE',
    name: 'Fine-tuning & Adaptation de modèles (LoRA, QLoRA)',
    description: 'PEFT, adaptation par bas rang, quantification 4-bit, instruction tuning.',
    practice: { kind: 'prepa' },
  },
  {
    id: 'aie_serving',
    domain: 'AIE',
    name: 'Servabilité et inférence LLM (vLLM, PagedAttention)',
    description: 'KV Cache, continuous batching, quantisation FP8/AWQ, latence TTFT vs TPS.',
    practice: { kind: 'prepa' },
  },
  {
    id: 'aie_evaluation',
    domain: 'AIE',
    name: 'Évaluation des LLM (RAGAS, hallucinations)',
    description: 'Fidélité, pertinence de la réponse, métriques sémantiques sans vérité terrain.',
    practice: { kind: 'prepa' },
  },
  {
    id: 'aie_guardrails',
    domain: 'AIE',
    name: 'Sécurité des LLM et guardrails',
    description: 'Protection contre l\'injection de prompt, filtrage PII et contrôle des sorties.',
    practice: { kind: 'prepa' },
  },
  {
    id: 'aie_agents',
    domain: 'AIE',
    name: 'Agents autonomes & Function Calling (ReAct)',
    description: 'Boucle raisonnement-action, appel d\'outils JSON et gestion d\'état.',
    practice: { kind: 'prepa' },
  },

  // Fondamentaux & Software Engineering
  {
    id: 'python_algo_data',
    domain: 'COMMON',
    name: 'Algorithmique & Structures de données Python',
    description: 'Complexité O(N), hash maps, tas (heap), deux pointeurs, parcours de graphes.',
    practice: { kind: 'python', category: 'algo_data' },
  },
  {
    id: 'python_concurrency',
    domain: 'COMMON',
    name: 'Concurrence & Asynchronisme (asyncio, threads)',
    description: 'Event loop, coroutines, thread pool pour I/O bound vs multi-process pour CPU.',
    practice: { kind: 'python', category: 'concurrency' },
    outOfPlan: true,
  },
  {
    id: 'software_engineering',
    domain: 'COMMON',
    name: 'Pratiques Software Engineering (Tests, CI/CD, Git)',
    description: 'Tests unitaires, fixtures, typage strict, Clean Architecture et observabilité.',
    practice: { kind: 'course', category: 'fiches_software' },
  },
  {
    id: 'system_design_architecture',
    domain: 'COMMON',
    name: 'System Design et conception d\'architecture Data/AI',
    description: 'Dimensionnement, arbitrages batch vs streaming, haute disponibilité, SLA, coûts et gouvernance.',
    practice: { kind: 'simulator' },
  },
];

/** Cible de navigation du bouton « S'entraîner ». */
export function competencyPracticeTarget(
  comp: CompetencyDef,
  pythonExercises: Array<{ id: string; category: string }>
): TaskNavigationTarget {
  const p = comp.practice;
  const label = `S'entraîner : ${comp.name}`;
  switch (p.kind) {
    case 'python':
      return {
        tab: 'interviews',
        interviewSubTab: 'python',
        interviewExerciseIds: pythonExercises.filter((e) => e.category === p.category).map((e) => e.id),
        label,
      };
    case 'sql':
      return { tab: 'interviews', interviewSubTab: 'sql', label };
    case 'course':
      return { tab: 'interviews', interviewSubTab: 'courses', interviewCategory: p.category, label };
    case 'prepa':
      return { tab: 'interviews', interviewSubTab: 'prepa', prepaMode: 'apercu', prepaDay: 0, label };
    case 'simulator':
    default:
      return { tab: 'interviews', interviewSubTab: 'simulator', label };
  }
}
