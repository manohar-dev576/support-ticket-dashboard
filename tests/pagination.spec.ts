import { test, expect, type Page } from '@playwright/test';
import { seedKnownTickets } from './helpers/known-tickets';

const titles = (...numbers: number[]) =>
  numbers.map(n => 'Fixture ticket ' + String(n).padStart(2, '0'));
const cards = (page: Page) => page.locator('#ticketList article.ticket');
const headings = (page: Page) => cards(page).getByRole('heading', { level: 3 });

async function expectPage(page: Page, label: string, range: string, ...numbers: number[]) {
  await expect(page.locator('#pageInfo')).toHaveText(label);
  await expect(page.locator('#resultCount')).toHaveText(range);
  await expect(cards(page)).toHaveCount(numbers.length);
  await expect(headings(page)).toHaveText(titles(...numbers));
}

test.beforeEach(async ({ page }) => {
  await seedKnownTickets(page);
  await expect(page.locator('#totalCount')).toHaveText('11');
});

test('paginate 11 tickets in date order and disable boundary buttons', async ({ page }) => {
  const previous = page.getByRole('button', { name: 'Previous', exact: true });
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await expectPage(page, 'Page 1 of 3', 'Showing 1–5 of 11 matching tickets', 11, 10, 9, 8, 7);
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();

  await next.click();
  await expectPage(page, 'Page 2 of 3', 'Showing 6–10 of 11 matching tickets', 6, 5, 4, 3, 2);
  await expect(previous).toBeEnabled();
  await expect(next).toBeEnabled();

  await next.click();
  await expectPage(page, 'Page 3 of 3', 'Showing 11–11 of 11 matching tickets', 1);
  await expect(next).toBeDisabled();
  await expect(previous).toBeEnabled();

  await previous.click();
  await expectPage(page, 'Page 2 of 3', 'Showing 6–10 of 11 matching tickets', 6, 5, 4, 3, 2);
  await previous.click();
  await expectPage(page, 'Page 1 of 3', 'Showing 1–5 of 11 matching tickets', 11, 10, 9, 8, 7);
  await expect(previous).toBeDisabled();
  await expect(page.locator('#totalCount')).toHaveText('11');
});

test('search from page two resets to page one and searches all tickets', async ({ page }) => {
  await page.locator('#nextPage').click();
  await expect(page.locator('#pageInfo')).toHaveText('Page 2 of 3');
  await page.locator('#search').fill('Fixture ticket 0');
  await expectPage(page, 'Page 1 of 2', 'Showing 1–5 of 9 matching tickets', 9, 8, 7, 6, 5);
  await expect(page.locator('#previousPage')).toBeDisabled();
  await expect(page.locator('#totalCount')).toHaveText('11');
  await page.locator('#nextPage').click();
  await expectPage(page, 'Page 2 of 2', 'Showing 6–9 of 9 matching tickets', 4, 3, 2, 1);
  await expect(page.locator('#nextPage')).toBeDisabled();
  await page.locator('#search').fill('Fixture ticket 01');
  await expectPage(page, 'Page 1 of 1', 'Showing 1–1 of 1 matching tickets', 1);
});

test('filter and sort reset page one; no matches hide pagination', async ({ page }) => {
  await page.locator('#nextPage').click();
  await page.locator('#sortOrder').selectOption('oldest');
  await expectPage(page, 'Page 1 of 3', 'Showing 1–5 of 11 matching tickets', 1, 2, 3, 4, 5);
  await page.locator('#nextPage').click();
  await expectPage(page, 'Page 2 of 3', 'Showing 6–10 of 11 matching tickets', 6, 7, 8, 9, 10);
  await page.locator('#statusFilter').selectOption('Open');
  await expectPage(page, 'Page 1 of 1', 'Showing 1–4 of 4 matching tickets', 1, 4, 7, 10);
  await page.locator('#clearFilters').click();
  await page.locator('#nextPage').click();
  await page.locator('#priorityFilter').selectOption('High');
  await expectPage(page, 'Page 1 of 1', 'Showing 1–3 of 3 matching tickets', 9, 6, 3);
  await page.locator('#search').fill('not a matching ticket');
  await expect(page.locator('#resultCount')).toHaveText('No matching tickets');
  await expect(page.locator('#pagination')).toBeHidden();
  await expect(cards(page)).toHaveCount(0);
  await expect(page.locator('#totalCount')).toHaveText('11');
  await page.locator('#clearFilters').click();
  await expectPage(page, 'Page 1 of 3', 'Showing 1–5 of 11 matching tickets', 11, 10, 9, 8, 7);
});

test('delete sole ticket on page three, clamp to page two and persist', async ({ page }) => {
  await page.locator('#nextPage').click();
  await page.locator('#nextPage').click();
  await expectPage(page, 'Page 3 of 3', 'Showing 11–11 of 11 matching tickets', 1);
  page.once('dialog', dialog => dialog.accept());
  await cards(page).getByRole('button', { name: 'Delete', exact: true }).click();
  await expectPage(page, 'Page 2 of 2', 'Showing 6–10 of 10 matching tickets', 6, 5, 4, 3, 2);
  await expect(page.locator('#totalCount')).toHaveText('10');
  await expect(page.locator('#nextPage')).toBeDisabled();
  await page.reload();
  await expectPage(page, 'Page 1 of 2', 'Showing 1–5 of 10 matching tickets', 11, 10, 9, 8, 7);
  await expect(page.locator('#totalCount')).toHaveText('10');
  await page.locator('#search').fill('Fixture ticket 01');
  await expect(cards(page)).toHaveCount(0);
  await expect(page.locator('#pagination')).toBeHidden();
  const ids = await page.evaluate(() => JSON.parse(localStorage.getItem('tickets') ?? '[]').map(t => t.id));
  expect(ids).toEqual(Array.from({ length: 10 }, (_, i) => 'FIX-' + String(i + 2).padStart(2, '0')));
});
