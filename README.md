# Conduit (RealWorld): API + UI Test Automation

Automated BDD tests for the Conduit blogging platform using Playwright and playwright-bdd.

## Application under test

| | |
|---|---|
| Web UI (Angular) | https://demo.realworld.show |
| REST API base | `https://api.realworld.show/api` |
| Auth | JWT, sent as `Authorization: Token <jwt>` (no API keys) |

## Prerequisites

- **Node.js 18+** is required
  ```bash
  node --version
  ```

## Setup

```bash
npm install
npx playwright install --with-deps chromium
```

## Running the tests

| Command | Runs |
|---|---|
| `npm test` | Run all tests (API + UI) |
| `npm run test:api` | Run API tests only (`@api`) |
| `npm run test:ui` | Run UI tests only (`@ui`) |
| `npm run test:smoke` | Run smoke tests only (`@smoke`) |
| `npm run report` | Opens the HTML report from the last run |


## Project structure

```
features/        Gherkin feature files 
steps/           Step definitions and shared fixtures 
pages/           Page Object Models (POM) for the UI
helpers/         API client and test data factories
playwright.config.ts   Playwright + playwright-bdd configuration
```

## Test accounts

The suite does **not** rely on any fixed shared credentials. Every scenario
**self-registers fresh users via the API** using timestamped, collision-free emails
(`qa_<timestamp>@example.test`, `target_<timestamp>@example.test`). This keeps runs
independent and leaves no shared state to clean up.

## Base URLs used

- API: `https://api.realworld.show/api`
- UI: `https://demo.realworld.show`

## Design Decisions & Assumptions

*   **Flexible Auth:** The login token is managed in just one file (`helpers/apiClient.ts`). If the backend changes from `Token` to `Bearer`, you only have to fix it in that one spot.
*   **Smart Code Checks:** Tests look for any successful response code (2xx) instead of forcing exactly `201`. This keeps the tests from breaking if the server shifts between 200 and 201.
*   **Automatic Cleanup:** Every test automatically registers a brand-new user with a unique timestamp. Because every run uses fresh accounts, you never have to clean up old data.
*   **One by One Execution:** Tests run one after another (`workers: 1`) with 2 retries. This stops the public demo website from slowing down or blocking our traffic.
*   **Stable Selectors:** The UI tests look for reliable elements like button text and input placeholders. This stops the tests from breaking if the website layout changes slightly.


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
