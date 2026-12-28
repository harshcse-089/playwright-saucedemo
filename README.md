# Playwright + TypeScript framework for Sauce Demo

An end-to-end test framework for [Sauce Demo (Swag Labs)](https://www.saucedemo.com), built with
**Playwright Test**, **TypeScript** and the **Page Object Model**. It is meant as a portfolio piece:
small enough to read in one sitting, but built the way a production suite would be.

## What it shows

| Area              | Where                                                    | What to talk about                                                                                                             |
| ----------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Page Object Model | `src/pages/`                                             | One class per page, a `BasePage` for shared navigation, locators as readonly fields, actions and `expectXxx` checks as methods |
| Component objects | `src/components/Header.ts`                               | The header is shared by every page, so pages compose it instead of duplicating it                                              |
| Custom fixtures   | `src/fixtures/test.ts`                                   | `test.extend` injects page objects; specs never call `new LoginPage(page)`                                                     |
| Auto fixture      | `pageErrorCollector`                                     | Runs for every test and attaches uncaught browser errors to the report                                                         |
| Custom matcher    | `src/fixtures/matchers.ts`                               | `expect(cart).toHaveCartCount(2)`, a retrying web-first matcher built on `expect.extend`                                       |
| Auth reuse        | `tests/auth/auth.setup.ts`                               | A `setup` project logs in once and saves `storageState`; other tests start signed in                                           |
| Locator strategy  | all page objects                                         | User-facing locators (`getByRole`, accessible names), scoped to a region, no XPath or CSS classes                              |
| Data-driven tests | `login.spec.ts`, `inventory.spec.ts`, `checkout.spec.ts` | One generated test per data row, each with its own name                                                                        |
| Test data         | `src/data/`                                              | Typed users, products and messages, plus a `buildCheckoutInfo()` builder                                                       |
| Test steps        | `checkout.spec.ts`                                       | `test.step()` turns the end-to-end flow into readable report sections                                                          |
| Network mocking   | `tests/ui/network.spec.ts`                               | `page.route()` to abort images (resilience) and to fulfil them with a stub                                                     |
| API testing       | `tests/api/`                                             | `APIRequestContext` checks status, headers, content and chained asset requests                                                 |
| Visual testing    | `tests/visual/`                                          | `toHaveScreenshot()` with masking, in its own Chromium-only project                                                            |
| Accessibility     | `tests/ui/accessibility.spec.ts`                         | axe-core WCAG scan, results attached; `A11Y_STRICT=true` turns it into a gate                                                  |
| Tags              | `{ tag: ['@smoke'] }`                                    | `@smoke`, `@regression`, `@e2e`, `@network`, `@api`, `@a11y`, `@visual` with npm scripts                                       |
| Config            | `playwright.config.ts`, `.env`                           | Cross-browser projects, retries and workers on CI, trace on first retry, video and screenshot on failure                       |
| CI                | `.github/workflows/playwright.yml`                       | Lint gate, 4-way sharding, blob reports merged into one HTML report artifact                                                   |
| Code quality      | ESLint, Prettier, strict TS                              | `eslint-plugin-playwright` bans `waitForTimeout`, `force: true` and non-web-first assertions                                   |

## Project layout

```
.
├── .github/workflows/playwright.yml   CI: lint, sharded test run, merged HTML report
├── playwright.config.ts               projects, reporters, retries, tracing
├── src
│   ├── components/Header.ts           shared header: cart button, menu, logout
│   ├── config/env.ts                  the only place that reads environment variables
│   ├── config/paths.ts                where the saved session lives
│   ├── data/                          users, products, messages, checkout builder
│   ├── fixtures/test.ts               custom test with page-object fixtures
│   ├── fixtures/matchers.ts           custom expect matcher toHaveCartCount
│   ├── pages/                         BasePage + one page object per screen
│   └── utils/                         price parsing, sort checks
└── tests
    ├── auth/auth.setup.ts             logs in once, saves storageState
    ├── ui/                            login, inventory, cart, checkout, network, accessibility
    ├── api/                           HTTP checks without a browser
    └── visual/                        screenshot comparisons
```

## Getting started

Requires Node.js 20 or newer.

```bash
npm ci                      # or: npm install
npx playwright install      # browsers (add --with-deps on a fresh Linux machine)
cp .env.example .env        # optional, every value has a default
```

## Running tests

```bash
npm test                    # everything: setup, chromium, firefox, webkit, api, visual
npm run test:chromium       # one browser, fastest feedback
npm run test:smoke          # only @smoke tests
npm run test:regression     # only @regression tests
npm run test:api            # API project only
npm run test:a11y           # accessibility scan (Chromium)
npm run test:headed         # watch it run
npm run test:ui             # Playwright UI mode
npm run test:debug          # step through with the inspector
npm run report              # open the last HTML report
```

### Visual tests

Screenshots differ slightly between operating systems, so baselines are not committed.
Create them once on the machine (or CI image) that will compare them:

```bash
npm run test:visual:update  # writes baselines next to the spec
npm run test:visual         # compares against them
```

### Accessibility gate

By default the axe results are attached to the report and the tests pass as long as the scan runs.
To fail on serious or critical violations:

```bash
A11Y_STRICT=true npm run test:a11y
```

## Design decisions

- **User-facing locators.** Page objects use `getByRole` with accessible names, as the Playwright
  docs recommend. They read like what a user sees, survive CSS refactors, and double as a light
  accessibility check. `testIdAttribute` is set to `data-test` in the config, so `getByTestId()` is
  ready if you prefer test ids.
- **Assertions live in tests, checks live in page objects.** Page objects expose locators and small
  `expectXxx()` helpers for repeated checks; business assertions (totals, sort order) stay in the
  spec where a reader expects them.
- **No hard waits.** Every wait is a web-first assertion, enforced by lint.
- **Isolation.** Each test gets a fresh browser context from the saved session, so the cart never
  leaks between tests and everything runs in parallel.
- **Money math in cents.** `sumPrices()` avoids floating-point drift when checking order totals.
- **One place for config.** Tests never read `process.env`; `src/config/env.ts` does, with defaults.

## Notes

- The demo accounts (`standard_user`, `locked_out_user`, password `secret_sauce`) are public and
  shown on the Sauce Demo login page.
- Sauce Demo has no backend API, so the API suite checks the HTTP contract of the site itself. The
  same `request` fixture pattern applies to any REST or GraphQL service.
- Sauce Demo was redesigned in 2026. The locators were written against the current design.
