# Support Ticket Dashboard

Manage tickets with search, status/priority filters, sorting, editing and deletion. Ticket data is saved in localStorage.

## Pagination

The ticket list defaults to five tickets per page. Choose 5 or 10 using Results per page; changing the size resets to page one. Previous and Next buttons are disabled at the first and last pages. The range and page labels describe the matching results; the summary counts still describe all tickets. Search, filters, sorting and Clear Filters reset to page one. Deleting the last ticket on a page clamps the current page to the last available page. No matches hides all pagination controls, while the summary total stays unchanged; clearing the search restores page one.

Search, filtering and sorting happen before slicing into pages, so matching tickets can be found anywhere in the dataset and ordering is consistent across page boundaries. Pagination changes only the displayed subset, not the saved data. Export CSV downloads all matching tickets in the active sort order, regardless of the current page. It includes a header and escapes CSV fields. Formula-like text is prefixed with an apostrophe for spreadsheet safety.

## Automated testing

Use `npm test` for unit tests (not bare `node --test`). Run `npm run test:browser -- --project=chromium` and `npm run test:browser -- --project=firefox` for browser tests. See [TESTING.md](TESTING.md) for setup, fixture and pagination scenarios.
