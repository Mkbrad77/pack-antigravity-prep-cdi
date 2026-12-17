# Architecture technique (état au 17 décembre 2026, décisions D-27 à D-36)

Ce document décrit l'appli telle qu'elle est aujourd'hui. La version d'origine (Phase 2, octobre 2026 : schéma v1, 22 semaines, serveur autonome, moteur SQL dans le navigateur prévu) est archivée dans `docs/archive/ARCHITECTURE_PHASE2_2026-10.md`. L'historique des choix est dans `docs/DECISIONS.md`.

---

## 1. Vue d'ensemble

| Élément | Mode local (PC) | Mode cloud (téléphone) |
| :--- | :--- | :--- |
| Interface | React 19 + TypeScript, servie par Vite sur `http://127.0.0.1:5173` (accessible depuis ce PC uniquement, D-29) | Fichiers statiques de `dist/`, servis par le Worker Cloudflare `prep-cdi` |
| API `/api/*` | `src/server/api.ts`, branchée comme middleware dans `vite.config.ts` | Même code, exécuté dans le Durable Object `UserDataObject` (`worker/userDataObject.ts`) |
| Données utilisateur | SQLite `node:sqlite`, fichier `storage/user_data.sqlite` (jamais suivi par Git) | SQLite du Durable Object (`worker/durableSqlDb.ts`), mêmes migrations |
| Contenu statique | Lu sur le disque (`createNodeContentSource`) | Paquet `worker/generated/content.json` produit par `npm run cloud:build` (`createBundleContentSource`) |
| Bac à sable SQL | `node:sqlite` en mémoire | `sql.js` (`worker/sqljsDb.ts`) |
| Bac à sable Python | `python` du PC, lancé par `src/server/pythonSandbox.ts` (environnement réduit, 1 à 10 s) | Pyodide dans le navigateur (`src/sandbox/pythonInBrowser.ts`) |
| Podcasts | `public/audios/...` | Bucket R2 privé `prep-cdi-audios` (requêtes Range) |
| Accès | Machine locale uniquement | Cloudflare Access, jeton vérifié à chaque requête (`worker/access.ts`) |

Un seul code métier sert les deux modes : seules la source de contenu, la base SQLite et le moteur des bacs à sable changent (`src/server/apiRuntime.ts`, `src/server/nodeRuntime.ts`). Détails du déploiement : `docs/DEPLOIEMENT_CLOUD.md`.

---

## 2. Données statiques et données utilisateur

