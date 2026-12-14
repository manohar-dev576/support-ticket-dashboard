import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ticketList article').first()).toBeVisible();
});

async function fillTicket(page, title) {
  await page.locator('#title').fill(title);
  await page.locator('#category').selectOption('Technical');
  await page.locator('#priority').selectOption('Medium');
  await page.locator('#description').fill('Keyboard is not working.');
}

test('create → resolve → refresh', async ({ page }) => {
  await fillTicket(page, 'Workflow test ticket');
  await page.locator('#submitButton').click();
  const ticket = page.locator('article.ticket').filter({ has: page.getByRole('heading', { name: 'Workflow test ticket', exact: true }) });
  await expect(ticket.locator('.status-open')).toHaveText('Open');
  await ticket.getByLabel('Change Status').selectOption('Resolved');
  await expect(ticket.locator('.status-resolved')).toHaveText('Resolved');
  await page.reload();
  await expect(ticket.locator('.status-resolved')).toHaveText('Resolved');
});

test('reject whitespace title then create valid ticket', async ({ page }) => {
  const total = page.locator('#totalCount');
  const before = Number(await total.innerText());
  await fillTicket(page, '   ');
  await page.locator('#submitButton').click();
  await expect(page.locator('#titleError')).toHaveText('Please enter a valid title.');
  await expect(total).toHaveText(String(before));
  await expect(page.locator('article.ticket')).toHaveCount(before);
  await page.locator('#title').fill('Keyboard replacement');
  await page.locator('#submitButton').click();
  const ticket = page.locator('article.ticket').filter({ has: page.getByRole('heading', { name: 'Keyboard replacement', exact: true }) });
  await expect(ticket).toBeVisible();
  await expect(ticket.locator('.status-open')).toHaveText('Open');
  await expect(total).toHaveText(String(before + 1));
});

test('search and status filtering', async ({ page }) => {
  await fillTicket(page, 'Network issue one');
  await page.locator('#submitButton').click();
  await fillTicket(page, 'Network issue two');
  await page.locator('#submitButton').click();

  const tickets = page.locator('article.ticket');
  const firstTicket = tickets.filter({ has: page.getByRole('heading', { name: 'Network issue one', exact: true }) });
  const secondTicket = tickets.filter({ has: page.getByRole('heading', { name: 'Network issue two', exact: true }) });

  await firstTicket.getByLabel('Change Status').selectOption('Resolved');
  await expect(firstTicket.locator('.status-resolved')).toHaveText('Resolved');
  await expect(secondTicket.locator('.status-open')).toHaveText('Open');

  await page.locator('#search').fill('Network');
  await page.locator('#statusFilter').selectOption('Resolved');
  await expect(tickets).toHaveCount(1);
  await expect(firstTicket).toBeVisible();
  await expect(secondTicket).toHaveCount(0);

  await page.locator('#statusFilter').selectOption('');
  await expect(tickets).toHaveCount(2);
  await expect(firstTicket).toBeVisible();
  await expect(secondTicket).toBeVisible();
});
