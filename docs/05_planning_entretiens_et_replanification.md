# Planning Hebdomadaire des Entretiens et Moteur de Replanification

**Mise à jour :** 7 décembre 2026 (décision D-29)  
**Période couverte :** du 7 décembre 2026 au 6 juin 2027 (26 semaines)  
**Budget entretiens :** 2 h par semaine jusqu'en S22, environ 2 h 30 de S23 à S26 (séances Data Engineering, entretien blanc complet, points faibles), 2698 minutes au total. Aucune séance aux fêtes (S3, S4) ni les semaines d'examen CLF (S7) et dbt (S12). Les flashcards se font 5 minutes par jour sur le téléphone. Fichier de référence : `data/planning_entretiens.json`.

---

## 1. Planning Semaine par Semaine de l'Entraînement aux Entretiens

La Prépa IA (13 jours de fiches, QCM, oraux et cas pratiques ML, LLM et MLOps) est mêlée aux séances SQL, Python et dbt / Snowflake. Un mini entretien blanc (jours 1 à 4) a lieu en S13, l'entretien blanc complet en S25 et le travail des points faibles en S26. Les séances SQL, Python et Data Engineering reprennent un plan d'exercices (champ `plan_ref`).

### Semaine 1 : 07/12/2026 au 13/12/2026 (120 min)
- `W01-I1` (50 min, Lundi) : Prépa IA J1 : Fondamentaux du ML (fiches 1 à 5)
- `W01-I2` (20 min, Mercredi) : Structures de données Python (List, Dict, Set, Tuple), mutabilité, hashabilité et compréhensions
- `W01-I3` (20 min, Samedi) : Manipulation de chaînes, tri personnalisé (sorted, key), recherche binaire (bisect) et complexité Big O
- `W01-I4` (20 min, Dimanche) : Prépa IA J1 : Fondamentaux du ML (fiches 6 à 7)
- `W01-I5` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 2 : 14/12/2026 au 20/12/2026 (118 min)
- `W02-I1` (35 min, Lundi) : Prépa IA J1 : Fondamentaux du ML (fiche 8, QCM de 19 questions, 1 oral)
- `W02-I2` (33 min, Mercredi) : Prépa IA J1 : Fondamentaux du ML (3 oraux, 1 cas pratique)
- `W02-I3` (20 min, Samedi) : Fonctions avancées (*args, **kwargs), Decorators et Context Managers (with)
- `W02-I4` (20 min, Dimanche) : Prépa IA J2 : Modèles classiques (fiches 1 à 2)
- `W02-I5` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 3 : 21/12/2026 au 27/12/2026 (pas de séance : fêtes)

### Semaine 4 : 28/12/2026 au 03/01/2027 (pas de séance : fêtes)

### Semaine 5 : 04/01/2027 au 10/01/2027 (120 min)
- `W05-I1` (30 min, Lundi) : Prépa IA J2 : Modèles classiques (fiches 3 à 5)
- `W05-I2` (30 min, Mercredi) : Agrégations (GROUP BY, HAVING) et pièges des jointures (INNER, LEFT, FULL JOIN, gestion des NULL)
- `W05-I3` (30 min, Samedi) : Opérateurs ensemblistes (UNION vs UNION ALL, INTERSECT, EXCEPT) et sous-requêtes corrélées vs EXISTS
- `W05-I4` (20 min, Dimanche) : Prépa IA J2 : Modèles classiques (fiches 6 à 7)
- `W05-I5` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 6 : 11/01/2027 au 17/01/2027 (120 min)
- `W06-I1` (60 min, Mercredi) : Prépa IA J2 : Modèles classiques (QCM de 15 questions, 5 oraux, 1 cas pratique)
- `W06-I2` (50 min, Samedi) : Prépa IA J3 : Évaluation et cas bancaires (fiches 1 à 5)
- `W06-I3` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 7 : 18/01/2027 au 24/01/2027 (pas de séance : examen CLF-C02)

