import { test, expect, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('tickets') === null) localStorage.setItem('tickets', '[]');
  });
  await page.goto('/');
});

function ticketByTitle(page: Page, title: string) {
  return page.getByRole('article').filter({
    has: page.getByRole('heading', { name: title, exact: true }),
  });
}

async function submitTicket(page: Page, title: string) {
  const form = page.locator('#ticketForm');
  await form.getByLabel('Title').fill(title);
  await form.getByLabel('Category').selectOption('Technical');
  await form.getByLabel('Priority').selectOption('Medium');
  await form.getByLabel('Description').fill('Keyboard is not working.');
  await form.getByRole('button', { name: 'Create Ticket' }).click();
}

test('create → resolve → refresh keeps the same ticket Resolved', async ({ page }) => {
  const title = 'Workflow test ticket';
  await submitTicket(page, title);
  const ticket = ticketByTitle(page, title);
  await expect(ticket.locator('.status-open')).toHaveText('Open');
  const id = await ticket.locator('.ticket-id').innerText();

  await ticket.getByLabel('Change Status').selectOption('Resolved');
  await expect(ticket.locator('.status-resolved')).toHaveText('Resolved');

  await page.reload();
  await expect(ticket.locator('.ticket-id')).toHaveText(id);
  await expect(ticket.locator('.status-resolved')).toHaveText('Resolved');
});

test('reject a spaces-only title, then create exactly one Open ticket', async ({ page }) => {
  const total = page.locator('#totalCount');
  const tickets = page.getByRole('article');
  const before = Number(await total.innerText());

  await submitTicket(page, '   ');
  const error = page.locator('#titleError');
  await expect(error).toBeVisible();
  await expect(error).toHaveText('Please enter a valid title.');
  await expect(total).toHaveText(String(before));
  await expect(tickets).toHaveCount(before);

  const title = 'Keyboard replacement';
  await page.getByLabel('Title').fill(title);
  await page.getByRole('button', { name: 'Create Ticket' }).click();
  await expect(error).toBeEmpty();
  await expect(total).toHaveText(String(before + 1));
  await expect(tickets).toHaveCount(before + 1);
  await expect(ticketByTitle(page, title).locator('.status-open')).toHaveText('Open');
});

test('search keeps matching tickets when status changes from Resolved to All', async ({ page }) => {
  const resolvedTitle = 'Network drops in the office';
  const openTitle = 'Network unavailable at home';
  await submitTicket(page, resolvedTitle);
  await submitTicket(page, openTitle);

  const tickets = page.getByRole('article');
  const resolved = ticketByTitle(page, resolvedTitle);
  const open = ticketByTitle(page, openTitle);
  await resolved.getByLabel('Change Status').selectOption('Resolved');
  await expect(resolved.locator('.status-resolved')).toHaveText('Resolved');
  await expect(open.locator('.status-open')).toHaveText('Open');

  const search = page.getByLabel('Search Tickets');
  const status = page.getByLabel('Status', { exact: true });
  await search.fill('Network');
  await status.selectOption('Resolved');
  await expect(tickets).toHaveCount(1);
  await expect(resolved).toBeVisible();
  await expect(open).toHaveCount(0);

  await status.selectOption({ label: 'All Statuses' });
  await expect(search).toHaveValue('Network');
  await expect(tickets).toHaveCount(2);
  await expect(resolved).toBeVisible();
  await expect(open).toBeVisible();
});


test('cancel deletion keeps ticket and total unchanged', async ({ page }) => {
  const title = 'Cancel deletion ticket';
  await submitTicket(page, title);
  const ticket = ticketByTitle(page, title);
  const total = page.locator('#totalCount');
  await expect(ticket).toBeVisible();
  const before = Number(await total.innerText());
  const dialogPromise = page.waitForEvent('dialog').then(async dialog => {
    await dialog.dismiss();
    expect(dialog.type()).toBe('confirm');
    expect(dialog.message()).toBe('Are you sure you want to delete this ticket?');
  });
  await Promise.all([dialogPromise, ticket.getByRole('button', { name: 'Delete', exact: true }).click()]);
  await expect(ticket).toBeVisible();
  await expect(total).toHaveText(String(before));
});

test('confirm deletion removes ticket even after refresh', async ({ page }) => {
  const title = 'Confirm deletion ticket';
  await submitTicket(page, title);
  const ticket = ticketByTitle(page, title);
  const total = page.locator('#totalCount');
  await expect(ticket).toBeVisible();
  const before = Number(await total.innerText());
  expect(before).toBeGreaterThan(0);
  const dialogPromise = page.waitForEvent('dialog').then(async dialog => {
    await dialog.accept();
    expect(dialog.type()).toBe('confirm');
    expect(dialog.message()).toBe('Are you sure you want to delete this ticket?');
  });
  await Promise.all([dialogPromise, ticket.getByRole('button', { name: 'Delete', exact: true }).click()]);
  await expect(ticket).toHaveCount(0);
  await expect(total).toHaveText(String(before - 1));
  await page.reload();
  await expect(ticket).toHaveCount(0);
  await expect(total).toHaveText(String(before - 1));
});
