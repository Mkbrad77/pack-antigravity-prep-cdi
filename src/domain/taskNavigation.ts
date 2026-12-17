import { CertCode, CourseKey, UnifiedTask } from './types';

export type CertSubTab = 'synthese' | 'chapitres' | 'fiches' | 'banque' | 'examen';
export type InterviewCourseCategory =
  | 'python'
  | 'sql'
  | 'de'
  | 'aie'
  | 'fiches_ml'
  | 'fiches_software';
export type InterviewSubTabId =
  | 'courses'
  | 'prepa'
  | 'sql'
  | 'python'
  | 'simulator'
  | 'competencies';

/** Mode d'ouverture de la Prépa IA (D-28). */
export type PrepaIaMode = 'apercu' | 'fiches' | 'cartes' | 'qcm' | 'oral' | 'cas' | 'revision' | 'projets' | 'discours' | 'blanc';

export type AppNavTab =
  | 'dashboard'
  | 'planning'
  | 'courses'
  | 'certifications'
  | 'sessions'
  | 'srs'
  | 'settings'
  | 'interviews';

export interface TaskNavigationTarget {
  tab: AppNavTab;
  label: string;
  externalUrl?: string;
  interviewSubTab?: InterviewSubTabId;
  interviewCategory?: InterviewCourseCategory;
  interviewCourseId?: string;
  interviewSearchQuery?: string;
  interviewExerciseIds?: string[];
  interviewTaskLabel?: string;
  /** Prépa IA (D-28) : jour, mode et éléments à ouvrir, et séance d'origine (D-29). */
  prepaTaskId?: string;
  prepaDay?: number;
  prepaMode?: PrepaIaMode;
  prepaItemIds?: string[];
  courseKey?: CourseKey;
  coursesSubTab?: 'udemy' | 'snowflake_dbt' | 'podcasts' | 'liora';
  podcastCertFilter?: CertCode | 'ALL';
  certCode?: CertCode;
  certSubTab?: CertSubTab;
}

export interface TaskActionGuide {
  whereLabel: string;
  recommendedDay: string;
  steps: string[];
  exercisesBadgeList?: Array<{ id: string; title: string; type: 'python' | 'sql' }>;
  primaryButton: TaskNavigationTarget;
  secondaryButton?: TaskNavigationTarget;
  /** Boutons supplémentaires, quand une séance a plus de deux activités (D-29). */
  extraButtons?: TaskNavigationTarget[];
}

interface ExactInterviewTaskPlan {
  recommendedDay: string;
  courseCategory: InterviewCourseCategory;
  courseId: string;
  courseChapterLabel: string;
  practiceType: 'python' | 'sql' | 'simulator';
  exercises?: Array<{ id: string; title: string }>;
  simulatorFocus?: string;
}

/**
 * Plans d'exercices des séances SQL, Python et dbt / Snowflake. Les clés sont les identifiants
 * d'origine (D-27) : depuis D-28, une séance du planning y renvoie par son champ plan_ref.
 */
