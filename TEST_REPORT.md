# Test Report — Conduit (RealWorld) Automation

**Application:** Conduit demo — UI https://demo.realworld.show, API `https://api.realworld.show/api`
**Framework:** Playwright + playwright-bdd (BDD/Gherkin), TypeScript
**Total scenarios:** 17 (across 3 feature files)

## Coverage

| Feature | Scenario | Layer | Tags |
|---|---|---|---|
| Authentication | Successful login returns an auth token | API | `@api @smoke` |
| Authentication | Login with an incorrect password is rejected | API | `@api` |
| Authentication | Login rejected for invalid input combinations (3 examples) | API | `@api` |
| Authentication | Valid login shows authenticated state in the UI | UI | `@ui @smoke` |
| Authentication | Invalid login shows an error message in the UI | UI | `@ui` |
| Articles | Creating an article returns the created article | API | `@api @smoke` |
| Articles | Creating an article without authentication is rejected (401) | API | `@api` |
| Articles | Listing articles honours the pagination limit (3 examples) | API | `@api` |
| Articles | A newly created article appears on the author's profile | UI | `@ui` |
| Profiles | Following a user sets following state to true | API | `@api @smoke` |
| Profiles | Unfollowing a user reverses the following state | API | `@api` |
| Profiles | Following without authentication is rejected (401) | API | `@api` |
| Profiles | Following a user from their profile updates the button | UI | `@ui` |

**Automation Tools Used:** Gherkin Background steps, Scenario Outlines (Examples tables), tag filters (`@api`/`@ui`/`@smoke`), Page Object Model (POM), fast API setup for UI tests, and Playwright's automatic waiting (no fixed sleep timers).

## Results

```
$ npm test
17 passed (58.4s)
```

Open the detailed HTML report with `npm run report`.

## Notes and Assumptions
For the full details on framework design choices (including authentication schemes, status code flexibility, and UI selector handling), please refer to the **Design Decisions** section in the main project [README.md](../README.md).