**Statiques (versionnées dans Git, jamais modifiées par l'appli) :**
- `data/planning_hebdo.json` : 26 semaines (S1 = 7 décembre 2026, travaillée du vendredi 11 au dimanche 13 ; S26 = 31 mai au 6 juin 2027), type de semaine, budget de chaque semaine (`max_minutes`), tâches de cours, Liora, Quickstarts, podcasts, projet vitrine, examens (planning D-34). Depuis D-36, une tâche podcast par semaine de S2 à S7, comptée à part (hors budget).
- `data/planning_entretiens.json` : depuis D-34, 2 séances de pratique de 30 min par semaine (`practice` : Python puis SQL, avec la liste des exercices) ; depuis D-35, environ 55 min de Prépa IA par semaine de S2 à S22 (`prepa_ia` : fiches ou QCM d'un jour). Le champ `plan_ref` reste géré pour les anciens plannings.
- `data/catalogue_formations.json` : 17 formations (13 planifiées ; Toth et Weigel mis de côté avec dbt, Maarek et Nikolai avec DEA-C01), leçons et durées. Seul le cours d'Eden Marco a des éléments `done` (reprise en cours de route, D-34).
- `data/podcasts_catalog.json` (calendrier d'écoute jour par jour dans `schedule_days`, objectif `listen_goal` depuis D-36), `data/snowflake_dbt_resources.json`, `data/skillbuilder_aws.json`.
- `content/` : chapitres et banques des certifications, cours d'entretien (`content/entretiens/courses`, 56 chapitres), 49 exercices Python, 105 exercices SQL, 309 questions d'entretien, Prépa IA (`content/entretiens/prepa_ia.json`).

**Utilisateur (SQLite) :** états des tâches et historique, leçons cochées, séances, examens blancs, journal d'erreurs, flashcards, réglages, progression Prépa IA, écoutes de podcasts, simulations d'entretien, tentatives de compétences.

---

## 3. Migrations SQLite (`src/server/db.ts`)

Chaque migration est appliquée une seule fois, dans une transaction, et inscrite dans `schema_migrations`. Elles s'exécutent à la création du `LocalSqliteStore` (au démarrage en local, à la première requête du Durable Object en ligne), et non plus à chaque requête depuis D-30.

| Version | Nom | Rôle |
| :--- | :--- | :--- |
| 1 | `v1_initial_schema` | Tables de base |
| 2, 3 | `v2_reset_zero_initial_progress`, `v3_force_zero_and_clean_test_artifacts` | Départ à 0 % |
| 4, 5 | `v4_interview_prep_tables`, `v5_purge_star_and_refresh_interview_tasks` | Tables d'entretien, retrait STAR |
| 6 à 10 | `v6` à `v10` | Recalages successifs du planning (dbt, Snowflake, dates réelles, durées Udemy, semaine perdue) |
| 11 | `v11_full_reset_new_plan` | Remise à zéro D-27 |
| 12 | `v12_prepa_ia_and_interview_plan` | Table `prepa_ia_progress`, nouveau planning entretiens (D-28) |
| 13 | `v13_task_priority_override` | Colonne `priority_override` (bonus promu en tâche principale, D-30) |
| 14 | `v14_docker_dca_exam_date` | Date d'examen Docker DCA dans les réglages existants (D-32) |
| 15 | `v15_d34_wavestone_plan` | Planning D-34 : états des tâches remis à zéro, 29 éléments d'Eden Marco cochés, dbt sans date d'examen, nouveaux plafonds par défaut |

La sauvegarde JSON (`exportBackup` / `importBackup`, validée par `src/domain/backupValidator.ts`) couvre toutes les tables utilisateur. Les champs ajoutés après coup sont facultatifs : une ancienne sauvegarde reste valide.

---

## 4. Moteurs métier (`src/domain`)

- **Phases et examens** (`phases.ts`) : CLF-C02 (S1 à S7, examen le 22 janvier 2027), Docker DCA (S14 à S19, 16 avril). dbt et DEA-C01 mises de côté. Fin du contrat : S17 (2 avril). Cours à racheter après le contrat (`BUY_AFTER_CONTRACT_COURSES`) et plafond du mode avance (`ADVANCE_WEEK_CAP_MIN`, 15 h).
- **Tâches unifiées et replanification** (`rescheduler.ts`) : `buildUnifiedTasks` fusionne le planning et les états enregistrés ; `getWeekMaxMinutes` donne le plafond réel de chaque semaine ; `reschedulePlanning` applique les scénarios (report, semaine ratée, fatigue en semaine d'examen, score blanc faible, échec). Règles : jamais de dépassement de plafond, bonus sacrifiés en premier, aucune tâche de certification après son examen, semaines de fêtes en dernier recours (`orderedCandidateWeeks`), compression des séances de pratique, explication en français de chaque décision. Mode avance (D-34) : `computeAdvanceMinutes`, `selectTasksToPullForward` et le déclencheur `pull_forward` (bouton « Avancer » de l'écran Aujourd'hui). Écoutes de podcasts (D-36) : `isOffBudgetTask` et `budgetMinutes` les sortent du budget, de la surcharge et du mode avance ; `computeWeekLoadSummary` les renvoie à part (`listeningMinutes`).
- **Progression pondérée** (`progression.ts`) : par minutes estimées, par cours et par certification (dbt : Toth et Weigel ; DCA : cours Docker).
- **Préparation aux examens** (`readiness.ts`) : indicateur « Prêt pour l'examen » à partir des examens blancs.
- **Navigation des tâches** (`taskNavigation.ts`) : guide « Comment faire » et boutons qui ouvrent le bon écran ; les séances Python et SQL ouvrent l'atelier filtré sur leurs exercices (`getPracticeGuide`, D-34).
- **Prépa IA** (`prepaIa.ts`) : cartes dues et nouvelles (8 par jour), SM-2, points faibles, entretien blanc.
- **Répétition espacée** (`spacedRepetition.ts`) : SM-2, carte maîtrisée si `repetitions >= 3` et `interval_days >= 14`.
- **Simulateur et compétences** (`interviewSimulator.ts`, `competencies.ts`, D-33) : sélection des questions par rôle et par niveau, 20 compétences avec leur lieu d'entraînement.
- **Podcasts** (`podcastSchedule.ts` : calendrier lu dans le catalogue, objectif par épisode `episodeListenGoal`, 4 par défaut depuis D-36), **SQL** (`sqlDatasets.ts`, `sqlComparison.ts`), **dates** (`dates.ts`, date effective et date simulée).

---

## 5. Interface (`src/App.tsx`, `src/ui`, `src/components`)

- **Coque** : 9 destinations (`src/ui/navigation.ts`). Cinq principales dans la barre du bas sur téléphone ou le rail latéral sur PC (Aujourd'hui, Planning, Cours, Pratique, Podcasts), quatre dans le menu profil (Révision, Journal, Compétences, Réglages). Les cibles des tâches (`TaskNavigationTarget`) sont traduites par `resolveTarget()`.
- **Écrans** : `DashboardView` (Aujourd'hui), `PlanningView`, `CoursHubView` (certification CLF-C02, Udemy, Snowflake, école Liora, dbt et DEA-C01 mises de côté), `InterviewsHubView` (Pratique : Prépa IA, cours d'entretien, SQL, Python, simulateur), `CoursesView` (podcasts), `CompetencyMatrixView`, `SpacedRepetitionView`, `SessionsView`, `SettingsView`.
- **Composants partagés** : `TaskCard`, `DocBrowser`, `MarkdownViewer`, `PodcastPlayerBar`.
- **Thème** : `src/ui/theme.ts` et variables CSS des deux thèmes dans `src/index.css`.

---

## 6. Tests et contrôles

- `npm test` : tests unitaires Vitest (`tests/unit`), dont un fichier par décision récente (`planD27.test.ts` à `planD33.test.ts`), l'exécution des 49 solutions Python et les tests du Worker (`worker/access.ts`).
- `npx playwright test` : parcours de bout en bout (`tests/e2e`), sur une base e2e recréée à chaque lancement.
- `npm run typecheck:all` : génère le paquet de contenu, puis vérifie les types de l'appli et du Worker.
- `npm run cloud:build` puis `npx wrangler deploy --dry-run` : vérification du paquet en ligne avant déploiement.

---

## 7. Arborescence utile

```text
data/                  planning, catalogue, ressources (statique)
content/               certifications, cours et exercices d'entretien, Prépa IA (statique)
docs/                  décisions, guide, audits, déploiement ; docs/archive/ pour l'historique
public/audios/         podcasts en local (non suivis par Git)
scripts/               génération du paquet cloud, envoi des audios, validation du contenu
scripts/archive/       scripts ponctuels de génération de contenu (historique)
src/domain/            logique métier pure (testée)
src/server/            API, base SQLite, bacs à sable, sources de contenu
src/sandbox/           Python dans le navigateur (Pyodide)
src/components/, src/ui/  interface
storage/               base locale (ignorée par Git, dossier gardé par .gitkeep)
tests/unit/, tests/e2e/   tests
worker/                Worker Cloudflare, Durable Object, accès, sql.js
```
