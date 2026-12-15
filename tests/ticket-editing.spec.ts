
import { test, expect, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('article.ticket').first()).toBeVisible();
});

// Find a ticket using its exact title
function findTicket(page: Page, title: string) {
  return page.locator('article.ticket').filter({
    has: page.getByRole('heading', {
      name: title,
      exact: true
    })
  });
}

// Create a ticket for each test
async function createTicket(page: Page, title: string) {
  await page.locator('#title').fill(title);
  await page.locator('#category').selectOption('Technical');
  await page.locator('#priority').selectOption('Medium');
  await page.locator('#description').fill('Ticket editing test.');
  await page.locator('#submitButton').click();

  await expect(findTicket(page, title)).toBeVisible();
}

// TEST 1: Save an edit
test('save ticket edit and verify persistence', async ({ page }) => {
  await createTicket(page, 'Original keyboard issue');

  const total = page.locator('#totalCount');
  const before = await total.innerText();

  const original = findTicket(page, 'Original keyboard issue');

  await original.getByRole('button', {
    name: 'Edit',
    exact: true
  }).click();

  await page.locator('#title').fill('Updated keyboard issue');
  await page.locator('#priority').selectOption('High');
  await page.locator('#submitButton').click();

  // Search for the updated title
  await page.locator('#search').fill('Updated keyboard issue');

  const updated = findTicket(page, 'Updated keyboard issue');

  await expect(updated).toBeVisible();
  await expect(updated.getByText('High Priority', {
    exact: true
  })).toBeVisible();

  // Clear search and verify count
  await page.locator('#search').fill('');
  await expect(total).toHaveText(before);
  await expect(page.locator('article.ticket')).toHaveCount(Number(before));
  await expect(original).toHaveCount(0);

  // Verify persistence after refresh
  await page.reload();

  await expect(updated).toBeVisible();
  await expect(updated.getByText('High Priority', {
    exact: true
  })).toBeVisible();
  await expect(total).toHaveText(before);
  await expect(original).toHaveCount(0);
});

// TEST 2: Cancel an edit
test('cancel ticket edit without saving changes', async ({ page }) => {
  await createTicket(page, 'Original mouse issue');

  const original = findTicket(page, 'Original mouse issue');

  await original.getByRole('button', {
    name: 'Edit',
    exact: true
  }).click();

  await page.locator('#title').fill('Changed mouse issue');
  await page.locator('#priority').selectOption('High');

  await page.locator('#cancelEdit').click();

  // Verify original ticket remains unchanged
  await expect(original).toBeVisible();
  await expect(original.getByText('Medium Priority', {
    exact: true
  })).toBeVisible();

  await expect(
    findTicket(page, 'Changed mouse issue')
  ).toHaveCount(0);
});

// TEST 3: Reject an invalid edit
test('reject whitespace title during ticket edit', async ({ page }) => {
  await createTicket(page, 'Original monitor issue');

  const original = findTicket(page, 'Original monitor issue');

  await original.getByRole('button', {
    name: 'Edit',
    exact: true
  }).click();

  await page.locator('#title').fill('   ');
  await page.locator('#priority').selectOption('High');
  await page.locator('#submitButton').click();

  // Verify validation message
  await expect(page.locator('#titleError')).toBeVisible();
  await expect(page.locator('#titleError')).toHaveText(
    'Please enter a valid ticket title.'
  );

  // Refresh and verify original data
  await page.reload();

  await expect(original).toBeVisible();
  await expect(original.getByText('Medium Priority', {
    exact: true
  })).toBeVisible();
});
