import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

test.describe('Captures d ecran interactions detaillees (D-31)', () => {
  test('Interactions SQL, Python et Simulateur', async ({ page, request }) => {
    await request.post('/api/reset');

    const screenshotDir = path.resolve(process.cwd(), 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByTestId('dashboard-week-heading')).toBeVisible();

    // 1. SQL : ouvrir le schéma, exécuter la requête, afficher la solution
    await page.getByTestId('nav-tab-pratique').click();
    await page.getByTestId('interview-subtab-sql').click();

    await page.getByRole('button', { name: /Schéma/i }).click();
    await expect(page.getByLabel('Schéma SQL')).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '09b_sql_schema.png') });
    await page.getByRole('button', { name: /Schéma/i }).click();

    await page.getByRole('button', { name: /^Exécuter$/ }).click();
    await page.waitForTimeout(800);
    await page.getByRole('button', { name: /solution/i }).first().click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '09c_sql_executed_and_solution.png') });

    // 2. Python : exécuter les tests unitaires, afficher la solution
    await page.getByTestId('interview-subtab-python').click();
    await page.getByRole('button', { name: /Lancer les tests/i }).click();
    await page.waitForTimeout(1500);
    await page.getByRole('button', { name: /solution/i }).first().click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '10b_python_executed_and_solution.png') });

    // 3. Simulateur : lancer la simulation (démarre directement sur les Questions Techniques depuis D-28)
    await page.getByTestId('interview-subtab-simulator').click();
    await page.getByRole('button', { name: /Lancer l'entretien technique/i }).click();
    await expect(page.getByText(/Questions Techniques \(1 \//)).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '11b_simulator_qcm.png') });
  });
});