const EXACT_INTERVIEW_PLANS: Record<string, ExactInterviewTaskPlan> = {
  // === SEMAINE 1 : MODULE 1 PYTHON (CHAPITRES 1.1 À 1.12) ===
  'W01-I1': {
    recommendedDay: 'Mercredi (soir, 20 min)',
    courseCategory: 'python',
    courseId: '01_structures_donnees_big_o',
    courseChapterLabel: 'Module 1 Python (Chap. 1.1 à 1.3)',
    practiceType: 'python',
    exercises: [
      { id: 'py-001', title: 'Déduplication avec préservation d\'ordre' },
      { id: 'py-016', title: 'Nettoyage et normalisation d\'emails (Compréhensions)' },
      { id: 'py-017', title: 'Inversion de dictionnaire par compréhension' },
    ],
  },
  'W01-I2': {
    recommendedDay: 'Samedi (matin, 20 min)',
    courseCategory: 'python',
    courseId: '02_collections_deque_heapq',
    courseChapterLabel: 'Module 1 Python (Chap. 1.4 à 1.6)',
    practiceType: 'python',
    exercises: [
      { id: 'py-011', title: 'Fréquences et Top-K éléments (Counter)' },
      { id: 'py-012', title: 'Regroupement multi-valeurs sans KeyError (defaultdict)' },
      { id: 'py-013', title: 'Buffer circulaire borné en O(1) (collections.deque)' },
    ],
  },
  'W01-I3': {
    recommendedDay: 'Dimanche (matin, 20 min)',
    courseCategory: 'python',
    courseId: '03_generateurs_decorateurs_context_managers',
    courseChapterLabel: 'Module 1 Python (Chap. 1.7 à 1.12)',
    practiceType: 'python',
    exercises: [
      { id: 'py-023', title: 'Découpage de flux en lots / batching (yield)' },
      { id: 'py-035', title: 'Décorateur de chronométrage d\'exécution (@wraps)' },
      { id: 'py-029', title: 'Gestionnaire de contexte de transaction (with / __exit__)' },
    ],
  },

  // === SEMAINE 2 : MODULE 2 SQL AVANCÉ (CHAPITRES 2.1 À 2.5) ===
  'W02-I1': {
    recommendedDay: 'Mercredi (soir, 30 min)',
    courseCategory: 'sql',
    courseId: '01_ordre_execution_jointures_null',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.1 à 2.3)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-004', title: 'Agrégation GROUP BY et filtrage HAVING sur commandes' },
      { id: 'sql-022', title: 'LEFT JOIN avec filtre temporel dans ON vs WHERE' },
      { id: 'sql-025', title: 'Prévention du Fan-out sur jointure 1-N multi-tables' },
    ],
  },
  'W02-I2': {
    recommendedDay: 'Samedi (matin, 30 min)',
    courseCategory: 'sql',
    courseId: '08_ensembles_not_exists_vs_not_in',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.4 et 2.5)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-005', title: 'Clients sans commande : Anti-Join NOT EXISTS vs NOT IN' },
      { id: 'sql-090', title: 'Consolidation multi-sources UNION ALL vs UNION' },
      { id: 'sql-091', title: 'Réconciliation d\'ensembles avec EXCEPT et INTERSECT' },
    ],
  },

  // === SEMAINE 5 : MODULE 2 SQL AVANCÉ (CHAPITRES 2.16 À 2.20) ===
  'W05-I1': {
    recommendedDay: 'Mercredi (soir, 30 min)',
    courseCategory: 'sql',
    courseId: '03_index_btree_covering_index',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.16 et 2.17)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-082', title: 'Réécriture de prédicat non-SARGable sur colonne indexée' },
      { id: 'sql-084', title: 'Optimisation par Index Composite et Covering Index' },
      { id: 'sql-087', title: 'Isolation transactionnelle et détection de conflits' },
    ],
  },

  // === SEMAINE 6 : MODULE 2 SQL AVANCÉ (CHAPITRES 2.6 À 2.8) ===
  'W06-I1': {
    recommendedDay: 'Mercredi (soir, 30 min)',
    courseCategory: 'sql',
    courseId: '05_cte_modulaires_vs_sous_requetes',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.6)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-031', title: 'Pipeline analytique modulaire à CTE chaînées' },
      { id: 'sql-032', title: 'Refactoring de sous-requêtes corrélées en CTE' },
      { id: 'sql-037', title: 'CTE récursive : hiérarchie managériale et niveaux' },
    ],
  },
  'W06-I2': {
    recommendedDay: 'Samedi (matin, 45 min)',
    courseCategory: 'sql',
    courseId: '02_window_functions_frames',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.7)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-040', title: 'Total cumulé (Running Total) par client et par mois' },
      { id: 'sql-041', title: 'Moyenne mobile sur 7 jours (ROWS BETWEEN 6 PRECEDING)' },
      { id: 'sql-044', title: 'Part de revenu produit par catégorie (SUM OVER PARTITION)' },
    ],
  },
  'W06-I3': {
    recommendedDay: 'Dimanche (matin, 45 min)',
    courseCategory: 'sql',
    courseId: '12_idempotence_merge_upsert_incremental',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.8)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-067', title: 'Déduplication idempotente avec ROW_NUMBER() = 1' },
      { id: 'sql-068', title: 'Extraction du dernier statut connu par entité (CDC)' },
      { id: 'sql-075', title: 'Simulation d\'Upsert incrémental sans doublons' },
    ],
  },

  // === SEMAINE 8 : MODULE 2 SQL AVANCÉ (CHAPITRES 2.9 À 2.14) ===
  'W08-I1': {
    recommendedDay: 'Mercredi (soir, 30 min)',
    courseCategory: 'sql',
    courseId: '11_patterns_dedoublonnage_top_n_gaps_islands',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.9)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-045', title: 'Top 3 des produits par catégorie avec DENSE_RANK' },
      { id: 'sql-073', title: 'Segmentation de clients en quartiles avec NTILE(4)' },
    ],
  },
  'W08-I2': {
    recommendedDay: 'Vendredi (soir, 30 min)',
    courseCategory: 'sql',
    courseId: '09_dates_intervalles_cohortes',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.11)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-060', title: 'Variation mensuelle du CA (MoM Growth) avec LAG()' },
      { id: 'sql-066', title: 'Analyse de rétention de cohortes M0, M1, M2' },
      { id: 'sql-076', title: 'Détection de churn et délai moyen entre deux achats (LEAD)' },
    ],
  },
  'W08-I3': {
    recommendedDay: 'Samedi (matin, 30 min)',
    courseCategory: 'sql',
    courseId: '07_grouping_sets_rollup_pivot_case_when',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.12)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-014', title: 'Pivot mensuel des revenus avec SUM(CASE WHEN ...)' },
      { id: 'sql-048', title: 'Taux de conversion par étape d\'entonnoir (Funnel SQL)' },
      { id: 'sql-052', title: 'Sous-totaux multi-dimensionnels et ratios conditionnels' },
    ],
  },
  'W08-I4': {
    recommendedDay: 'Dimanche (matin, 30 min)',
    courseCategory: 'sql',
    courseId: '10_json_semi_structure_flatten',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.14)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-069', title: 'Problème Gaps & Islands : séquences de jours consécutifs' },
      { id: 'sql-071', title: 'Sessionisation d\'événements avec seuil d\'inactivité de 30 min' },
      { id: 'sql-018', title: 'Extraction d\'attributs JSON et agrégation par événement' },
    ],
  },

  // === SEMAINE 9 : MODULE 2 SQL AVANCÉ (CHAPITRES 2.21 À 2.24) ===
  'W09-I1': {
    recommendedDay: 'Mercredi (soir, 40 min)',
    courseCategory: 'sql',
    courseId: '04_columnar_partitionnement_explain',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.21)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-085', title: 'Analyse de plan EXPLAIN : élimination d\'un Full Table Scan' },
      { id: 'sql-086', title: 'Optimisation de jointure lourde : pré-agrégation avant JOIN' },
    ],
  },
  'W09-I2': {
    recommendedDay: 'Samedi (matin, 40 min)',
    courseCategory: 'sql',
    courseId: '04_columnar_partitionnement_explain',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.23)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-093', title: 'Partition Pruning temporel et filtrage sur clés de clustering' },
      { id: 'sql-089', title: 'Réduction du volume scanné en architecture colonnaire' },
    ],
  },
  'W09-I3': {
    recommendedDay: 'Dimanche (matin, 40 min)',
    courseCategory: 'sql',
    courseId: '08_ensembles_not_exists_vs_not_in',
    courseChapterLabel: 'Module 2 SQL (Chap. 2.24)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-080', title: 'Piège du NOT IN en présence de valeurs NULL' },
      { id: 'sql-104', title: 'Différence exacte entre COUNT(*), COUNT(col) et COUNT(DISTINCT)' },
      { id: 'sql-105', title: 'Détection d\'anomalies Z-Score et contrôle qualité SQL' },
    ],
  },

  // === SEMAINE 10 : MODULE 1 PYTHON DATA (CHAPITRES 1.15 À 1.17) ===
  'W10-I1': {
    recommendedDay: 'Mercredi (soir, 40 min)',
    courseCategory: 'python',
    courseId: '12_algorithmique_fenetre_intervalles_dag',
    courseChapterLabel: 'Module 1 Python (Chap. 1.15)',
    practiceType: 'python',
    exercises: [
      { id: 'py-002', title: 'Fusion d\'intervalles temporels qui se chevauchent' },
      { id: 'py-009', title: 'Détection de cycle dans un graphe de dépendance (DAG dbt/Airflow)' },
      { id: 'py-010', title: 'Tri topologique d\'un DAG de tâches (Algorithme de Kahn)' },
    ],
  },

  // === SEMAINE 11 : MODULE 1 PYTHON DATA (CHAPITRES 1.19 ET 1.20) ===
  'W11-I1': {
    recommendedDay: 'Mercredi (soir, 60 min)',
    courseCategory: 'python',
    courseId: '04_typage_pydantic_contrats',
    courseChapterLabel: 'Module 1 Python (Chap. 1.19)',
    practiceType: 'python',
    exercises: [
      { id: 'py-056', title: 'Validateur de contrat d\'événement et routage Dead-Letter Queue' },
      { id: 'py-057', title: 'Normalisation et coercition de types sur payloads JSON sales' },
      { id: 'py-070', title: 'Validation de schéma imbriqué avec règles métier strictes' },
    ],
  },

  // === SEMAINE 13 : MODULE 1 PYTHON DATA (CHAPITRES 1.21 ET 1.22) ===
  'W13-I1': {
    recommendedDay: 'Mercredi (soir, 60 min)',
    courseCategory: 'python',
    courseId: '13_bilan_live_coding_python_data_ai',
    courseChapterLabel: 'Module 1 Python (Chap. 1.21)',
    practiceType: 'python',
    exercises: [
      { id: 'py-065', title: 'Décorateur @retry avec Exponential Backoff et Jitter' },
      { id: 'py-066', title: 'Circuit Breaker pour protéger une API externe fragile' },
      { id: 'py-069', title: 'Formateur de logs structurés JSON avec contexte d\'exécution' },
    ],
  },

  // === SEMAINE 14 : PYTHON DATA (1.23, 1.25) + MODULE 3 SYSTEM DESIGN (3.1) ===
  'W14-I1': {
    recommendedDay: 'Mercredi (soir, 45 min)',
    courseCategory: 'python',
    courseId: '07_pandas_polars_vectorisation',
    courseChapterLabel: 'Module 1 Python (Chap. 1.23)',
    practiceType: 'python',
    exercises: [
      { id: 'py-041', title: 'Agrégation vectorisée et nettoyage sans boucle iterrows' },
      { id: 'py-044', title: 'Jointure analytique et imputation de valeurs manquantes par groupe' },
      { id: 'py-045', title: 'Calcul de métriques glissantes et débruitage de séries' },
    ],
  },
  'W14-I2': {
    recommendedDay: 'Samedi (matin, 45 min)',
    courseCategory: 'python',
    courseId: '08_pytest_fixtures_mocking',
    courseChapterLabel: 'Module 1 Python (Chap. 1.25)',
    practiceType: 'python',
    exercises: [
      { id: 'py-055', title: 'Assertion d\'égalité de tables de données avec tolérance flottante' },
      { id: 'py-059', title: 'Tests unitaires avec assertions personnalisées et rapport d\'erreurs' },
      { id: 'py-068', title: 'Vérificateur de contrat de schéma et tests paramétrés' },
    ],
  },

  // === SEMAINE 15 : MODULE 3 SYSTEM DESIGN & MODÉLISATION (CHAPITRES 3.2 À 3.5) ===
  'W15-I1': {
    recommendedDay: 'Mercredi (soir, 30 min)',
    courseCategory: 'de',
    courseId: '3_2_modelisation_kimball_star_schema',
    courseChapterLabel: 'Module 3 Data Engineering (Chap. 3.2)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-096', title: 'Modélisation et requête sur Schéma en Étoile (Faits & Dimensions)' },
      { id: 'sql-052', title: 'Agrégation multi-axes sur dimensions conformes' },
    ],
  },
  'W15-I2': {
    recommendedDay: 'Vendredi (soir, 30 min)',
    courseCategory: 'de',
    courseId: '3_11_dbt_en_production',
    courseChapterLabel: 'Module 3 Data Engineering (Chap. 3.3)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-101', title: 'Jointure Point-in-Time sur Dimension SCD Type 2 (valid_from / valid_to)' },
      { id: 'sql-075', title: 'Construction d\'un modèle incrémental idempotent' },
    ],
  },
  'W15-I3': {
    recommendedDay: 'Samedi (matin, 30 min)',
    courseCategory: 'de',
    courseId: '3_8_data_quality_circuit_breakers',
    courseChapterLabel: 'Module 3 Data Engineering (Chap. 3.4)',
    practiceType: 'simulator',
    simulatorFocus: 'Architecture Médaillon (Bronze, Silver, Gold), Contrats de données et Circuit Breakers',
  },

  // === SEMAINE 17 : MODULE 3 IDEMPOTENCE & SYSTEM DESIGN 1 (CHAPITRES 3.11 ET 3.13) ===
  'W17-I1': {
    recommendedDay: 'Mercredi (soir, 60 min)',
    courseCategory: 'de',
    courseId: '3_17_idempotence_pipelines',
    courseChapterLabel: 'Module 3 Data Engineering (Chap. 3.11)',
    practiceType: 'simulator',
    simulatorFocus: 'Idempotence absolue, Backfill historique et gestion des Late-Arriving Data',
  },

  // === D-29 : SÉANCES DATA ENGINEERING DE FIN DE PARCOURS (S23 À S26, PROCHES DE SNOWFLAKE ET DBT) ===
  'W14-I3': {
    recommendedDay: 'Dimanche (matin, 40 min)',
    courseCategory: 'de',
    courseId: '3_1_etl_vs_elt',
    courseChapterLabel: 'Module 3 Data Engineering (Chap. 3.1)',
    practiceType: 'simulator',
    simulatorFocus:
      "explique à voix haute OLTP contre OLAP, le stockage en lignes contre en colonnes, puis comment Snowflake range les données en micro-partitions et élague celles qui ne servent pas à une requête (pruning). Termine par ETL contre ELT avec dbt.",
  },
  'W15-I4': {
    recommendedDay: 'Samedi (matin, 40 min)',
    courseCategory: 'de',
    courseId: '3_6_lakehouse_formats_ouverts',
    courseChapterLabel: 'Module 3 Data Engineering (Chap. 3.5)',
    practiceType: 'simulator',
    simulatorFocus:
      "compare Parquet, Avro, Iceberg et Delta Lake (colonnes ou lignes, transactions, time travel, évolution de schéma, compaction), puis explique ce qu'apporte une table Iceberg gérée par Snowflake.",
  },
  'D29-ORCH': {
    recommendedDay: 'Mercredi (soir, 40 min)',
    courseCategory: 'de',
    courseId: '3_18_orchestration_reprise_panne',
    courseChapterLabel: 'Module 3 Data Engineering (Chap. 3.10)',
    practiceType: 'simulator',
    simulatorFocus:
      "dessine un DAG ingestion > modèles dbt > tests > publication, avec dépendances, retries avec backoff, SLA, alertes et reprise idempotente après une panne. Situe Airflow, MWAA (Airflow géré par AWS), Step Functions et les jobs dbt.",
  },
  'D29-ELT': {
    recommendedDay: 'Samedi (matin, 45 min)',
    courseCategory: 'de',
    courseId: '3_11_dbt_en_production',
    courseChapterLabel: 'Module 3 Data Engineering (Chap. 3.3, dbt en production), puis cas de conception',
    practiceType: 'simulator',
    simulatorFocus:
      "en 45 minutes chronométrées, conçois un pipeline ELT batch : sources, chargement dans Snowflake (COPY INTO ou Snowpipe), couches médaillon avec dbt, modèles incrémentaux, tests et contrats de données, orchestration, surveillance et maîtrise des coûts (taille des entrepôts, auto-suspend).",
  },

  // === SEMAINE 23 : MODULE 6 SOFTWARE ENGINEERING & SIMULATION 1 ===
  'W23-I2': {
    recommendedDay: 'Samedi (matin, 40 min)',
    courseCategory: 'sql',
    courseId: '02_window_functions_frames',
    courseChapterLabel: 'Simulation Live Coding n°1 (SQL + Python)',
    practiceType: 'sql',
    exercises: [
      { id: 'sql-045', title: '[Chrono 15 min] Top-N par catégorie avec DENSE_RANK' },
      { id: 'sql-069', title: '[Chrono 15 min] Détection de séquences (Gaps & Islands)' },
    ],
  },

  // === SEMAINE 25 : SPRINT FINAL LIVE CODING & FASTAPI ===
  'W25-I2': {
    recommendedDay: 'Samedi (matin, 90 min)',
    courseCategory: 'python',
    courseId: '10_fastapi_production_serving',
    courseChapterLabel: 'Module 1 Python (Chap. 1.24 à 1.27 : FastAPI & Debugging)',
    practiceType: 'python',
    exercises: [
      { id: 'py-066', title: 'Simulation d\'endpoint FastAPI avec validation de payload Pydantic' },
      { id: 'py-056', title: 'Logger contextuel avec identifiant de corrélation (Correlation ID)' },
      { id: 'py-036', title: 'Décorateur de relance avec backoff exponentiel (@retry)' },
    ],
  },
};

