# Conduit (RealWorld): API + UI Test Automation

Automated BDD tests for the Conduit blogging platform using Playwright and playwright-bdd.

---

## Table of Contents

- [Application under test](#application-under-test)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Running the tests](#running-the-tests)
- [Project structure](#project-structure)
- [Test accounts](#test-accounts)
- [Base URLs used](#base-urls-used)
- [Design Decisions & Assumptions](#design-decisions--assumptions)
- [Test Plan](#test-plan)
- [Test Summary](#test-summary)
- [Known Findings](#known-findings)
- [Continuous Integration](#continuous-integration)
- [Performance Testing](#performance-testing)

---

## Application under test

| | |
|---|---|
| Web UI (Angular) | https://demo.realworld.show |
| REST API base | `https://api.realworld.show/api` |
| Auth | JWT, sent as `Authorization: Token <jwt>` (no API keys) |

[Back to top](#table-of-contents)

---

## Prerequisites

- **Node.js 18+** is required
  ```bash
  node --version
  ```

[Back to top](#table-of-contents)

---

## Setup

```bash
npm install
npx playwright install --with-deps chromium
```
you may experience this error `sh: 1: playwright: Permission denied` when you run: `npx playwright install --with-deps chromium` on Unix distros (Linux distros or Mac)

this error occurs because **the local Playwright CLI binary inside your `node_modules` folder lacks executable permissions**, or your current shell user does not have permission to execute system-level installations ( `--with-deps` )

Execute this command to make the node modules executable: `chmod -R +x node_modules/.bin/`

Then run the command again:
`npx playwright install --with-deps chromium`

[Back to top](#table-of-contents)

---

## Running the tests

| Command | Runs |
|---|---|
| `npm test` | Run all tests (API + UI) |
| `npm run test:api` | Run API tests only (`@api`) |
| `npm run test:ui` | Run UI tests only (`@ui`) |
| `npm run test:smoke` | Run smoke tests only (`@smoke`) |
| `npm run report` | Opens the HTML report from the last run |

[Back to top](#table-of-contents)

---

## Project structure
 
```
conduit-tests/
├── .github/
│   └── workflows/
│       └── tests.yml              # GitHub Actions CI pipeline
├── features/
│   ├── authentication.feature     # login, registration, current-user, settings
│   ├── articles.feature           # create/read/update/delete, favorite, filter, tags
│   ├── comments.feature           # add/list/delete comments
│   └── profile.feature            # follow/unfollow, public profile
├── steps/
│   ├── fixtures.ts                # shared test tools (api client, world, page objects)
│   ├── common.steps.ts            # steps reused across features (status assertions, etc.)
│   ├── auth.steps.ts              # authentication step definitions
│   ├── articles.steps.ts          # articles step definitions
│   ├── comments.steps.ts          # comments step definitions
│   └── profile.steps.ts           # profile/follow step definitions
├── pages/
│   ├── LoginPage.ts               # Page Object Models (POM) for the UI
│   ├── RegisterPage.ts
│   ├── HeaderComponent.ts
│   ├── HomePage.ts
│   └── ProfilePage.ts
├── helpers/
│   ├── apiClient.ts               # typed API client (all endpoints)
│   ├── testData.ts                # unique test-data factories
│   └── types.ts                   # API response interfaces
├── performance/
│   ├── load-test.js               # k6 load test (runs against the demo)
│   ├── README.md          # performance testing guide
├── playwright.config.ts           # Playwright + playwright-bdd configuration
├── package.json
├── tsconfig.json
├── README.md
├── .env
├── TEST_REPORT.md                 # coverage, results, execution notes, known limitations
├── TRACEABILITY_MATRIX.md         # requirement → scenario → status → bug mapping
└── BUG_REPORTS.md                 # documented API defects with severity & mitigations
```

[Back to top](#table-of-contents)

---

## Test accounts

The suite does **not** rely on any fixed shared credentials. Every scenario
**self-registers fresh users via the API** using timestamped, collision-free emails
(`qa_<timestamp>@example.test`, `target_<timestamp>@example.test`). This keeps runs
independent and leaves no shared state to clean up.

[Back to top](#table-of-contents)

---

## Base URLs used

- API: `https://api.realworld.show/api`
- UI: `https://demo.realworld.show`

[Back to top](#table-of-contents)

---

## Design Decisions & Assumptions

*   **Flexible Auth:** The login token is managed in just one file (`helpers/apiClient.ts`). If the backend changes from `Token` to `Bearer`, you only have to fix it in that one spot.
*   **Smart Code Checks:** Tests look for any successful response code (2xx) instead of forcing exactly `201`. This keeps the tests from breaking if the server shifts between 200 and 201.
*   **Automatic Cleanup:** Every test automatically registers a brand-new user with a unique timestamp. Because every run uses fresh accounts, you never have to clean up old data.
*   **Parallel Execution:** Tests run in parallel (`workers: 3`) with 1 retry. While a slower serial run (`workers: 1`) is more stable, it takes over 30 minutes when the shared backend lags. This parallel setup cuts execution time down to just a few minutes, though it can cause occasional minor flakiness when the demo server is under heavy load (see `TestReport.md`).
*   **Stable Selectors:** The UI tests look for reliable elements like button text and input placeholders. This stops the tests from breaking if the website layout changes slightly.

[Back to top](#table-of-contents)

---

## Test Plan

Four end-to-end user journeys are covered, each validated at the API layer, and at the UI layer where a user-facing outcome applies. This plan focuses on the core elements of the ISO/IEC/IEEE 29119-3 standard (scope, approach, and pass/fail criteria) scaled down for a single demo application.

### 1. Authentication
*   **API:** Verifies valid login returns a token and invalid logins return errors. Covers current-user retrieval (with/without token), account settings updates, and registration rules (duplicate emails, missing fields, email formatting).
*   **UI:** Confirms username shows in header on success. Confirms error messages show on failure.
*   **Success Criteria:** Correct HTTP status codes on every attempt, tokens present only on success, and clear error messages visible on failure.

### 2. Content (Articles)
*   **API:** Verifies article creation, slug retrieval, updates, deletions (including ownership checks), favoriting/unfavoriting, pagination limits, tag/author filters, and 401 blocks for logged-out requests.
*   **UI:** Confirms an article created via the API displays correctly on the user's profile.
*   **Success Criteria:** Articles save correctly with a slug, pagination never exceeds requested limits, logged-out users are blocked, ownership rules are enforced, and the article shows up in the UI.

### 3. Comments
*   **API:** Verifies a comment can be added to an article, comments can be listed, authors can delete their own comments, and posting comments without logging in is blocked.
*   **Success Criteria:** Submitted comments appear in the article list, deleted comments disappear from the database, and unauthenticated attempts are blocked with a 401 error code.

### 4. Profile / Social
*   **API:** Verifies following/unfollowing a user updates their status, public profiles can be retrieved, unknown profiles are rejected, and 401 blocks apply to logged-out follow actions.
*   **UI:** Confirms clicking follow toggles the UI button state to "Unfollow".
*   **Success Criteria:** Follow status updates correctly via the API in both directions, and the UI button visibly changes to match.


[Back to top](#table-of-contents)

---

## Test Summary

**38 scenarios & 46 test cases** across 4 feature files (outline scenarios expand into multiple test cases via their Examples tables).

### authentication.feature (11 scenarios · 15 test cases)

| Type | What it does | Layer |
|---|---|---|
| Positive | Logs in with valid credentials. Checks a successful status and a token | API |
| Negative | Logs in with the wrong password. Checks an error status is returned | API |
| Negative (Outline) | Attempts login with 3 invalid email/password combinations. Each rejected | API |
| Positive | Logs in through the UI. Checks the username appears in the header | UI |
| Negative | Logs in with the wrong password in the UI. Checks an error message displays | UI |
| Positive | Fetches the current user with a valid token. Checks the email matches | API |
| Negative | Fetches the current user with no token. Checks it's blocked (401) | API |
| Positive | Updates the current user's bio. Checks the response reflects the change | API |
| Finding | Registers with an already-used email. Documents that it's accepted (BUG-003) | API |
| Negative (Outline) | Registers with 3 missing-field combinations. Each rejected | API |
| Finding | Registers with an email at a non-existent domain. Documents that it's accepted (BUG-004) | API |

### articles.feature (16 scenarios · 20 test cases)

| Type | What it does | Layer |
|---|---|---|
| Positive | Creates an article via the API. Checks a successful status, title, and slug | API |
| Negative | Tries to create an article with no token. Checks it's blocked (401) | API |
| Positive (Outline) | Requests articles with 3 limit/offset combinations. Checks count never exceeds the limit | API |
| Positive | Creates an article via API, then checks it appears on the author's profile in the UI | UI |
| Positive | Fetches an article by its slug. Checks the full body is returned | API |
| Negative | Fetches an article with an unknown slug. Checks it's rejected (404) | API |
| Negative (Outline) | Creates an article with 3 missing-field combinations. Each rejected | API |
| Positive | The author updates their own article. Checks the change is reflected | API |
| Positive | The author deletes their own article. Checks it's no longer fetchable | API |
| Observation | A non-owner tries to update an article. Records the outcome (BUG-001, needs confirmation) | API |
| Negative | A non-owner tries to delete an article. Checks it's blocked (BUG-002) | API |
| Positive | Favorites an article. Checks it's marked favorited and the count rises | API |
| Positive | Unfavorites an article. Checks the favorited status reverses | API |
| Positive | Lists articles filtered by tag. Checks results are returned and all match | API |
| Positive | Lists articles filtered by author. Checks all results are by that author | API |
| Finding | Checks a newly-used tag is absent from the global tag list (BUG-005) | API |

### profile.feature (7 scenarios · 7 test cases)

| Type | What it does | Layer |
|---|---|---|
| Positive | Follows another user via the API. Checks the following status becomes true | API |
| Positive | Unfollows a user already followed. Checks the following status becomes false | API |
| Negative | Tries to follow with no token. Checks it's blocked (401) | API |
| Positive | Follows a user through the UI. Checks the button updates to "Unfollow" | UI |
| Positive | Gets another user's public profile. Checks their username is returned | API |
| Negative | Requests a non-existent profile. Checks it's rejected | API |
| Edge | Unfollows a user who was never followed. Checks it's handled gracefully | API |

### comments.feature (4 scenarios · 4 test cases)

| Type | What it does | Layer |
|---|---|---|
| Positive | Adds a comment to an article. Checks the comment body is returned | API |
| Positive | Adds a comment, then lists comments. Checks the new comment is present | API |
| Positive | The comment author deletes their own comment. Checks it's gone from the list | API |
| Negative | Tries to add a comment with no token. Checks it's blocked (401) | API |

[Back to top](#table-of-contents)

---

## Known Findings

While building this suite I found one real behaviour worth documenting rather than treating as a bug in my own tests:

**Freshly-registered accounts are session-isolated and render blank in the UI.**
The demo backend isolates each newly-registered test account from everyone else's session. This is by design for a public testing sandbox but it means a brand-new user's profile page shows completely blank in the browser (no name, no articles, no Follow button) even though the account and its data exist correctly via the API. I confirmed this by comparing a screenshot of a fresh account's profile (blank) against a seeded account's profile (fully rendered). Because of this, the UI follow scenario targets a seeded, publicly-visible author (discovered dynamically from the article feed) rather than a throwaway account, while the API-level follow/unfollow scenarios continue to use fresh accounts as normal.

[Back to top](#table-of-contents)

---

## Continuous Integration

Every push and pull request triggers a GitHub Actions pipeline (`.github/workflows/tests.yml`) that runs the stable API core via `npm run test:ci` (all `@api` tests except those marked `@flaky`). This keeps the pipeline fast and reliable, ensuring a red build always points to a real code issue rather than server noise.

### Test Breakdown
*   **CI Pipeline (`npm run test:ci`):** Runs only the core, rock-solid API tests.
*   **Local Suite (`npm test`):** Runs all 46 test cases, including UI and environment-dependent scenarios.

*Note: Tests marked `@flaky` are excluded from the main blocking CI pipeline because they depend heavily on the public demo server's response times (such as article syncing lags or temporary rate limits). Quarantining these tests ensures the CI environment remains trustworthy.*

Live run logs and downloadable HTML test reports are always available under the repository's **Actions** tab.

![Tests](https://github.com/maureenobiekwe/conduit-tests/actions/workflows/tests.yml/badge.svg)


[Back to top](#table-of-contents)

---

## Performance Testing

A basic load test covering the same three user journeys is available in `performance/load-test.js` using **k6 Script**.

This test checks server response times and error rates under a light concurrent user load. For setup and execution steps, please check `performance/README.md`.

[Back to top](#table-of-contents)

## Bug Reports
 
Deterministic API defects are documented in [`BUG_REPORTS.md`](./BUG_REPORTS.md).
 
A full [`TRACEABILITY_MATRIX.md`](./TRACEABILITY_MATRIX.md) maps every requirement to its test scenario, layer, status, and any linked defect (100% requirement coverage)

## Test Execution Videos

The following recordings capture the result for each execution. Click any link below to open and watch the video on Google Drive.

* 🎥 **[APITestResult](https://drive.google.com/file/d/1oPDuDPpZNlzfu3HnXzzagW_H7DFjKN7o/view?usp=sharing)** 

* 🎥 **[UITestResult](https://drive.google.com/file/d/14MMd6vCsBec7jviAOLxkh1cDbQAITftj/view?usp=sharing)** 

* 🎥 **[SmokeTestResult](https://drive.google.com/file/d/1bBJmnUkv0ohlyt8dltqXR0hgiHcxhEsD/view?usp=sharing)** 

