# Audit complet de l'application « Pack Préparation Intensive CDI » (post D-28)

**Date :** 7 décembre 2026  
**Périmètre :** Code source (`src/`, `worker/`), données de planning (`data/`), contenus pédagogiques (`content/`), documentation (`docs/`), tests (`tests/`) et parcours utilisateur réel (PC 1280 px et mobile 390 px, thèmes sombre et clair, navigation clavier).  
**Méthode :** Audit en lecture seule (aucun fichier applicatif ni base utilisateur modifiés ; exécution sur base jetable). Chaque constat indique s'il est **vérifié** (avec fichier, ligne, chiffre ou capture) ou **supposé / déduit**.

---

## 1. Résumé en 10 lignes

1. **Avis global :** L'application est un vrai outil de production personnel, nettement plus mature que la moyenne (architecture local + Cloudflare Worker/DO partagée, 99 tests unitaires verts, zéro erreur console, design system sombre/clair cohérent après D-20).
2. **Ce qui va bien :** Le socle planning D-27 (couverture des leçons, départ strict à 0 %, Quickstarts Snowflake hebdomadaires, podcasts NotebookLM, mode cloud protégé par JWT Cloudflare Access fail-closed) et la qualité pédagogique globale des fiches Prépa IA J1 à J8.
3. **Ce qui coince :** L'intégration rapide de la Prépa IA (D-28) et les évolutions successives (D-25 à D-28) ont laissé des bugs critiques de logique, un déséquilibre stratégique majeur entre Data Engineer et AI Engineer, et une dette de cohérence dans le code, les docs et les tests E2E.
4. **Risque n°1 (Stratégique / Pédagogique) :** Ton planning d'entretiens consacre désormais **67,3 %** du temps à la Prépa IA (Priorité 2 : AI/ML) contre **4,8 % (120 min)** au Data Engineering & System Design (Priorité 1), tout en retirant OLTP/OLAP et Parquet/Iceberg alors que ton propre simulateur continue de t'interroger dessus.
5. **Risque n°2 (Perte de données / Sécurité) :** `storage/user_data.sqlite` est suivi par Git (risque d'écrasement de ta progression sur `git pull`), la sauvegarde/restauration et la réinitialisation oublient **3 tables** (`podcast_progress`, `interview_simulations`, `competency_records`), et `npm run dev` expose le serveur local (avec exécution Python non authentifiée) sur `0.0.0.0`.
6. **Risque n°3 (Bugs silencieux Prépa IA & Replanification) :** Le plafond de 15 nouvelles flashcards par séance est inopérant (boucle infinie sur le jour commencé), 10 min/semaine ne permettent de voir que **18,6 %** des 323 cartes en 22 semaines, le quiz de révision J5 décale ses questions en plein exercice, et `low_mock_score` / `exam_failure` créent des surcharges non contrôlées tout en perdant la promotion des bonus.
7. **UX / UI :** Très propre sur Aujourd'hui, Planning et Réglages (0 débordement horizontal sur 36 vues, 0 couleur en dur, focus clavier visible), mais Prépa IA souffre sur mobile de 3 niveaux de navigation empilés (~55 % de l'écran avant le contenu), d'un bandeau de séance figé, et de 10 tâches multi-modes dont les 3e/4e boutons sont tronqués.
8. **Performance :** Bundle JS unique de **566 Ko** (0 `React.lazy`) et contenu Worker de **3,79 Mo** (dont 663 Ko de DEA-C01 mise de côté), avec re-parsing JSON et envoi complet de `/api/state` à chaque case cochée.
9. **Tests & Docs :** Les 99 tests unitaires passent, mais 2 specs Playwright E2E sur 3 sont cassées, 42 exercices Python sur 49 ne sont jamais exécutés automatiquement, et `docs/05`, `docs/GUIDE_UTILISATEUR.md`, `docs/ARCHITECTURE.md` contiennent des sections obsolètes.
10. **Verdict :** Ne touche pas au planning CLF-C02 (examen dans 46 jours) ; corrige d'abord la sécurité/sauvegarde et les bugs Prépa IA avant d'attaquer S2, puis rééquilibre les entretiens vers le Data Engineering avant la phase post-dbt.

---

## 2. Tableau des constats