function getRecommendedDayForTask(task: UnifiedTask): string {
  if (task.recommended_day) return task.recommended_day;
  const id = task.id.toUpperCase();
  const planKey = (task.plan_ref || task.id).toUpperCase();
  if (task.category === 'interview' && EXACT_INTERVIEW_PLANS[planKey]) {
    return EXACT_INTERVIEW_PLANS[planKey].recommendedDay;
  }
  if (task.category === 'certification') {
    if (task.priority === 'bonus') {
      return 'Optionnel (Dimanche si avance)';
    }
    if (id.endsWith('-C1')) return 'Lundi (soir)';
    if (id.endsWith('-C2')) return 'Mardi (soir)';
    if (id.endsWith('-C3')) return 'Jeudi (soir)';
    if (id.endsWith('-C4')) return 'Vendredi (soir) ou Samedi (matin)';
    if (id.endsWith('-C5')) return 'Samedi (après-midi)';
    return 'En semaine (Lundi à Vendredi)';
  } else {
    if (task.priority === 'bonus') {
      return 'Optionnel (Dimanche si avance)';
    }
    if (id.endsWith('-I1')) return 'Mercredi (soir)';
    if (id.endsWith('-I2')) return 'Samedi (matin)';
    if (id.endsWith('-I3')) return 'Dimanche (matin)';
    if (id.endsWith('-I4')) return 'Dimanche (après-midi)';
    return 'Week-end (Samedi / Dimanche)';
  }
}

