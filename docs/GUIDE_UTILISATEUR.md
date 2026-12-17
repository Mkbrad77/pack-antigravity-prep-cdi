# Guide d'utilisation quotidien : Cockpit Préparation CDI (Data & AI Engineer)

Ce guide explique comment démarrer et utiliser chaque jour votre application, sur votre PC Windows ou sur votre téléphone (version en ligne), du vendredi 11 décembre 2026 au dimanche 6 juin 2027 (26 semaines, la semaine 1 étant celle du lundi 7 décembre ; planning D-34). Le 7 juin 2027, tu arrives chez Wavestone (BU AI).

> **Nouveau planning (D-34, 10 décembre 2026)** : la certification dbt et la préparation aux entretiens sortent du planning. À la place : IA générative et agentique (Ed Donner, Eden Marco, FastAPI, Amazon Bedrock, Paulo Dichone), Docker DCA, n8n, puis Data Science, cahier des charges, cours de consulting et un projet vitrine. Python et SQL restent : 2 séances de 30 min par semaine. Snowflake : un Quickstart toutes les deux semaines.

---


> **Navigation (depuis novembre 2026)** : 5 entrées en bas de l'écran sur téléphone (ou à gauche sur PC) : **Aujourd'hui**, **Planning**, **Cours**, **Pratique**, **Podcasts**. Révision espacée, Journal des séances, Compétences et Réglages sont dans le menu profil, en haut à droite. Le thème clair s'active depuis ce même menu.
>
> **Podcasts au quotidien** : la carte « À écouter aujourd'hui » de l'écran Aujourd'hui liste les épisodes du jour (objectif : 4 écoutes par épisode, 3 pour 02 et 12 ; D-36). De S2 à S7, l'écoute (environ 2 h à 2 h 50 par semaine) se fait dans les transports ou à la salle : elle est comptée à part, hors budget, et affichée sous la jauge de la semaine. « Tout écouter » les enchaîne ; chaque écoute terminée est comptée automatiquement. Le détail de la semaine est dans « Comment faire » de la tâche podcast.

## 1. Démarrage en une commande (100 % hors connexion)

Vous disposez de deux façons équivalentes pour lancer l'application :

1. **Double-clic sous Windows** : double-cliquez sur le fichier [`demarrer.bat`](file:///c:/Users/auren.moyo/Documents/FORMATION/application%20formation%20et%20entretien/pack-antigravity-prep-cdi/demarrer.bat) à la racine du dossier.
2. **En ligne de commande** : ouvrez un terminal dans le dossier du projet et lancez :
   ```bash
   npm run start
   ```

L'application démarre sur `http://127.0.0.1:5173` et n'est accessible que depuis ce PC (D-29). Toutes vos données personnelles sont enregistrées automatiquement dans le fichier local `storage/user_data.sqlite`, qui n'est jamais envoyé sur GitHub. Sur téléphone, utilisez la version en ligne (voir `docs/DEPLOIEMENT_CLOUD.md`).

---

## 2. Routine quotidienne recommandée (13 à 15 h par semaine jusqu'au 2 avril, 16 h ensuite)

### A. Début de séance : écran « Aujourd'hui »
1. Vérifiez la **Semaine active** (Semaine 1 = semaine du lundi 7 décembre 2026, travaillée seulement du vendredi 11 au dimanche 13) ainsi que les **comptes à rebours** jusqu'à vos deux examens (D-34) :
   - **AWS CLF-C02** : vendredi 22 janvier 2027
   - **Docker Certified Associate (DCA)** : vendredi 16 avril 2027 (dbt et AWS DEA-C01 sont mises de côté)
2. Consultez vos tâches de la semaine, hiérarchisées par priorité :
   - **CORE (obligatoire)** : à traiter en priorité absolue.
   - **BONUS (sacrifiable)** : à faire uniquement si le bloc `core` est terminé et que la jauge hebdomadaire reste sous le budget de la semaine : 5 h en S1, 13 à 15 h jusqu'au 2 avril, 7 h aux fêtes (S3, S4), 35 h en semaine école Liora (S5, S6, S9, S10), 16 h après la fin du contrat (S18 à S26). Le budget réel de chaque semaine est affiché dans le Planning.
   - **Python et SQL** (`W..-I1` et `W..-I2`) : deux séances de 30 min ; le bouton ouvre directement les exercices de la séance, du plus simple au plus avancé.
   - **Podcasts CLF** (de S2 à S7, D-36) : une tâche d'écoute par semaine, comptée à part (hors budget). La 1re écoute d'un épisode tombe la semaine où Merico traite le sujet, la dernière juste avant l'examen.
   - **Prépa IA** (de S2 à S22, D-35) : environ 55 min par semaine, quelques fiches le week-end et un petit QCM en semaine ; les semaines sans nouveau QCM, le QCM d'un jour déjà vu revient en rappel.
3. Chaque tâche indique le **nom exact du cours** et les **numéros de leçons** à suivre sur Udemy ou AWS Skill Builder (exemple : `Merico CLF-C02 (leçons 36 à 45)`).

### B. Pendant l'étude : « Cours > Udemy » et « Journal des séances » (menu profil)
1. Dans **5. Journal des séances**, lancez le **Chronomètre** en début de travail (ou saisissez manuellement votre durée en fin de séance, par exemple `45 min`).
2. Dans **3. Cours Udemy & Sujets** :
   - Cochez vos leçons au fil de l'eau, ou utilisez la **validation par plage de leçons** (« Cocher les leçons 128 à 176 d'un coup ») pour mettre à jour instantanément votre progression pondérée par les minutes.
   - Utilisez la **barre de recherche par sujet technique** (ex. `IAM`, `EC2`, `snapshots`, `Dockerfile`) pour retrouver immédiatement les leçons correspondantes dans vos cours Udemy et AWS Skill Builder.