| N° | Domaine | Gravité | Fichier ou écran | Constat | Impact pour moi | Proposition | Effort |
|---|---|---|---|---|---|---|---|
| 1 | Sécurité | **Bloquant** | `package.json:10,12` | `"dev"` et `"start"` lancent `vite --port 5173 --host 0.0.0.0`, écrasant `host: '127.0.0.1'` de `vite.config.ts:36`. L'API locale sans auth expose `POST /api/sandbox/python` (`spawn('python')` avec tout `process.env`). | Sur Wi-Fi d'entreprise (Devoteam) ou public, n'importe qui sur le LAN peut exécuter du code Python sur ton PC. | Supprimer `--host 0.0.0.0` dans `package.json` (garder `127.0.0.1` par défaut, script séparé si besoin ponctuel). | S |
| 2 | Persistance | **Bloquant** | `.gitignore:7-10`, `storage/user_data.sqlite` | `storage/user_data.sqlite` et `storage/e2e_test_data.sqlite` sont suivis par Git (`git ls-files storage/`). | Risque élevé d'écraser ta progression réelle sur un `git pull`/`checkout` + conflits binaires permanents + fuite de notes personnelles. | Retirer de l'index (`git rm --cached storage/*.sqlite`) et ajouter `storage/*.sqlite` à `.gitignore`. | S |
| 3 | Persistance | **Bloquant** | `src/server/db.ts:1163-1381`, `src/domain/backupValidator.ts:45-70` | `exportBackup()`, `importBackup()`, `validateBackupPayload()` et `resetAllUserData()` omettent 3 tables : `podcast_progress`, `interview_simulations`, `competency_records`. | Une restauration de sauvegarde te fait perdre toutes tes écoutes podcasts, simulations et validations de compétences ; un reset ne les efface pas. | Inclure les 3 tables dans l'export (avec fallback `[]` à l'import pour compatibilité ascendante) et dans `resetAllUserData()`. | M |
| 4 | Sécurité | **Important** | `src/server/sqlSandbox.ts:106-107`, `src/server/pythonSandbox.ts:32`, `src/server/api.ts:812,881-941` | Sandbox SQL sans restriction `SELECT`/`WITH` (autorise `ATTACH DATABASE 'storage/user_data.sqlite'`) ni timeout sur CTE récursif infini. `timeoutMs` Python non borné, `process.env` complet transmis. Routes `prepa-ia/progress`, `simulations`, `competencies/record` sans limite de taille ni validation complète. | Un CTE infini gèle Node ou le Durable Object ; risque d'accès à la vraie DB SQLite en local ; payloads invalides renvoient 500 au lieu de 400. | Bloquer mots-clés DDL/ATTACH dans SQL sandbox + `PRAGMA query_only = ON`, borner `timeoutMs` (<= 10 s), filtrer `env` Python, valider taille (< 64 Ko) et schéma des routes POST. | M |
| 5 | Pédagogie | **Important** | `data/planning_entretiens.json` (global) | Répartition réelle : Prépa IA = **1 668 min (67,3 %)**, SQL = 390 min (15,7 %), Python = 240 min (9,7 %), Data Engineering / System Design = **120 min (4,8 %)**, Live Coding SQL = 30 min (1,2 %). Retrait d'OLTP/OLAP, Parquet/Iceberg, Spark/Kafka et `asyncio`. | Incohérent avec Priorité 1 = Data Engineer en 2027. Angles morts immédiats en entretien DE (stockage colonnaire, Iceberg, orchestration, conception pipeline). | Ramener Prépa IA à ~45-50 % et remonter DE/System Design à ~20-25 % (~500 min) en réintégrant OLTP/OLAP, Parquet/Iceberg, orchestration, culture distribuée et `asyncio`. | L |
| 6 | Logique | **Important** | `src/domain/prepaIa.ts:177`, `src/components/PrepaIaView.tsx:554` | Bug `newLimit = 15` : `fresh = cards.filter(c => !progress[c.id]?.srs && ...).slice(0, 15)` est recalculé à chaque carte notée ; dès qu'une carte est notée, elle quitte `fresh` et une 16e carte entre aussitôt. | Le plafond de 15 nouvelles cartes ne bloque jamais : en J1, toutes les 45 cartes défilent d'affilée. | Compter les nouvelles cartes déjà introduites aujourd'hui (`last_reviewed_at === todayIso && repetitions <= 1`) et soustraire de `newLimit`. | S |
| 7 | Pédagogie | **Important** | `data/planning_entretiens.json`, `src/domain/prepaIa.ts` | Simulation mathématique SM-2 sur 323 cartes à 10 min/semaine (~20 cartes/sem, 15 % d'oublis) : après 22 semaines, seulement **60/323 cartes vues (18,6 %)**, 263 jamais vues. Voir les 323 cartes exige 45 à 70 min/sem. | Le dispositif flashcards hebdomadaire de 10 min ne peut mathématiquement pas couvrir le deck. | Soit passer à un deck resserré (~100 cartes essentielles), soit pratiquer 5 min/jour sur téléphone hors créneau hebdo (format adapté à SM-2). | M |
| 8 | Logique | **Important** | `src/components/PrepaIaView.tsx:231-239,265-272` | Le quiz de révision J5 recalcule `revisionQuestions(content, progress)` à chaque `update()`. Rater une question `spread` la déplace en tête (`missed`), décalant tous les indices `questions[i]` en plein quiz. | L'explication affichée change de question sous tes yeux et « Question suivante » saute une question. | Figer le tableau de questions à l'entrée du mode révision (état local initialisé une seule fois). | S |
| 9 | Logique | **Important** | `src/domain/rescheduler.ts:657-750`, `src/server/db.ts:186-194`, `src/server/api.ts:358-363` | `low_mock_score` et `exam_failure` décalent l'examen sans vérifier le plafond cible (DBT en S13 -> **785/690 min** ; en S14 -> **762/660 min**). De plus, la promotion d'un bonus (`priority = 'core'`) est perdue au rechargement car `task_states` n'a pas de colonne `priority`. | Replanification d'examen incohérente (crée une surcharge) et remédiation silencieusement annulée. | Vérifier le plafond cible lors du report d'examen (en décalant/compressant si besoin) et ajouter une colonne `priority` (migration v13) dans `task_states`. | M |
| 10 | Logique | **Important** | `src/domain/rescheduler.ts:410-656` | `postpone_task` ne bloque pas le report d'une tâche CLF/dbt après son examen, reporte dans Noël (S3 a 78 min libres), supprime les bonus avant de vérifier si Essai 3 passe (L502), et s'auto-reporte sur S26. `missed_week` écrit `(undefined)` dans l'historique (L584). `exam_week_fatigue` sur S12 affiche un message affirmant avoir réduit les entretiens alors que S12 a 0 entretien et 0 bonus. | Comportements déroutants ou destructifs quand tu utilises réellement la replanification. | Borner les reports de tâches certif avant la semaine d'examen, éviter `light_week` si possible, tester la place avant `skipBonusTasksInWeek`, corriger le libellé `undefined` et le message S12. | M |
| 11 | UX | **Important** | `src/domain/taskNavigation.ts:954-955` | `getPrepaIaGuide` ne retourne que `primaryButton: buttons[0]` et `secondaryButton: buttons[1]`. Or **10 séances** Prépa IA ont 3 ou 4 activités (`W02-I1`, `W06-I1`, `W08-I3`, `W11-I1`, `W16-I2`, `W18-I1`, `W20-I1`, `W22-I1`, `W23-I2`, `W24-I3`). | Les boutons d'accès direct vers les oraux et cas pratiques de ces 10 séances disparaissent silencieusement. | Supporter un tableau `actionButtons[]` dans `TaskGuide` et `TaskCard` au lieu de limiter à 2 boutons. | S |
| 12 | UX | **Important** | `src/components/PrepaIaView.tsx` (mobile 390 px) | Sur mobile (`mobile_dark_04_pratique_prepaia.png`), 3 niveaux de navigation empilés (onglets Pratique + 3 lignes de chips Modes + 2 lignes de chips Jours) consomment > 450 px sur 844 px avant la 1re fiche. `J5 révision` est placé après `J12`. Pas de vue d'ensemble des 13 jours. | Expérience mobile encombrée et perte de repère sur l'avancement global de la Prépa IA. | Regrouper la navigation mobile (sélecteur de jour compact + barre de modes scrollable sur 1 ligne), remettre J5 à sa place, ajouter une vue d'ensemble 13 jours. | M |
| 13 | Pédagogie | **Important** | `src/components/InterviewSimulatorView.tsx:85-92,301,590` | Le simulateur filtre `DE`/`AIE`/`COMMON`, or `interview_questions.json` contient 45 `MLE` et 36 `DS` (**81 questions inaccessibles**), ignore `config.seniority`, et continue d'annoncer « Spark, Lakehouse » + unique étude de cas DE sur « logs IoT + Iceberg » (thèmes retirés en D-28). | Incohérence entre ce que tu révises et ce que le simulateur évalue, et 26 % de la banque de questions est morte. | Inclure `MLE`/`DS` dans le filtre AIE/DE, brancher `seniority` sur la difficulté, et aligner les études de cas sur Snowflake/dbt + IA. | M |
| 14 | Contenu | **Important** | `content/entretiens/prepa_ia.json` (J10-J12, QCM, sources) | Fiches J12 incomplètes (`f12_1`, `f12_3` : `moins`, `cmp`, `src` vides ; `f12_2` : `cmp`, `src` vides). Biais GCP massif (**17 sources GCP, 0 source AWS**). `f10_6` associe Cloud Composer à Step Functions (oublie MWAA). `f11_4` (AI Act) omet le calendrier 2025-2027 et cite un site tiers. 146 QCM sans source ni réfutation des options fausses (Règle 4 `AGENTS.md`). 3 tirets cadratins (`U+2014`, fiche LSTM). | Qualité en chute libre sur J10-J12, angles morts AWS alors que tu passes CLF-C02, et non-conformité avec tes propres exigences qualité. | Compléter `f12_0` à `f12_3`, ajouter les équivalents/sources AWS dans `f10_6` et J9-J10, enrichir les explications QCM, retirer les 3 tirets cadratins. | M |
| 15 | Logique | **Moyen** | `src/domain/progression.ts:284-286,333`, `src/domain/rescheduler.ts:111-119` | `W23-C1` et `W26-C1` (Quickstarts dbt en réserve) sont classés `cert_code = 'DBT'`, empêchant `DBT` d'atteindre 100 % avant S26. De plus, `progression.ts:333` ne compte que `toth` pour `DBT` et ignore `weigel`. | Pourcentage de préparation `DBT` biaisé avant l'examen du 26 février. | Exclure les Quickstarts post-S12 de `cert_code = 'DBT'` et inclure `weigel` dans `buildCertStats('DBT')`. | S |
| 16 | Logique | **Moyen** | `src/domain/phases.ts`, `src/domain/rescheduler.ts:348-351`, `src/domain/readiness.ts` | Docker DCA (S19, 16 avril) absent de `CertCode`, `DEFAULT_EXAM_DATES`, `readiness.ts` et des scénarios d'examen ; ses leçons ont le rang de priorité 4 (derrière Liora et entretiens). | Si tu prends du retard en S15-S18, les cours Docker sont sacrifiés avant les entretiens alors que l'examen DCA approche. | Promouvoir `DCA` comme 3e certification active (ou lui donner le rang 1 entre S13 et S19 dans `getTaskExamPriorityRank`). | M |
| 17 | UX | **Moyen** | `src/components/PrepaIaView.tsx:51,151-178,1185-1209`, `src/domain/prepaIa.ts:244-250` | 1) Bandeau « Séance en cours » reste affiché même après changement de mode/jour, sans bouton Fermer ni « Marquer la tâche terminée ». 2) Points faibles « prison à vie » (jamais retirés après maîtrise) et non cliquables. 3) 4 `<textarea>` sans `aria-label` dans Oral. 4) `role="tablist"` sans `role="tab"` (`aria-pressed` à la place de `aria-selected`). 5) `fontSize: '0.72rem'` (11,5 px < 12 px). 6) État vide Flashcards sans bouton CTA. | Frictions quotidiennes dans Prépa IA et petites infractions d'accessibilité. | Corriger les 6 points dans `PrepaIaView.tsx` et ajouter une condition de sortie de `collectWeakPoints()` (`interval_days >= 14` ou dernière réponse juste). | M |
| 18 | UX | **Moyen** | `src/server/api.ts:869-888`, `src/components/PrepaIaView.tsx` | Aucun lien entre `prepa_ia_progress` et `task_states` (contrairement à Udemy <-> `lesson_progress`). | Double saisie manuelle, et si tu coches la tâche dans Planning sans ouvrir les fiches dans Prépa IA, le jour n'est pas marqué commencé et les flashcards restent bloquées. | Proposer un bandeau de complétion automatique (« Toutes les fiches de la séance sont lues : marquer Wxx-Ix terminée ? ») et inversement. | M |
| 19 | Pédagogie | **Moyen** | `src/components/PrepaIaView.tsx:1100-1110`, `data/planning_entretiens.json` | L'entretien blanc (`buildMockSequence`) a un doublon de présentation (`o1_3` et `o13_0`), est 100 % figé, omet J2 (XGBoost), J8 (LoRA) et J12 (System Design oral), ignore les points faibles, et est placé en S26 (4 jours avant la fin). | Diagnostic oral trop tardif pour corriger quoi que ce soit, et simulation incomplète. | Retirer le doublon, tirer dynamiquement dans les points faibles + J2/J8/J12, et placer un 1er blanc vers S13-S14 puis un 2e vers S23-S24. | M |
| 20 | Contenu | **Moyen** | `content/entretiens/prepa_ia.json` (`speech`, `o13_0`, `J3`) | Traces résiduelles de cible ESN / partenaire GCP : `speech` bloc 7 liste « Snowflake, Databricks, Google Cloud, Microsoft » sans AWS ; `o13_0` dit « chez des clients variés » ; J3 s'intitule « Évaluation et cas bancaires ». | Discours et exemples encore teintés cabinet de conseil GCP/banque. | Généraliser le bloc 7 (ajouter AWS, rendre adaptable client final/ESN), reformuler `o13_0`, renommer J3 en « Évaluation, déséquilibre et cas métier ». | S |
| 21 | Contenu | **Moyen** | `content/entretiens/courses/python/12_algorithmique_fenetre_intervalles_dag.md`, 22 cours Python/SQL, `CompetencyMatrixView.tsx` | `12_algorithmique...md` cite `py-004` et `py-008` (supprimés en D-28) et inverse `py-002`/`py-020`. Les 22 cours Python/SQL ont des en-têtes `Wxx-Ix` périmés (6 inexistants, 16 pointant sur une autre tâche). `CompetencyMatrixView` garde `python_concurrency`, Spark et Lakehouse, avec des `recommendedCategory` invalides et des libellés sans accents (`validees`, `A demarrer`, `reussites`). | Renvois cassés pendant les révisions et matrice de compétences désynchronisée du planning. | Corriger les références dans les `.md`, nettoyer `CompetencyMatrixView.tsx` (accents, compétences alignées, bonnes catégories). | M |
| 22 | Contenu | **Moyen** | `content/entretiens/python_exercises.json` (`py-035`, `py-050`, `py-031`, 10 exos) | Tests unitaires trop permissifs : `py-035` ne vérifie pas la valeur de retour du décorateur, `py-050` (seul exo threads, cassé sur Pyodide) accepte une implémentation factice, 10 exos n'ont qu'une seule assertion sans cas limites. | Faux positifs : tu peux valider un exercice avec un code buggé. | Ajouter assertions de retour et cas limites sur ces 12 exercices ; retirer ou remplacer `py-050` par un exo `asyncio` compatible Pyodide. | M |
| 23 | Performance | **Moyen** | `src/App.tsx:22-31`, `vite.config.ts`, `worker/userDataObject.ts:11`, `src/server/api.ts:229,322` | Bundle JS unique de **566 Ko** (0 `React.lazy`). Contenu Worker de **3,79 Mo** (dont 663 Ko DEA-C01) re-parsé à chaque requête API. `POST /api/tasks/update` et `/api/courses/lessons` renvoient tout `/api/state` (plusieurs centaines de Ko) à chaque case cochée. | Démarrage et interactions plus lourds sur mobile 4G, cold start Worker alourdi. | Lazy-loader les vues secondaires (`React.lazy`), mettre en cache les JSON parsés côté Worker, déplacer les gros JSON/MD statiques vers `env.ASSETS` ou R2, alléger les retours POST. | L |
| 24 | Tests | **Moyen** | `tests/e2e/screenshots.spec.ts`, `tests/e2e/interactive_screenshots.spec.ts`, `tests/unit/pythonSandbox.test.ts` | 2 specs E2E sur 3 sont cassées (anciens sélecteurs/boutons pré-D-20/D-28). `pythonSandbox.test.ts` n'exécute que 7 solutions sur 49. 0 test sur `worker/access.ts`, `worker/index.ts`, `readiness.ts`, ni les routes `prepa-ia/progress`. | Faux sentiment de sécurité sur le mobile/cloud et les exercices Python. | Réparer ou fusionner les specs E2E, exécuter les 49 solutions Python en test unitaire, ajouter des tests sur `worker/access.ts` et les nouvelles routes API. | M |
| 25 | Code | **Moyen** | `src/server/api.ts:402,423`, `src/server/db.ts:1395-1440`, `src/domain/planning_hebdo.json` (S01/S02/S05/S11/S13) | Dates obsolètes `'2026-11-02'` codées en dur dans `POST /api/sessions`, `POST /api/mock-exams` et `loadDemoData()` (violation Règle 5 `AGENTS.md`). S05 utilise `max_minutes: 2160` (36 h) alors que `PlanningView.tsx:48,295` affiche `35 h` en dur. `buildFullAppStatePayload` rejoue `runMigrations()` à chaque requête. | Dates par défaut fausses à la saisie et affichages incohérents. | Utiliser `getEffectiveTodayIso(settings)` partout, calculer dynamiquement les heures affichées dans `PlanningView`, exécuter `runMigrations()` une seule fois au démarrage. | S |
| 26 | UI | **Mineur** | `src/components/CoursHubView.tsx`, `src/components/CoursesView.tsx` (Podcasts), `src/components/InterviewSimulatorView.tsx` | Sur 1280 px, le 6e onglet `AWS DEA-C01` est coupé à droite dans `Cours` (`desktop_dark_03_cours_clf.png`) sans indicateur de défilement. Dans Podcasts, le compteur `28/44` compte encore les 16 DEA mis de côté. Quelques accents manquants dans `InterviewSimulatorView.tsx` (`Reponse attendue`, `Debriefing`, `Role`). | Petits accros visuels et impression d'avoir 16 podcasts manquants. | Rendre le rail d'onglets `Cours` plus compact ou ajouter un dégradé de défilement ; afficher `28/28` (hors DEA) pour Podcasts ; corriger les accents. | S |
| 27 | Docs | **Mineur** | `docs/05_planning_entretiens_et_replanification.md`, `docs/GUIDE_UTILISATEUR.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOIEMENT_CLOUD.md` | Sections 2-3 de `docs/05` (22 sem., 600 min, DEA, STAR), `GUIDE_UTILISATEUR.md` (5 cours, 29 fiches, Pitch STAR, dates nov. 2026), `ARCHITECTURE.md` (`server/standalone.ts`, schéma v1, DuckDB-WASM) et `DEPLOIEMENT_CLOUD.md` (`5 exercices threads`, `54 tests`) sont périmés. | Documentation trompeuse si tu t'y réfères ou si tu relances un agent dessus. | Mettre à jour ces 4 documents (ou archiver les sections historiques dans `docs/archive/`). | M |
| 28 | Code | **Mineur** | `src/workers/sandboxBridge.ts`, `src/App.tsx:47-55`, `scripts/`, `worker/tsconfig.json` | Code mort : `sandboxBridge.ts` (stub Phase 2 DuckDB-WASM), type `NavTab`, 40 scripts ponctuels (> 1,2 Mo) dans `scripts/`. Aussi : `tsc -p worker/tsconfig.json` échoue sur un checkout propre tant que `cloud:build` n'a pas généré `worker/generated/content.json`. | Bruit dans le dépôt et faux échec TypeScript en CI/local avant build. | Supprimer `sandboxBridge.ts` et `NavTab`, déplacer les scripts ponctuels hors du repo ou dans un dossier `archive`, ajouter un script `typecheck:all` qui génère d'abord le bundle. | S |