export function getTaskActionGuide(task: UnifiedTask): TaskActionGuide {
  const idUpper = task.id.toUpperCase();
  const recommendedDay = getRecommendedDayForTask(task);
  const titleLower = task.title.toLowerCase();

  // =========================================================================
  // 1. TÂCHES PRÉPARATION AUX ENTRETIENS TECHNIQUES (AVEC PLAN EXACT PAR ID)
  // =========================================================================
  if (task.category === 'interview') {
    if (task.practice) return getPracticeGuide(task, recommendedDay);
    if (task.prepa_ia) return getPrepaIaGuide(task, recommendedDay);
    const exactPlan = EXACT_INTERVIEW_PLANS[(task.plan_ref || idUpper).toUpperCase()];
    if (exactPlan) {
      const courseBtn: TaskNavigationTarget = {
        tab: 'interviews',
        interviewSubTab: 'courses',
        interviewCategory: exactPlan.courseCategory,
        interviewCourseId: exactPlan.courseId,
        label: `Étape 1 : lire le cours (${exactPlan.courseChapterLabel})`,
      };

      if (exactPlan.practiceType === 'python' && exactPlan.exercises) {
        const exIds = exactPlan.exercises.map((e) => e.id);
        const exSummary = exactPlan.exercises.map((e) => `${e.id} (${e.title})`).join(' + ');
        return {
          whereLabel: `Pratique > Cours d'entretien (${exactPlan.courseChapterLabel}), puis Pratique > Python`,
          recommendedDay,
          exercisesBadgeList: exactPlan.exercises.map((e) => ({ ...e, type: 'python' })),
          steps: [
            `Étape 1 (cours, environ 10 min) : ouvre directement le chapitre "${exactPlan.courseChapterLabel}" avec le bouton "Étape 1".`,
            `Étape 2 (pratique, environ ${Math.max(10, task.effective_est_min - 10)} min) : le bouton "Étape 2" ouvre l'atelier Python déjà filtré sur ${exSummary}.`,
            `Étape 3 (validation) : quand les ${exIds.length} exercices passent les tests, marque la tâche comme terminée.`,
          ],
          primaryButton: courseBtn,
          secondaryButton: {
            tab: 'interviews',
            interviewSubTab: 'python',
            interviewExerciseIds: exIds,
            interviewTaskLabel: `${task.id} : ${task.title}`,
            label: `Étape 2 : pratiquer ${exIds.length} exercices Python`,
          },
        };
      }

      if (exactPlan.practiceType === 'sql' && exactPlan.exercises) {
        const exIds = exactPlan.exercises.map((e) => e.id);
        const exSummary = exactPlan.exercises.map((e) => `${e.id} (${e.title})`).join(' + ');
        return {
          whereLabel: `Pratique > Cours d'entretien (${exactPlan.courseChapterLabel}), puis Pratique > SQL`,
          recommendedDay,
          exercisesBadgeList: exactPlan.exercises.map((e) => ({ ...e, type: 'sql' })),
          steps: [
            `Étape 1 (cours, environ 10 min) : ouvre directement le chapitre "${exactPlan.courseChapterLabel}" avec le bouton "Étape 1".`,
            `Étape 2 (pratique, environ ${Math.max(15, task.effective_est_min - 10)} min) : le bouton "Étape 2" ouvre l'atelier SQL déjà filtré sur ${exSummary}.`,
            `Étape 3 (validation) : compare tes requêtes avec le corrigé, puis marque la tâche comme terminée.`,
          ],
          primaryButton: courseBtn,
          secondaryButton: {
            tab: 'interviews',
            interviewSubTab: 'sql',
            interviewExerciseIds: exIds,
            interviewTaskLabel: `${task.id} : ${task.title}`,
            label: `Étape 2 : pratiquer ${exIds.length} exercices SQL`,
          },
        };
      }

      // Cas System Design / AI / Fiches + Simulateur
      return {
        whereLabel: `Pratique > Cours d'entretien (${exactPlan.courseChapterLabel}), puis Pratique > Simulateur`,
        recommendedDay,
        steps: [
          `Étape 1 (cours, environ 20 min) : étudie le chapitre "${exactPlan.courseChapterLabel}" avec le bouton "Étape 1".`,
          `Étape 2 (entraînement, environ ${Math.max(15, task.effective_est_min - 20)} min) : ${exactPlan.simulatorFocus || 'réponds à 3 à 5 questions d\'entretien sur ce thème dans le simulateur.'}`,
          `Étape 3 (validation) : compare ta réponse au corrigé détaillé, puis marque la tâche comme terminée.`,
        ],
        primaryButton: courseBtn,
        secondaryButton: {
          tab: 'interviews',
          interviewSubTab: 'simulator',
          label: 'Étape 2 : s\'entraîner sur le simulateur',
        },
      };
    }

    // Fallback générique si une tâche interview personnalisée est créée
    return {
      whereLabel: 'Pratique > Cours d\'entretien, puis SQL, Python ou Simulateur',
      recommendedDay,
      steps: [
        'Étape 1 : consulte le cours correspondant dans Pratique > Cours d\'entretien.',
        'Étape 2 : entraîne-toi dans Pratique > SQL, Python ou Simulateur.',
        'Étape 3 : marque la tâche comme terminée une fois la séance accomplie.',
      ],
      primaryButton: {
        tab: 'interviews',
        interviewSubTab: 'courses',
        interviewCategory: 'python',
        label: 'Ouvrir les cours d\'entretien',
      },
      secondaryButton: {
        tab: 'interviews',
        interviewSubTab: 'simulator',
        label: 'Ouvrir le simulateur',
      },
    };
  }

  // =========================================================================
  // 2. TÂCHES CERTIFICATIONS, PODCASTS NOTEBOOKLM, QUICKSTARTS SNOWFLAKE & DBT
  // =========================================================================
  // Cas 1.5 : formations sans contenu de certification dédié (D-27, D-32) : sprints Liora, LLM Engineering,
  // Docker DCA (préparation dans le cours Udemy Docker), n8n, cahier des charges, Data Science Bootcamp et bilan final.
  if ((!task.cert_code || task.cert_code === 'DCA') && task.type !== 'quickstart') {
    return getFormationGuide(task, recommendedDay);
  }

  const certCode: CertCode = task.cert_code || 'CLF-C02';

  // Cas 2.0 : Écoute de Podcasts NotebookLM (Écoute récursive sur mobile / transports)
  if (task.type === 'podcast' || titleLower.includes('podcast')) {
    return {
      whereLabel: `Podcasts (${certCode})`,
      recommendedDay: 'Les jours prévus, dans les transports ou à la salle (hors budget)',
      steps: [
        `Étape 1 : ouvre les podcasts ${certCode} avec le bouton ci-dessous. Le lecteur reste accessible en bas de l'écran, même écran verrouillé.`,
        `Étape 2 (écoute) : suis le calendrier de la semaine (${task.lectures || task.title}). 1re écoute à 1x, 2e et 3e à 1,25x, 4e à 1,5x juste avant l'examen. Ce temps d'écoute est compté à part, hors budget.`,
        `Étape 3 (validation) : quand toutes les écoutes de la semaine sont cochées dans le lecteur, marque la tâche comme terminée.`,
      ],
      primaryButton: {
        tab: 'courses',
        coursesSubTab: 'podcasts',
        podcastCertFilter: certCode,
        label: `Ouvrir les podcasts ${certCode}`,
      },
      secondaryButton: {
        tab: 'certifications',
        certCode,
        certSubTab: 'fiches',
        label: `Voir les fiches express ${certCode}`,
      },
    };
  }

  // Cas 2.1 : Formations officielles AWS Skill Builder (lien général + titre exact et filtres)
  if (task.type === 'skill_builder' && task.skillbuilder) {
    const sb = task.skillbuilder;
    const search = certCode === 'CLF-C02' ? 'Cloud Practitioner' : 'Data Engineer Associate';
    return {
      whereLabel: `skillbuilder.aws > page de préparation « ${sb.exam_page} », filtres « ${sb.access} » et « ${sb.language} »`,
      recommendedDay,
      steps: [
        'Étape 1 : ouvre AWS Skill Builder avec le bouton ci-dessous et connecte-toi (compte AWS Builder ID, gratuit).',
        `Étape 2 : tape « ${search} » dans la recherche, puis ouvre la page de préparation à l'examen « ${sb.exam_page} ».`,
        `Étape 3 : dans « Filtrer », choisis « Niveau d'accès : ${sb.access} » et la langue « ${sb.language} ».`,
        `Étape 4 : ouvre ${sb.items.length > 1 ? `les ${sb.items.length} formations de la liste ci-dessous, dans l'ordre` : 'la formation indiquée ci-dessous'} (titre exact à rechercher), puis marque la tâche comme terminée.`,
      ],
      primaryButton: {
        tab: 'certifications',
        externalUrl: task.url || 'https://skillbuilder.aws/',
        label: 'Ouvrir AWS Skill Builder',
      },
      secondaryButton: {
        tab: 'certifications',
        certCode,
        certSubTab: 'fiches',
        label: `Voir les fiches express ${certCode}`,
      },
    };
  }

  // Cas 2A : Quickstart Snowflake ML ou Quickstart dbt + Snowflake
  if (task.type === 'quickstart' || titleLower.includes('quickstart')) {
    return {
      whereLabel: `Guide officiel du Quickstart (${task.resource}), puis Cours > Snowflake`,
      recommendedDay,
      steps: [
        `Étape 1 (ouverture du lab) : ouvre le Quickstart officiel avec le bouton ci-dessous (${task.url || task.resource}).`,
        `Étape 2 (pratique, environ ${task.effective_est_min} min) : exécute le notebook ou le SQL dans ${getSnowflakeAccountForWeek(task.original_week)}.`,
        `Étape 3 (livrable) : vérifie le livrable attendu ("${task.deliverable}"), puis marque la tâche comme terminée.`,
      ],
      primaryButton: task.url
        ? {
            tab: 'courses',
            externalUrl: task.url,
            label: 'Ouvrir le Quickstart officiel',
          }
        : {
            tab: 'courses',
            coursesSubTab: 'snowflake_dbt',
            label: 'Ouvrir Cours > Snowflake',
          },
      secondaryButton: {
        tab: 'courses',
        coursesSubTab: 'snowflake_dbt',
        label: 'Voir tous les Quickstarts Snowflake',
      },
    };
  }

  // Cas 2B : Parcours Officiel dbt Learn ou Ressource Interne Devoteam (Fred)
  if (task.type === 'dbt_learn' || task.type === 'devoteam') {
    return {
      whereLabel: `Ressource officielle ou Devoteam (${task.resource}), puis Cours > ${certCode === 'DBT' ? 'dbt' : certCode}`,
      recommendedDay,
      steps: [
        `Étape 1 (accès direct) : ouvre la ressource (${task.resource}) avec le bouton ci-dessous : cours officiel learn.getdbt.com ou document interne Devoteam.`,
        `Étape 2 (étude et pratique, environ ${task.effective_est_min} min) : réalise le module et valide le livrable : "${task.deliverable}".`,
        `Étape 3 (consolidation) : relis les chapitres et fiches ${certCode} dans Cours, puis marque la tâche comme terminée.`,
      ],
      primaryButton: task.url
        ? {
            tab: 'courses',
            externalUrl: task.url,
            label: task.type === 'devoteam' ? 'Ouvrir la ressource Devoteam' : 'Ouvrir dbt Learn',
          }
        : {
            tab: 'courses',
            coursesSubTab: 'snowflake_dbt',
            label: 'Ouvrir les ressources Snowflake et dbt',
          },
      secondaryButton: {
        tab: 'certifications',
        certCode,
        certSubTab: 'chapitres',
        label: `Lire les chapitres ${certCode}`,
      },
    };
  }

  // Cas 2C : Examen blanc ou quiz d'évaluation (Qanalabs, Study Guide, Simulateur interne)
  if (
    task.type === 'exam_blanc' ||
    titleLower.includes('examen blanc') ||
    titleLower.includes('practice exam') ||
    titleLower.includes('qanalabs') ||
    titleLower.includes('diagnostic')
  ) {
    return {
      whereLabel: task.url
        ? `Lien direct (${task.resource}), puis Cours > ${certCode} > Examen blanc`
        : `Cours > ${certCode} > Examen blanc`,
      recommendedDay,
      steps: [
        task.url
          ? `Étape 1 : ouvre la plateforme d'examen blanc (${task.resource}) ou lance le simulateur de 65 questions dans Cours > ${certCode} > Examen blanc.`
          : `Étape 1 : passe le test blanc sur la plateforme indiquée (${task.resource}) ou lance le simulateur de 65 questions dans Cours > ${certCode} > Examen blanc.`,
        `Étape 2 : enregistre ton score (%) et tes scores par domaine dans Cours > ${certCode} > Suivi, et note tes erreurs dans le journal d'erreurs.`,
        'Étape 3 : reviens ici et marque la tâche comme terminée.',
      ],
      primaryButton: task.url
        ? {
            tab: 'certifications',
            externalUrl: task.url,
            label: `Ouvrir ${task.resource}`,
          }
        : {
            tab: 'certifications',
            certCode,
            certSubTab: 'examen',
            label: `Ouvrir l'examen blanc ${certCode}`,
          },
      secondaryButton: {
        tab: 'certifications',
        certCode,
        certSubTab: 'examen',
        label: `Simulateur et saisie du score (${certCode})`,
      },
    };
  }

  // Cas 2D : Cours vidéo Udemy (Merico, Maarek, Nikolai, Toth, Weigel)
  if (task.course_key) {
    const rangeText =
      task.first_lecture && task.last_lecture
        ? `leçons ${task.first_lecture} à ${task.last_lecture}`
        : task.lectures || 'leçons du bloc';
    return {
      whereLabel: `Sur Udemy : ${task.resource} (${rangeText}), puis Cours > ${certCode === 'DBT' ? 'dbt' : certCode} et Cours > Udemy`,
      recommendedDay,
      steps: [
        `Étape 1 : regarde les vidéos (${rangeText}) sur ton compte Udemy${task.url ? ' (bouton Udemy si besoin)' : ''} et fais les manipulations importantes.`,
        `Étape 2 : relis la fiche et le chapitre ${certCode} correspondant aux leçons vues (Cours > ${certCode}).`,
        `Étape 3 : marque la tâche comme terminée : les ${rangeText} seront cochées automatiquement dans Cours > Udemy et ton % de certification sera mis à jour.`,
      ],
      primaryButton: {
        tab: 'certifications',
        certCode,
        certSubTab: 'chapitres',
        label: `Lire les chapitres ${certCode}`,
      },
      secondaryButton: {
        tab: 'courses',
        courseKey: task.course_key,
        label: `Voir les ${rangeText} sur Udemy`,
      },
    };
  }

  // Cas 2E : Autres tâches certification (Examen officiel, Setup AWS, lab pratique, révision générale)
  return {
    whereLabel: `Cours > ${certCode} et Révision espacée (menu profil)`,
    recommendedDay,
    steps: [
      `Étape 1 : réalise l'action demandée : "${task.title}" (${task.resource}).`,
      `Étape 2 : relis les fiches express ${certCode} dans Cours, ou révise tes cartes dans Révision espacée.`,
      'Étape 3 : marque la tâche comme terminée une fois l\'étape validée.',
    ],
    primaryButton: task.url
      ? {
          tab: 'certifications',
          externalUrl: task.url,
          label: `Ouvrir le lien officiel (${certCode})`,
        }
      : {
          tab: 'certifications',
          certCode,
          certSubTab: 'fiches',
          label: `Ouvrir les fiches express ${certCode}`,
        },
    secondaryButton: {
      tab: 'srs',
      label: 'Réviser mes cartes',
    },
  };
}