3. Si vous retenez un concept clé ou un piège technique pendant un cours, ouvrez **6. Répétition espacée (SM-2)** et créez une carte mémoire en sélectionnant son étiquette de provenance obligatoire.

### C. Fin de séance : validation ou replanification
1. Retournez sur **Aujourd'hui** et cliquez sur **Terminer** en face de la tâche achevée.
2. Si vous manquez de temps pour finir une tâche cette semaine, cliquez sur **Reporter** : le **moteur de replanification dynamique** déplace la tâche sans décaler vos 26 semaines, sacrifie d'abord les tâches `bonus` si le plafond de la semaine est atteint, ou comprime proportionnellement à 50 % un chapitre d'entretien en protégeant l'examen le plus proche. Une tâche de certification n'est jamais reportée après son examen (CLF-C02 et Docker DCA), et les semaines de fêtes ne servent qu'en dernier recours (D-29 à D-32).
3. Si vous avez eu un imprévu majeur (semaine entière manquée, report d'examen CLF-C02 ou Docker DCA, ou nouvelle tentative à J+14), ouvrez **2. Planning & Replanification** et cliquez sur le bouton du scénario correspondant : un encadré vous explique en détail chaque décision prise par l'algorithme.

### D. En avance : le mode avance (D-34)
1. Vous pouvez toujours cocher des tâches des semaines suivantes : elles comptent comme de l'**avance**, affichée en heures dans la carte « Avance » de l'écran Aujourd'hui.
2. Le bouton **Avancer** remonte environ 2 h de prochaines tâches par clic dans la semaine en cours, dans l'ordre des leçons, sans dépasser 15 h dans la semaine (ou le budget de la semaine s'il est plus élevé). Les examens et les séances Python et SQL ne bougent jamais.
3. Jusqu'au 2 avril, l'avance sert d'abord aux cours prévus après le contrat (Consulting Essentials, Presentation Skills, cahier des charges, Data Science) : chaque cours fini avant la fin de l'accès Udemy Devoteam n'a pas à être racheté. Après le 2 avril, l'avance s'accumule en fin de parcours.

---

## 3. Examens blancs et indicateur « Prêt pour l'examen »

Dans **Cours**, choisissez la certification (CLF-C02 ; dbt et DEA-C01 sont mises de côté, leurs contenus restent consultables, et la préparation Docker DCA se fait dans le cours Udemy Docker) :
1. Après chaque examen blanc (AWS Skill Builder, Nikolai Schuler, 6 Practice Exams Udemy, etc.), saisissez la date, la source, le score global en `%` et, si disponible, vos scores par domaine (`D1` à `D4`).
2. L'application met à jour automatiquement l'indicateur **« Prêt pour l'examen »** :
   - **CLF-C02** : prêt dès `>= 80 %` au dernier examen blanc (seuil officiel AWS : `700/1000`).
   - **Docker DCA** : prêt dès `>= 80 %` au dernier examen blanc (seuil de réussite : celui annoncé par Mirantis).
   - **DEA-C01** (mise de côté) : prêt dès `>= 80 %` sur **2 examens blancs consécutifs** (seuil officiel AWS : `720/1000`).
   - **dbt** (mise de côté) : prêt dès `>= 75 %` au dernier examen blanc (seuil officiel dbt Labs : `65 %`).