### Semaine 8 : 25/01/2027 au 31/01/2027 (116 min)
- `W08-I1` (30 min, Mercredi) : Transactions ACID, niveaux d'isolation et fonctionnement des Index (B-Tree, index composites)
- `W08-I2` (30 min, Samedi) : CTE simples et chaînées (lisibilité vs matérialisation)
- `W08-I3` (46 min, Dimanche) : Prépa IA J3 : Évaluation et cas bancaires (fiches 6 à 7, QCM de 14 questions, 2 oraux)
- `W08-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 9 : 01/02/2027 au 07/02/2027 (117 min)
- `W09-I1` (27 min, Lundi) : Prépa IA J3 : Évaluation et cas bancaires (2 oraux, 1 cas pratique)
- `W09-I2` (35 min, Mercredi) : Fonctions de fenêtrage : anatomie (OVER, PARTITION BY, ORDER BY, frame clauses)
- `W09-I3` (35 min, Samedi) : ROW_NUMBER et le patron de déduplication (le classique absolu d'entretien)
- `W09-I4` (10 min, Dimanche) : Prépa IA J4 : Deep learning et NLP (fiche 1)
- `W09-I5` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 10 : 08/02/2027 au 14/02/2027 (120 min)
- `W10-I1` (40 min, Lundi) : Prépa IA J4 : Deep learning et NLP (fiches 2 à 5)
- `W10-I2` (25 min, Mercredi) : RANK, DENSE_RANK, NTILE : top-N par groupe et centiles
- `W10-I3` (25 min, Samedi) : LAG et LEAD : comparaison ligne à ligne, calcul de rétention et de churn
- `W10-I4` (20 min, Dimanche) : Prépa IA J4 : Deep learning et NLP (fiches 6 à 7)
- `W10-I5` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 11 : 15/02/2027 au 21/02/2027 (110 min)
- `W11-I1` (50 min, Mercredi) : Prépa IA J4 : Deep learning et NLP (QCM de 11 questions, 4 oraux, 1 cas pratique)
- `W11-I2` (25 min, Samedi) : Agrégations conditionnelles (CASE WHEN dans SUM/COUNT, pivot manuel)
- `W11-I3` (25 min, Dimanche) : Séries temporelles et dates : intervalles, jours ouvrés, détection de trous (gaps and islands)
- `W11-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 12 : 22/02/2027 au 28/02/2027 (pas de séance : examen dbt)

