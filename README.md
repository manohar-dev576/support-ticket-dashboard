# Support Ticket Dashboard

A responsive dashboard built with HTML, CSS and vanilla JavaScript.

## Run locally
Clone the repository, switch to `feature/support-ticket-dashboard`, and open the project using VS Code Live Server or run `python -m http.server 8000` and visit http://localhost:8000. Use the same browser and origin to retain tickets.

## Features
- Create, edit, cancel editing, delete with confirmation, and change status.
- Field validation, unique IDs, creation dates, and summary counts.
- Combined case-insensitive title/description search, status and priority filters, newest/oldest sorting, and Clear Filters.
- Local storage persistence including an empty ticket array.
- Desktop two-column layout and stacked mobile layout.

## How it works
The `tickets` array is the source of truth. Successful mutations save it as JSON in localStorage and call renderTickets. The visible list is derived by filtering and sorting a separate array; summary counts use all tickets. Sample tickets load only when the storage key is absent, not when it contains an empty array.

## Verification checklist
The following outcomes are expected from the implementation. Actual browser execution has not yet been verified.

| Test | Expected result | Actual result |
| --- | --- | --- |
| Spaces-only title | Validation message; no new ticket | Pending browser test |
| Edit then cancel | Original values remain | Pending browser test |
| Keyword + status + priority | Only matching tickets appear | Pending browser test |
| Change status under old status filter | Ticket disappears and counts update | Pending browser test |
| Refresh after create, edit, status change | Latest values remain | Pending browser test |
| Delete all and refresh | Empty list remains empty | Pending browser test |
| Desktop 1280px | Form and list side by side | Pending screenshot |
| Mobile 375px | Form and list stacked | Pending screenshot |

## Live demo
Create a High priority ticket, search its title, select Open and High, change status to Resolved, clear filters and refresh. Explain the array, storage and derived display.

Storage is local to the browser and origin; this project does not use a server database or shared accounts.