---

## 3. Avis détaillé par partie (A à E)

### Partie A : Logique du planning et du moteur

#### A.1 Plafonds hebdomadaires et relèvements D-28 (vérifié)
Le script de vérification sur `data/planning_hebdo.json` + `data/planning_entretiens.json` confirme que **toutes les 26 semaines respectent mathématiquement leur plafond effectif** (`total_cert_core = 19 804 min`, `bonus = 108 min`, `entretiens = 2 478 min`) :
- S01 : 716 / 720 min (`base 660 + cap_bonus_min 60`)
- S02 : 714 / 720 min (`base 660 + cap_bonus_min 60`)
- S03 (Noël) : 282 / 360 min ; S04 (Nouvel An) : 357 / 360 min (strictement sous 6 h, 0 entretien)
- S05 (école) : 2 139 / 2 160 min (`max_minutes: 2160`, soit 36 h) ; S06 : 2 100 / 2 100 min ; S09 : 2 048 / 2 100 min ; S10 : 2 061 / 2 100 min
- S11 : 670 / 690 min (`+30`) ; S13 : 665 / 690 min (`+30`)
- S18 à S22 (post-contrat) : 1 124, 1 142, 1 141, 1 190, 846 / 1 200 min
- S23 à S26 (réserve) : 159, 166, 190, 175 / 1 200 min (~17 h libres par semaine).

