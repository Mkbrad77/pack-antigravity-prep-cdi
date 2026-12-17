import { test, expect } from '@playwright/test';

test.describe('Parcours utilisateur complet (E2E Navigateur + SQLite)', () => {
  test('Ouvrir, vérifier S1 (7 déc 2026) et départ à 0 % sur toutes les certifications, cocher tâche Udemy, reporter tâche, saisir examen blanc, sauvegarder, tout supprimer, restaurer et vérifier', async ({
    page,
    request,
  }) => {
    // Nettoyage initial pour partir d'un état vierge reproductible (0 % partout)
    await request.post('/api/reset');
    // Date fixée en S1 : le test ne dépend pas de la date du jour (D-36).
    await request.post('/api/settings', { data: { simulated_today: '2026-12-11' } });

    // 1. Ouvrir l'application et vérifier la Semaine 1 (7 décembre 2026) + progression initiale à 0 %
    await page.goto('/');
    await expect(page.getByTestId('dashboard-week-heading')).toContainText('Semaine 1');
    await expect(page.getByTestId('dashboard-week-heading')).toContainText('sur 26');

    const clfPctText = await page.getByTestId('cert-progress-pct-CLF-C02').textContent();
    const dcaPctText = await page.getByTestId('cert-progress-pct-DCA').textContent();
    expect(parseFloat(clfPctText || '0')).toBe(0);
    expect(parseFloat(dcaPctText || '0')).toBe(0);
    // D-34 : dbt est mise de côté, plus de carte d'examen dbt.
    await expect(page.getByTestId('cert-progress-pct-DBT')).toHaveCount(0);

    // 2. Cocher (terminer) la tâche W01-C2 et vérifier que la progression CLF-C02 monte
    await expect(page.getByTestId('complete-task-W01-C2')).toBeVisible();
    await page.getByTestId('complete-task-W01-C2').click();
    await expect(page.getByTestId('reopen-task-W01-C2')).toBeVisible();
    await expect(page.getByTestId('week-completed-minutes')).toContainText('min');

    const updatedClfPctText = await page.getByTestId('cert-progress-pct-CLF-C02').textContent();
    expect(parseFloat(updatedClfPctText || '0')).toBeGreaterThan(parseFloat(clfPctText || '0'));

    // 3. Reporter une tâche (W01-I1) : avec S2 pleine et fêtes en dernier recours, elle part sur une semaine ultérieure disponible
    await expect(page.getByTestId('postpone-task-W01-I1')).toBeVisible();
    await page.getByTestId('postpone-task-W01-I1').click();
    await expect(page.getByTestId('dashboard-reschedule-banner')).toBeVisible();
    await expect(page.getByTestId('dashboard-reschedule-banner')).toContainText(
      'reportée de la Semaine 1 vers la Semaine'
    );
    await expect(page.getByTestId('dashboard-task-W01-I1')).toHaveCount(0);

    // 4. Saisir un score d'examen blanc (CLF-C02 : 85 %) et vérifier que l'indicateur passe à PRÊT
    await page.getByTestId('nav-tab-cours').click();
    await expect(page.getByTestId('certifications-view')).toBeVisible();
    await expect(page.getByTestId('no-mock-exams-msg')).toBeVisible();

    // Cours ouvre par défaut sur CLF-C02 (lockedCertCode) : le sélecteur de certif est masqué
    await page.getByTestId('mock-exam-source-input').fill('AWS Skill Builder Official Practice Question Set');
    await page.getByTestId('mock-exam-score-input').fill('85');
    await page.getByTestId('mock-exam-notes-input').fill('Score supérieur au seuil de 80 %');
    await page.getByTestId('btn-submit-mock-exam').click();

    await expect(page.getByTestId('mock-exams-table')).toContainText('85 %');
    await expect(page.getByTestId('readiness-badge-CLF-C02')).toContainText("PRÊT POUR L'EXAMEN");

    // 5. Tester la recherche de sujets dans Cours > Udemy > Carte des sujets
    await page.getByTestId('nav-tab-cours').click();
    await page.getByTestId('cours-section-UDEMY').click();
    await page.getByText('Carte des sujets').click();
    await expect(page.getByTestId('courses-view')).toBeVisible();
    await page.getByTestId('topic-search-input').fill('Kinesis');
    await expect(page.getByTestId('topic-row-kinesis')).toBeVisible();

    // 6. Tester la création d'une carte SM-2 avec étiquette de provenance obligatoire
    await page.getByTestId('profile-menu-btn').click();
    await page.getByTestId('nav-tab-revision').click();
    await page.getByTestId('flashcard-front-input').fill("Quel est le rôle d'AWS Glue Data Catalog ?");
    await page.getByTestId('flashcard-back-input').fill('Catalogue de métadonnées centralisé compatible Hive Metastore.');
    await page.getByTestId('btn-create-flashcard').click();
    await expect(page.getByTestId('spaced-repetition-view')).toContainText("Quel est le rôle d'AWS Glue Data Catalog ?");

    // 7. Aller dans Réglages & Sauvegarde : Exporter la sauvegarde JSON datée
    await page.getByTestId('profile-menu-btn').click();
    await page.getByTestId('nav-tab-reglages').click();
    await expect(page.getByTestId('settings-view')).toBeVisible();
    await page.getByTestId('btn-export-backup').click();
    await expect(page.getByTestId('backup-success-msg')).toContainText('Sauvegarde JSON datée exportée');

    const exportedJson = await page.getByTestId('backup-json-textarea').inputValue();
    expect(exportedJson).toContain('"app": "pack-antigravity-prep-cdi"');
    expect(exportedJson).toContain('W01-C2');
    expect(exportedJson).toContain('AWS Skill Builder Official Practice Question Set');

    // 8. Tout supprimer (réinitialisation complète) et vérifier que tout est remis à zéro
    await page.getByTestId('btn-request-reset').click();
    await page.getByTestId('btn-confirm-reset').click();
    await expect(page.getByTestId('backup-success-msg')).toContainText(
      'Toutes les données utilisateur ont été supprimées'
    );

    await page.getByTestId('nav-tab-cours').click();
    await page.getByTestId('cours-section-CLF-C02').click();
    await expect(page.getByTestId('no-mock-exams-msg')).toBeVisible();

    await page.getByTestId('nav-tab-today').click();
    await expect(page.getByTestId('complete-task-W01-C2')).toBeVisible();
    await expect(page.getByTestId('dashboard-task-W01-I1')).toBeVisible();
    const resetClfPctText = await page.getByTestId('cert-progress-pct-CLF-C02').textContent();
    expect(parseFloat(resetClfPctText || '0')).toBe(0);

    // 9. Restaurer la sauvegarde JSON et vérifier que tout est revenu intact
    await page.getByTestId('profile-menu-btn').click();
    await page.getByTestId('nav-tab-reglages').click();
    await page.getByText("Restaurer à partir d'un texte JSON").click();
    await page.getByTestId('backup-json-textarea').fill(exportedJson);
    await page.getByTestId('btn-restore-from-textarea').click();
    await expect(page.getByTestId('backup-success-msg')).toContainText('Sauvegarde restaurée avec succès');

    await page.getByTestId('nav-tab-today').click();
    await expect(page.getByTestId('reopen-task-W01-C2')).toBeVisible();
    await expect(page.getByTestId('dashboard-task-W01-I1')).toHaveCount(0);

    await page.getByTestId('nav-tab-cours').click();
    await page.getByTestId('cours-section-CLF-C02').click();
    await expect(page.getByTestId('mock-exams-table')).toContainText('85 %');
    await expect(page.getByTestId('readiness-badge-CLF-C02')).toContainText("PRÊT POUR L'EXAMEN");

    await request.post('/api/reset');
  });

  test('Séance Python depuis Aujourd’hui (D-34) : ouvrir W01-I1, arriver sur les exercices ciblés, puis la marquer terminée', async ({
    page,
    request,
  }) => {
    await request.post('/api/reset');
    await request.post('/api/settings', { data: { simulated_today: '2026-12-11' } });

    // 1. Ouvrir Aujourd'hui
    await page.goto('/');
    await expect(page.getByTestId('dashboard-week-heading')).toContainText('Semaine 1');

    // 2. Ouvrir la séance Python W01-I1 : l'atelier Python s'ouvre sur les exercices de la séance
    const w01i1Card = page.getByTestId('dashboard-task-W01-I1');
    await expect(w01i1Card).toBeVisible();
    await w01i1Card.getByRole('button', { name: /Ouvrir les \d+ exercices Python/i }).click();
    await expect(page.getByText(/Séance ciblée : W01-I1/)).toBeVisible();

    // 3. Revenir sur Aujourd'hui et marquer la séance terminée
    await page.getByTestId('nav-tab-today').click();
    await page.getByTestId('complete-task-W01-I1').click();
    await expect(page.getByTestId('reopen-task-W01-I1')).toBeVisible();

    await request.post('/api/reset');
  });

  test('Mode avance (D-34) : le bouton Avancer remonte des tâches dans la semaine en cours', async ({ page, request }) => {
    await request.post('/api/reset');
    await page.goto('/');
    await expect(page.getByTestId('advance-card')).toBeVisible();
    await expect(page.getByTestId('advance-minutes')).toContainText("Pas d'avance");
    await page.getByTestId('advance-button').click();
    await expect(page.getByTestId('dashboard-reschedule-banner')).toContainText('Avance');
    await expect(page.getByText(/Avancée depuis S\d+/).first()).toBeVisible();
    await request.post('/api/reset');
  });
  test('Prépa IA légère (D-35) : en S2, ouvrir les fiches depuis Aujourd’hui, marquer la séance terminée depuis le bandeau', async ({ page, request }) => {
    await request.post('/api/reset');
    await request.post('/api/settings', { data: { simulated_today: '2026-12-14' } });
    await page.goto('/');
    await expect(page.getByTestId('dashboard-week-heading')).toContainText('Semaine 2');
    const card = page.getByTestId('dashboard-task-W02-I3');
    await expect(card).toBeVisible();
    await card.getByRole('button', { name: /lire les fiches/i }).click();
    await expect(page.getByTestId('prepa-ia-view')).toBeVisible();
    await expect(page.getByTestId('prepa-session-banner')).toBeVisible();
    await page.getByRole('button', { name: /Marquer W02-I3 terminée/i }).click();
    await page.getByTestId('nav-tab-today').click();
    await expect(page.getByTestId('reopen-task-W02-I3')).toBeVisible();
    await request.post('/api/reset');
  });
  test('Podcasts CLF (D-36) : écoute du jeudi 17 décembre, comptée à part du budget de la semaine', async ({ page, request }) => {
    await request.post('/api/reset');
    await request.post('/api/settings', { data: { simulated_today: '2026-12-17' } });
    await page.goto('/');
    await expect(page.getByTestId('dashboard-week-heading')).toContainText('Semaine 2');
    await expect(page.getByTestId('week-planned-minutes')).toHaveText('801 min');
    await expect(page.getByTestId('week-listening-minutes')).toContainText('2 h 03');
    await expect(page.getByTestId('week-listening-minutes')).toContainText('hors budget');
    await expect(page.getByTestId('today-listening-card')).toContainText('Les fondations');
    await page.getByTestId('nav-tab-planning').click();
    await expect(page.getByTestId('planning-week-listening-2')).toContainText("2 h 03 d'écoute à part");
    await request.post('/api/reset');
  });
});
