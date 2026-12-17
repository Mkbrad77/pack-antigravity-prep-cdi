# Règles Permanentes du Projet (Antigravity & Gemini)

**Projet :** Pack Préparation Intensive CDI Data & AI (Auren Moyo)  
**Date :** 17 décembre 2026 (planning D-34, départ le vendredi 11 décembre 2026 ; podcasts D-36)

---

## RÈGLE CRITIQUE : DÉPART À 0 % (SAUF EDEN MARCO) ET PLANNING D-34

**Consigne absolue (D-34, nouveau planning du 10 décembre 2026, départ le vendredi 11 décembre) :**
Auren est embauché chez Wavestone (BU AI, consultant junior, arrivée le 7 juin 2027). Le planning prépare ce poste. Tous les cours partent de **0 %**, sauf le cours d'Eden Marco :
1. Cours Merico (AWS Cloud Practitioner CLF-C02) : départ à la **leçon 1**, 0 % initial.
2. Cours Ed Donner (AI Engineer Core Track : LLM Engineering, RAG, QLoRA, Agents) : départ au **jour 1 de la semaine 1**, 0 % initial.
3. Cours Eden Marco (LangChain & LangGraph AI Engineer : Agents, Agentic RAG & MCP) : **repris en cours de route**, 29 éléments déjà terminés sur Udemy (déclarés par Auren le 10/12/2026, marqués `done` dans le catalogue et cochés par la migration v15). Seule exception à la règle du 0 %.
4. Cours Hitesh Choudhary et Piyush Garg (FastAPI with GenAI and AgenticAI), Rahul Trisal (Generative AI on AWS : Amazon Bedrock, RAG & Kiro), Paulo Dichone (Production AI Agents with LangChain + LangGraph) : départ à la **leçon 1**, 0 % initial.
5. Cours Zeal Vora (Docker Certified Associate 2026) et Catalin Stefan (n8n) : départ à la **leçon 1**, 0 % initial.
6. Cours 365 Careers (Data Science Bootcamp), Yohan Pagnoux (cahier des charges), John Burress (Management Consulting Essential Training, Presentation Skills) : départ à la **leçon 1**, 0 % initial, après le 2 avril sur un compte Udemy personnel.
7. École Liora (DataScientest), sprints 10 à 14 : départ au **premier exercice du sprint 10**, dès décembre.
8. **Mis de côté, hors planning :** dbt Analytics Engineering (Toth, Weigel, 16 podcasts dbt, dbt Learn ; D-34) et AWS DEA-C01 (Maarek, Nikolai ; D-27). La préparation aux entretiens sort du planning (D-34), sauf les fiches et les QCM de la Prépa IA, gardés légers (D-35) ; oraux, cas, simulateur et cours d'entretien restent dans l'écran Pratique.

**Interdictions formelles :**
- Ne jamais présumer ou affirmer qu'un cours est « déjà commencé », « déjà avancé » ou « déjà fait », sauf les 29 éléments d'Eden Marco listés dans le catalogue.
- Ne jamais pré-cocher d'autres leçons ou tâches dans le catalogue (`data/catalogue_formations.json`) ou la base SQLite locale (`storage/user_data.sqlite`).
- Ne jamais exclure les premières leçons du planning hebdomadaire.

