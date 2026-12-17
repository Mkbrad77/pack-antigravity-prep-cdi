# Registre des Décisions Techniques et Pédagogiques

**Date de création et de révision :** 31 octobre 2026  
**Auteur :** Antigravity (Chef de projet pédagogique Data & AI Engineering)  
**Projet :** Préparation Intensive Certifications & Recrutement CDI (Auren Moyo)

---

## 1. Décision D-01 : Séquencement Chronologique des Trois Certifications

> **Remplacée par D-18** (ordre et dates en vigueur depuis le 6 novembre 2026).

- **Date :** 31 octobre 2026
- **Décision prise :** Maintenir l'ordre chronologique strict :
  1. AWS Certified Cloud Practitioner (CLF-C02) : examen le 20 novembre 2026.
  2. AWS Certified Data Engineer Associate (DEA-C01) : examen le 4 ou 5 février 2027.
  3. dbt Analytics Engineering : examen le 19 mars 2027 (ajustable/reportable).
- **Justification :**
  - *Pédagogique :* Le passage préalable de CLF-C02 fournit le socle global AWS (IAM, VPC, sécurité, facturation) nécessaire pour aborder sereinement les services data spécialisés de DEA-C01.
  - *Financière :* La réussite de CLF-C02 débloque immédiatement un bon de réduction officiel AWS de 50 % ("Exam Discount Benefit"), réduisant le coût d'inscription de DEA-C01 de 150 USD à 75 USD.
  - *Marché de l'emploi :* L'analyse de 120 offres de CDI démontre que DEA-C01 est la certification la plus demandée et valorisée pour les profils Data Engineer et AI Engineer. La certification dbt intervient ensuite en perfectionnement analytique.

---

## 2. Décision D-02 : Rationalisation du Programme d'Entretiens sur 2 400 Minutes

- **Date :** 31 octobre 2026
- **Décision prise :** Restructurer les 141 chapitres de `programme_cible_chapitres.md` pour respecter rigoureusement le volume de 2 400 minutes (40 heures réparties sur 22 semaines) alloué dans `planning_hebdo.json`.
- **Justification :**
  - Les 141 chapitres bruts auraient exigé plus de 7 500 minutes de travail, créant une surcharge de 300 % incompatible avec la contrainte absolue de 8 à 10 heures hebdomadaires (tâches de certification incluses).
  - Auren possède déjà une formation d'ingénieur EPITA, les bases de Python/SQL et la certification Snowflake SnowPro Core (obtenue le 29 octobre 2026).
  - 93 chapitres élémentaires ou redondants avec les cours de certification sont validés comme acquis ou révisés en synergie avec les cours Udemy/AWS. L'effort d'entraînement aux entretiens est concentré sur les compétences les plus éliminatoires : live coding (SQL fenêtré, structures de données Python), System Design data (idempotence, shuffles Spark, streaming Kafka) et architectures RAG.

---

## 3. Décision D-03 : Format "Fiches Mémos" pour les Modules 5 (ML) et 6 (Software Engineering)

- **Date :** 31 octobre 2026
- **Décision prise :** Condenser les modules secondaires 5 (Machine Learning & Deep Learning) et 6 (Software Engineering & Production) sous la forme de 10 fiches mémos de synthèse opérationnelle (180 minutes au total), au lieu de chapitres d'exercices longs.
- **Justification :**
  - La priorité numéro 1 d'Auren est le métier de Data Engineer, suivi d'AI Engineer.
  - En entretien Data Engineer, les questions de ML pur restent conceptuelles (évaluation de métriques, dérive de données). Les fiches mémos permettent de mémoriser les réponses attendues sans grever le temps alloué au SQL avancé, au code distribué et à l'infrastructure cloud.

---

## 4. Décision D-04 : Demande Systématique de l'Aménagement AWS ESL +30 Minutes

- **Date :** 31 octobre 2026
- **Décision prise :** Solliciter l'aménagement "ESL +30 MINUTES" sur le compte AWS Certification avant toute prise de rendez-vous d'examen.
- **Justification :**
  - Les examens AWS (en particulier DEA-C01) comportent des énoncés de scénarios longs et denses en anglais.
  - Bien qu'Auren possède un niveau B2, 30 minutes supplémentaires gratuites réduisent le stress de lecture, améliorent la relecture des questions à choix multiples complexes et augmentent le taux de réussite dès la première tentative.

---

## 5. Décision D-05 : Règles de Replanification Dynamique à Capacité Constante

> **Plafonds et fusible mis à jour par D-18** (principes inchangés).

- **Date :** 31 octobre 2026
- **Décision prise :** Adopter un moteur de replanification stricte qui :
  1. Ne dépasse jamais 10 heures par semaine (6 heures en période de fêtes).
  2. Supprime en priorité les modules et leçons étiquetés `bonus`.
  3. Utilise l'examen dbt (19 mars 2027) comme fusible temporel en cas de retard sur DEA-C01.
- **Justification :**
  - La consigne stipule : "Ne crée jamais une dette de travail impossible à rattraper".
  - Les retards imprévus (charge professionnelle en alternance, impératifs personnels) ne doivent pas s'empiler en fin de parcours, mais être absorbés par l'élagage méthodique des éléments non indispensables.

---

## 6. Décision D-06 : Politique Anti-Plagiat et Traçabilité des Questions

