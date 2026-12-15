import type { Page } from '@playwright/test';

// Fixed IDs, titles and UTC dates; no random values or current clock.
export function makeKnownTickets() {
  const statuses = ['Open', 'In Progress', 'Resolved'] as const;
  const priorities = ['Low', 'Medium', 'High'] as const;

  return Array.from({ length: 11 }, (_, i) => {
    const number = String(i + 1).padStart(2, '0');
    return {
      id: 'FIX-' + number,
      title: 'Fixture ticket ' + number,
      category: 'Technical',
      priority: priorities[i % priorities.length],
      description: 'Repeatable ticket fixture ' + number,
      status: statuses[i % statuses.length],
      createdAt: '2026-12-' + number + 'T10:00:00.000Z',
    };
  });
}

// Call once per test with Playwright's fresh, isolated page fixture.
// Seed only the initial navigation so later reloads preserve application edits.
export async function seedKnownTickets(page: Page) {
  const tickets = makeKnownTickets();
  await page.route('**/__ticket_fixture_setup__', route =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Fixture setup</title>' })
  );
  try {
    await page.goto('/__ticket_fixture_setup__');
    await page.evaluate(data => {
      localStorage.setItem('tickets', JSON.stringify(data));
    }, tickets);
  } finally {
    await page.unroute('**/__ticket_fixture_setup__');
  }
  await page.goto('/');
  return tickets;
}