**Organisation réelle du planning (D-34, voir `data/planning_hebdo.json` et `src/domain/phases.ts`) :**
Source de vérité : `data/planning_hebdo.json`, `data/planning_entretiens.json` (séances Python et SQL) et `src/domain/phases.ts`. Les durées viennent de `data/catalogue_formations.json` (vidéo x coefficient / vitesse de lecture, plus quiz et exercices ; durées de la plateforme pour Liora).
Calendrier : 26 semaines du lundi 7 décembre 2026 au dimanche 6 juin 2027 ; la semaine 1 n'est travaillée que du vendredi 11 au dimanche 13 décembre.
1. **Semaines 1 à 7 : AWS Cloud Practitioner (`CLF-C02`)**, examen le **vendredi 22 janvier 2027**. Merico leçons 1 à 203, revues Skill Builder (S2 et S5), 12 podcasts CLF (une tâche d'écoute chaque semaine de S2 à S7, 4 écoutes par épisode, comptée à part, hors budget : D-36), examens pratiques en S6 et S7.
2. **École Liora (sprints 10 à 14, 88 h)** : sprint 10 dès S2, la moitié des semaines école (S5, S6 = 4 au 15 janvier ; S9, S10 = 1er au 12 février), puis rattrapage jusqu'en S16 (fin de la formation le 27 mars).
3. **Avant le 2 avril (Udemy Devoteam gratuit), dans l'ordre :** Ed Donner, Eden Marco, FastAPI, Amazon Bedrock, Paulo Dichone, Docker DCA, n8n (n8n doit être fini avant la fin du contrat).
4. **Docker DCA :** cours avant le 2 avril, révisions en S18 et S19, examen le **vendredi 16 avril 2027 (S19)**.
5. **Après le contrat :** Data Science Bootcamp et cahier des charges, puis projet vitrine (agent RAG sur AWS, S23 à S26) et cours de consulting (Consulting Essentials, Presentation Skills) juste avant Wavestone.
6. **Snowflake :** un Quickstart toutes les deux semaines (semaines paires), même calendrier des comptes d'essai.
7. **Python et SQL :** 2 séances de 30 min chaque semaine (`W..-I1` Python, `W..-I2` SQL), qui parcourent les 49 exercices Python et les 105 exercices SQL. **Prépa IA (D-35) :** environ 55 min par semaine de S2 à S22 (sauf fêtes et semaines d'examen) : les 75 fiches dans l'ordre des jours, le QCM de chaque jour juste après ses fiches, et un QCM de rappel d'un jour déjà vu les semaines sans nouveau QCM.
8. **Mode avance :** les tâches futures déjà faites comptent comme avance ; le bouton « Avancer » remonte environ 2 h de prochaines tâches par clic dans la semaine en cours, sans dépasser 15 h (ou le budget de la semaine s'il est plus élevé), en commençant avant le 2 avril par les cours à racheter. Les examens ne bougent jamais.

**Synchronisation automatique & Auto-renommage Audio :**
- La validation d'une tâche hebdomadaire Udemy coche automatiquement la plage de leçons correspondante dans `lesson_progress`.
- Tout fichier audio déposé dans `public/audios/clf-c02`, `public/audios/dbt` ou `public/audios/dea-c01` est automatiquement identifié et renommé au format officiel (`CLF-AUDIO-XX.m4a`, `DBT-AUDIO-XX.m4a`, `DEA-AUDIO-XX.m4a`).

---

## Contraintes de Temps et de Charge

- 5 heures en semaine 1 (vendredi 11 au dimanche 13 décembre), puis 13 à 15 heures par semaine (780 à 900 min) jusqu'au 2 avril 2027 ; 35 heures en semaine école Liora ; 16 heures par semaine après le contrat. Seule exception (D-36) : l'écoute des podcasts CLF, faite dans les transports ou à la salle, est comptée à part (tâches de type `podcast`, `isOffBudgetTask`).
- **7 heures par semaine maximum pendant les semaines des fêtes (S3 Noël et S4 Nouvel An : 420 min max)**. Ne jamais augmenter la charge de travail sur ces semaines.
- Ne jamais créer de dette de travail impossible à rattraper.

---

## Règle Typographique Stricte : Zéro Tiret Cadratin

- N'utilise JAMAIS de tirets cadratins (le long tiret cadratin ou demi-cadratin). Préfère les deux-points `:`, les virgules `,` ou les parenthèses `()`.

---

## Sources et Droits d'Auteur

- Sources officielles requises (AWS Documentation, dbt Documentation, Snowflake Documentation).
- Zéro braindump, zéro copie de cours payants.
- Étiquette obligatoire : `générée par IA et vérifiée dans la documentation (2026-10-31)`.
- Réfutation explicite obligatoire pour chaque option incorrecte.

---

## Mode Cloud (Cloudflare)

L'application est aussi déployée en ligne (Worker `prep-cdi`, bucket R2 `prep-cdi-audios`). Avant toute modification du serveur, lire la section 5 de `AGENTS.md` (aucun import Node statique dans le code partagé). Pour ajouter des podcasts : `docs/PROMPT_ANTIGRAVITY_AUDIOS.md` (aucun code à modifier).
