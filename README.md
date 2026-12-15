# Support Ticket Dashboard

Manage tickets with search, status/priority filters, sorting, editing and deletion. Ticket data is saved in localStorage.

## Pagination

The ticket list displays five tickets per page. Previous and Next buttons are disabled at the first and last pages. The range and page labels describe the matching results; the summary counts still describe all tickets. Search, filters, sorting and Clear Filters reset to page one. Deleting the last ticket on a page clamps the current page to the last available page. No matches hides navigation.

Search, filtering and sorting happen before slicing into pages, so matching tickets can be found anywhere in the dataset and ordering is consistent across page boundaries. Pagination changes only the displayed subset, not the saved data.

## Automated testing

Use `npm test` for unit tests (not bare `node --test`). Run `npm run test:browser -- --project=chromium` and `npm run test:browser -- --project=firefox` for browser tests. See [TESTING.md](TESTING.md) for setup, fixture and pagination scenarios.
