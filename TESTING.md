# Dashboard testing

## Commands

Install dependencies and browsers:

```sh
npm install
npx playwright install chromium firefox
```

Run unit tests with `npm test` (not bare `node --test`, which also discovers the HTTP server).
Run browser tests separately:

```sh
npm run test:browser -- --project=chromium
npm run test:browser -- --project=firefox
```

On Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution is blocked.

## Repeatable 11-ticket fixture

Import `seedKnownTickets` from `tests/helpers/known-tickets.ts` in a Playwright spec (relative path from the spec: `./helpers/known-tickets`). Call it once at the start of a test with Playwright's fresh `page` fixture.

```ts
const tickets = await seedKnownTickets(page);
await expect(page.locator('#totalCount')).toHaveText('11');
```

The helper creates exactly 11 records with IDs FIX-01 through FIX-11, distinct titles Fixture ticket 01 through Fixture ticket 11, and creation dates December 1 through December 11, 2026 at 10:00 UTC. Statuses cycle Open, In Progress, Resolved (4, 4, 3); priorities cycle Low, Medium, High. All records have the valid Technical category and deterministic descriptions.

The helper intercepts a setup URL on the dashboard's own origin, writes the complete array to the `tickets` localStorage key (replacing, not appending), removes the temporary route, and navigates to the real dashboard. The setup page contains no application scripts. This prevents the three default demo records from loading before the seed. It does not install a permanent initialization script, so reloads preserve changes made during a test. Playwright's isolated browser context prevents leakage into other tests or the user's normal browser.

`tests/known-tickets.spec.ts` verifies the visible total and status counts, searches for a known record, verifies the total remains 11, and checks exact stored records after reload. The same test runs in both browsers. Run only this spec using `npx playwright test tests/known-tickets.spec.ts --project=chromium` (or `--project=firefox`).

Pagination is not implemented yet. This fixture is preparation for future pagination tests; it does not assert page sizes or next/previous controls. No production code is changed.