### Semaine 13 : 01/03/2027 au 07/03/2027 (120 min)
- `W13-I1` (40 min, Mercredi) : Prépa IA J5 : révision des jours 1 à 4 (quiz de rappel) et mini entretien blanc
- `W13-I2` (35 min, Samedi) : Lecture d'un plan d'exécution (EXPLAIN, scan complet, hash join, broadcast join)
- `W13-I3` (35 min, Dimanche) : Partitionnement, clustering, formats colonnaires (Parquet, Iceberg) : impact sur les requêtes
- `W13-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 14 : 08/03/2027 au 14/03/2027 (120 min)
- `W14-I1` (30 min, Mercredi) : Pièges d'entretien : NOT IN avec NULL, COUNT(*) vs COUNT(col), WHERE vs HAVING
- `W14-I2` (30 min, Samedi) : Algorithmique utile en entretien data : deux pointeurs, fenêtre glissante, tri + fusion d'intervalles
- `W14-I3` (50 min, Dimanche) : Prépa IA J6 : LLM et prompting (fiches 1 à 5)
- `W14-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 15 : 15/03/2027 au 21/03/2027 (120 min)
- `W15-I1` (37 min, Mercredi) : Prépa IA J6 : LLM et prompting (fiches 6 à 7, QCM de 17 questions)
- `W15-I2` (33 min, Samedi) : Prépa IA J6 : LLM et prompting (3 oraux, 1 cas pratique)
- `W15-I3` (40 min, Dimanche) : Typage (typing, dataclasses, Pydantic) et validation de schémas
- `W15-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 16 : 22/03/2027 au 28/03/2027 (108 min)
- `W16-I1` (50 min, Mercredi) : Prépa IA J7 : RAG (fiches 1 à 5)
- `W16-I2` (48 min, Samedi) : Prépa IA J7 : RAG (fiches 6 à 7, QCM de 10 questions, 3 oraux)
- `W16-I3` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 17 : 29/03/2027 au 04/04/2027 (115 min)
- `W17-I1` (15 min, Mercredi) : Prépa IA J7 : RAG (1 cas pratique)
- `W17-I2` (30 min, Samedi) : Gestion d'erreurs, journalisation (logging), retries avec backoff
- `W17-I3` (60 min, Dimanche) : Prépa IA J8 : Fine-tuning (fiches 1 à 6)
- `W17-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 18 : 05/04/2027 au 11/04/2027 (111 min)
- `W18-I1` (28 min, Mercredi) : Prépa IA J8 : Fine-tuning (fiche 7, QCM de 12 questions, 1 oral)
- `W18-I2` (33 min, Samedi) : Prépa IA J8 : Fine-tuning (3 oraux, 1 cas pratique)
- `W18-I3` (40 min, Dimanche) : Manipulation de données avec Pandas / Polars : opérations fréquentes en test technique
- `W18-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 19 : 12/04/2027 au 18/04/2027 (120 min)
- `W19-I1` (40 min, Mercredi) : Tests unitaires avec pytest (fixtures, parametrisation, mock d'appels externes)
- `W19-I2` (30 min, Samedi) : Prépa IA J9 : Agents et multi-agents (fiches 1 à 3)
- `W19-I3` (40 min, Dimanche) : Prépa IA J9 : Agents et multi-agents (fiches 4 à 7)
- `W19-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 20 : 19/04/2027 au 25/04/2027 (113 min)
- `W20-I1` (43 min, Mercredi) : Prépa IA J9 : Agents et multi-agents (QCM de 10 questions, 3 oraux, 1 cas pratique)
- `W20-I2` (30 min, Samedi) : Modélisation dimensionnelle (Kimball) : faits, dimensions, grain, schéma étoile vs flocon
- `W20-I3` (30 min, Dimanche) : Dimensions à évolution lente (SCD Types 1, 2, 3) et implémentation SQL / dbt snapshots
- `W20-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 21 : 26/04/2027 au 02/05/2027 (110 min)
- `W21-I1` (30 min, Mercredi) : Architecture médaillon (Bronze, Silver, Gold) : contrats, qualité, rejouabilité
- `W21-I2` (30 min, Samedi) : Prépa IA J10 : MLOps et industrialisation (fiches 1 à 3)
- `W21-I3` (40 min, Dimanche) : Prépa IA J10 : MLOps et industrialisation (fiches 4 à 7)
- `W21-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 22 : 03/05/2027 au 09/05/2027 (120 min)
- `W22-I1` (50 min, Mercredi) : Prépa IA J10 : MLOps et industrialisation (QCM de 17 questions, 3 oraux, 1 cas pratique)
- `W22-I2` (30 min, Samedi) : Idempotence, backfill, gestion des données en retard (late-arriving data)
- `W22-I3` (30 min, Dimanche) : Prépa IA J11 : Sécurité, coût, équité (fiches 1 à 3)
- `W22-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 23 : 10/05/2027 au 16/05/2027 (139 min)
- `W23-I1` (40 min, Mercredi) : Prépa IA J11 : Sécurité, coût, équité (fiches 4 à 7)
- `W23-I2` (49 min, Samedi) : Prépa IA J11 : Sécurité, coût, équité (QCM de 16 questions, 3 oraux, 1 cas pratique)
- `W23-I3` (40 min, Dimanche) : OLTP vs OLAP, stockage en colonnes et micro-partitions Snowflake, ETL vs ELT
- `W23-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 24 : 17/05/2027 au 23/05/2027 (151 min)
- `W24-I1` (45 min, Lundi) : APIs REST Python (FastAPI, Pydantic, async) & Debugging de pipelines Data/IA en temps limité
- `W24-I2` (30 min, Mercredi) : Prépa IA J12 : Conception de systèmes (fiches 1 à 3)
- `W24-I3` (36 min, Samedi) : Prépa IA J12 : Conception de systèmes (fiche 4, QCM de 5 questions, 1 oral, 1 cas pratique)
- `W24-I4` (30 min, Dimanche) : Prépa IA J12 : Conception de systèmes (2 cas pratiques)
- `W24-I5` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 25 : 24/05/2027 au 30/05/2027 (155 min)
- `W25-I1` (45 min, Mercredi) : Prépa IA : tes projets (AURIX, Blue EnerFreeze, Zama) et ton discours de présentation
- `W25-I2` (40 min, Samedi) : Formats Parquet et Avro, tables ouvertes Iceberg (et tables Iceberg dans Snowflake)
- `W25-I3` (60 min, Dimanche) : Prépa IA J13 : entretien blanc complet chronométré (questions orales et cas de conception)
- `W25-I4` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

