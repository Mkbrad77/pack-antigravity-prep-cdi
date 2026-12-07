# Instructions Permanentes pour Antigravity et les Agents

**Projet :** Pack Préparation Intensive CDI Data & AI (Auren Moyo)  
**Date de révision :** 7 décembre 2026 (planning D-27, départ le lundi 7 décembre 2026)

---

## 1. RÈGLE CRITIQUE ET NON NÉGOCIABLE : DÉPART À 0 % SUR TOUS LES COURS UDEMY ET CERTIFICATIONS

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
- Ne jamais pré-cocher de leçons ou de tâches dans le catalogue ou la base de données SQLite.
- Ne jamais exclure les premières leçons du planning hebdomadaire.

**Organisation réelle du planning (D-27, refait le 7 décembre 2026 : remise à zéro complète) :**
Source de vérité : `data/planning_hebdo.json` et `src/domain/phases.ts`. Les durées viennent de `data/catalogue_formations.json` (vidéo x coefficient / vitesse de lecture, plus quiz et exercices ; durées de la plateforme pour Liora). Aucune leçon ni tâche n'est cochée au départ, sur aucun cours.
Calendrier : 26 semaines du lundi 7 décembre 2026 au dimanche 6 juin 2027 (tout doit être fini le vendredi 4 juin 2027 au plus tard).
1. **Semaines 1 à 7 : AWS Cloud Practitioner (`CLF-C02`)**, examen le **vendredi 22 janvier 2027**. Merico leçons 1 à 203 (1,25x), revues Skill Builder, 12 Podcasts CLF, examens pratiques en S6 et S7.
2. **Semaines 7 à 12 : dbt Analytics Engineering (`DBT`)**, examen le **vendredi 26 février 2027**. Toth (blocs obligatoires) puis Weigel, modules learn.getdbt.com, 16 Podcasts dbt, Qanalabs (S11).
3. **École Liora (sprints 10 à 14, 88 h)** : la moitié de chaque semaine école (S5, S6 = 4 au 15 janvier ; S9, S10 = 1er au 12 février), le reste en S11 et S13 à S15.
4. **Formations Udemy dans l'ordre** : LLM Engineering d'Ed Donner (dans l'ordre du cours, jour par jour), Docker Certified Associate (examen DCA le vendredi 16 avril 2027, S19), n8n, cahier des charges, Data Science Bootcamp (repris de zéro). Le planning fait le maximum de leçons avant le **2 avril 2027** (fin du contrat, Udemy Devoteam gratuit) ; la suite se fait sur un compte Udemy personnel.
5. **Snowflake** : un Quickstart obligatoire chaque semaine de S1 à S26 (essai standard S1, essai 120 jours de Fred le 2 janvier, essai Cortex Code le 1er mai, 2e essai standard le 29 mai).
6. **Semaines 23 à 26** : réserve (rattrapage, révisions, entretiens).
7. **AWS DEA-C01 : mise de côté.** Cours Maarek et Nikolai, revues Skill Builder DEA, 16 podcasts DEA et contenus de certification restent dans l'application mais hors planning, pour être replanifiés plus tard.

**Auto-renommage des fichiers Audio NotebookLM :**
L'application scanne automatiquement `public/audios/clf-c02`, `public/audios/dbt` et `public/audios/dea-c01` à chaque chargement (`/api/state` et `/api/podcasts/auto-rename`) et renomme les fichiers bruts exportés de NotebookLM selon `data/podcasts_catalog.json` (`CLF-AUDIO-01..12`, `DBT-AUDIO-01..16`, `DEA-AUDIO-01..16`).

---

## 2. Contraintes de Temps et de Charge

- **Budget hebdomadaire jusqu'au 2 avril 2027 :** 11 heures par semaine au maximum (660 minutes) pour TOUT (certifications, formations, Quickstarts Snowflake, podcasts ET préparation aux entretiens).
- **Période de fêtes :** Semaines 3 (Noël : 21-27 déc.) et 4 (Nouvel An : 28 déc. - 3 janv.) **strictement allégées à 6 heures par semaine maximum (360 minutes)**. Ne jamais augmenter la charge de travail sur ces deux semaines.
- **Semaines école Liora (S5, S6, S9, S10) :** 35 heures (2100 minutes), dont environ la moitié pour les sprints Liora.
- **Après le contrat (S18 à S26) :** 20 heures par semaine (1200 minutes) du lundi au vendredi, 25 heures au maximum si une semaine déborde.
- **Principe de replanification :** Ne jamais créer de dette de travail impossible à rattraper. En cas de retard, sacrifier d'abord les tâches `bonus`, puis compresser les révisions d'entretiens.

---

## 3. Règle Typographique Stricte : Zéro Tiret Cadratin

- **Interdiction :** N'utilise JAMAIS de tirets cadratins (le long tiret cadratin ou demi-cadratin) dans les textes de l'application, les fichiers markdown, le code source ou les commentaires.
- **Remplacement :** Utilise systématiquement les deux-points `:`, les virgules `,` ou les parenthèses `()`.

---

## 4. Honnêteté Documentaire et Droit d'Auteur

- Chaque question ou fait technique important doit avoir une source vérifiée avec URL officielle (AWS Documentation, dbt Documentation, Snowflake Documentation) et date de vérification.
- Ne jamais utiliser de braindumps ni copier de questions payantes.
- Chaque question porte son étiquette de traçabilité : `générée par IA et vérifiée dans la documentation (2026-10-31)`.
- Chaque option fausse doit avoir sa réfutation explicite argumentée dans l'explication.

---

## 5. Mode Cloud (Cloudflare) : invariants à préserver

L'application tourne aussi en ligne (Worker Cloudflare `prep-cdi`, voir `docs/DEPLOIEMENT_CLOUD.md`). Le même code métier sert les deux modes, donc :
- **Aucun import Node statique** (`node:fs`, `node:path`, `node:sqlite`, `node:child_process`, `node:os`) dans `src/server/db.ts`, `src/server/api.ts`, `src/server/sqlSandbox.ts` ou `src/domain/`. Utiliser `requireNodeBuiltin()` (`src/server/sqlDb.ts`) dans les fonctions propres au mode local, ou passer par `src/server/nodeRuntime.ts`.
- **Lecture du contenu** (`data/`, `content/`) uniquement via `store.content` (`ContentSource`), jamais via `fs` dans le routeur API.
- **Disponibilité des podcasts** : via `ApiRuntime.audioExists()` (disque en local, bucket R2 en ligne). Ajouter un podcast ne demande aucune modification de code : `npm run audios:upload`.
- **Date du jour** : toujours `getEffectiveTodayIso(settings)` (`src/domain/dates.ts`), jamais une date codée en dur.
- **Avant de livrer** : `npm test`, `npx tsc --noEmit -p worker/tsconfig.json` et `npx wrangler deploy --dry-run` doivent passer.

## 6. Interface : règles à préserver (refonte D-20)

- Navigation à 5 entrées (Aujourd'hui, Planning, Cours, Pratique, Podcasts) ; tout nouvel écran secondaire va dans le menu profil, pas dans la barre.
- Aucune couleur en dur dans les composants : utiliser les variables de `src/index.css`, qui existent en thème sombre et en thème clair.
- Aucun emoji dans les boutons, onglets ou badges : utiliser une icône `lucide-react` accompagnée d'un libellé texte. Les emoji restent autorisés dans les textes de cours.
- Pas de `<select>` pour moins de 6 options (utiliser `.segmented` ou `.chips`) ; toujours un libellé visible ou `aria-label` sur les champs.
- Cibles tactiles d'au moins 24 px, police d'au moins 12 px (`0.75rem`), libellés en français avec accents.
