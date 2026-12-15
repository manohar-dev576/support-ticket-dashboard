import { test, expect } from '@playwright/test';
import { seedKnownTickets } from './helpers/known-tickets';

test('seed exactly 11 known tickets and verify dashboard total', async ({ page }) => {
  const tickets = await seedKnownTickets(page);
  await expect(page.locator('#totalCount')).toHaveText('11');
  await expect(page.locator('#openCount')).toHaveText('4');
  await expect(page.locator('#progressCount')).toHaveText('4');
  await expect(page.locator('#resolvedCount')).toHaveText('3');

  // Verify a known record without assuming all 11 cards fit on a future page.
  await page.locator('#search').fill(tickets[10].title);
  await expect(page.getByRole('heading', { name: tickets[10].title, exact: true })).toBeVisible();
  await expect(page.locator('#totalCount')).toHaveText('11');
  await page.locator('#search').fill('');

  // Reload must preserve the fixture rather than appending the demo tickets.
  await page.reload();
  await expect(page.locator('#totalCount')).toHaveText('11');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('tickets') ?? '[]'));
  expect(stored).toEqual(tickets);
});
