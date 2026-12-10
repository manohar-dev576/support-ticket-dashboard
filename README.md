# Support Ticket Dashboard

A responsive dashboard built with HTML, CSS and vanilla JavaScript.

## Run locally
Clone the repository, switch to `feature/ticket-dashboard-tests`, and open the project using VS Code Live Server or run `python -m http.server 8000` and visit http://localhost:8000. Use the same browser and origin to retain tickets.

## Features
- Create, edit, cancel editing, delete with confirmation, and change status.
- Field validation, unique IDs, creation dates, and summary counts.
- Combined case-insensitive title/description search, status and priority filters, newest/oldest sorting, and Clear Filters.
- Local storage persistence including an empty ticket array.
- Desktop two-column layout and stacked mobile layout.

## How it works
The `tickets` array is the source of truth. Successful mutations save it as JSON in localStorage and call renderTickets. The visible list is derived by filtering and sorting a separate array; summary counts use all tickets. Sample tickets load only when the storage key is absent, not when it contains an empty array.

## Verification checklist
Tested the exact GitHub HTML, CSS and JavaScript files in Chromium using Playwright on 8 December 2026. Direct navigation was blocked in the test environment, so files were loaded into an isolated browser page and storage was simulated. Reload tests reconstruct the page with the saved JSON; native browser localStorage across a real refresh still needs confirmation.

| Test | Expected result | Actual result |
| --- | --- | --- |
| Spaces-only title | Validation message; no new ticket | PASS: message shown; count unchanged |
| Edit then cancel | Original values remain | PASS: original card and saved record unchanged |
| Keyword + status + priority | Only matching tickets appear | PASS: case-insensitive title and description search combined with both filters |
| Change status under old status filter | Ticket disappears and counts update | PASS: filtered card disappeared; overall counts updated |
| Refresh after create, edit, status change | Latest values remain | PASS in simulated reload; native refresh pending |
| Delete all and refresh | Empty list remains empty | PASS in simulated reload; native refresh pending |
| Desktop 1280px | Form and list side by side | PASS: no horizontal overflow; screenshot captured |
| Mobile 375px | Form and list stacked | PASS: no horizontal overflow; screenshot captured |

## Live demo
Create a High priority ticket, search its title, select Open and High, change status to Resolved, clear filters and refresh. Explain the array, storage and derived display.

Storage is local to the browser and origin; this project does not use a server database or shared accounts.

Additional checks passed: newest/oldest sorting, Clear Filters, preservation of ID and creation date during edits, deletion cancellation, and the high-priority live-demo sequence (simulated reload). No JavaScript page errors were observed. Screenshots captured separately as desktop.png and mobile.png.

## Automated tests
Run `node --test` from the project folder (Node.js 20+ recommended). The browser and tests share getFilteredTickets in ticket-utils.mjs; DOM and storage remain in script.js.

Observed local Node results: initial 5 passed, 0 failed; reversing sort direction temporarily caused 4 passed, 1 failed; restoring it returned 5 passed, 0 failed. The failing assertion expected newest IDs [2,3,1,4] but received [4,1,3,2]. Browser verification of this refactor remains pending. Use Live Server rather than opening the HTML directly.