/**
 * Séances de pratique Python et SQL (D-34) : 30 min, le bouton ouvre l'atelier déjà filtré sur les exercices de la séance.
 */
function getPracticeGuide(task: UnifiedTask, recommendedDay: string): TaskActionGuide {
  const ref = task.practice!;
  const label = ref.kind === 'python' ? 'Python' : 'SQL';
  const n = ref.exercise_ids.length;
  return {
    whereLabel: `Pratique > ${label} (exercices ${ref.exercise_ids.join(', ')})`,
    recommendedDay,
    exercisesBadgeList: ref.exercise_ids.map((id) => ({ id, title: '', type: ref.kind })),
    steps: [
      `Étape 1 : ouvre l'atelier ${label} avec le bouton ci-dessous, il est déjà filtré sur ${n > 1 ? `les ${n} exercices` : "l'exercice"} de la séance.`,
      ref.kind === 'python'
        ? 'Étape 2 (environ 25 min) : écris ta solution sans regarder le corrigé, lance les tests, puis compare avec la solution expliquée.'
        : 'Étape 2 (environ 25 min) : écris tes requêtes sans regarder le corrigé, vérifie le résultat, puis compare avec la solution expliquée.',
      'Étape 3 : marque la séance comme terminée.',
    ],
    primaryButton: {
      tab: 'interviews',
      interviewSubTab: ref.kind,
      interviewExerciseIds: ref.exercise_ids,
      interviewTaskLabel: `${task.id} : ${task.title}`,
      label: `Ouvrir ${n > 1 ? `les ${n} exercices` : "l'exercice"} ${label}`,
    },
    secondaryButton: {
      tab: 'interviews',
      interviewSubTab: ref.kind,
      label: `Voir tous les exercices ${label}`,
    },
  };
}