### Semaine 26 : 31/05/2027 au 06/06/2027 (155 min)
- `W26-I1` (40 min, Lundi) : Orchestration : DAG, dépendances, retries, SLA et reprise sur panne (Airflow, MWAA, jobs dbt)
- `W26-I2` (45 min, Mercredi) : Cas de conception : pipeline ELT batch Snowflake + dbt (ingestion, incrémental, tests, coûts)
- `W26-I3` (30 min, Samedi) : Live coding SQL chronométré : fenêtrage et dédoublonnage en conditions réelles
- `W26-I4` (30 min, Dimanche) : Prépa IA : retravailler les points faibles de l'entretien blanc
- `W26-I5` (10 min, Chaque jour) : Prépa IA : flashcards, 5 min par jour sur ton téléphone

---

> **Note (D-29) :** les sections 2 et 3 ci-dessous datent de la version d'octobre 2026 (22 semaines, DEA-C01, plafond de 600 min). Les principes du moteur restent valables, mais les numéros de semaine, les plafonds et les scénarios chiffrés ne correspondent plus au planning actuel. Les règles en vigueur sont dans `docs/DECISIONS.md` (D-27 à D-29) et vérifiées par `tests/unit/rescheduler.test.ts`, `planD27.test.ts`, `planD28.test.ts` et `planD29.test.ts`.

## 2. Spécification Formelle du Moteur de Replanification

### 2.1 Principes directeurs non négociables
1. **Zéro effet domino :** Une séance ratée ne décale JAMAIS l'ensemble du planning sur les 22 semaines.
2. **Priorité absolue à l'examen le plus proche :** Les révisions de certification en phase critique priment sur l'entraînement d'entretiens.
3. **Plafond hebdomadaire strict :** La charge d'une semaine de rattrapage ne peut JAMAIS dépasser **10 heures réelles (600 minutes)** au total.
4. **Sacrifice méthodique du « bonus » avant le « core » :** Les tâches facultatives sont supprimées immédiatement sans être reportées.
5. **Transparence totale des abandons :** Tout élément non rattrapé est archivé avec un avertissement explicite.

### 2.2 Algorithme de replanification (Pseudo-code formel)

