# Règles Permanentes du Projet (Antigravity & Gemini)

**Projet :** Pack Préparation Intensive CDI Data & AI (Auren Moyo)  
**Date :** 6 novembre 2026 (Départ programmé le Lundi 9 novembre 2026)

---

## RÈGLE CRITIQUE : DÉPART À 0 % SUR TOUS LES COURS UDEMY ET CERTIFICATIONS

**Consigne absolue :**
Auren repart strictement de **0 %** (remise à zéro du 7 décembre 2026, D-27) sur l'ensemble des cours, des certifications et des Podcasts NotebookLM :
1. Cours Merico (AWS Cloud Practitioner CLF-C02) : départ à la **leçon 1**, 0 % initial.
2. Cours Zoltan C. Toth (dbt Complete Bootcamp) : départ à la **leçon 1**, 0 % initial.
3. Cours Daniel Weigel (dbt Certification Course) : départ à la **leçon 1**, 0 % initial.
4. Cours Ed Donner (AI Engineer Core Track : LLM Engineering, RAG, QLoRA, Agents) : départ au **jour 1 de la semaine 1**, 0 % initial.
5. Cours Zeal Vora (Docker Certified Associate 2026) : départ à la **leçon 1**, 0 % initial.
6. Cours Catalin Stefan (Complete N8N and AI Automation Masterclass) : départ à la **leçon 1**, 0 % initial.
7. Cours Yohan Pagnoux (Apprendre à rédiger un cahier des charges) : départ à la **leçon 1**, 0 % initial.
8. Cours 365 Careers (The Data Science Course : Complete Data Science Bootcamp 2026) : départ à la **leçon 1**, 0 % initial (même si des leçons sont cochées sur Udemy).
9. École Liora (DataScientest), sprints 10 à 14 : départ au **premier exercice du sprint 10**, 0 % initial.
10. Cours Maarek et Kane, Nikolai Schuler (DEA-C01) : **mis de côté**, hors planning.

**Interdictions formelles :**
- Ne jamais présumer ou affirmer qu'un cours est « déjà commencé », « déjà avancé » ou « déjà fait ».
- Ne jamais pré-cocher de leçons ou de tâches dans le catalogue (`data/catalogue_formations.json`) ou la base SQLite locale (`storage/user_data.sqlite`).
- Ne jamais exclure les premières leçons du planning hebdomadaire.

**Ordre des certifications et planning hebdomadaire réel (D-27, départ lundi 7 décembre 2026, voir `src/domain/phases.ts`) :**
- `CLF-C02` en S1 à S7 (examen vendredi 22/01/2027), `DBT` en S7 à S12 (examen vendredi 26/02/2027, Toth puis Weigel).
- Sprints Liora 10 à 14 : moitié des semaines école (S5, S6, S9, S10), le reste en S11 et S13 à S15.
- Formations Udemy dans l'ordre : LLM Engineering (jour par jour), Docker DCA (examen vendredi 16/04/2027, S19), n8n, cahier des charges, Data Science Bootcamp. Maximum de leçons avant le 02/04/2027 (fin du contrat), 20 h par semaine ensuite.
- Un Quickstart Snowflake chaque semaine de S1 à S26 ; S23 à S26 en réserve ; tout fini le 04/06/2027 au plus tard.
- `DEA-C01` mise de côté : contenus conservés, hors planning.

**Synchronisation automatique & Auto-renommage Audio :**
- La validation d'une tâche hebdomadaire Udemy coche automatiquement la plage de leçons correspondante dans `lesson_progress`.
- Tout fichier audio déposé dans `public/audios/clf-c02`, `public/audios/dbt` ou `public/audios/dea-c01` est automatiquement identifié et renommé au format officiel (`CLF-AUDIO-XX.m4a`, `DBT-AUDIO-XX.m4a`, `DEA-AUDIO-XX.m4a`).

---

## Contraintes de Temps et de Charge

- Jusqu'à 11 heures par semaine maximum (660 min) lorsque nécessaire.
- **6 heures par semaine maximum pendant les semaines des fêtes de décembre (Semaines 7 Noël et 8 Nouvel An : 360 min max, 290 min Core)**. Ne jamais augmenter la charge de travail sur ces semaines.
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