**Mon avis franc sur les relèvements S1, S2, S5, S11, S13 :**
- Ils sont pragmatiques pour ne décaler aucun cours Udemy avant le 2 avril, mais **il y avait mieux pour S1 et S2** : S3 (Noël) a 78 min libres sous 360 min, et S7 (examen CLF) a 75 min libres core (585/660), mais surtout **commencer le parcours à 12 h/semaine dès S1 et S2 (716 et 714 min) avec 0 minute de marge** expose au découragement dès la première semaine de travail réel. Il aurait été plus sain de limiter les entretiens de S1-S2 à 60 min (en reportant 2 séances sur S23-S26 qui ont 68 heures libres !) pour tenir strictement le plafond de 11 h dès le départ.
- Côté code (`src/domain/rescheduler.ts:249-265`), le mécanisme est asymétrique : `cap_bonus_min` est ignoré si `week_kind !== 'normal'`, ce qui a forcé à modifier `max_minutes` en dur à 2160 sur S05 (contredisant le libellé codé en dur `35 h` dans `PlanningView.tsx:48,295`). De plus, `cap_bonus_min` laisse 20 à 25 min de marge supplémentaire au-dessus de 11 h en S11/S13, que le replanificateur peut remplir.

#### A.2 Couverture, ordre des cours et échéances (vérifié via `tests/unit/planD27.test.ts` + inspection)
- **Zéro départ respecté** : 0 item coché au départ sur les 11 cours du catalogue (`2 549` items, 0 `done: true`).
- **Couverture et ordre** : `planD27.test.ts` (12 tests verts) vérifie que chaque leçon obligatoire des cours actifs est couverte exactement une fois dans l'ordre, que le cours LLM Engineering suit strictement l'ordre jour par jour, que CLF finit avant le 22 janvier (S7), dbt avant le 26 février (S12), Docker DCA avant le 16 avril (S19), et que tous les cours finissent en S22 (9 mai), laissant S23 à S26 en réserve (fin au plus tard le 4 juin).
- **Avant le 2 avril (fin de contrat)** : LLM Engineering est terminé en S14 et Docker est presque terminé en S17 (environ 3 h restantes en S18 sur compte personnel, puis n8n, cahier des charges, Data Science). C'est bien optimisé.

#### A.3 Examens, phases et mise de côté de DEA-C01 (vérifié)
- DEA-C01 est proprement retirée du planning (`0` tâche dans `planning_hebdo.json`) et des podcasts planifiés (`parked: true` sur les 16 épisodes).
- **Trois incohérences restent :**
  1. **Docker DCA (S19)** n'est pas traité comme une vraie certification dans le moteur (`CertCode`, `readiness.ts`, `rescheduler.ts`). Ses leçons ont une priorité inférieure aux entretiens (rang 4 vs 3).
  2. **`W23-C1` et `W26-C1`** (Quickstarts dbt en réserve) sont classés en `cert_code = 'DBT'` par `inferCertCodeFromWeekAndTask` (`rescheduler.ts:111-119`), empêchant la barre de progression `DBT` d'atteindre 100 % avant fin mai.
  3. **`progression.ts:333`** oublie le cours `weigel` dans le calcul de progression `DBT` (seul `toth` est agrégé).

#### A.4 Replanification : test des scénarios (vérifié dans `rescheduler.ts`)
Le moteur est bien structuré et utilise naturellement S23-S26 comme réserve, mais comporte **5 failles concrètes** :
1. **`postpone_task`** ne vérifie ni les dates d'examen (une tâche CLF de S6 peut être reportée en S8 après l'examen), ni `light_week` (une tâche <= 78 min reportée de S1/S2 atterrit dans Noël S3), et l'Essai 3 (`L502`) supprime les bonus d'une semaine cible *avant* de vérifier si la tâche compressée rentre.
2. **`missed_week`** affiche littéralement `(undefined)` dans l'historique (`L584`) pour toute tâche non-certif (Liora, LLM, Docker, Quickstart). Sur une semaine école (2 100 min), le déversement dans des semaines normales de 660 min disloque la préparation sans décaler l'examen.
3. **`exam_week_fatigue` sur S12 (dbt)** est une opération blanche (S12 a 0 bonus et 0 entretien), mais affiche tout de même un texte affirmant avoir réduit les entretiens de S12 à 20 min.
4. **`low_mock_score` et `exam_failure`** incrémentent la semaine d'examen sans contrôler le plafond cible (surcharge réelle de +95 min en S13 ou +102 min en S14 pour dbt).
5. **Promotion de bonus perdue** : `low_mock_score` passe un bonus en `core`, mais `task_states` n'a pas de colonne `priority`, donc l'effet disparaît au rechargement suivant.

#### A.5 Navigation des tâches (vérifié)
- `EXACT_INTERVIEW_PLANS` (27 clés) n'a **aucun code mort** : 27/27 clés correspondent aux 27 `plan_ref` de `planning_entretiens.json`, tous les `.md` et IDs `sql-*`/`py-*` existent.
- En revanche, `getPrepaIaGuide` (`taskNavigation.ts:954-955`) tronque silencieusement à 2 boutons, pénalisant 10 séances Prépa IA qui ont 3 ou 4 activités.

#### A.6 Persistance, Local vs Cloud et Git (vérifié)
- **Migrations v1 à v12** : idempotentes et transactionnelles, mais `v11` efface 10 tables sans avertissement sur une base pré-D-27, et `buildFullAppStatePayload()` rappelle `runMigrations()` à chaque requête HTTP.
- **Backup / Restore / Reset incomplets** : 3 tables (`podcast_progress`, `interview_simulations`, `competency_records`) sont totalement absentes de `exportBackup`, `importBackup`, `validateBackupPayload` et `resetAllUserData`.
- **Parité Local vs Cloud** : très bonne grâce à `ContentSource` et `DurableSqlDb`. Seul écart notable : les mutations multi-étapes dans `api.ts` (`/api/reschedule`, `/api/tasks/update`) ne sont pas enveloppées dans une transaction unique englobante.
- **`storage/user_data.sqlite` suivi par Git** : **problème grave à corriger immédiatement** (risque de perte de progression sur `git pull` et conflits binaires).

---

### Partie B : Entretiens et Prépa IA (logique et pédagogie)

