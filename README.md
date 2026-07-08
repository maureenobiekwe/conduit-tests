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
│       └── tests.yml            # GitHub Actions CI pipeline
├── features/
│   ├── authentication.feature   # login/registration scenarios
│   ├── articles.feature         # article create/list scenarios
│   └── profile.feature          # follow/unfollow scenarios
├── steps/
│   ├── fixtures.ts              # shared test tools (api client, world, page objects)
│   ├── common.steps.ts          # steps reused across features
│   ├── auth.steps.ts            # authentication step definitions
│   ├── articles.steps.ts        # articles step definitions
│   └── profile.steps.ts         # profile/follow step definitions
├── pages/
│   ├── LoginPage.ts              # Page Object Models (POM) for the UI
│   ├── RegisterPage.ts
│   ├── HeaderComponent.ts
│   ├── HomePage.ts
│   └── ProfilePage.ts
├── helpers/
│   ├── apiClient.ts              # API client and test data factories
│   ├── testData.ts
│   └── types.ts
├── performance/
│   ├── load-test.js              # k6 performance/load test
│   └── README.md
├── playwright.config.ts          # Playwright + playwright-bdd configuration
├── package.json
├── tsconfig.json
├── README.md
└── TEST_REPORT.md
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
*   **One by One Execution:** Tests run one after another (`workers: 1`) with 2 retries. This stops the public demo website from slowing down or blocking our traffic.
*   **Stable Selectors:** The UI tests look for reliable elements like button text and input placeholders. This stops the tests from breaking if the website layout changes slightly.

[Back to top](#table-of-contents)

---

## Test Plan

Three end-to-end user journeys are covered, each validated at both the API and UI layers.

This plan focuses on the core elements of the ISO/IEC/IEEE 29119-3 standard (scope, approach, and pass/fail criteria) scaled down for a single demo application.

### 1. Authentication
*   **API:** Verifies valid login returns a token. Verifies invalid logins return errors.
*   **UI:** Confirms username shows in header on success. Confirms error messages show on failure.
*   **Success Criteria:** Correct HTTP status codes on every attempt, tokens present only on success, and clear error messages visible on failure.

### 2. Content (Articles)
*   **API:** Verifies article creation, pagination limits, and 401 blocks for unauthenticated requests.
*   **UI:** Confirms an article created via the API displays correctly on the user's profile.
*   **Success Criteria:** Articles save correctly with a slug, pagination never exceeds the requested limit, logged-out users are blocked, and the article shows up in the UI.

### 3. Profile / Social
*   **API:** Verifies following/unfollowing a user updates the status. Verifies 401 blocks.
*   **UI:** Confirms clicking follow toggles the UI button state to "Unfollow".
*   **Success Criteria:** Follow status updates correctly via the API in both directions, and the UI button changes to match.

[Back to top](#table-of-contents)

---

## Test Summary

17 scenarios across 3 feature files, covering happy paths, negative cases, and data-driven examples.

### authentication.feature (5 scenarios)

| Type | What it does | Layer |
|---|---|---|
| Positive | Logs in with valid credentials. Checks a successful status and a token in the response | API |
| Negative | Logs in with the wrong password. Checks an error status is returned | API |
| Negative (Outline) | Attempts login with 3 different invalid email/password combinations. Each rejected | API |
| Positive | Logs in through the UI. Checks the username appears in the header | UI |
| Negative | Logs in with the wrong password through the UI. Checks an error message displays | UI |

### articles.feature (4 scenarios)

| Type | What it does | Layer |
|---|---|---|
| Positive | Creates an article via the API. Checks a successful status, a title, and a slug | API |
| Negative | Tries to create an article with no auth token. Checks it's blocked (401) | API |
| Positive (Outline) | Requests articles with 3 different limit/offset combinations. Checks the count never exceeds the limit | API |
| Positive | Creates an article via the API, then checks it appears on the author's own profile in the UI | UI |

### profile.feature (4 scenarios)

| Type | What it does | Layer |
|---|---|---|
| Positive | Follows another user via the API. Checks the following status becomes true | API |
| Positive | Unfollows a user already being followed. Checks the following status becomes false | API |
| Negative | Tries to follow with no auth token. Checks it's blocked (401) | API |
| Positive | Follows a user through the UI. Checks the button updates to "Unfollow" | UI |

[Back to top](#table-of-contents)

---

## Known Findings

While building this suite I found one real behaviour worth documenting rather than treating as a bug in my own tests:

**Freshly-registered accounts are session-isolated and render blank in the UI.**
The demo backend isolates each newly-registered test account from everyone else's session. This is by design for a public testing sandbox but it means a brand-new user's profile page shows completely blank in the browser (no name, no articles, no Follow button) even though the account and its data exist correctly via the API. I confirmed this by comparing a screenshot of a fresh account's profile (blank) against a seeded account's profile (fully rendered). Because of this, the UI follow scenario targets a seeded, publicly-visible author (discovered dynamically from the article feed) rather than a throwaway account, while the API-level follow/unfollow scenarios continue to use fresh accounts as normal.

[Back to top](#table-of-contents)

---

## Continuous Integration

This project automatically runs the full test suite on every push using GitHub Actions (`.github/workflows/tests.yml`).

Once this code is uploaded to a live repository, you can view live run logs and download the HTML test reports directly under the repository's **Actions** tab.

![Tests](https://github.com/maureenobiekwe/conduit-tests/actions/workflows/tests.yml/badge.svg)

[Back to top](#table-of-contents)

---

## Performance Testing

A basic load test covering the same three user journeys is available in `performance/load-test.js` using **k6 Script**.

This test checks server response times and error rates under a light concurrent user load. For setup and execution steps, please check `performance/README.md`.

[Back to top](#table-of-contents)