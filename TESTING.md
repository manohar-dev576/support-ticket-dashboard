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


## Pagination scenarios (five tickets per page by default)

| Scenario | Expected result |
| --- | --- |
| Navigate newest-first | Pages show titles 11–07, 06–02, then 01; range and disabled buttons reflect boundaries; Previous returns to page 2. |
| Search from page 2 | Search for Fixture ticket 0 returns nine matches, resets to page 1 and shows titles 09–05; summary stays 11. |
| Filter and sort | Filters, sort and Clear Filters reset page one; sorting applies to all matches before slicing; no-match search hides navigation. |
| Delete sole ticket on page 3 | Confirm deletion; page clamps to page 2 of 2, shows five remaining cards, total 10; reload preserves deletion. |
| Zero-results recovery from page 2 | Search for no matches; visible empty state, hidden navigation and total 11. Clear only the search field; page 1 of 3 returns with titles 11–07 and five cards. |
| Change newest to oldest on page 2 | Newest-first page 2 has 06–02; switch to oldest-first and verify page 1 has exact titles Fixture ticket 01–05 (December 1–5 at 10:00 UTC). |
| Change page size | On page 2 switch from 5 to 10; page 1 of 2 displays ten cards. Switch back to 5 from page 2; page 1 of 3 displays five. |
| CSV after pagination | Only this test extends the 11-ticket fixture to 12 matching and three excluded records. With search/status/priority filters active, oldest-first ordering and five per page, export from page 2 produces all 12 matching tickets in exact title/ID order, plus the header. |

Run `npx playwright test tests/pagination.spec.ts --project=chromium` and repeat for Firefox. The other tests preserve the original 11-ticket fixture. Actual CI results are recorded in the PR after execution.

## Demonstrate zero-results recovery manually

1. Start with the 11-ticket fixture (as in the automated tests), and choose five results per page.
2. Click Next: Page 2 of 3.
3. Enter `no-fixture-ticket-matches-this-xyz`: no matching tickets, no cards or page controls, Total Tickets still 11.
4. Delete the search text without clicking Clear Filters: Page 1 of 3, five tickets (Fixture ticket 11 through 07), Total Tickets still 11.