#### B.1 Planning entretiens : 2 h/semaine, mélange et séquencement (vérifié)
- **Les 2 h/semaine sont réalistes** jusqu'au 2 avril (en complément des 9 h de certif/cours), et très confortables après le 2 avril (sur 20 h/semaine).
- **Le déséquilibre de fond est critique** : 67,3 % Prépa IA (AI/ML, Priorité 2) vs **4,8 % Data Engineering & System Design** (Priorité 1). Pour un objectif CDI **Data Engineer en priorité 1**, c'est inversé.
- **Fragmentation des jours Prépa IA** : découper un « jour » cohérent en tranches de 10 à 50 min étale J2 sur **5 semaines** (4 semaines entre les premières fiches et le QCM !) et place J5 (révision J1-J4) jusqu'à **3 mois** après J1. Des micro-séances comme `W09-I4` (10 min pour 1 fiche) ou `W17-I1` (15 min pour 1 cas orphelin) cassent le rythme.
- **Durées incohérentes via `plan_ref`** : `W24-I1` (FastAPI + Pydantic + async + 3 exos Python) est estimé **30 min** pour un plan calibré à **90 min** ; `W22-I2` (idempotence/backfill) est à **30 min** au lieu de **60 min**.
- **Entretien blanc en S26 (`W26-I1`, 31 mai)** : beaucoup trop tard. Un entretien blanc est un outil de diagnostic, pas une cérémonie de clôture à J-4 de la fin.

