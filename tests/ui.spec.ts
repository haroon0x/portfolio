import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('core routes', () => {
  test('home renders and has no critical accessibility violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /muhammed haroon is an ai engineer/i })).toBeAttached();
    await expect(page.getByRole('button', { name: /projects/i })).toBeVisible();
    await page.waitForTimeout(1400);
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation: none !important;
          transition: none !important;
        }
      `,
    });
    await page.waitForTimeout(200);

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    const seriousOrCritical = accessibilityScanResults.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? '')
    );
    expect(seriousOrCritical).toEqual([]);
  });

  test('pull requests direct route survives refresh', async ({ page }) => {
    await page.goto('/pull-requests');
    await expect(page.getByRole('heading', { name: /open source contributions/i })).toBeVisible();
    await page.reload();
    await expect(page).toHaveURL(/\/pull-requests$/);
    await expect(page.getByRole('heading', { name: /open source contributions/i })).toBeVisible();
  });

  test('unknown route shows custom 404 page', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');
    await expect(page.getByRole('heading', { level: 1, name: /this page does not exist/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /back to the homepage/i })).toBeVisible();
  });

  test('case study direct route survives refresh and links to the repository', async ({ page }) => {
    await page.goto('/work/wake-ai');
    await expect(page.getByRole('heading', { level: 1, name: /wake ai/i })).toBeVisible();
    await page.reload();
    await expect(page).toHaveURL(/\/work\/wake-ai$/);
    await expect(page.getByRole('heading', { level: 1, name: /wake ai/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /^repository$/i })).toHaveAttribute(
      'href',
      'https://github.com/haroon0x/Wake-ai',
    );
  });

  test('dead drop case study points to the working demo and blog routes resolve', async ({ page }) => {
    await page.goto('/work/deaddrop');
    await expect(page.getByRole('link', { name: /live demo/i })).toHaveAttribute(
      'href',
      'https://deaddrop-owhs.onrender.com/',
    );

    await page.goto('/blog');
    await expect(page.getByRole('heading', { level: 1, name: /notes on ai, taste/i })).toBeVisible();
    await page.getByRole('link', { name: /can an llm learn someone/i }).click();
    await expect(page).toHaveURL(/\/blog\/can-an-llm-learn-someones-taste$/);
    await expect(page.getByRole('heading', { level: 1, name: /can an llm learn someone/i })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: /can an llm learn someone/i })).toBeVisible();
  });

  test('resume link serves the self-hosted PDF', async ({ page, request }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('link', { name: /résumé/i })).toHaveAttribute('href', '/resume.pdf');
    const pdf = await request.get('/resume.pdf');
    expect(pdf.ok()).toBeTruthy();
    expect(pdf.headers()['content-type']).toContain('application/pdf');
  });

  test('mobile menu opens and navigates', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile-only interaction');
    await page.goto('/');
    await page.getByRole('button', { name: /open menu/i }).click();
    const navigation = page.getByRole('navigation', { name: /mobile navigation/i });
    await expect(navigation).toBeVisible();
    await expect(navigation.getByRole('link', { name: /writing/i })).toBeVisible();
    await navigation.getByRole('link', { name: /open source/i }).click();
    await expect(page.getByRole('heading', { name: /open source contributions/i })).toBeVisible();
  });

  test('PR status filter narrows the list', async ({ page }) => {
    await page.goto('/pull-requests');
    await page.getByRole('button', { name: /show merged pull requests/i }).click();
    await expect(page.getByRole('button', { name: /show merged pull requests/i })).toBeVisible();
    const results = page.getByRole('region', { name: /pull requests/i });
    await expect(results.getByText('Merged', { exact: true }).first()).toBeVisible();
    await expect(results.getByText(/^(Open|Closed)$/, { exact: true })).toHaveCount(0);
  });

  test('favicon and og image are served', async ({ page }) => {
    const fav = await page.request.get('/favicon.svg');
    expect(fav.ok()).toBeTruthy();
    const og = await page.request.get('/og-card.png');
    expect(og.ok()).toBeTruthy();
  });

  test('agent context is served', async ({ request }) => {
    const index = await request.get('/llms.txt');
    expect(index.ok()).toBeTruthy();
    expect(await index.text()).toContain('you found him');

    const full = await request.get('/llms-full.txt');
    expect(full.ok()).toBeTruthy();
    expect(await full.text()).toMatch(/transactional outbox/i);
  });

  test('pull requests page has no critical accessibility violations', async ({ page }) => {
    await page.goto('/pull-requests');
    await page.waitForTimeout(1400);
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation: none !important;
          transition: none !important;
        }
      `,
    });
    await page.waitForTimeout(200);

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    const seriousOrCritical = accessibilityScanResults.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? '')
    );
    expect(seriousOrCritical).toEqual([]);
  });

  test('case studies and writing have no critical accessibility violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });

    for (const path of ['/work/deaddrop', '/blog/can-an-llm-learn-someones-taste']) {
      await page.goto(path);
      await page.waitForTimeout(300);
      const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
      const seriousOrCritical = accessibilityScanResults.violations.filter((violation) =>
        ['serious', 'critical'].includes(violation.impact ?? '')
      );
      expect(seriousOrCritical, path).toEqual([]);
    }
  });
});