- **Date :** 31 octobre 2026
- **Décision prise :** Bannir toute reproduction de contenus payants (Udemy, braindumps d'examen, énoncés commerciaux LeetCode). Chaque ressource ou question créée dans l'application doit porter un tag de provenance explicite (`officielle`, `communauté`, `générée par IA et vérifiée dans la documentation`, `générée par IA non vérifiée`).
- **Justification :**
  - Respect scrupuleux de la propriété intellectuelle et conformité légale.
  - Transparence totale pour le candidat afin qu'il sache exactement sur quelle base d'autorité repose chaque notion technique apprise.

---

## 7. Décision D-07 : Persistance SQLite Locale via `node:sqlite` (Phase 2)

- **Date :** 31 octobre 2026
- **Décision prise :** Utiliser une base de données SQLite locale stockée dans un fichier physique sur disque (`storage/user_data.sqlite`) via le module natif `node:sqlite` (`DatabaseSync` de Node.js v24), exposée à l'application React par un serveur local intégré à Vite (`vite.config.ts` / `server/standalone.ts`), et complétée par un export/import JSON daté.
- **Justification :**
  - *Fiabilité du stockage :* Le stockage uniquement dans le navigateur (`IndexedDB` / `localStorage`) est vulnérable au nettoyage du cache ou au changement de navigateur. Un fichier SQLite local garantit la persistance durable sur le disque Windows tout en permettant des transactions ACID atomiques.
  - *Simplicité d'installation sur Windows :* L'utilisation du module natif `node:sqlite` de Node.js v24 évite toute compilation C++ (`node-gyp` / `better-sqlite3`), garantissant un démarrage immédiat par `npm run start` ou `demarrer.bat`.

---

## 8. Décision D-08 : Arbitrage des Écarts de Durées entre `docs/04` et `docs/05` (Phase 2)

- **Date :** 31 octobre 2026
- **Décision prise :** Retenir exclusivement les durées hebdomadaires et par chapitre de `docs/05_planning_entretiens_et_replanification.md` (encodées dans `data/planning_entretiens.json`) comme source de vérité pour les entretiens, et `data/planning_hebdo.json` pour les certifications.
- **Justification :**
  - Une revue croisée a révélé des écarts de durées dans `docs/04_programme_pedagogique.md` : le détail des chapitres du Module 4 (AI Engineering) y totalise 440 minutes (ou 480 minutes avec le chapitre optionnel 4.14), le tableau récapitulatif en bas de `docs/04` affiche 360 minutes, tandis que le planning hebdomadaire de `docs/05` planifie exactement 380 minutes (Semaines 15 à 18 : 80 + 120 + 120 + 60 min). De même, les Modules 5 et 6 sont décrits à 90 minutes chacun dans le corps de `docs/04` mais planifiés à 60 minutes chacun en Semaines 18 et 19 dans `docs/05`.
  - Seul le découpage de `docs/05` respecte à la minute près les budgets `interview_budget_min` de chaque semaine de `data/planning_hebdo.json` pour un total exact de 2 400 minutes.

---

## 9. Décision D-09 : Correction des Deux Défauts du Pseudo-Code de Replanification de `docs/05` (Phase 2)

- **Date :** 31 octobre 2026
- **Décision prise :** Corriger dans l'implémentation (`src/domain/rescheduler.ts`) deux lacunes identifiées dans le pseudo-code de la section 2.2 de `docs/05_planning_entretiens_et_replanification.md` :
  1. **Application effective du Principe 2 (Priorité à l'examen le plus proche) :** Le pseudo-code initial traitait `taches_core_manquees` sans les trier par proximité d'examen. L'implémentation trie désormais les tâches Core par priorité stricte d'échéance : `CLF-C02` (20 nov 2026) > `DEA-C01` (5 fév 2027) > `Entretiens Core` > `dbt` (19 mars 2027). De plus, lorsqu'une semaine future manque de place pour absorber une tâche Core de l'examen le plus proche, le moteur sacrifie d'abord les tâches `bonus` de cette semaine cible, puis peut compresser les tâches d'entretien de la semaine cible afin de garantir que les leçons Core de certification ne prennent aucun retard.
  2. **Compression proportionnelle au lieu de la durée arbitraire de 15 minutes :** Le pseudo-code initial fixait arbitrairement `tache.duree_estimee = 15` pour tout chapitre d'entretien compressé, ce qui contredisait même le Scénario 2 de `docs/05` (qui condensait 120 minutes en deux séances de 30 minutes, soit 50 %). L'implémentation utilise désormais un facteur de compression proportionnel configurable (`compressionFactor = 0.5`, soit 50 % de la durée initiale, borné par un plancher de 15 minutes et un plafond de 30 minutes par fiche mémo).

---

## 10. Décision D-10 : Recalcul des 6 Scénarios de Test sur le Planning Réel (Phase 2)

- **Date :** 31 octobre 2026
- **Décision prise :** Recalculer les 6 scénarios de replanification sur les données exactes de `data/planning_hebdo.json` et `data/planning_entretiens.json` avant d'écrire la suite de tests unitaires (`tests/unit/rescheduler.test.ts`).
- **Justification :**
  - Les scénarios 1 et 2 de `docs/05` citaient « la déduplication SQL (`ROW_NUMBER`, Chapitre 2.8) en semaine 5 », alors que le Chapitre 2.8 (45 minutes) est planifié en **Semaine 4** (`W04-I3`), tandis que la Semaine 5 contient les chapitres 2.9, 2.11, 2.12 et 2.14.
  - Les tests unitaires vérifient désormais à la fois le report réel du Chapitre 2.8 de la Semaine 4 vers la Semaine 5 (charge passant de 410 à 455 minutes) et le report de 60 minutes de SQL de la Semaine 5 vers la Semaine 6 (charge Core passant de 380 à 440 minutes).

---

## 11. Décision D-11 : Calcul de Progression Pondérée par les Minutes Estimées (Phase 2)

- **Date :** 31 octobre 2026
- **Décision prise :** Calculer tous les pourcentages d'avancement des cours et des certifications en pondérant chaque élément (leçon vidéo, quiz, exercice pratique) par sa durée estimée (durée vidéo multipliée par le coefficient du cours `time_factors`, ou forfait `quiz_minutes` / `exercise_minutes`), et non par le simple nombre d'éléments cochés.
- **Justification :**
  - Une leçon de conclusion de 1 minute ne doit pas peser autant qu'un atelier pratique Glue ou Iceberg de 25 minutes. La pondération par les minutes reflète fidèlement l'effort réel restant à fournir.

---

## 12. Décision D-12 : Préparation de l'Architecture Web Workers pour DuckDB-WASM et Pyodide (Phase 2)

- **Date :** 31 octobre 2026
- **Décision prise :** Isoler dès la Phase 2 les contrats et le pont de communication asynchrone (`src/workers/types.ts` et `src/workers/sandboxBridge.ts`) pour l'exécution locale de SQL (DuckDB-WASM) et de Python (Pyodide) dans des Web Workers dédiés avec mécanisme d'expiration (timeout).
- **Justification :**
  - Permet d'accueillir les éditeurs SQL et Python des Phases 3 et 4 sans aucune refonte de l'architecture ni risque de blocage de l'interface React lors de l'exécution de requêtes ou de scripts utilisateur.

---

## 13. Décision D-13 : Remise à Zéro Intégrale (0 %) des Cours Udemy et Certifications & Synchronisation Tâches-Leçons

- **Date :** 31 octobre 2026
- **Décision prise :**
  1. Remettre à `0 %` (`done: false` sur toutes les leçons, `done_items: 0`) l'état initial des 5 cours Udemy (`merico`, `maarek`, `nikolai`, `toth`, `weigel`) dans `data/catalogue_formations.json` ainsi que dans la base SQLite locale via la migration `v2_reset_zero_initial_progress`.
  2. Ajuster les Semaines 1 et 2 (`CLF-C02`, cours `merico`) et la Semaine 15 (`dbt`, cours `toth`) dans `data/planning_hebdo.json` et `data/planning_hebdo_lisible.md` afin de planifier explicitement toutes les leçons depuis la leçon 1 (`merico` leçons 1 à 120 en Semaine 1, leçons 121 à 199 en Semaine 2, leçons 200 à 203 en Semaine 3 ; `toth` leçons 1 à 49 en Semaine 15) tout en respectant strictement le plafond de 10h/semaine (`540 min` en S1, `560 min` en S2 avec `40 min` de marge, `470 min` en S15).
  3. Synchroniser automatiquement la validation ou la réouverture d'une tâche hebdomadaire Udemy (`/api/tasks/update`) avec la plage de leçons correspondante (`first_lecture` à `last_lecture`) dans la table `lesson_progress`.
- **Justification :**
  - Lors de la copie initiale des plans de cours Udemy, certaines cases étaient pré-cochées par erreur dans les fichiers bruts alors qu'Auren souhaite repartir de zéro sur toutes ses certifications Udemy et suivre l'intégralité du programme dans le planning.
  - La synchronisation directe entre les tâches hebdomadaires Udemy et les leçons du catalogue évite toute double saisie entre le tableau de bord et la vue des cours.

---

## 14. Décision D-14 : Structuration du Contenu des Trois Certifications (Phase 3)

- **Date :** 31 octobre 2026
- **Décision prise :** Structurer l'ensemble du corpus pédagogique des trois certifications sous un format hybride Markdown (chapitres denses et fiches express) et JSON (banque de 600 questions) :
  1. 74 fiches de chapitres Markdown (13 CLF, 35 DEA, 26 dbt) d'une longueur comprise strictement entre 400 et 800 mots. Chaque fiche suit un canevas rigoureux : objectifs, guide de choix d'architecture ("Quand choisir quoi"), définitions clés, schéma textuel ASCII, pièges d'examen, ponts vers les compétences acquises (SQL, Snowflake, Databricks), renvois aux leçons de cours Udemy et AWS Skill Builder, et mini-quiz de 3 à 5 questions.
  2. 13 fiches express par domaine officiel (4 CLF, 4 DEA, 5 dbt) résumant en 10 à 15 points clés et chiffres vérifiés l'essentiel à mémoriser pour les révisions de dernière minute.
  3. Une banque de 600 questions à choix multiples au format JSON (150 CLF, 300 DEA, 150 dbt) couvrant l'ensemble des domaines officiels.
- **Justification :**
  - Ce format offre une lisibilité maximale pour l'étudiant, permet le rendu HTML natif avec coloration syntaxique et tableaux, tout en autorisant l'exportation ou la lecture hors ligne sans outil tiers.
  - La banque JSON structurée permet l'alimentation directe du moteur d'entraînement libre et des examens blancs minutés.

---

## 15. Décision D-15 : Réfutation Explicite de Chaque Option Fausse et Traçabilité des Sources (Phase 3)

- **Date :** 31 octobre 2026
- **Décision prise :** Imposer que 100 % des questions de la banque comportent :
  1. Une explication détaillée de la bonne réponse.
  2. Une réfutation explicite, argumentée et vérifiée pour chaque option incorrecte (lettres A, B, C, D, voire E).
  3. Une URL officielle vérifiée vers la documentation technique (AWS Documentation, guide officiel DEA-C01 v1.1, dbt Documentation) et la date de consultation fixée au 31 octobre 2026.
  4. L'étiquette de traçabilité stricte : `générée par IA et vérifiée dans la documentation (2026-10-31)`.
- **Justification :**
  - La simple indication de la bonne réponse est insuffisante pour un candidat ingénieur. Comprendre exactement pourquoi une option plausible est fausse (nuance de quota, service inadéquat, surcoût, complexité inutile) est la clé pour éliminer les pièges lors des examens AWS et dbt.
  - La traçabilité garantit l'intégrité intellectuelle et évite toute incertitude sur la véracité des faits techniques enseignés.

---

## 16. Décision D-16 : Simulateur d'Examen Blanc Interactif et Synergie SM-2 / Journal d'Erreurs (Phase 3)

- **Date :** 31 octobre 2026
- **Décision prise :** Implémenter un simulateur d'examen blanc complet reproduisant les conditions réelles :
  1. Tirage aléatoire de 65 questions selon les quotas officiels de chaque domaine.
  2. Chronomètre en temps réel avec durée officielle (CLF : 90 min, DEA : 130 min, dbt : 120 min) et option pour l'aménagement officiel non anglophone (DEA ESL +30 min, soit 160 min).
  3. Palette de navigation des 65 questions avec indicateurs visuels (répondue, non répondue, drapeau "Marquer pour révision").
  4. Bilan post-examen complet avec score global, statut succès/échec selon le seuil officiel, répartition par domaine avec alerte sur les domaines faibles, revue question par question et renvois automatiques vers les leçons des cours Udemy et AWS Skill Builder.
  5. Passerelle en un clic pour ajouter immédiatement les questions échouées au Journal des erreurs ou créer une flashcard SM-2.
- **Justification :**
  - La mise en situation sous contrainte de temps réduit le stress le jour J et permet d'ancrer immédiatement les notions manquées dans le cycle de révision espacée.

---

## 17. Décision D-17 : Clarification Visuelle du Badge Hebdomadaire et Calibrage Semaine 1 à 540 min

- **Date :** 31 octobre 2026
- **Décision prise :**
  1. Réviser l'affichage du badge de charge dans le Planning (`src/components/PlanningView.tsx`) pour remplacer le format brut `{totalActive} / {max} min` par une formulation explicite : `Prévu : {totalActive} min / plafond {max} min`, et ajouter un badge vert `Fait : {completedMin} min` dès qu'une tâche est terminée.
  2. Ajuster la Semaine 1 dans `data/planning_entretiens.json` à 60 minutes au lieu de 120 minutes (3 fiches STAR calibrées à 20 min chacune au lieu de 40 min), afin d'aligner parfaitement la Semaine 1 sur 540 minutes totales (480 min certif CLF + 60 min entretiens), laissant 1h de marge sous le plafond de 600 minutes (10h).
- **Justification :**
  - Le badge brut `600 / 600 min` créait une ambiguïté visuelle : l'utilisateur pouvait interpréter cela comme 600 minutes déjà accomplies (100 % terminé), alors qu'il repart de 0 % et qu'il s'agissait du ratio charge planifiée / plafond maximal.
  - La Semaine 1 dans `data/planning_hebdo.json` et la règle `AGENTS.md` prévoyaient expressément 540 minutes (9h00) pour la Semaine 1.

---

## 18. Décision D-18 : Ordre, Dates et Plafonds en Vigueur (Départ du 9 novembre 2026)

- **Date :** 6 novembre 2026
- **Décision prise :** Alignement de la documentation sur le planning réellement implémenté (`data/planning_hebdo.json`, `src/domain/rescheduler.ts`, `AGENTS.md`) :
  1. AWS Cloud Practitioner (`CLF-C02`) : semaines 1 à 3, examen le 27 novembre 2026.
  2. dbt Analytics Engineering (`DBT`, urgence n°1) : semaines 4 à 9, examen le 8 janvier 2027.
  3. AWS Data Engineer Associate (`DEA-C01`) + 15 Quickstarts Snowflake ML : semaines 10 à 19, examen le 19 mars 2027.
  4. Plafond : 660 min (11 h) par semaine ; semaines 7 (Noël) et 8 (Nouvel An) strictement allégées à 360 min (6 h).
- **Justification :** D-01 et D-05 décrivaient l'ordre initial (CLF, puis DEA, puis dbt) et un plafond de 10 h. L'ordre a été inversé pour faire de dbt la priorité n°1 avant les fêtes, et le code appliquait déjà ces valeurs : la documentation est mise en cohérence avec le code.

## 19. Décision D-19 : Version Mobile 24h/24 sur Cloudflare

- **Date :** 6 novembre 2026
- **Décision prise :** Héberger l'application sur Cloudflare (Worker + Durable Object SQLite + R2 + Access), sans frais récurrents, en conservant le mode local à l'identique.
- **Justification :** Accès au planning et aux podcasts en 4G/5G, PC éteint. Le Durable Object expose un SQLite synchrone, ce qui permet de réutiliser `src/server/db.ts` sans réécriture (contrairement à D1, asynchrone). Voir `docs/DEPLOIEMENT_CLOUD.md`.

## 20. Décision D-20 : Refonte UX/UI (thème sombre premium, navigation à 5 entrées)

- **Date :** 6 novembre 2026
- **Décision prise :** Refonte complète de l'interface, PC et mobile, validée par Auren après l'audit UX/UI de la Mission 2 :
  1. Navigation par intention à 5 entrées : Aujourd'hui, Planning, Cours, Pratique, Podcasts. Barre en bas sur téléphone, rail latéral sur tablette et PC. Compétences, Journal des séances, Révision espacée et Réglages sont rangés dans le menu profil (en haut à droite).
  2. Thème sombre par défaut, thème clair en option (menu profil ou Réglages), mémorisé sur l'appareil. Toutes les couleurs passent par les variables de `src/index.css` ; aucun composant ne code une couleur en dur.
  3. Emoji retirés des boutons, onglets et badges (remplacés par des icônes `lucide-react`) ; ils restent dans les textes de cours.
  4. Divulgation progressive : semaine en cours seule ouverte dans le Planning, filtres secondaires, guides de tâche, bonus et historique repliés ; écran Aujourd'hui centré sur « À faire maintenant ».
  5. Accessibilité : libellés sur toutes les cases à cocher et listes, cibles tactiles d'au moins 24 px (44 px sur écran tactile), police minimale de 12 px, contrastes de 4,5:1 vérifiés dans les deux thèmes.
  6. Correction des repères de semaines dans l'interface : dbt en S4 à S9 (examen en S9), DEA-C01 en S10 à S19 (examen en S19), au lieu de S10 et S20 ; le scénario « fatigue en semaine d'examen dbt » cible désormais la S9.
- **Justification :** l'audit montrait 14 écrans sur 27 plus larges qu'un téléphone, un Planning de 38 écrans de haut, 952 cases sans libellé et 326 textes au contraste insuffisant. Après refonte : 0 débordement sur 21 écrans en 390, 820 et 1440 px, 0 violation axe-core (WCAG 2.2 AA) dans les deux thèmes, 0 erreur JavaScript.
- **Ce qui n'a pas changé :** aucun contenu pédagogique (leçons, questions, catalogues, chapitres, fiches, exercices), aucune règle métier, aucune donnée utilisateur. Seuls les libellés d'interface (accents, renvois « Où aller » vers les nouveaux écrans) ont été réécrits.

## 21. Décision D-21 : Programme d'écoute des podcasts au quotidien

- **Date :** 6 novembre 2026
- **Décision prise :** objectif fixé par Auren à 3 écoutes par épisode. L'application lit le programme déjà présent dans `data/podcasts_catalog.json` (champ `schedule_days`) via `src/domain/podcastSchedule.ts` et l'affiche à deux endroits :
  1. Écran Aujourd'hui, carte « À écouter aujourd'hui » : écoutes du jour avec leur numéro (1re, 2e, 3e), bouton « Tout écouter » qui enchaîne les épisodes du jour, écoutes à rattraper et rappels à placer dans la semaine. Une écoute est comptée automatiquement quand l'épisode est écouté jusqu'au bout, ou à la main avec le cercle à droite.
  2. Guide des tâches podcast (« Comment faire ») : calendrier du lundi au dimanche, compteur des écoutes de la semaine et de l'objectif de 3 écoutes, rappels prévus plus tard, message quand la semaine est complète.
- **Règles de lecture :** une écoute n°N est faite dès que le compteur de l'épisode atteint N. Une « veille d'examen » sans jour est placée le jeudi (examens le vendredi). Un rappel sans jour est à placer librement dans la semaine indiquée. Une écoute prévue au-delà de la 3e est affichée comme rappel bonus.
- **Ce qui n'a pas changé :** le catalogue et les textes des tâches (les livrables hebdomadaires restent ceux du planning ; la 3e écoute de certains épisodes est prévue par le catalogue dans une semaine ultérieure).

## 22. Décision D-22 : Formations officielles AWS Skill Builder intégrées au planning

- **Date :** 6 novembre 2026
- **Décision prise (validée par Auren) :** intégrer les modules gratuits de préparation à l'examen, sans décaler les examens. Les tâches pointent vers le lien général `https://skillbuilder.aws/` ; leur guide indique la page de préparation, les filtres (« Niveau d'accès : Gratuit », langue) et le titre exact de chaque formation, avec un bouton pour copier le titre.
  - **CLF-C02 (versions françaises) :** S1 (W01-C5) Exam Prep Overview, Exam Prep Plan Overview, Domain 1 Review ; S2 (W02-C3, remplace l'ancienne tâche générique) Domain 2 et 3 Review ; S3 (W03-C4, conseillée le mardi) Domain 4 Review et Exam Prep Summary ; l'Official Practice Question Set reste dans W03-C1.
  - **DEA-C01 (versions anglaises) :** S10 (W10-C5) Exam Prep Overview et Plan Overview ; Domain 1 à 4 Review en obligatoire, une par semaine de S13 à S16 (W13-C5 à W16-C5, 1 h 20 chacune, à la place des anciennes revues bonus W13-B1 et W15-B1) ; Official Practice Question Set dans W17-C2 ; Exam Prep Summary en S18 (W18-C3).
  - **Labs « Data Engineering on AWS Learning Plans » :** en bonus, 6 séances de S12 à S17 (120, 60, 45, 75, 45 et 120 min), soit environ 7 h 45 sur les 20 h 20 du plan. La S11 n'avait pas de marge (640 min).
- **Écarté :** les « Exam Prep Plan » complets (32 h 20 pour CLF-C02, 17 h 15 pour DEA-C01), qui reprennent ces modules et recoupent les cours Udemy.
- **Contrôle :** toutes les semaines restent sous 660 min (test `tests/unit/skillBuilderPlan.test.ts`). Charges après ajout : S1 645, S2 590, S3 565, S10 660, S12 610, S13 655, S14 660, S15 655, S16 655, S17 650, S18 580 min.

## 23. Décision D-23 : Quickstarts Snowflake et dbt en continu dès la semaine 1

- **Demande :** pratiquer Snowflake et dbt chaque semaine dès le 9 novembre, sans décaler les dates d'examen (27/11/2026, 08/01/2027, 19/03/2027).
- **Comptes :** essai Snowflake standard 30 jours (gratuit) créé en S1 (W01-C6) pour les S1 à S3, puis essai 120 jours de Fred le 28/11 (W03-C3), puis essai Cortex Code 30 jours en S14 (W14-C3). Le guide de chaque Quickstart nomme le compte à utiliser selon la semaine (`getSnowflakeAccountForWeek`).
- **S1 à S3 :** W01-C6 (guide Notebooks, 25 min) et W01-C7 (UDF SQL, 20 min) ; W02-C5 Data Engineering avec Notebooks (65 min, ancien W05-B1) ; W03-C5 Container Runtime (45 min, ancien W06-C3), conseillé le samedi 28/11 après l'examen. L'onboarding Devoteam (30 min) passe de S1 à S4 (W04-B1).
- **S4 à S21 :** au moins un Quickstart obligatoire chaque semaine. Passés en obligatoire : QS#2 en S5 (W05-C4), QS#3 en S6 (W06-C3), ML#2 en S7 (W07-C3, 45 min), ML#3 en S8 (W08-C3, 60 min), QS#5 en S9 (W09-C4, après l'examen), ML#7 en S12 (W12-C5), ML#12 en S16 (W16-C6), ML#14 en S18 (W18-C4), Data Engineering Snowpark en S19 (W19-C5, ancien W20-B1, après l'examen).
- **Restent en bonus :** QS#4 dbt Mesh, déplacé de S8 en S6 (W06-B2) pour garder S8 sous 360 min, et les exercices Weigel 1 à 89 (W06-B1).
- **Charges (cert + entretiens) :** S1 660, S2 655, S3 610, S4 470, S5 525, S6 600, S7 335, S8 350, S9 515, S19 660 min. Les semaines allégées S7 et S8 n'ont plus de bonus.
- **Page Cours > Snowflake :** les champs lus correspondent enfin aux données (`recommended_week`, `activation_advice`, `usage`, numéro calculé), ce qui supprime les « Sundefined » et « undefined ». Les semaines affichées des Quickstarts sont alignées sur le planning.
- **Moteur :** la session de remédiation dbt (score blanc < 80 %) cherche un bonus dbt restant entre la semaine du score et la S10, au lieu d'un identifiant figé.
- **Contrôle :** `tests/unit/quickstartPlan.test.ts` (Quickstart obligatoire de S1 à S21, plafonds 660 et 360 min, identifiants uniques, compte cité par le guide, semaines de la page alignées).

## 24. Décision D-24 : Comptes Snowflake jusqu'à la fin du parcours et semaines dbt alignées

- **Date :** 6 novembre 2026, validé par Auren.
- **2e essai standard 30 jours :** l'essai Cortex (S14) expire vers le 10 mars et l'essai 120 jours de Fred vers le 28 mars. Nouvelle tâche W20-C3 (15 min, samedi 27 mars) pour créer un 2e essai standard qui sert au Quickstart Agents IA de la S21. Charge S20 : 285 min.
- **Page Snowflake :** semaines de 4 ressources du parcours dbt alignées sur le planning (DBT-LRN-07 en S6, 09 en S7, 11 en S8, 13 en S9).
- **Remédiation dbt :** comportement de D-23 conservé (plus de séance de remédiation créée, report de l'examen d'une semaine inchangé).

## 25. Décision D-25 : Planning recalé sur les vraies durées Udemy et nouvelles dates d'examen

- **Date :** 11 novembre 2026, validé par Auren après l'audit des 5 cours Udemy.
- **Constat de l'audit :** les plages de leçons du planning ne correspondaient ni aux vraies durées (Merico leçons 1 à 120 : 942 min de vidéo pour 316 prévues) ni à la vraie numérotation (Maarek 317 leçons et non 299, Nikolai 230 et non 266, Toth 180 et non 164). Les titres annonçaient d'autres sujets que les leçons (Maarek surtout). Les tâches mixtes Toth + Weigel ne cochaient que Toth.
- **Dates retenues :** CLF-C02 le vendredi 11/12/2026 (S5), dbt le vendredi 22/01/2027 (S11), DEA-C01 le vendredi 26/03/2027 (S20). Le scénario intermédiaire (dbt au 15/01, DEA au 19/03) ne tenait pas : il manquait environ 8 h côté dbt une fois les leçons réparties semaine par semaine. Bornes et dates par défaut dans `src/domain/phases.ts`.
- **Progression réelle :** Merico leçons 1 à 35 terminées (tâche W01-C1 et champ `done` du catalogue), tous les autres cours à 0 %.
- **Durées :** vidéo x coefficient du cours / vitesse de lecture, plus 10 à 15 min par quiz et 20 à 30 min par exercice (`meta.playback_speed` du catalogue : 1,25x pour Merico, Toth et Weigel). La page Udemy applique la même vitesse, et les exercices « exo » du catalogue sont enfin comptés.
- **Bonus :** blocs facultatifs ou hors examen de Toth, Weigel (bases déjà vues chez Toth), Maarek, et tout le cours Nikolai. Les examens blancs DEA viennent du cours séparé de tests d'entraînement (tests 1 à 4 en S18 et S19). Seuls 489 min de bonus trouvent une place (S4, S5, S10, S17 à S20) ; environ 53 h de bonus ne sont pas planifiées (Nikolai 37 h, Weigel bases 6 h, Toth 5 h 30, Maarek 4 h), ainsi que les labs Skill Builder DEA, le test d'entraînement 5, le Quickstart dbt Mesh et le simulateur CLF de S2.
- **Podcasts :** l'écoute 1 de chaque épisode tombe la semaine de la tâche qui le cite ; les épisodes DEA suivent désormais l'ordre réel des blocs Maarek.
- **Conséquence importante :** presque toutes les semaines de S1 à S20 sont pleines (11 h, 6 h à Noël). Une semaine ratée se reporte donc sur la réserve S21 et S22, après les examens.
- **Données :** migration v9 (dates d'examen par défaut remplacées si elles n'avaient pas été modifiées, états de tâches remis à zéro sauf entretiens et W01-C4 à W01-C7, W01-C1 marquée faite, progression Udemy réinitialisée sur Merico 1 à 35).
- **Moteur :** les scénarios (score blanc faible, échec, fatigue) calculent les semaines et dates à partir des tâches d'examen et des réglages, au lieu d'identifiants et de dates figés.
- **Contrôle :** `tests/unit/realDurationsPlan.test.ts` (examens en S5, S11, S20 ; chaque leçon obligatoire couverte avant son examen ; leçons existantes uniquement ; minutes recalculées ; plafonds).

## 26. Décision D-26 : Semaine perdue, planning décalé d'une semaine

- **Date :** 23 novembre 2026, demandé par Auren.
- **Demande :** la semaine du 23 novembre devient la semaine 2, la semaine 1 est considérée comme entièrement faite, tout le reste est décalé d'une semaine. Le dépassement de la fin du contrat est accepté.
- **Calendrier :** S1 commence le 16/11/2026 (`PROGRAM_START_ISO`), toutes les semaines sont décalées de 7 jours, S22 se termine le 16/04/2027.
- **Dates d'examen :** CLF-C02 le vendredi 18/12/2026 (S5), dbt le vendredi 29/01/2027 (S11), DEA-C01 le vendredi 02/04/2027 (S20, dernier jour du contrat).
- **Noël :** les semaines allégées (360 min) sont désormais S6 et S7. Le contenu dbt de S6 à S8 est réparti leçon par leçon : S6 Toth 21 à 43 et QS#2 (347 min), S7 Toth 44 à 47, podcasts dbt 01 à 08 et QS#3 (356 min), S8 Toth 48 à 72 et 83 à 90, dbt Learn et QS#1 (617 min).
- **Contenus inchangés :** S2 à S5 et S9 à S22 gardent leurs tâches, seules les dates bougent. Les textes datés (activation de l'essai 120 jours le 5 décembre, 2e essai standard le 3 avril) sont mis à jour.
- **Progression :** toutes les tâches de la semaine 1 (cours et entretiens) sont marquées faites, Merico leçons 1 à 45 cochées.
- **Données :** migration v10 (dates d'examen par défaut remplacées si elles n'avaient pas été modifiées, états des tâches W06 à W08 hors entretiens remis à zéro, semaine 1 marquée faite).

## 27. Décision D-27 : Remise à zéro, nouveaux cours, DEA-C01 mise de côté

- **Date :** 7 décembre 2026, demandé et arbitré par Auren.
- **Remise à zéro :** aucune tâche ni leçon cochée, sur aucun cours (y compris le Data Science Bootcamp, repris en entier). La semaine 1 commence le lundi 7 décembre 2026 ; le planning compte 26 semaines, jusqu'au 6 juin 2027, avec tout fini le vendredi 4 juin au plus tard.
- **Examens :** CLF-C02 le vendredi 22/01/2027 (S7), dbt le vendredi 26/02/2027 (S12), Docker Certified Associate le vendredi 16/04/2027 (S19, examen Mirantis à 199 $, 55 questions en 90 min). La DEA-C01 est mise de côté : cours Maarek et Nikolai, revues Skill Builder, podcasts et contenus de certification conservés mais hors planning.
- **Nouveaux cours :** AI Engineer Core Track (Ed Donner, suivi jour par jour), Docker Certified Associate (Zeal Vora, bloc Docker Enterprise gardé car au programme), Complete N8N and AI Automation Masterclass, Apprendre à rédiger un cahier des charges (durée de la section 11 estimée à 45 min, absente de la capture), The Data Science Course. Ordre retenu après dbt : LLM, puis Docker, puis n8n, cahier des charges et Data Science.
- **École Liora :** sprints 10 à 14 (88 h, durées de la plateforme) ajoutés au catalogue et à une section Cours > École Liora. Semaines école (4 au 15 janvier, 1er au 12 février) : 35 h, moitié Liora, moitié certifications et Udemy ; reste des sprints en S11 et S13 à S15.
- **Charges :** 11 h par semaine jusqu'au 2 avril, 6 h à Noël (S3, S4), 35 h en semaine école, 20 h après le contrat (S18 à S26, 25 h au maximum). Avec ces plafonds tout rentre à 20 h : les cours finissent en S22, S23 à S26 servent de réserve.
- **Contrat :** le planning fait le maximum de leçons Udemy avant le 2 avril (LLM Engineering fini en S14, Docker presque fini) ; il reste environ 3 h de Docker, puis n8n, cahier des charges et Data Science sur un compte Udemy personnel.
- **Snowflake :** Quickstart obligatoire chaque semaine de S1 à S26. Comptes : essai standard en S1, essai 120 jours de Fred le 2 janvier, essai Cortex Code le 1er mai, 2e essai standard le 29 mai. Ajout du Quickstart « Getting Started with Cortex Agents » (S25) et du Quickstart dbt Mesh (S26, passé en obligatoire). Le parcours AI Upskilling Devoteam est placé en S16, avant la fin du contrat.
- **Entretiens :** les 22 semaines du programme d'entretiens sont gardées dans l'ordre, sans séance à Noël (S3, S4) ni les semaines d'examen CLF (S7) et dbt (S12) ; identifiants renumérotés selon la nouvelle semaine.
- **Données :** migration v11 (suppression de la progression, des états de tâches, de l'historique, des séances, des examens blancs, du journal d'erreurs, des cartes, des écoutes et des simulations d'entretien ; dates d'examen remises aux valeurs par défaut).
- **Moteur :** plafond propre à chaque semaine (`max_minutes` pour les semaines école et après le contrat), scénarios d'examen CLF et dbt sans effet domino DEA, 26 semaines.
- **Contrôle :** `tests/unit/planD27.test.ts` (dates, couverture de chaque leçon une seule fois, ordre jour par jour du cours LLM, plafonds, Liora, entretiens, podcasts DEA mis de côté).

## 28. Décision D-28 : Prépa IA intégrée aux révisions d'entretien

- **Date :** 7 décembre 2026, demandé et arbitré par Auren.
- **Prépa IA :** la préparation aux entretiens ML, LLM et MLOps faite à part (13 jours) entre dans l'appli, dans un nouvel onglet Pratique > Prépa IA : 75 fiches de cours, 323 flashcards, 146 QCM, 39 oraux, 13 cas pratiques, 3 projets, discours, entretien blanc (`content/entretiens/prepa_ia.json`). Le contenu des fiches et des QCM est inchangé ; les 16 cartes du jour 4 modifiées par Auren et ses champs de projets déjà remplis (AURIX, Blue EnerFreeze, Zama) sont repris.
- **Contenu généraliste :** toutes les références à une entreprise ou à des interlocuteurs précis sont retirées (préfixe des questions de test, prénoms, « Pourquoi Onepoint » devenu « Pourquoi cette entreprise », mention d'un test en ligne nommé), avec le moins de mots changés possible.
- **Budget :** 2 h d'entretiens par semaine, y compris après le 2 avril ; rien aux fêtes (S3, S4) ni les semaines d'examen (S7, S12). 2 478 min au total, dont 10 min de flashcards chaque semaine.
- **Gardé :** Python (structures, collections, générateurs, décorateurs, context managers, algorithmes, typage et Pydantic, erreurs et logging, pandas, pytest, FastAPI), tout le SQL sauf la séance 3NF / schéma en étoile, et en data engineering uniquement ce qui touche dbt et Snowflake (Kimball, SCD, médaillon, idempotence). Le live coding SQL chronométré est gardé.
- **Retiré :** séances POO, concurrence, générateurs avancés et gros fichiers ; OLTP / OLAP, formats, Spark, shuffle, Kafka, cas e-commerce et cas logs ; anciennes séances IA, fiches et simulations, remplacées par les jours 6 à 13 de la Prépa IA. Cours Python 05 (concurrence), 06 (mémoire) et 09 (POO et patterns) et 21 exercices Python supprimés (49 restent) ; les références à ces exercices dans les cours et plans sont remplacées.
- **Plafonds :** pour garder 2 h d'entretiens sans décaler aucun cours Udemy avant la fin du contrat, S1 et S2 passent à 12 h, S11 et S13 à 11 h 30 (`cap_bonus_min`), la semaine école S5 à 36 h. Les 20 h après le contrat ne changent pas.
- **Données :** migration v12 (table `prepa_ia_progress`, états et historique des séances d'entretien W..-I.. remis à zéro car leur contenu change). La progression Prépa IA est incluse dans les sauvegardes.
- **Contrôle :** `tests/unit/planD28.test.ts` (contenu complet et sans référence d'entreprise, cartes et projets d'Auren, 2 h par semaine, chaque fiche, QCM, oral et cas couvert une fois dans l'ordre, navigation vers le bon jour, exercices existants, plafonds, SM-2, sauvegarde).

## 29. Décision D-29 : Corrections après l'audit D-28

- **Date :** 7 décembre 2026, après l'audit complet `docs/AUDIT_D28.md`, recommandations validées par Auren.
- **Sécurité :** le serveur local n'écoute plus que sur la machine (`127.0.0.1` pour `dev`, `start` et `preview`). Le bac à sable SQL refuse `ATTACH`, `DETACH`, `VACUUM INTO` et `load_extension`. Le bac à sable Python a une durée bornée (1 à 10 s) et ne reçoit plus que les variables d'environnement utiles. Corps de requête limité à 8 Mo ; validation des routes de progression Prépa IA (64 Ko par élément), de simulation et de compétences.
- **Sauvegarde :** l'export, l'import et la réinitialisation couvrent aussi les écoutes de podcasts, les simulations d'entretien et les tentatives de compétences (champs facultatifs, anciennes sauvegardes toujours acceptées). Les bases `storage/*.sqlite` ne sont plus suivies par Git (`storage/.gitkeep` garde le dossier).
- **Prépa IA, bugs :** 8 nouvelles cartes par jour au plus, réellement appliqué (date de première révision enregistrée) ; quiz de révision et QCM figés à l'ouverture ; un bouton par activité dans les séances à 3 ou 4 activités ; J5 placé entre J4 et J6.
- **Prépa IA, interface :** vue d'ensemble des 13 jours ; bandeau de séance fermable avec « Marquer la séance terminée » ; points faibles cliquables qui sortent de la liste une fois maîtrisés ; oraux un par un ; chronomètre orange puis rouge ; barres de modes et de jours sur une ligne défilante (téléphone) ; libellés accessibles sur les zones de texte.
- **Entretien blanc :** présentation de 2 minutes sans doublon, une question par jour de cours (dont les jours 2, 8 et 12), oraux faibles en priorité. Mini entretien blanc des jours 1 à 4 en S13 (J5 passe à 40 min), entretien blanc complet en S25, séance « points faibles » en S26.
- **Data Engineering :** sans Spark ni Kafka (choix D-28), 4 séances proches de Snowflake et dbt en fin de parcours : OLTP / OLAP et micro-partitions (S23), Parquet et Iceberg (S25), orchestration (S26), cas de conception ELT Snowflake + dbt (S26). S23 à S26 passent à environ 2 h 30 d'entretiens (semaines de réserve presque vides). FastAPI passe de 30 à 45 min. Total entretiens : 2 698 min.
- **Flashcards :** 5 minutes par jour sur le téléphone, hors budget ; la tâche hebdomadaire de 10 min devient le bilan de la semaine.
- **Contenu :** fiche 10_6 complétée côté AWS (MWAA, Step Functions, SNS, SQS, Kinesis) ; fiche 11_4 avec le calendrier de l'AI Act après le Digital Omnibus de 2026 (haut risque annexe III le 2 décembre 2027, annexe I le 2 août 2028) et des sources officielles (EUR-Lex, Commission) ; champs vides des fiches 12_0 à 12_3 complétés ; AWS ajouté au bloc « Pourquoi cette entreprise » ; tirets cadratins de la carte LSTM remplacés. Le reste des fiches et les 146 QCM ne changent pas.
- **Moteur :** une tâche de certification n'est plus reportée après son examen ; les semaines de fêtes ne servent qu'en dernier recours ; la compression d'entretien vérifie la place avant de supprimer des bonus ; messages corrigés (« undefined », fatigue sans entretien). La progression dbt compte Toth et Weigel ; les Quickstarts placés après un examen ne comptent plus dans sa préparation. Badges de plafond réels dans le Planning (36 h en S5, plafond relevé en S1, S2, S11, S13). Compteur de podcasts sans les épisodes mis de côté. Dates par défaut des séances et des examens blancs = date du jour.
- **Cours et simulateur :** références d'exercices du cours Python 12 corrigées ; en-têtes « Tâche associée » des 22 cours Python et SQL recalculés sur le planning actuel ; le simulateur AI Engineer inclut les 81 questions ML Engineer et Data Science ; accents corrigés (compétences, simulateur).
- **Non traité (choix assumés) :** découpage du bundle JS et cache du Worker, contenu DEA-C01 dans le Worker, réécriture des QCM, réparation des specs Playwright e2e (à faire dans une prochaine étape).
- **Contrôle :** `tests/unit/planD29.test.ts` (sécurité, sauvegarde complète, limite de cartes, points faibles, entretien blanc, boutons, contenu corrigé, séances Data Engineering, report borné par l'examen, progression dbt, références d'exercices).

## 30. Décision D-30 : Corrections après le re-audit D-29

- **Date :** 7 décembre 2026, à la suite du re-audit `docs/AUDIT_D29.md`.
- **Python local sous Windows (N1) :** la liste blanche des variables d'environnement transmises au bac à sable Python (`PYTHON_ENV_WHITELIST` et `pickEnv` dans `src/server/pythonSandbox.ts`) inclut désormais `LOCALAPPDATA`, `APPDATA`, `HOMEDRIVE`, `HOMEPATH`, `PATHEXT`, `COMSPEC`, `ProgramFiles` et `ProgramData`, sans exposer aucun secret. Python Install Manager retrouve son runtime sans extraction parasite ni expiration.
- **Prépa IA, entretien blanc (N2) :** la portée de l'entretien blanc est pilotée par un état dédié `mockScope` (`complet` ou `court`) dans `src/components/PrepaIaView.tsx`, remis à `complet` au clic sur l'onglet « Entretien blanc » et modifiable au clavier depuis l'écran de démarrage (« Entretien complet » ou « Mini (jours 1 à 4) »).
- **Bac à sable SQL (N3) :** les commentaires SQL (`/* ... */` et `-- ...`) sont retirés hors chaînes littérales avant le filtrage, `VACUUM` seul est refusé, et la lecture des résultats passe en flux (`iterate()` sur `node:sqlite` en local comme sur `sql.js` dans le Worker) avec arrêt net au-delà de 100 000 lignes (« Requête interrompue : plus de 100 000 lignes (récursion sans fin ?) »). Risque restant : une requête sans production de lignes mais très coûteuse en calcul (produit cartésien ou agrégation massive sur CTE) reste bornée en mode cloud uniquement par le plafond CPU du Worker Cloudflare.
- **Replanification de fin de parcours et semaine ratée (N4) :** la fonction commune `orderedCandidateWeeks` borne les tâches de certification à leur semaine d'examen et place les semaines de fêtes (`light_week`) en dernier recours, aussi bien pour `postpone_task` que pour `missed_week`. Sur la dernière semaine (S26) ou sur la semaine même d'un examen, un report impossible laisse le statut et la semaine inchangés avec un message explicite.
- **Plafonds d'examen et priorité conservée (migration v13) :** ajout de la colonne facultative `priority_override` sur `task_states` (prise en compte par `upsertTaskState`, `buildUnifiedTasks`, l'export, l'import et le validateur de sauvegarde, tout en acceptant les anciennes sauvegardes), enregistrement de l'action `promote` dans l'historique, et délestage automatique de la semaine d'arrivée dans `low_mock_score` et `exam_failure` (suppression des bonus puis report des formations Udemy et Liora hors examen proche, sans jamais déplacer l'examen d'une autre certification).
- **Serveur et finitions (3.6, N5 à N8) :** suppression de l'appel redondant `store.runMigrations()` dans `buildFullAppStatePayload` (déjà exécuté à l'instanciation du store) ; renvoi du code HTTP `413` en mode local via `PayloadTooLargeError` ; retrait du champ inutilisé `total_planned_min` de `data/planning_hebdo.json` ; ajout de `aria-label="Choisir le jour des flashcards"` dans `PrepaIaView.tsx` ; compteur de l'onglet « Tous » des podcasts aligné sur `/28` (hors épisodes mis de côté) ; passage au rouge du chronomètre oral dès 2 min 30 (`>=`) et corrections de texte (`W14-I2` dans le cours Python 12, « Dernière pratique », « L'ÉTUDE DE CAS »).
- **Éléments reportés et échéances conseillées :**
  - intégration de Docker DCA dans le moteur de certification : avant mars 2027 ;
  - renforcement des tests d'exercices Python et réparation des tests de bout en bout (e2e) : février ou mars 2027 ;
  - allègement du poids de l'application (découpage du bundle JS et cache du Worker) : plus tard ;
  - nettoyage du simulateur d'entretien et de la matrice de compétences : après le 2 avril 2027.
- **Contrôle :** `tests/unit/planD30.test.ts` (environnement Python Windows, contournements SQL et CTE récursive, refus de report en S26, semaine ratée hors fêtes et avant examen, plafonds après report d'examen, persistance et sauvegarde de `priority_override`, statut 413, absence de `runMigrations` par requête et finitions d'interface).

## 31. Décision D-31 : Filet de sécurité, tests des exercices Python, e2e et Worker

- **Date :** 7 décembre 2026 (Phase 1 des chantiers reportés de `docs/AUDIT_D29.md`).
- **Exercices Python :** ajout de `tests/unit/pythonExercises.test.ts` qui exécute les 49 solutions officielles de `content/entretiens/python_exercises.json` contre leur `testCode` dans le bac à sable local. Les 49 solutions passent. Renforcement du `testCode` des 12 exercices permissifs (`py-012`, `py-017`, `py-019`, `py-025`, `py-027`, `py-031`, `py-035`, `py-044`, `py-045`, `py-050`, `py-059`, `py-065`) avec cas limites, vérification de la valeur retournée (`py-035`), propagation d'exception (`py-031`) et rejet d'implémentation factice (`py-050`), sans modifier aucun énoncé ni solution officielle. Une mauvaise solution par exercice renforcé est testée et rejetée.
- **Tests de bout en bout (Playwright) :** réparation de `tests/e2e/app.spec.ts`, `tests/e2e/screenshots.spec.ts` et `tests/e2e/interactive_screenshots.spec.ts` sur l'interface actuelle (navigation en 5 entrées, Prépa IA, planning D-30), ajout d'un parcours Prépa IA (Aujourd'hui -> `W01-I1` -> lecture de fiche -> validation depuis le bandeau -> tâche cochée), recréation à vide de `storage/e2e_test_data.sqlite` à chaque lancement dans `playwright.config.ts`, et ajout des dossiers `screenshots/`, `playwright-report/`, `test-results/` et `Python/` dans `.gitignore`.
- **Worker et API :** ajout de `tests/unit/planD31.test.ts` testant `worker/access.ts` (503 sans configuration, 403 sans jeton, jeton invalide, jeton expiré, accès autorisé avec jeton RSA signé par une clé de test) ainsi que les routes `/api/entretiens/prepa-ia/progress` (GET, POST valide, POST invalide 400) et le statut 413.
- **Vérification de types :** ajout du script `npm run typecheck:all` dans `package.json` (génération du paquet de contenu puis `tsc --noEmit` sur l'appli et le Worker).
- **Ce qui reste :** reconnaissance de Docker DCA comme examen dans le moteur (Phase 2, D-32), nettoyage du simulateur, de la matrice de compétences, de la documentation et du code mort (Phase 3, D-33), et allègement éventuel du chargement (Phase 4, D-34).
- **Contrôle :** `tests/unit/pythonExercises.test.ts`, `tests/unit/planD31.test.ts`, `tests/e2e/app.spec.ts`, `tests/e2e/screenshots.spec.ts`, `tests/e2e/interactive_screenshots.spec.ts`.

## 32. Décision D-32 : Docker DCA reconnu comme examen par le moteur de replanification

- **Date :** 7 décembre 2026 (Phase 2 des chantiers reportés de `docs/AUDIT_D29.md`).
- **Types et phases :** ajout de `'DCA'` à `CertCode` (`src/domain/types.ts`) et à `ActiveCertCode` / `ACTIVE_CERTS` (`src/domain/phases.ts`), avec la phase `CERT_PHASES.DCA` (S13 à S19, examen en S19) et `DEFAULT_EXAM_DATES.DCA = '2027-04-16'`. `certForWeek(13..19)` renvoie `'DCA'`. Aucune durée ni semaine n'est modifiée dans `data/planning_hebdo.json` ni `data/planning_entretiens.json`.
- **Moteur de replanification :** `src/domain/rescheduler.ts` reconnaît `DCA` via `COURSE_CERT.docker = 'DCA'` et `inferCertCodeFromWeekAndTask` (tâches Docker, Mirantis et `W19-C2`, sans toucher `W26-C2` qui reste sans `cert_code`). Les tâches DCA sont prioritaires entre S13 et S19, bornées au plus tard en S19 lors d'un report ou d'une semaine manquée, et `low_mock_score` / `exam_failure` prennent désormais en charge `DCA` tout en respectant les plafonds de toutes les semaines et sans déplacer les examens CLF-C02 ni dbt.
- **Préparation, progression et guidage :** `computeOverallProgression` inclut `certifications.DCA` (cours `docker`), `evaluateCertificationReadiness` évalue `DCA` avec « Seuil annoncé par Mirantis » sans inventer de score, et `getTaskActionGuide` / `resolveTarget` continuent d'ouvrir `Cours > Udemy > Docker` pour les leçons et l'examen `W19-C2` sans créer d'onglet vide dans `Cours > Certifications`.
- **Base de données (migration v14) :** ajout de la migration `v14_docker_dca_exam_date` dans `src/server/db.ts` qui ajoute `exam_dates.DCA = '2027-04-16'` aux bases existantes si la clé est absente, sans écraser les dates personnalisées des autres examens. Les anciennes sauvegardes sans `exam_dates.DCA` restent valides et restaurables.
- **Interface :** ajout de la variable CSS `--cert-dca` (thèmes sombre et clair), prise en compte de Docker DCA dans le décompte de la barre supérieure (`App.tsx`), carte dédiée dans le tableau de bord (`DashboardView.tsx`), puce de période `Docker DCA (S13 à S19)` et scénarios `low_mock_score` / `exam_failure` DCA dans `PlanningView.tsx`, et champ de date « Docker DCA » dans `SettingsView.tsx`.
- **Contrôle :** `tests/unit/planD32.test.ts` (phase et date DCA, plafonds S1 à S26, report S17 borné à S19, semaine manquée S16, guidage Udemy Docker sans onglet vide, scénarios `low_mock_score` S18 et `exam_failure` S19, migration v14 et compatibilité des anciennes sauvegardes).

## 33. Décision D-33 : Simulateur, compétences, documentation et code mort remis à jour

- **Date :** 8 décembre 2026, phase 3 des chantiers reportés par `docs/AUDIT_D29.md`.
- **Simulateur :** le niveau choisi (Junior, Intermédiaire, Senior) filtre enfin les questions par leur champ `seniority` ; s'il en manque, la série est complétée par le niveau voisin et l'écran le signale (`src/domain/interviewSimulator.ts`). Le rôle Data Engineer est décrit sans Spark ni Lakehouse, et son étude de cas devient un pipeline ELT batch Snowflake + dbt (chargement, couches médaillon, modèles incrémentaux et snapshots, tests et contrats, orchestration, fraîcheur, coûts). Le rôle AI Engineer garde les questions MLE et DS (D-29).
- **Matrice de compétences :** définitions déplacées dans `src/domain/competencies.ts` ; les 20 compétences restent, dont 3 marquées « Hors planning (D-28) » (calcul distribué et Spark, streaming et Kafka, concurrence Python). Chaque compétence a un vrai lieu d'entraînement (catégorie d'exercices Python existante, éditeur SQL, module de cours, Prépa IA ou simulateur) et un bouton « S'entraîner » dans l'écran Compétences. Accents et date en français corrigés.
- **Documentation :** `docs/GUIDE_UTILISATEUR.md` aligné sur D-27 à D-33 (dates, plafonds réels, formations actives, Docker DCA, simulateur sans pitch STAR, 56 chapitres, 49 exercices, compétences) ; `docs/ARCHITECTURE.md` réécrit sur l'état actuel (modes local et cloud, migrations v1 à v14, moteurs, tests), l'ancienne version archivée dans `docs/archive/ARCHITECTURE_PHASE2_2026-10.md` ; `docs/DEPLOIEMENT_CLOUD.md` corrigé (un seul exercice à threads, contrôles avant déploiement).
- **Code mort :** suppression de `src/workers/sandboxBridge.ts` (pont de Web Workers jamais utilisé, il ne servait qu'à un champ `workersStatus` que l'interface ne lisait pas) et des types associés, du type `NavTab` inutilisé ; 41 scripts ponctuels de génération de contenu rangés dans `scripts/archive/` avec un README (rien supprimé) ; doublon `storage/*.sqlite-wal` / `-shm` retiré de `.gitignore`.
- **Non modifié :** planning, durées, contenu pédagogique, routes de l'API (hors champ `workersStatus` retiré de l'état).
- **Contrôle :** `tests/unit/planD33.test.ts` (filtre de niveau et complément, rôles MLE et DS, étude de cas Snowflake + dbt sans Spark, compétences hors planning, destinations valides des boutons, accents, documentation à jour, scripts de `package.json` présents, code mort retiré).

## 34. Décision D-34 : planning Wavestone (IA agentique, AWS, consulting) et mode avance

- **Date :** 10 décembre 2026. Auren est embauché chez Wavestone (BU AI, consultant junior, arrivée le 7 juin 2027). Planning validé avec lui le 10 décembre ; départ le vendredi 11 décembre (la semaine 1 reste celle du lundi 7 décembre pour garder la numérotation).
- **Mis de côté :** certification dbt Analytics Engineering (cours Toth et Weigel, 16 podcasts dbt, dbt Learn, Quickstarts dbt), comme DEA-C01 en D-27. La préparation aux entretiens (Prépa IA, simulateur, cours d'entretien) sort du planning mais reste dans l'écran Pratique. Les séances Python et SQL restent : 2 x 30 min par semaine (`data/planning_entretiens.json`, champ `practice`), qui parcourent les 49 exercices Python et les 105 exercices SQL du plus simple au plus avancé.
- **Nouveaux cours (catalogue) :** Eden Marco (LangChain & LangGraph : agents, RAG agentique, MCP ; 29 éléments déjà faits, seule exception au départ à 0 %), Paulo Dichone (agents en production), FastAPI (Hitesh Choudhary, Piyush Garg), Amazon Bedrock (Rahul Trisal), Management Consulting Essentials et Presentation Skills (John Burress). Tous les cours sont suivis en entier.
- **Planning (`data/planning_hebdo.json`) :** budgets par semaine : 5 h en S1, 13 à 15 h jusqu'au 2 avril, 7 h aux fêtes, 35 h en semaine école, 16 h après le contrat. CLF-C02 inchangée (examen le 22 janvier, S7) ; sprint 10 de Liora dès S2 ; avant le 2 avril (Udemy Devoteam gratuit) : Ed Donner, Eden Marco, FastAPI, Bedrock, Paulo Dichone, Docker, n8n ; Docker DCA le 16 avril (S19) ; après le contrat : Data Science, cahier des charges, projet vitrine (agent RAG sur AWS, 30 h, S23 à S26), Consulting Essentials et Presentation Skills juste avant Wavestone. Snowflake : un Quickstart toutes les deux semaines (S2, S4, ..., S26). `getWeekMaxMinutes` lit maintenant le budget de chaque semaine dans le planning, quel que soit son type.
- **Mode avance :** les tâches futures déjà faites comptent comme avance (`computeAdvanceMinutes`). Le bouton « Avancer » de l'écran Aujourd'hui (déclencheur `pull_forward`) remonte environ 2 h de prochaines tâches par clic dans la semaine en cours, dans l'ordre des leçons, sans dépasser 15 h (ou le budget de la semaine s'il est plus élevé). Avant le 2 avril, il commence par les cours à racheter ensuite (Consulting, Présentations, cahier des charges, Data Science). Les examens et les séances Python et SQL ne bougent jamais. Historique « advance » en base.
- **Base de données (migration v15) :** états et historique des tâches `W..-` remis à zéro (leur contenu change), 29 éléments d'Eden Marco cochés, date d'examen dbt vidée si elle valait encore le 26 février, plafonds par défaut 840 / 420 min si l'utilisateur ne les avait pas changés. Leçons, séances, examens blancs, journal d'erreurs, flashcards, podcasts et Prépa IA sont conservés.
- **Interface :** carte « Avance » sur l'écran Aujourd'hui, badge « Avancée depuis S.. », badges Python, SQL et Projet, dbt présenté comme mis de côté (Cours, Certifications, podcasts, réglages), scénarios du Planning sur CLF-C02 et Docker DCA, ressources Snowflake hors planning marquées « Hors planning ».
- **Phase 4 de l'audit D-29 (allègement du chargement) :** reportée, elle prendra le numéro D-37 (D-35 a servi à la Prépa IA légère, D-36 aux podcasts CLF).
- **Contrôle :** `tests/unit/planD34.test.ts` (budgets, examens, couverture de chaque leçon, reprise d'Eden Marco, formules de durée, ordre des cours, Liora, projet, Python et SQL, Quickstarts, podcasts, mode avance, migration v15) ; tests D-28 à D-33, rescheduler, podcasts, Quickstarts et Skill Builder alignés sur le nouveau planning ; `tests/unit/planD27.test.ts` retiré (planning D-27 remplacé).

## 35. Décision D-35 : Prépa IA légère dans le planning (fiches et QCM)

- **Date :** 10 décembre 2026, à la demande d'Auren après D-34 : garder les concepts ML, LLM et MLOps en tête chaque semaine, sans grosse charge.
- **Planning (`data/planning_entretiens.json`) :** de S2 à S22, sauf les fêtes (S3, S4) et les semaines d'examen (S7, S19), environ 55 min de Prépa IA par semaine (tâches `W..-I3` et suivantes, module « Prépa IA ») : les 75 fiches lues une fois dans l'ordre des jours (le week-end), le QCM de chaque jour la semaine où ses fiches se terminent ou la suivante (en semaine), et, les semaines sans nouveau QCM, le QCM d'un jour déjà vu au moins 3 semaines plus tôt en rappel. Les oraux, cas, flashcards et l'entretien blanc restent hors planning. Durées : 10 min par fiche, 1 min par question de QCM, comme en D-28.
- **Budgets (`data/planning_hebdo.json`) :** le budget d'une semaine n'augmente que si la Prépa IA ne tient pas dans sa marge : semaines normales jusqu'à 15 h au plus (891 min en S2), semaines école jusqu'à 2 154 min, semaines après le contrat jusqu'à 1 026 min (S18, S20 à S22). Aucun cours n'est déplacé.
- **Interface :** badge « Prépa IA » sur les tâches, mode d'emploi de la semaine et filtre du Planning mis à jour. Le guide « Comment faire » et le bandeau de séance de la Prépa IA (D-28) servent tels quels.
- **Contrôle :** `tests/unit/planD34.test.ts` (bloc D-35 : 75 fiches une seule fois dans l'ordre, de S2 à S22, aucune séance aux fêtes ni les semaines d'examen, QCM de chaque jour, au moins 3 rappels, 70 min au plus par semaine, bon jour et bonne partie à l'ouverture).

## 36. Décision D-36 : podcasts CLF chaque semaine jusqu'à l'examen, comptés à part

- **Date :** 17 décembre 2026, après un audit demandé par Auren : les podcasts n'apparaissaient que 3 semaines sur 7 (S2, S5, S6), 265 min en tout pour 12 épisodes (263 min d'audio), deux sources contradictoires (tâches à 2 écoutes, catalogue à 3), des épisodes Sécurité écoutés en S2 alors que Merico traite la sécurité en S5, et un rappel avant l'examen classé « bonus ».
- **Choix d'Auren :** les podcasts s'écoutent dans les transports ou en allant à la salle de sport. Ils sont **comptés à part, hors budget** : ils ne comptent ni dans le budget de la semaine, ni dans la surcharge, ni dans le mode avance.
- **Programme (`data/podcasts_catalog.json`, champ `schedule_days`, seule source du calendrier) :** chaque épisode CLF est écouté 4 fois (`listen_goal`, 3 pour CLF-AUDIO-02 et 12) : 1re écoute à 1x la semaine où Merico traite le sujet, 2e à 1,25x vers J+3, 3e à 1,25x la semaine suivante, 4e à 1,5x juste avant l'examen. S2 (à partir du jeudi 17) : 01, 04, 06 ; S3 : 07, 10 ; S4 : 08, 09 ; S5 : 03, 05, 11, 02 ; S6 : 12 et premiers rappels ; S7 : rappels du lundi au mercredi et 12 la veille de l'examen. Rien le 25 décembre ni le 1er janvier.
- **Planning (`data/planning_hebdo.json`) :** une tâche podcast par semaine de S2 à S7 (`W02-C6`, `W03-C4`, `W04-C6`, `W05-C10`, `W06-C10`, `W07-C6`) avec la vraie durée des écoutes de la semaine (123, 151, 119, 168, 162 et 111 min, soit 834 min) et la liste des écoutes par jour. `W07-B1` ne garde que la relecture des fiches express (25 min, bonus). Les budgets relevés par D-35 pour faire tenir la Prépa IA reviennent à ceux de D-34 là où les podcasts libèrent la place (S2 : 840 min, S5 : 2 100 min).
- **Code :** `isOffBudgetTask` et `budgetMinutes` (`rescheduler.ts`) ; `computeWeekLoadSummary` renvoie les minutes d'écoute à part (`listeningMinutes`) ; le mode avance ne compte ni ne remonte les écoutes ; les reports ne les comptent pas dans la charge. `podcastSchedule.ts` : objectif par épisode (`episodeListenGoal`, 4 par défaut), une écoute au-delà reste un rappel bonus.
- **Interface :** écran Aujourd'hui, ligne « Écoute cette semaine : ... en plus, hors budget » sous la jauge ; Planning, « + ... d'écoute à part » sous la charge de chaque semaine ; cartes d'écoute, guide de la tâche et mode d'emploi mis à jour. Les écoutes déjà comptées dans le lecteur restent valables (aucune migration).
- **Contrôle :** `tests/unit/planD34.test.ts` (bloc D-36 : une tâche par semaine de S2 à S7, durées, 4 écoutes par épisode, ordre Merico, hors budget, mode avance), `tests/unit/podcastSchedule.test.ts` réécrit, tests de plafond alignés sur `budgetMinutes`, test de navigateur « Podcasts CLF (D-36) ». Deux tests de navigateur fixent maintenant la date en S1 pour ne plus dépendre du jour réel.