3. Tout domaine sous le seuil est signalé en rouge. Notez chaque question ratée dans le **Journal de mes erreurs** en bas de page pour planifier la relecture des leçons correspondantes.

---

## 4. Sauvegarde hebdomadaire et restauration (menu profil > Réglages)

Une fois par semaine (par exemple le dimanche soir) :
1. Ouvrez **7. Réglages & Sauvegarde** et cliquez sur **Exporter mes données (JSON daté)**.
2. Un fichier `sauvegarde-prep-cdi-YYYY-MM-DD.json` est téléchargé et affiché. Conservez-le sur une clé USB ou un dossier externe.
3. En cas de besoin, vous pouvez importer ce fichier JSON à tout moment : l'application valide son schéma avant de restaurer l'intégralité de votre progression (tâches, leçons, examens blancs, flashcards, Prépa IA, écoutes de podcasts, simulations et compétences).
4. Si vous chargez des données d'exemple via le bouton **Charger des données [DÉMO]**, un bouton **Supprimer les données [DÉMO] en un clic** apparaît dans l'en-tête pour les effacer instantanément sans toucher à votre vraie progression.

---

## 5. Règle Fondamentale : Départ à 0 % et Synchronisation Tâches - Leçons

1. **Départ à 0 %** :
   - Depuis le nouveau planning du 10 décembre 2026 (D-34), l'application démarre à **0 %** sur les 13 formations planifiées (Merico, Ed Donner, Eden Marco, FastAPI, Amazon Bedrock, Paulo Dichone, Docker, n8n, Data Science, cahier des charges, Consulting Essentials, Presentation Skills, sprints Liora), **sauf le cours d'Eden Marco**, repris là où tu t'étais arrêté (29 éléments déjà faits sur Udemy). Toth et Weigel (dbt), Maarek et Nikolai (DEA-C01) sont mis de côté.
   - Chaque leçon est planifiée une seule fois, dans l'ordre : Merico et Liora (sprint 10) dès décembre, Ed Donner, Eden Marco, FastAPI, Bedrock, Paulo Dichone, Docker et n8n avant le 2 avril (Udemy Devoteam gratuit), puis Data Science, cahier des charges, projet vitrine et cours de consulting avant l'arrivée chez Wavestone.
   - En dehors d'Eden Marco, aucune leçon n'est considérée comme pré-acquise ou pré-cochée.
2. **Synchronisation automatique** :
   - Lorsque vous validez une tâche hebdomadaire de cours Udemy sur l'écran Aujourd'hui ou dans le Planning (par exemple `W01-C2` couvrant les leçons 36 à 45 de Merico), l'application coche automatiquement toutes les leçons correspondantes dans le catalogue (`lesson_progress`) et actualise immédiatement votre taux d'avancement pondéré.

---

## 6. Pratique (Python, SQL et préparation aux entretiens)

Depuis D-34 et D-35, le planning garde les séances **Python** et **SQL** (2 x 30 min par semaine) et une **Prépa IA légère** (fiches et QCM, environ 55 min par semaine de S2 à S22). Les oraux, cas pratiques, flashcards, l'entretien blanc, le simulateur, les cours d'entretien et la matrice de compétences restent disponibles dans l'écran **Pratique**, hors planning. L'écran regroupe :

### Prépa IA (depuis décembre 2026, D-28)
1. Le premier onglet, **Prépa IA**, contient la préparation ML, LLM et MLOps en 13 jours : 75 fiches de cours, 323 flashcards, 146 QCM, 39 oraux, 13 cas pratiques, tes 3 projets (AURIX, Blue EnerFreeze, Zama), ton discours de présentation et un entretien blanc.
2. Chaque séance « Prépa IA » du planning ouvre directement le bon jour et la bonne partie : les fiches à lire, ou le QCM du jour (D-35). Les 75 fiches sont lues une fois de S2 à S22 ; une fois le cycle fini, tu peux en refaire un depuis la vue d'ensemble.
3. **Flashcards** : 5 minutes par jour sur ton téléphone (D-29), en répétition espacée, avec 8 nouvelles cartes par jour au plus. Les cartes d'un jour entrent dans la révision dès que tu as commencé ce jour (une fiche lue ou un exercice fait). Tu peux modifier une carte avec « Modifier la carte ».
4. **Vue d'ensemble** : avancement des 13 jours, cartes du jour et liste de tes points faibles (cliquable). Un point faible sort de la liste dès qu'il est maîtrisé.
5. **Bandeau de séance** : quand tu ouvres la Prépa IA depuis une tâche du planning, un bandeau rappelle la séance et propose « Marquer la séance terminée ». Il indique quand tout est fait.
6. **Entretiens blancs** : disponibles dans la Prépa IA (version courte des jours 1 à 4, ou complète), sans date imposée depuis D-34.
7. **Oral** : une question à la fois, chronomètre (orange à 2 min, rouge à 2 min 30), mots-clés, puis points attendus à cocher, réponse modèle et note sur 5. Les oraux notés 3 ou moins, les QCM ratés et les cartes oubliées deux fois forment ta liste de points faibles, visible dans **Entretien blanc**.
8. La progression est enregistrée dans l'appli (et dans les sauvegardes), donc identique sur le PC et le téléphone.