```text
ALGORITHME ReplanifierSemaine(SemaineCourante, TachesNonRealisees, ProchaineSemaine) :
    ENTRÉES :
        SemaineCourante : Objet { semaine_id, date_fin, tasks_done, tasks_missed }
        TachesNonRealisees : Liste de Tâches non effectuées
        ProchaineSemaine : Objet { semaine_id, cert_budget_min, interview_budget_min, tasks }
    CONSTANTES :
        PLAFOND_MAX_MINUTES = 600  // 10 heures maximum par semaine
        SEMAINE_FETES_MAX = 360     // 6 heures maximum en semaine de fêtes

    DÉBUT
        // 1. Catégorisation et filtrage immédiat des tâches non réalisées
        TachesCoreARattraper = []
        TachesBonusAbandonnees = []

        POUR CHAQUE tache DANS TachesNonRealisees FAIRE
            SI tache.priorite == "bonus" ALORS
                tache.statut = "ABANDONNÉE"
                tache.motif = "Suppression automatique pour préserver le budget temps"
                AJOUTER tache A TachesBonusAbandonnees
            SINON SI tache.priorite == "core" ALORS
                AJOUTER tache A TachesCoreARattraper
            FIN SI
        FIN POUR

        // 2. Calcul du budget disponible dans la prochaine semaine
        PlafondSemaine = ProchaineSemaine.est_semaine_fetes ? SEMAINE_FETES_MAX : PLAFOND_MAX_MINUTES
        ChargeInitiale = CalculerMinutesTotales(ProchaineSemaine.tasks)
        MargeDisponible = PlafondSemaine - ChargeInitiale

        // 3. Absorption prioritaire des tâches Core
        TachesReplanifiees = []
        TachesCoreSacrifiees = []

        POUR CHAQUE tache DANS TachesCoreARattraper FAIRE
            SI tache.duree_estimee <= MargeDisponible ALORS
                tache.statut = "REPLANIFIÉE"
                tache.semaine_cible = ProchaineSemaine.semaine_id
                AJOUTER tache A ProchaineSemaine.tasks
                MargeDisponible = MargeDisponible - tache.duree_estimee
                AJOUTER tache A TachesReplanifiees
            SINON
                // Si la prochaine semaine est déjà à saturation (ex. révision d'examen)
                // Chercher si la tâche est une certification ou un entretien
                SI tache.type == "entretien" ALORS
                    // On compresse le chapitre en fiche mémo ou on le reporte en semaines de réserve (S21/S22)
                    tache.statut = "COMPRESSÉE_EN_FICHE"
                    tache.duree_estimee = 15 // Réduction à une fiche mémo express
                    SI tache.duree_estimee <= MargeDisponible ALORS
                        AJOUTER tache A ProchaineSemaine.tasks
                        MargeDisponible = MargeDisponible - tache.duree_estimee
                        AJOUTER tache A TachesReplanifiees
                    SINON
                        tache.statut = "RESERVEE_SEMAINE_21"
                        AJOUTER tache A TachesCoreSacrifiees
                    FIN SI
                SINON
                    // Pour une tâche de certification Core indispensable
                    // On sacrifie une tâche bonus de la ProchaineSemaine pour libérer de la marge
                    TacheBonusASacrifier = TrouverTacheBonus(ProchaineSemaine.tasks)
                    SI TacheBonusASacrifier != NUL ALORS
                        RETIRER TacheBonusASacrifier DE ProchaineSemaine.tasks
                        AJOUTER TacheBonusASacrifier A TachesBonusAbandonnees
                        MargeDisponible = MargeDisponible + TacheBonusASacrifier.duree_estimee
                        AJOUTER tache A ProchaineSemaine.tasks
                        MargeDisponible = MargeDisponible - tache.duree_estimee
                        AJOUTER tache A TachesReplanifiees
                    SINON
                        // Alerte critique : décalage d'examen recommandé
                        SIGNALER_ALERTE_DECALAGE_EXAMEN(tache)
                    FIN SI
                FIN SI
            FIN SI
        FIN POUR

        // 4. Génération du rapport de replanification
        RAPPORT = {
            "charge_reelle_prochaine_semaine": PlafondSemaine - MargeDisponible,
            "taches_replanifiees": TachesReplanifiees,
            "taches_abandonnees": TachesBonusAbandonnees,
            "taches_differees_reserve": TachesCoreSacrifiees
        }
        RETOURNER RAPPORT
    FIN
```

---

## 3. Les 6 Scénarios Chiffrés de Test du Moteur

### Scénario 1 : Séance d'entretien ratée (Semaine 5, 60 minutes perdues)
- **Situation initiale :** En semaine 5, imprévu professionnel le jeudi soir. La séance de 60 min sur la déduplication SQL n'a pas pu être faite.
- **Budget prévu S6 :** Cert 360 min + Entretien 120 min = 480 min (8 h). Plafond max = 600 min (marge de 120 min).
- **Application du moteur :**
  1. La tâche est de priorité « Core » (déduplication SQL essentielle).
  2. Marge disponible en S6 = 600 - 480 = 120 min.
  3. La séance de 60 min est injectée en Semaine 6 sans rien supprimer.
  4. Nouvelle charge S6 = 540 min (9 h). Respect strict du plafond de 10 h.
- **Verdict :** Résolu sans aucun sacrifice ni décalage global.

### Scénario 2 : Semaine entière ratée pour maladie (Semaine 6, 8 heures perdues)
- **Situation initiale :** Grippe en Semaine 6 : zéro heure travaillée. Tâches manquées : cours Kinesis/MSK (260 min Core), micro-cert streaming (150 min Bonus), entretien SQL (120 min Core).
- **Application du moteur :**
  1. Sacrifice immédiat : la micro-certification Skill Builder streaming (150 min Bonus) est **définitivement abandonnée**.
  2. Tâches Core à sauver : Kinesis/MSK (260 min) et SQL (120 min). Total = 380 min.
  3. Analyse de Semaine 7 : charge initiale = 455 min (335 cert core + 120 int). Marge sur 600 min = 145 min.
  4. En S7, la micro-certification lakehouse de S7 (120 min Bonus) est **immédiatement supprimée**, libérant 120 min supplémentaires (marge totale = 265 min).
  5. Les 260 min de Kinesis/MSK de S6 sont intégrées en S7. La charge S7 passe à 600 min (10 h tout pile).
  6. Les 120 min d'entretien SQL de S6 sont réparties en 2 fiches condensées de 30 min réinjectées en Semaines 8 et 9 (semaines de fêtes allégées qui disposaient de marge).