const FORMATION_NAMES: Partial<Record<CourseKey, string>> = {
  eden: 'LangChain & LangGraph : agents, RAG agentique, MCP (Eden Marco)',
  paulo: 'Production AI Agents with LangChain + LangGraph (Paulo Dichone)',
  fastapi: 'FastAPI with GenAI and AgenticAI (Hitesh Choudhary, Piyush Garg)',
  bedrock: 'Generative AI on AWS : Amazon Bedrock, RAG et Kiro (Rahul Trisal)',
  consulting: 'Management Consulting Essential Training (John Burress)',
  presentation: 'Management Consulting Presentation Skills (John Burress)',
  llm: 'LLM Engineering (Ed Donner)',
  docker: 'Docker Certified Associate (Zeal Vora)',
  n8n: 'n8n (Catalin Stefan)',
  cahier: 'cahier des charges (Yohan Pagnoux)',
  datascience: 'Data Science Bootcamp (365 Careers)',
  liora: 'École Liora',
};

function getFormationGuide(task: UnifiedTask, recommendedDay: string): TaskActionGuide {
  const rangeText =
    task.first_lecture && task.last_lecture
      ? task.first_lecture === task.last_lecture
        ? `leçon ${task.first_lecture}`
        : `leçons ${task.first_lecture} à ${task.last_lecture}`
      : task.lectures || 'contenu de la tâche';

  if (task.type === 'liora' || task.course_key === 'liora') {
    const exText = (task.lectures || rangeText).replace(/^leçons?/, 'exercices');
    return {
      whereLabel: 'Plateforme Liora (DataScientest), puis Cours > École Liora',
      recommendedDay,
      steps: [
        `Étape 1 : ouvre ta formation sur la plateforme Liora et lance les exercices du sprint au programme (${task.title.replace(/^École Liora, /, '')}).`,
        `Étape 2 (environ ${task.effective_est_min} min, durée indiquée par la plateforme) : fais les exercices et valide-les sur Liora.`,
        `Étape 3 : marque la tâche comme terminée : les ${exText} seront cochés dans Cours > École Liora.`,
      ],
      primaryButton: { tab: 'courses', coursesSubTab: 'liora', label: 'Voir mes sprints Liora' },
      secondaryButton: { tab: 'planning', label: 'Voir la semaine dans le planning' },
    };
  }

  if (task.course_key) {
    const name = FORMATION_NAMES[task.course_key] || task.resource;
    const dayHint =
      task.course_key === 'llm'
        ? " Suis l'ordre du cours (semaine et jour) et exécute les notebooks du dépôt GitHub du cours au fur et à mesure."
        : '';
    return {
      whereLabel: `Sur Udemy : ${name} (${rangeText}), puis Cours > Udemy`,
      recommendedDay,
      steps: [
        `Étape 1 : ouvre le cours ${name} sur Udemy avec le bouton ci-dessous et regarde les vidéos (${rangeText}).${dayHint}`,
        `Étape 2 (environ ${task.effective_est_min} min) : fais les manipulations, quiz et exercices de la plage, puis vérifie le livrable : "${task.deliverable}".`,
        `Étape 3 : marque la tâche comme terminée : les ${rangeText} seront cochées automatiquement dans Cours > Udemy.`,
      ],
      primaryButton: task.url
        ? { tab: 'courses', externalUrl: task.url, label: 'Ouvrir le cours sur Udemy' }
        : { tab: 'courses', courseKey: task.course_key, label: `Voir les ${rangeText}` },
      secondaryButton: { tab: 'courses', courseKey: task.course_key, label: `Voir les ${rangeText} dans Cours > Udemy` },
    };
  }

  return {
    whereLabel: task.url ? `Lien direct (${task.resource})` : `${task.resource}`,
    recommendedDay,
    steps: [
      `Étape 1 : réalise l'action demandée : "${task.title}" (${task.resource}).`,
      `Étape 2 (environ ${task.effective_est_min} min) : vérifie le livrable attendu : "${task.deliverable}".`,
      "Étape 3 : marque la tâche comme terminée une fois l'étape validée.",
    ],
    primaryButton: task.url
      ? { tab: 'planning', externalUrl: task.url, label: 'Ouvrir le lien' }
      : { tab: 'planning', label: 'Voir la semaine dans le planning' },
    secondaryButton: { tab: 'srs', label: 'Réviser mes cartes' },
  };
}

