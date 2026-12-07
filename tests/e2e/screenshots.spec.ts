import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

test.describe('Captures d ecran completes sur l interface actuelle (D-31)', () => {
  test('Capturer les 5 entrées principales, la Prépa IA et le menu profil', async ({ page, request }) => {
    await request.post('/api/reset');

    const screenshotDir = path.resolve(process.cwd(), 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByTestId('dashboard-week-heading')).toBeVisible();

    // 1. Aujourd'hui
    await page.screenshot({ path: path.join(screenshotDir, '01_dashboard.png'), fullPage: false });

    // 2. Planning
    await page.getByTestId('nav-tab-planning').click();
    await expect(page.getByTestId('planning-view')).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '02_planning.png'), fullPage: false });

    // 3. Cours (CLF-C02, Udemy, École Liora)
    await page.getByTestId('nav-tab-cours').click();
    await expect(page.getByTestId('certifications-view')).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '03_certifications.png'), fullPage: false });

    await page.getByTestId('cours-section-UDEMY').click();
    await expect(page.getByTestId('courses-view')).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '04_udemy.png'), fullPage: false });

    // 4. Pratique (Prépa IA, Cours, SQL, Python, Simulateur)
    await page.getByTestId('nav-tab-pratique').click();
    await expect(page.getByTestId('prepa-ia-view')).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '05_prepa_ia.png'), fullPage: false });

    await page.getByTestId('interview-subtab-courses').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '06_interview_courses.png'), fullPage: false });

    await page.getByTestId('interview-subtab-sql').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '07_interview_sql.png'), fullPage: false });

    await page.getByTestId('interview-subtab-python').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '08_interview_python.png'), fullPage: false });

    await page.getByTestId('interview-subtab-simulator').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '09_interview_simulator.png'), fullPage: false });

    // 5. Podcasts
    await page.getByTestId('nav-tab-podcasts').click();
    await expect(page.getByTestId('podcasts-studio-section')).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '10_podcasts.png'), fullPage: false });

    // 6. Écrans du menu profil (Compétences, Séances, Révision, Réglages)
    await page.getByTestId('profile-menu-btn').click();
    await page.getByTestId('nav-tab-competences').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '11_competencies.png'), fullPage: false });

    await page.getByTestId('profile-menu-btn').click();
    await page.getByTestId('nav-tab-seances').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotDir, '12_sessions.png'), fullPage: false });

    await page.getByTestId('profile-menu-btn').click();
    await page.getByTestId('nav-tab-revision').click();
    await expect(page.getByTestId('spaced-repetition-view')).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '13_srs.png'), fullPage: false });

    await page.getByTestId('profile-menu-btn').click();
    await page.getByTestId('nav-tab-reglages').click();
    await expect(page.getByTestId('settings-view')).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '14_settings.png'), fullPage: false });
  });
});
