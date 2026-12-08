import { expect, test } from '@playwright/test';
import library from '../src/data/library.json';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/library', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(library) }),
  );
  await page.route('**/api/me/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ favorites: [], progress: {}, notes: {} }),
    }),
  );
});

test('shelves, hover card, search and day/night', async ({ page }) => {
  await page.goto('/');
  const dune = page.getByRole('button', { name: /^Dune by Frank Herbert/ });
  await expect(dune).toBeVisible();

  await dune.hover();
  await expect(page.getByRole('tooltip')).toContainText('Frank Herbert');

  await page.getByRole('button', { name: 'Night', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
  await page.getByRole('button', { name: 'Day', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'day');

  await page.getByRole('searchbox').fill('hobbit');
  await expect(page.getByRole('button', { name: /^Dune/ })).toHaveAttribute('data-match', 'no');
  await expect(page.getByRole('button', { name: /^The Hobbit/ })).toHaveAttribute('data-match', 'yes');
});

test('open a book, flip pages, add to reading list, close', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Frankenstein by/ }).click();

  const reader = page.getByRole('dialog', { name: /Frankenstein/ });
  await expect(reader).toBeVisible();
  await expect(reader.locator('.reader__label')).toHaveText(/Page 1 of 8|Pages/, { timeout: 5000 });

  await page.keyboard.press('ArrowRight');
  await expect(reader.locator('.reader__label')).toContainText('Pages 2–3 of 8');

  await reader.getByRole('button', { name: /Add to reading list/ }).click();
  await expect(reader.getByRole('button', { name: /In your reading list/ })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(reader).toBeHidden({ timeout: 3000 });
  await expect(page.locator('.book__ribbon')).toHaveCount(1);
});