/**
 * Compte Snowflake à utiliser selon la semaine du planning (D-27) :
 * essai standard 30 jours en S1 à S4, essai 120 jours de Fred activé le 2 janvier (S5 à S21),
 * essai Cortex Code 30 jours activé le 1er mai (S22 à S25), 2e essai standard 30 jours créé le 29 mai (S26).
 */
export function getSnowflakeAccountForWeek(week: number): string {
  if (week <= 4) {
    return "ton essai Snowflake standard 30 jours (créé en semaine 1). À partir du samedi 2 janvier, tu peux aussi utiliser l'essai 120 jours de Fred";
  }
  if (week >= 22 && week <= 25) {
    return "ton essai Cortex Code 30 jours (activé le 1er mai) pour les labs Snowpark, GenAI et agents, ou dans dbt Cloud";
  }
  if (week >= 26) {
    return "ton 2e essai Snowflake standard 30 jours (créé le 29 mai), car l'essai Cortex Code a expiré";
  }
  return "ton essai Snowflake 120 jours de Fred (400 $, AWS us-west-2), ou dans dbt Cloud pour les labs dbt";
}

/**
 * Séances de la Prépa IA (D-28) : chaque séance ouvre le bon jour et la bonne partie
 * (fiches, QCM, oraux, cas pratiques, flashcards, projets, discours, entretien blanc).
 */