- **Verdict :** Aucun décalage de la date du DEA-C01. Les bonus ont sauté, le cœur est sauvé.

### Scénario 3 : Semaine d'examen (Semaine 14 du DEA-C01)
- **Situation initiale :** Semaine 14, examen DEA-C01 fixé au vendredi 5 février. Charge cert prévue = 475 min, entretien prévu = 60 min. Total = 535 min. Fatigue ressentie le mercredi.
- **Application du moteur :**
  1. Priorité absolue : Réussite de l'examen DEA-C01.
  2. L'examen blanc de Nikolai Schuler (190 min Bonus) prévu en réserve est verrouillé à « Annulé ».
  3. La séance d'entretien comportemental de 60 min est réduite à une relecture légère des fiches STAR de 20 min la veille au soir. Les 40 min restantes sont transformées en repos complet.
- **Verdict :** Le candidat arrive frais à l'examen sans culpabilité de travail en retard.

### Scénario 4 : Retard sur le DEA et score aux blancs inférieur à 80 % (Semaine 13)
- **Situation initiale :** En semaine 13, Auren obtient 72 % au test blanc Maarek v1.0 (seuil cible fixé à 80 %).
- **Application du moteur :**
  1. Déclenchement de la clause de sauvegarde DEA prévue dans `planning_hebdo.json`.
  2. L'examen DEA est décalé d'une semaine (du vendredi 5 février au vendredi 12 février, semaine 15).
  3. L'examen dbt n'est pas impacté car il bénéficie de 2 semaines de réserve en fin de parcours (semaines 21 et 22).
  4. Les 120 min d'entretien de la semaine 15 sont temporairement gelées pour absorber le repassage des tests blancs DEA.
- **Verdict :** La priorité 1 (DEA) est sécurisée sans désorganiser la suite grâce à la réserve.

### Scénario 5 : Échec à un examen de certification (Simulation échec DEA le 5 février)
- **Situation initiale :** Échec au DEA-C01 avec un score de 690/1000 (seuil à 720).
- **Application du moteur :**
  1. Application de la politique officielle AWS : 14 jours d'attente obligatoire avant toute nouvelle tentative (repassage possible dès le vendredi 19 février).
  2. Le début de la phase dbt (semaines 15 et 16) est réorganisé :
     - 4 heures par semaine sont allouées au ciblage des faiblesses DEA identifiées sur le score report.
     - Les cours dbt continuent à hauteur de 4 heures par semaine (le projet dbt est légèrement resserré).
  3. Nouveau passage du DEA le vendredi 19 février (semaine 16).
  4. Décalage de l'examen dbt au vendredi 26 mars (semaine 21, sur la première semaine de réserve).
- **Verdict :** Le contrat se terminant le 2 avril (semaine 22), l'ensemble des 3 certifications reste obtenu avant l'échéance du contrat d'alternance.

### Scénario 6 : Semaine de fêtes de fin d'année (Semaine 8, budget allégé à 6 heures)
- **Situation initiale :** Semaine du 21 au 27 décembre. Repas de famille, temps de travail contraint à 360 min (6 h).
- **Application du moteur :**
  1. Charge programmée : Révisions fiches DEA (90 min Core), Questions officielles Skill Builder (80 min Core), OpenSearch/QuickSight (105 min Bonus), Conteneurs ECS/EKS (80 min Bonus), Entretien Python (120 min Core). Total brut théorique = 475 min (dépassement de 115 min du plafond de 360 min).
  2. Filtrage automatique :
     - Les cours OpenSearch/QuickSight (105 min Bonus) et Conteneurs (80 min Bonus) sont **supprimés du planning hebdomadaire** et basculés en simple lecture de documentation si du temps libre apparaît.
  3. Charge Core restante : 90 min (révision) + 80 min (diagnostic Skill Builder) + 120 min (entretien) = 290 min.
  4. Marge résiduelle = 360 - 290 = 70 min de temps tampon ou de repos supplémentaire.
- **Verdict :** Zéro stress, respect strict de la pause familiale et consolidation essentielle réussie.
