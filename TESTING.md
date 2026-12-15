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

The fixture is also used in `tests/pagination.spec.ts`. Each scenario starts with its own 11-ticket dataset.


## Pagination scenarios (five tickets per page)

| Scenario | Expected result |
| --- | --- |
| Navigate newest-first | Pages show titles 11–07, 06–02, then 01; range and disabled buttons reflect boundaries; Previous returns to page 2. |
| Search from page 2 | Search for Fixture ticket 0 returns nine matches, resets to page 1 and shows titles 09–05; summary stays 11. |
| Filter and sort | Filters, sort and Clear Filters reset page one; sorting applies to all matches before slicing; no-match search hides navigation. |
| Delete sole ticket on page 3 | Confirm deletion; page clamps to page 2 of 2, shows five remaining cards, total 10; reload preserves deletion. |

Run `npx playwright test tests/pagination.spec.ts --project=chromium` and repeat for Firefox. Actual CI results will be recorded in the PR after execution.