function getPrepaIaGuide(task: UnifiedTask, recommendedDay: string): TaskActionGuide {
  const ref = task.prepa_ia!;
  const open = (mode: PrepaIaMode, label: string, ids: string[] = []): TaskNavigationTarget => ({
    tab: 'interviews',
    interviewSubTab: 'prepa',
    prepaDay: ref.day,
    prepaMode: mode,
    prepaItemIds: ids,
    prepaTaskId: task.id,
    interviewTaskLabel: `${task.id} : ${task.title}`,
    label,
  });
  const where = 'Pratique > Prépa IA';

  if (ref.mode === 'points') {
    return {
      whereLabel: `${where} > Vue d'ensemble > Points faibles`,
      recommendedDay,
      steps: [
        "Étape 1 : ouvre la vue d'ensemble. La liste de tes points faibles (oraux notés 3 ou moins, QCM ratés, cartes souvent oubliées) est en bas.",
        "Étape 2 : clique sur chaque point pour le retravailler : refais l'oral à voix haute, refais le QCM du jour, revois la carte.",
        'Étape 3 : quand la liste est vide ou que chaque point a été repris une fois, marque la tâche comme terminée.',
      ],
      primaryButton: open('apercu', 'Ouvrir mes points faibles'),
    };
  }
  if (ref.mode === 'cartes') {
    return {
      whereLabel: `${where} > Flashcards (sur ton téléphone)`,
      recommendedDay,
      steps: [
        "Étape 1 : chaque jour, ouvre les flashcards sur ton téléphone (5 min, dans les transports). Seules les cartes dues des jours déjà commencés sont proposées, avec 8 nouvelles cartes par jour au plus.",
        "Étape 2 : pour chaque carte, réponds dans ta tête ou à voix haute, retourne-la, puis note-toi honnêtement (à revoir, difficile, correct, facile).",
        "Étape 3 : en fin de semaine, si tu as fait tes cartes la plupart des jours, marque la tâche comme terminée. Les cartes ratées reviennent dès le lendemain.",
      ],
      primaryButton: open('cartes', 'Ouvrir les flashcards du jour'),
    };
  }
  if (ref.mode === 'projets') {
    return {
      whereLabel: `${where} > Projets, puis Discours`,
      recommendedDay,
      steps: [
        'Étape 1 (25 min) : relis chaque fiche projet (AURIX, Blue EnerFreeze, Zama), complète ce qui manque, puis redis le pitch de chaque projet à voix haute.',
        'Étape 2 (20 min) : déroule ton discours de présentation bloc par bloc avec le chronomètre (environ 4 min au total).',
        'Étape 3 : marque la tâche comme terminée quand le discours tient dans le temps sans lire.',
      ],
      primaryButton: open('projets', 'Étape 1 : ouvrir les projets'),
      secondaryButton: open('discours', 'Étape 2 : répéter le discours'),
    };
  }
  if (ref.mode === 'blanc') {
    return {
      whereLabel: `${where} > Entretien blanc`,
      recommendedDay,
      steps: [
        "Étape 1 : lance l'entretien blanc. Les questions s'enchaînent avec un chronomètre, comme en vrai (présentation, projets, questions techniques, cas, questions de comportement).",
        "Étape 2 : réponds à voix haute sans regarder les fiches, puis compare chaque réponse à la réponse modèle et auto-évalue-toi.",
        'Étape 3 : relis la liste de tes points faibles (cartes ratées, QCM manqués, oraux mal notés), puis marque la tâche comme terminée.',
      ],
      primaryButton: open('blanc', "Démarrer l'entretien blanc", ref.oral),
    };
  }
  if (ref.mode === 'revision') {
    return {
      whereLabel: `${where} > Révision des jours 1 à 4, puis mini entretien blanc`,
      recommendedDay,
      steps: [
        'Étape 1 (15 min) : fais le quiz de rappel, qui mélange les QCM des jours 1 à 4 (en priorité ceux que tu as ratés).',
        "Étape 2 (25 min) : passe le mini entretien blanc : présentation de 2 minutes, puis une question orale par jour (1 à 4), en commençant par tes oraux les plus faibles.",
        'Étape 3 : note les notions encore fragiles, puis marque la tâche comme terminée.',
      ],
      primaryButton: open('revision', 'Étape 1 : quiz de rappel'),
      secondaryButton: open('blanc', 'Étape 2 : mini entretien blanc'),
    };
  }

  const steps: string[] = [];
  const buttons: TaskNavigationTarget[] = [];
  let n = 1;
  if (ref.fiches.length) {
    steps.push(
      `Étape ${n++} (${ref.fiches.length * 10} min) : lis ${ref.fiches.length === 1 ? 'la fiche' : `les ${ref.fiches.length} fiches`} du jour ${ref.day} (objectif, fonctionnement, exemple, vocabulaire, formules), puis redis la réponse orale de chaque fiche à voix haute.`
    );
    buttons.push(open('fiches', `Étape ${buttons.length + 1} : lire les fiches`, ref.fiches));
  }
  if (ref.qcm) {
    steps.push(`Étape ${n++} : fais le QCM du jour ${ref.day}, puis relis l'explication de chaque erreur.`);
    buttons.push(open('qcm', `Étape ${buttons.length + 1} : faire le QCM`));
  }
  if (ref.oral.length) {
    steps.push(
      `Étape ${n++} (${ref.oral.length * 6} min) : ${ref.oral.length === 1 ? "réponds à l'oral" : `réponds aux ${ref.oral.length} oraux`} à voix haute (2 min chacun), puis coche les points couverts et compare à la réponse modèle.`
    );
    buttons.push(open('oral', `Étape ${buttons.length + 1} : s'entraîner à l'oral`, ref.oral));
  }
  if (ref.cases.length) {
    steps.push(
      `Étape ${n++} (${ref.cases.length * 15} min) : ${ref.cases.length === 1 ? 'résous le cas pratique' : `résous les ${ref.cases.length} cas pratiques`} étape par étape, en répondant avant de dévoiler chaque correction.`
    );
    buttons.push(open('cas', `Étape ${buttons.length + 1} : cas pratique${ref.cases.length > 1 ? 's' : ''}`, ref.cases));
  }
  steps.push(`Étape ${n} (validation) : quand tout est fait, marque la tâche comme terminée. Les flashcards du jour ${ref.day} entrent dans ta répétition espacée.`);
  return {
    whereLabel: `${where} > Jour ${ref.day}`,
    recommendedDay,
    steps,
    primaryButton: buttons[0],
    secondaryButton: buttons[1],
    extraButtons: buttons.slice(2),
  };
}