#### B.2 Prépa IA : SM-2, bugs et lien avec le planning (vérifié)
- **SM-2 à 10 min/semaine pour 323 cartes : mathématiquement intenable.**
  - À ~30 s/carte (~20 cartes/séance, 15 % d'oublis), sur 22 semaines (440 révisions), tu ne verras que **60 cartes sur 323 (18,6 %)** et **263 cartes ne seront jamais vues**. Même à 0 % d'erreur, tu n'atteins que 105 cartes (32,5 %). Couvrir les 323 cartes à 1 séance/semaine demanderait **45 à 70 min/semaine** (pic à 142 cartes/séance).
  - En plus, SM-2 est conçu pour un rythme quotidien (intervalles 1 j -> 6 j) : en rythme hebdomadaire, toutes les cartes à 1 j et 6 j s'empilent en file `due` et bloquent l'arrivée des nouvelles cartes.
- **Bug `newLimit = 15` (`prepaIa.ts:177`)** : comme `fresh` est recalculé en direct à chaque carte notée sans compter celles déjà faites aujourd'hui, le plafond de 15 est complètement inopérant.
- **Bug quiz J5 (`PrepaIaView.tsx:231-239`)** : le tableau `questions` se réordonne en plein quiz dès qu'une question `spread` est ratée, faussant l'affichage et sautant une question.
- **Points faibles (`prepaIa.ts:244-250`)** : effet « prison à vie » (un QCM raté une fois reste en point faible pour toujours même après maîtrise) et liste non cliquable.
- **Entretien blanc (`PrepaIaView.tsx:1100-1110`)** : doublon de présentation (`o1_3` et `o13_0`), séquence figée, omet J2 (XGBoost), J8 (LoRA) et J12 (System Design oral), n'utilise pas les points faibles.
- **Lien tâche terminée** : il faut a minima proposer un bouton/prompt « Marquer la tâche Wxx-Ix terminée » dès que tous les items de la séance sont faits (sans forcer en sens inverse pour éviter de cocher des fiches non lues).

#### B.3 Qualité des 75 fiches et généralisation (vérifié)
- **J1 à J8 : très bon niveau pédagogique.** Les fiches vérifiées (`f1_1`, `f1_4`, `f2_4`, `f4_3`, `f6_1`, `f7_2`, `f8_1`, `f8_2`) respectent tes 9 exigences (objectif clair, étapes avec exemples chiffrés, vocabulaire FR/EN, formules expliquées, avantages/limites, comparaisons, points d'entretien, réponse orale naturelle, sources).
- **J10 à J12 : baisse nette de qualité (ne tiennent pas le niveau).**
  - `f12_1` (Questions de cadrage) et `f12_3` (Parler de compromis) : champs `moins`, `cmp` et `src` **vides**, 1 seul point d'entretien, 2 mots de vocabulaire.
  - `f12_2` (Estimer à la louche) : `cmp` et `src` **vides**.
  - `f12_0` (Canevas de conception) : `cmp` **vide**.
  - 17 fiches (dont **toutes les 7 fiches de J10**) n'ont qu'un seul point `itw`.
  - Plusieurs champs télégraphiques (`f3_6` `plus: "Impact business direct."`, `f6_3` `use: "Toute application LLM."`, `f7_1` `use: "Tout RAG."`).
- **Erreurs / biais / sources douteuses :**
  - `f10_6` (Cloud GCP/Azure/AWS) : associe `Cloud Composer (Airflow)` à `Step Functions` (en oubliant **MWAA** et Glue Workflows) et `Pub/Sub` à `EventBridge/SQS` (en oubliant **SNS** et Kinesis).
  - **Biais GCP** : 17 sources `cloud.google.com` contre **0 source `aws.amazon.com`** sur les 75 fiches ; `f9_2` et `o9_0` mettent en avant Google ADK.
  - `f11_4` (RGPD / AI Act) : cite `artificialintelligenceact.eu` (site tiers, pas EUR-Lex) et omet le calendrier d'entrée en vigueur 2025-2027 (pratiques interdites fév. 2025, GPAI août 2025, haut risque août 2026/2027).
  - **146 QCM** : aucune URL source, aucune étiquette de provenance, aucune réfutation des options fausses (contraire à la Règle 4 de `AGENTS.md` ; 17 explications font moins de 40 caractères, ex. `q8_2`: `"7 milliards x 2 octets."`).
  - **3 tirets cadratins (`U+2014`)** dans `content/entretiens/prepa_ia.json` (fiche LSTM : portes Forget / Input / Output).
- **Généralisation :** aucune trace de `Onepoint`, `CodinGame`, prénoms d'interlocuteurs ou « l'offre » dans la Prépa IA. Restent des marqueurs implicites de cible ESN/GCP/banque : `speech` bloc 7 (« Snowflake, Databricks, Google Cloud, Microsoft » sans AWS), `o13_0` (« chez des clients variés »), et l'intitulé de J3 (« Évaluation et cas bancaires »).

#### B.4 Couverture Data Engineer (Prio 1) & AI Engineer (Prio 2) en 2027
- **Les retraits D-28 vont trop loin côté Data Engineering.** Retirer la POO avancée est une bonne décision. En revanche, retirer **OLTP/OLAP**, **Parquet / Iceberg / Delta Lake**, toute culture conceptuelle **Spark / Kafka**, et **`asyncio` Python** (alors que tu as FastAPI `async` en S24 et des appels API LLM en AI Engineering) crée des trous béants pour des entretiens Data Engineer en 2027.
- **Ce qu'il manque :** (1) stockage colonnaire, micro-partitions Snowflake, formats ouverts Iceberg/Delta, CDC ; (2) orchestration & observabilité data (Airflow/Dagster, DAG, retries, SLA, data contracts, lineage) ; (3) 2 études de cas System Design Data Engineer (ELT Snowflake+dbt, coûts, qualité, incrémental) ; (4) 1 séance de culture distribuée (quand choisir SQL/Snowflake vs Spark, batch vs Kafka) ; (5) `asyncio` / appels API concurrents et ingestion documentaire incrémentale pour RAG ; (6) rééquilibrage AWS (Bedrock, SageMaker, MWAA, Glue) face à GCP.

---

### Partie C : Contenu du reste de l'application

- **Chiffres réels vérifiés :** 56 chapitres d'entretien (10 Python, 14 SQL, 12 DE, 10 AIE, 5 ML, 5 Software), 49 exercices Python (12 catégories), 105 exercices SQL (4 datasets, 100 % valides), 309 questions d'entretien, 11 cours au catalogue (2 549 items), 44 podcasts (28 actifs + 16 DEA mis de côté).
- **Écarts dans l'UI :**
  - `InterviewCoursesView.tsx:26` : fallback Python codé en dur à `13` (réel : `10`).
  - `CompetencyMatrixView.tsx:140-145` : conserve `python_concurrency`, `Calcul distribué et Spark`, `Architecture Lakehouse & Formats ouverts`, avec des `recommendedCategory` qui ne correspondent plus aux clés de `python_exercises.json` et des libellés sans accents (`0 / 20 validees`, `A demarrer`, `0/3 reussites`).
  - `PythonEditorView.tsx:22` : garde la catégorie `10. Concurrence, Asyncio & Rate Limiting` pour un seul exercice (`py-050`, `ThreadPoolExecutor`, incompatible Pyodide).
- **Cours Markdown & exercices :**
  - `content/entretiens/courses/python/12_algorithmique_fenetre_intervalles_dag.md` cite encore `py-004` et `py-008` (supprimés en D-28) et confond `py-002` avec la fenêtre glissante (`py-020`).
  - Les **22 cours Python et SQL** portent d'anciens en-têtes `Tâche associée : Wxx-Ix` (6 pointent sur des IDs inexistants en S3/S4/S7, 16 sur une autre tâche).
  - **Qualité des tests Python :** `py-035` (`@timed`) ne vérifie pas la valeur retournée ; `py-050` accepte une implémentation factice ; `py-031` ne teste pas la propagation d'exception ; 10 exercices sur 49 n'ont qu'une seule assertion sans cas limites.
  - **Qualité des tests SQL :** très bonne (105/105 validés, 0 `SELECT *`, 0 `LIMIT` sans `ORDER BY`). Quelques accents manquants dans les consignes (`Selectionne`, `superieures`).
- **Documents périmés :**
  - `docs/05_planning_entretiens_et_replanification.md` : sections 2 et 3 totalement obsolètes (22 sem., 600 min, DEA, STAR, fêtes S8).
  - `docs/GUIDE_UTILISATEUR.md` : dates nov. 2026, 5 cours Udemy, 29 fiches, Pitch STAR, section « F. Espace Projets STAR » supprimée.
  - `docs/ARCHITECTURE.md` : `server/standalone.ts` inexistant, schéma v1, 22 semaines, DuckDB-WASM.
  - `docs/DEPLOIEMENT_CLOUD.md` : mentionne `5 exercices à threads` (L15, alors que L61 dit 1 seul `py-050`) et `54 tests` (réel : 99 tests dans 15 fichiers).

---

### Partie D : UX / UI et design (audit écran par écran)

#### D.1 Bilan technique & accessibilité (vérifié sur 36 vues via Playwright)
- **Zéro débordement horizontal (`overflowX = 0`)** sur les 36 combinaisons (1280 px et 390 px, sombre et clair).
- **Zéro erreur JavaScript / console** sur tout le parcours.
- **Zéro couleur en dur** dans `src/components/*.tsx`, **`prefers-reduced-motion`** bien présent (`src/index.css:2191`), **skip link** (« Aller au contenu ») et **focus clavier visible** (`2px solid #8b95ff`) vérifiés au Tab sur 15 éléments consécutifs.
- **Points à corriger :**
  - `PrepaIaView.tsx:51` : titres de section à `0.72rem` (11,52 px < 12 px).
  - `PrepaIaView.tsx:162-178` : `role="tablist"` avec enfants utilisant `aria-pressed` sans `role="tab"`.
  - `PrepaIaView.tsx` (mode Oral) : **4 `<textarea>` sans `<label>` ni `aria-label`**.
  - `SettingsView.tsx` : `<input type="file">` 1x1 px (classique visuellement caché, vérifier `sr-only` propre).
  - Contrastes : tous les textes standards passent WCAG AA >= 4,5:1 dans les deux thèmes (le seul signalement script sur `SPAN.brand-mark` en thème clair est un faux positif dû au dégradé CSS, vérifié visuellement sur `desktop_light_01_today.png` où « CDI » blanc sur indigo est parfaitement lisible).

#### D.2 Revue écran par écran
1. **Aujourd'hui (`desktop_dark_01_today.png`, `mobile_dark_01_today.png`)** :
   - **Clarté 3 secondes : excellente.** Semaine 1/26, minutes faites/prévues, plafond, carte « À faire maintenant », bloc Examens à droite.
   - **Réserves :** Sur W01-C1 (tâche Udemy Merico 263 min), le bouton principal est `Lire les chapitres CLF-C02 →` au lieu d'ouvrir le suivi Udemy/leçons 1-35 ; le bloc « Comment faire » ouvert par défaut prend la moitié de la hauteur sur mobile.
2. **Planning (`desktop_dark_02_planning.png`, `mobile_dark_02_planning.png`)** :
   - **Points forts :** Semaine courante seule dépliée, filtres secondaires repliés, badges clairs (`0/11 tâches`, `716/720 min`), codes couleurs par certif nets.
   - **Réserves :** En S05, affiche `35 h` au lieu de `36 h`. Sur mobile, les chips de période (`Toutes | CLF-C02 | dbt...`) se coupent à droite sans dégradé de scroll.
3. **Cours (`desktop_dark_03_cours_clf.png`, `03b_cours_liora.png`, `03c_cours_udemy.png`)** :
   - **Points forts :** Vue École Liora très claire (anneau de progression, semaines école, sprints). Fiches/banque/examen blanc bien organisés.
   - **Réserves :** Même sur desktop 1280 px, le 6e onglet (`AWS DEA-C01`) est coupé à droite du contrôle segmenté.
4. **Pratique > Prépa IA (`desktop_dark_04_pratique_prepaia.png`, `04b_flashcards`, `04c_oral`, `mobile_dark_04`)** :
   - **Diagnostic franc :** C'est l'écran qui a le plus besoin de refonte UX.
   - **Parcours depuis le planning :** fluide pour 1-2 modes, mais cassé pour les 10 séances à 3-4 modes (boutons manquants) ; le bandeau « Séance en cours » reste collé même si tu changes de mode ou de jour.
   - **Navigation :** 3 barres empilées (Pratique + Modes + Jours) dévorent > 55 % de l'écran sur mobile ; `J5 révision` est rejeté après `J12` ; aucune vue d'ensemble des 13 jours.
   - **Flashcards sur mobile :** l'état vide n'a pas de CTA vers le Jour 1 ; les versos longs (jusqu'à 1 132 car.) méritent une typographie aérée et des boutons SM-2 fixes en bas d'écran (pouce).
   - **Oral et chronomètre :** les 4 oraux empilés avec 4 grands textareas sont lourds sur téléphone (mieux : 1 question à la fois avec pagination `1/4`). Le chronomètre est utile mais manque d'un repère visuel à 2 min (passage en ambre à 02:00, rouge à 02:30).
5. **Pratique > SQL / Python / Simulateur (`04d_sql`, `04e_python`, `04f_sim`)** :
   - Éditeurs SQL et Python très propres sur desktop (2 colonnes, chronomètre, filtres). Sur mobile, la liste d'exercices et l'éditeur restent utilisables mais denses. Simulateur propre visuellement mais contenu désynchronisé de D-28.
6. **Podcasts (`mobile_dark_05_podcasts.png`)** :
   - Très bon sur mobile (gros boutons Play ronds, méthode des 3 écoutes repliée). Le compteur `28/44` inclut encore les 16 DEA mis de côté.
7. **Écrans secondaires (`06_competences`, `07_seances`, `08_revision`, `09_reglages`)** :
   - Réglages, Journal des séances et Révision espacée sont propres et lisibles. Compétences souffre d'accents manquants et de cartes obsolètes (Spark, Lakehouse, Concurrence).

#### D.3 Propositions de refonte pour les 5 écrans prioritaires

**1. Pratique > Prépa IA (priorité UX n°1)**
- Remplacer les 2 rangées de chips sur mobile par : une barre de modes scrollable sur 1 ligne (avec dégradé latéral) + un sélecteur compact `< Jour 1 : Fondamentaux ML (0/8) v >` ouvrant un tiroir/grille « Vue d'ensemble des 13 jours » (avec barre de progression par jour et J5 remis entre J4 et J6).
- Rendre le bandeau « Séance en cours » contextuel (checklist des 2 à 4 activités de la séance + bouton `Marquer Wxx-Ix terminée` + croix de fermeture).
- En mode Oral : afficher 1 question à la fois (`1/4`) + chrono avec seuil visuel `02:00`.

```text
+-------------------------------------------------------+
| [Séance W01-I1 : J1 Fiches 1-5]  [3/5]  [Terminer] [x]|
+-------------------------------------------------------+
| [Vue 13j] | Cours | Flashcards | QCM | Oral | Cas ... |
+-------------------------------------------------------+
| [<]  J1 : Fondamentaux du ML  (0/8 fiches)  [v]  [>]  |
+-------------------------------------------------------+
|  [x] 1. Les familles d'apprentissage           [Lu]   |
|  [ ] 2. Biais et variance                   [Ouvrir >]|
|  [ ] 3. Surapprentissage et régularisation  [Ouvrir >]|
+-------------------------------------------------------+
```

**2. Aujourd'hui**
- Aligner le CTA principal de chaque tâche sur son action réelle (ex. pour Merico Udemy : `Ouvrir le suivi Udemy (leçons 1-35) →` en primaire, `Chapitres CLF-C02` en secondaire).
- Replier « Comment faire » par défaut sur mobile (ou n'afficher que l'étape 1 en 2 lignes + « Voir tout ») pour voir immédiatement la 2e tâche et la carte « À écouter aujourd'hui » sans scroller.

```text
+-----------------------------------+-------------------+
| SEMAINE 1 / 26    [< S1 >]        | EXAMENS           |
| 0 / 716 min  [======     ] 12 h   | * CLF-C02   J-46  |
+-----------------------------------+ * dbt       J-81  |
| A FAIRE MAINTENANT                | * Docker    J-130 |
| [CLF-C02] [Obligatoire]   W01-C1  | Contrat : J-116   |
| Merico leçons 1 à 35 (263 min)    +-------------------+
| [Suivi Udemy 1-35 ->] [Terminer]  | A ECOUTER AUJ.    |
| [v Guide (3 étapes)] [Reporter]   | (>) CLF-AUDIO-01  |
+-----------------------------------+-------------------+
```

**3. Planning**
- Afficher le vrai plafond dynamique de la semaine dans le badge (`École Liora, 36 h` pour S05 au lieu de `35 h` en dur) et signaler visuellement les 5 semaines à plafond relevé (`Plafond ajusté D-28`).
- Ajouter un bouton « Simuler avant d'appliquer » sur les scénarios de replanification (prévisualisation des semaines touchées et des bonus sacrifiés avant d'écrire en base).

```text
+-------------------------------------------------------+
| Semaine 5 (4-10 janv.) [Ecole Liora 36 h*] 2139/2160m |
| [+] Replanifier : [Semaine ratee] [Previsualiser ->]  |
|   Apercu : 0 bonus coupe, 4 taches -> S23 (reserve)   |
+-------------------------------------------------------+
```

**4. Cours (navigation principale)**
- Raccourcir les libellés d'onglets (`CLF-C02`, `dbt`, `Udemy (8)`, `Liora`, `Snowflake`, `DEA (pause)`) pour que les 6 onglets tiennent sans coupure sur 1280 px, avec un dégradé de scroll horizontal sur mobile.

```text
+-------------------------------------------------------+
| [CLF-C02] [dbt] [Udemy 8] [Liora] [Snowflake] [DEA*]  |
+-------------------------------------------------------+
```

**5. Pratique > Simulateur & Compétences**
- Dans `Simulateur`, ajouter un mode **« Entretien Data Engineer (Snowflake + dbt + SQL + Python) »** aligné sur ton vrai planning, et brancher le filtre `seniority` + les 81 questions MLE/DS.
- Dans `Compétences`, retirer ou marquer « Hors planning D-28 » les 3 compétences non travaillées (Concurrence, Spark, Lakehouse), corriger les accents, et ajouter un bouton « S'entraîner » qui ouvre réellement la bonne catégorie d'exercices.

```text
+-------------------------------------------------------+
| COMPETENCES (17 actives / 3 hors planning)            |
| [Toutes] [Data Eng (7)] [AI & LLM (7)] [Algo/SW (3)]  |
| +------------------------+ +------------------------+ |
| | SQL analytique         | | Modelisation Kimball   | |
| | 0/3 reussites | A faire| | 0/3 reussites | A faire| |
| | [Pratiquer SQL ->]     | | [Ouvrir cours DE ->]   | |
| +------------------------+ +------------------------+ |
+-------------------------------------------------------+
```

---

### Partie E : Code, performance, sécurité et tests

- **Qualité du code :** Typage TypeScript très propre (seulement 6 `any`, 0 `@ts-ignore`). En revanche, **6 composants/modules dépassent 900 lignes** (`CertificationsView.tsx` 1 647 L, `db.ts` 1 508 L, `PrepaIaView.tsx` 1 209 L, `CoursesView.tsx` 984 L, `taskNavigation.ts` 912 L, `api.ts` 905 L). `PrepaIaView.tsx` devrait être découpé en sous-composants (`PrepaFiches`, `PrepaFlashcards`, `PrepaQcm`, `PrepaOral`, `PrepaMock`) dans `src/components/prepa/`.
- **Performance :**
  - Frontend : **565,98 Ko** (155,86 Ko gzip) dans un seul chunk car `App.tsx`, `CoursHubView.tsx` et `InterviewsHubView.tsx` n'utilisent aucun `React.lazy`. Découper par route/onglet ferait tomber le chargement initial sous ~180 Ko brut (~55 Ko gzip).
  - Worker Cloudflare : `worker/generated/content.json` pèse **3 791 Ko** (160 fichiers), dont 663 Ko pour DEA-C01 (hors planning), 590 Ko pour `catalogue_formations.json`, 481 Ko pour `prepa_ia.json`, 394 Ko pour `interview_questions.json`. Mettre en cache les JSON parsés côté Worker (zéro coût de re-parsing) et servir les contenus statiques lourds via `env.ASSETS` ou R2 réduira nettement la mémoire et les cold starts.
  - Réseau mobile : éviter de renvoyer tout `staticData` dans les réponses de `POST /api/tasks/update` et `POST /api/courses/lessons` (ne renvoyer que l'état utilisateur mis à jour).
- **Sécurité :**
  - **Cloud** : `worker/access.ts` est bien conçu (vérification JWT cryptographique via `jose`, fail-closed HTTP 503, regex anti-path-traversal sur R2, `preview_urls: false`). Durcir la validation des corps POST (taille max + schéma strict sur `prepa-ia/progress`, `simulations`, `competencies/record`) et protéger la sandbox SQL contre les CTE récursifs infinis.
  - **Local** : **corriger d'urgence `--host 0.0.0.0`** dans `package.json` et restreindre la sandbox SQL (`PRAGMA query_only = ON`, blocage `ATTACH`) ainsi que `timeoutMs` / `process.env` côté Python.
- **Tests :**
  - 15 fichiers unitaires, **99 tests verts** en 16,5 s. `planD27.test.ts` et `planD28.test.ts` sont très utiles mais certains chiffres exacts codés en dur (`2478`, `720`/`690`) casseront au moindre rééquilibrage.
  - Trous à combler : réparer `screenshots.spec.ts` et `interactive_screenshots.spec.ts`, exécuter les **49 solutions Python** (et non 7/49) dans `pythonSandbox.test.ts`, ajouter des tests unitaires sur `worker/access.ts`, `readiness.ts`, `backupValidator.ts` (avec les 3 tables manquantes) et les routes Prépa IA.

---

## 4. Top 10 des actions (par ordre de priorité et d'échéances)

**Urgent (cette semaine, avant S2, pour protéger tes données et tes révisions CLF du 22 janvier) :**
1. **Sécuriser le mode local et Git (Effort S)** : retirer `--host 0.0.0.0` de `package.json` et sortir `storage/*.sqlite` de Git (`.gitignore` + `git rm --cached`).
2. **Compléter Backup / Restore / Reset (Effort M)** : ajouter `podcast_progress`, `interview_simulations`, `competency_records` dans `exportBackup`, `importBackup`, `validateBackupPayload` et `resetAllUserData`.
3. **Corriger les 3 bugs Prépa IA avant d'enchaîner J1-J5 (Effort S)** : plafond `newLimit = 15` dans `getPrepaDueCards`, figer `revisionQuestions` en J5, et corriger les 10 tâches multi-modes tronquées dans `taskNavigation.ts` (+ retirer les 3 tirets cadratins de `prepa_ia.json`).
4. **Durcir les sandboxes SQL/Python et les validations POST (Effort M)** : bloquer `ATTACH` + `query_only = ON` en SQL, borner `timeoutMs` et filtrer `env` en Python, valider `prepa-ia/progress` / `simulations` / `competencies/record`.

**Avant l'examen dbt (26 février, S12) :**
5. **Corriger le moteur de progression et de replanification (Effort M)** : inclure `weigel` dans `DBT`, exclure `W23-C1`/`W26-C1` de `DBT`, borner `postpone_task` avant les examens, contrôler le plafond dans `low_mock_score`/`exam_failure`, persister `priority` dans `task_states`, corriger `exam_week_fatigue` S12 et les dates `'2026-11-02'` en dur.
6. **Refondre l'ergonomie mobile de Prépa IA + lien tâche terminée (Effort M)** : réduire la hauteur de navigation sur mobile, remettre J5 entre J4 et J6, ajouter la vue d'ensemble 13 jours, rendre le bandeau de séance contextuel avec bouton « Terminer », corriger la « prison à vie » des points faibles et les 4 `textarea` sans `aria-label`.
7. **Recalibrer la stratégie Flashcards SM-2 (Effort M)** : trancher entre deck resserré (~100 cartes) ou micro-séances quotidiennes de 5 min sur mobile, car 10 min/semaine ne couvrent que 18,6 % des 323 cartes.

**Avant la fin du contrat (2 avril, S17) et Docker DCA (16 avril, S19) :**
8. **Promouvoir Docker DCA dans le moteur et rééquilibrer les entretiens vers Data Engineer (Effort L)** : donner à DCA le rang de priorité examen entre S13 et S19 ; remonter le Data Engineering (OLTP/OLAP, Parquet/Iceberg, orchestration, 2 cas DE, `asyncio`) de 4,8 % à ~20-25 % ; avancer le 1er entretien blanc vers S13-S14 ; corriger `InterviewSimulatorView` (81 questions MLE/DS + `seniority`) et `CompetencyMatrixView`.
9. **Compléter les fiches J10-J12 et le rééquilibrage AWS (Effort M)** : remplir `moins`/`cmp`/`src` sur `f12_0` à `f12_3`, corriger `f10_6` (MWAA, SNS, Kinesis), mettre à jour `f11_4` (AI Act 2025-2027), généraliser `speech` bloc 7 et `o13_0`.
10. **Optimiser les performances, réparer les tests E2E et nettoyer docs/code mort (Effort L)** : `React.lazy` sur les vues lourdes, cache JSON côté Worker, réparer les 2 specs E2E + tester 49/49 solutions Python, mettre à jour `docs/05`, `GUIDE_UTILISATEUR.md`, `ARCHITECTURE.md`.

---

## 5. Questions pour moi (décisions qui t'appartiennent)

1. **Rééquilibrage entretiens (Data Engineer Prio 1 vs AI Engineer Prio 2) :** Veux-tu garder le planning D-28 actuel (67 % Prépa IA / 5 % DE) ou réallouer ~350-400 min de Prépa IA vers le Data Engineering (OLTP/OLAP, Parquet/Iceberg, orchestration, culture Spark/Kafka, `asyncio` et 2 cas DE) ?
2. **Stratégie Flashcards Prépa IA (323 cartes) :** Vu qu'une séance de 10 min/semaine ne permet de voir que ~19 % des cartes, préfères-tu : (a) faire 5 min/jour sur téléphone hors budget planning, (b) réduire le deck à ~100 cartes essentielles, ou (c) garder les 323 cartes en révision libre sans SM-2 hebdomadaire ?
3. **Plafonds S1 et S2 (12 h vs 11 h) :** Souhaites-tu garder S1 et S2 à 12 h (716 et 714 min, sans marge) ou déplacer 60 min d'entretiens de S1 et S2 vers la réserve S23-S26 pour respecter strictement 11 h dès le départ ?
4. **Entretien blanc :** Souhaites-tu conserver un seul entretien blanc en S26 (31 mai), ou en placer un 1er intermédiaire en S13-S14 et un 2e en S23-S24 ?
5. **QCM Prépa IA (146 questions) :** Souhaites-tu qu'on enrichisse leurs explications avec réfutation de chaque option fausse et source officielle (pour aligner sur la Règle 4 de `AGENTS.md`), ou les laisser tels quels pour ne pas toucher au contenu d'origine ?
6. **Contenu DEA-C01 dans le Worker Cloudflare (663 Ko) :** Veux-tu le garder embarqué dans le Worker ou le sortir du bundle Worker (servi à la demande depuis `ASSETS`/R2) tant que la certification est mise de côté ?

---

## 6. Annexes

### 6.1 Commandes exécutées et résultats

| Commande | Résultat | Notes |
|---|---|---|
| `npx tsc --noEmit -p tsconfig.json` | **Succès (code 0)** | 0 erreur TypeScript. |
| `npx tsc --noEmit -p worker/tsconfig.json` (avant `cloud:build`) | **Échec (code 1)** | `TS2307: Cannot find module './generated/content.json'` tant que le bundle n'est pas généré. |
| `npm test` | **Succès (code 0)** | 15 fichiers, **99 tests passés** en 16,46 s. |
| `npm run cloud:build` | **Succès (code 0)** | `dist/assets/index-kFuLYoZP.js` : **565,98 Ko** (gzip 155,86 Ko, avertissement Vite > 500 Ko) ; `index.css` : 38,01 Ko ; `worker/generated/content.json` : **160 fichiers, 3 791 Ko**. |
| `npx tsc --noEmit -p worker/tsconfig.json` (après `cloud:build`) | **Succès (code 0)** | 0 erreur TypeScript une fois `content.json` généré. |
| `git ls-files storage/ worker/generated/` | **Succès (code 0)** | Confirme que `storage/user_data.sqlite` et `storage/e2e_test_data.sqlite` sont suivis par Git (`worker/generated/` non suivi). |
| Audit Playwright multi-vues (1280x800 & 390x844, sombre & clair) | **Succès (code 0)** | 42 captures produites, 0 erreur console, 0 débordement horizontal, 4 `<textarea>` sans label dans Prépa IA Oral. |

### 6.2 Captures d'écran réalisées (`docs/audit_captures/`)

42 captures générées sur base jetable (`%TEMP%\audit.sqlite`, date effective 7 décembre 2026) :
- **Desktop sombre (1280x800) :** `desktop_dark_01_today.png`, `desktop_dark_02_planning.png`, `desktop_dark_03_cours_clf.png`, `desktop_dark_03b_cours_liora.png`, `desktop_dark_03c_cours_udemy.png`, `desktop_dark_04_pratique_prepaia.png`, `desktop_dark_04b_prepaia_flashcards.png`, `desktop_dark_04c_prepaia_oral.png`, `desktop_dark_04d_pratique_sql.png`, `desktop_dark_04e_pratique_python.png`, `desktop_dark_04f_pratique_sim.png`, `desktop_dark_05_podcasts.png`, `desktop_dark_06_competences.png`, `desktop_dark_07_seances.png`, `desktop_dark_08_revision.png`, `desktop_dark_09_reglages.png`.
- **Desktop clair (1280x800) :** `desktop_light_01_today.png`, `desktop_light_02_planning.png`, `desktop_light_03_cours_clf.png`, `desktop_light_04_pratique_prepaia.png`, `desktop_light_05_podcasts.png`.
- **Mobile sombre (390x844) :** `mobile_dark_01_today.png`, `mobile_dark_02_planning.png`, `mobile_dark_03_cours_clf.png`, `mobile_dark_03b_cours_liora.png`, `mobile_dark_03c_cours_udemy.png`, `mobile_dark_04_pratique_prepaia.png`, `mobile_dark_04b_prepaia_flashcards.png`, `mobile_dark_04c_prepaia_oral.png`, `mobile_dark_04d_pratique_sql.png`, `mobile_dark_04e_pratique_python.png`, `mobile_dark_04f_pratique_sim.png`, `mobile_dark_05_podcasts.png`, `mobile_dark_06_competences.png`, `mobile_dark_07_seances.png`, `mobile_dark_08_revision.png`, `mobile_dark_09_reglages.png`.
- **Mobile clair (390x844) :** `mobile_light_01_today.png`, `mobile_light_02_planning.png`, `mobile_light_03_cours_clf.png`, `mobile_light_04_pratique_prepaia.png`, `mobile_light_05_podcasts.png`.
