# Support Ticket Dashboard

## Run the tests

Use Node.js 24 and npm. Install the dependencies and Chromium once per checkout.

```sh
npm ci
npx playwright install chromium
```

Run the browser suite twice, then run the unit tests.

```sh
npm run test:browser
npm run test:browser
node --test
```

Playwright starts the dashboard on `127.0.0.1:4173` and gives each test a fresh
browser context. Reloading the page keeps the current ticket data. No manual
cleanup is needed between runs.

On pull requests, **Browser Tests** lists the three Chromium scenarios for
persistence, title validation and filtering. **Dashboard Tests** runs the five
unit tests for search, filtering and sorting.