### A. Simulateur d'Entretien Complet
1. Configurez votre simulation : rôle visé (Data Engineer ou AI Engineer), niveau d'exigence (Junior, Intermédiaire, Senior) et durée (Express 15 min ou Complet 45 min).
2. Répondez au **QCM technique interactif**, tiré de la banque de 309 questions au niveau choisi (complété par le niveau voisin s'il n'y a pas assez de questions, D-33), avec réfutations immédiates des pièges. Le rôle AI Engineer inclut aussi les questions ML Engineer et Data Science.
3. Traitez le **cas pratique d'architecture** (Data Engineer : pipeline ELT Snowflake + dbt ; AI Engineer : RAG) pour défendre vos choix de conception. La présentation (« Parlez-moi de vous ») se travaille dans Pratique > Prépa IA > Discours.
4. Obtenez votre débriefing chiffré et injectez en un clic les questions ratées dans votre deck de répétition espacée (SRS).

### B. Éditeur SQL en conditions réelles
1. Pratiquez sur 4 jeux de données métiers réels (`ecommerce`, `streaming_events`, `hr_payroll`, `banking_fraud`) contenant des valeurs manquantes et des cas limites.
2. Résolvez les 105 exercices progressifs (filtrage, agrégations, jointures complexes, fonctions fenêtrées, CTEs récursives).
3. Testez vos requêtes avec le comparateur multiset et inspectez le plan d'exécution `EXPLAIN QUERY PLAN` pour optimiser vos requêtes.
4. Les solutions restent masquées jusqu'à votre première tentative réelle.

### C. Exercices de Programmation Python
1. Résolvez les 49 exercices couvrant 12 catégories (algorithmes, collections, compréhensions et chaînes, générateurs, décorateurs, exceptions, typage et logging, traitement de données, qualité des données, expressions régulières, métriques ML, programmation orientée objet et un exercice de concurrence). Les solutions officielles des 49 exercices sont vérifiées par les tests (D-31).
2. Exécutez votre code dans la sandbox sécurisée locale (4 secondes par défaut, 10 secondes au plus).
3. Les cas limites sont validés par la suite d'assertions unitaires (`check_assert`).
4. Débloquez les indices progressifs si vous êtes bloqué sans compromettre l'effort de recherche.

### D. Cours Condensés & Fiches de Révision
1. Consultez les 56 chapitres d'entretien répartis en 6 modules : 10 Python, 14 SQL, 12 Data Engineering, 10 AI Engineering, 5 fiches Machine Learning et 5 fiches Génie logiciel. Chaque chapitre indique la séance du planning qui le travaille.
2. Utilisez la barre de recherche et les tags pour retrouver instantanément un concept clé avant un entretien.

### E. Matrice de Compétences
1. Suivez votre niveau de maîtrise sur les 20 compétences clés d'un poste de Data/AI Engineer (17 au planning, 3 marquées « Hors planning » depuis D-28 : Spark, streaming Kafka et concurrence Python).
2. Le bouton **S'entraîner** de chaque compétence ouvre directement les bons exercices, le bon module de cours, la Prépa IA ou le simulateur (D-33).
3. Respectez la **règle des 3 réussites sur au moins 2 sessions distinctes** pour valider durablement l'ancrage mémoriel d'une compétence.

### F. Projets et discours
Vos 3 projets (AURIX, Blue EnerFreeze, Zama) et votre discours de présentation sont dans **Pratique > Prépa IA > Projets** et **Discours**. L'ancien espace « Projets STAR » a été retiré (D-28).
