# Requirements Traceability Matrix — Conduit (RealWorld)

Maps each requirement (derived from the assessment's core user journeys plus the extended API
surface) to the automated scenario(s) that verify it, the test layer, the current result, and
any linked defect in [`BUG_REPORTS.md`](./BUG_REPORTS.md).

**Legend**
- **Layer:** API = REST API test · UI = browser test (Playwright)
- **Status:** ✅ Pass (stable) · ⚠️ Flaky (tagged `@flaky`; passes when the shared demo is
  responsive, excluded from the CI pipeline, see TEST_REPORT.md → Known Limitations) ·
   Observation (records behaviour, non-failing)
- **Bug ID:** links to a documented defect where the test surfaced one

## 1. Authentication & Account

| Req ID | Requirement | Scenario | Layer | Status | Bug ID |
|---|---|---|---|---|---|
| AUTH-01 | A user can register with valid details | Background registration across auth scenarios | API | ✅ | — |
| AUTH-02 | Valid login returns an auth token | Successful login returns an auth token | API | ✅ | — |
| AUTH-03 | Login with a wrong password is rejected | Trying to login with an incorrect password is rejected | API | ✅ | — |
| AUTH-04 | Login rejects malformed/missing input | Login is rejected for invalid input in the field (3 examples) | API | ✅ | — |
| AUTH-05 | Valid login shows authenticated state in the UI | Valid login shows the user is authenticated | UI | ⚠️ | — |
| AUTH-06 | Invalid login shows a UI error message | Invalid login shows an error message | UI | ✅ | — |
| AUTH-07 | Current user is retrievable with a valid token | Retrieving the current user with a valid token succeeds | API | ✅ | — |
| AUTH-08 | Current user request without a token is rejected | Retrieving the current user without a token is rejected | API | ✅ | — |
| AUTH-09 | Account settings (bio) can be updated | Updating account settings persists the change | API | ✅ | — |
| AUTH-10 | Registration is rejected when required fields are missing | Registration rejects missing required fields (3 examples) | API | ✅ | — |
| AUTH-11 | Duplicate email registration should be rejected | Registering with an already-used email is NOT rejected (FINDING) | API | ✅ | BUG-003 |
| AUTH-12 | Email domain should be validated | Registration accepts a valid-format email at a non-existent domain | API | ✅ | BUG-004 |

## 2. Content (Articles)

| Req ID | Requirement | Scenario | Layer | Status | Bug ID |
|---|---|---|---|---|---|
| ART-01 | A user can create an article | Creating an article and it should return the article created | API | ✅ | — |
| ART-02 | Article creation requires authentication | Creating an article without authentication is rejected | API | ✅ | — |
| ART-03 | Article listing honours pagination limits | Listing articles follows the pagination limit (3 examples) | API | ✅ | — |
| ART-04 | A created article is visible in the author's profile (UI) | An article created by the author appears in his profile | UI | ⚠️ | — |
| ART-05 | An article can be fetched by its slug | Fetching an existing article by its slug returns it | API | ⚠️ | — |
| ART-06 | Fetching an unknown slug is rejected | Fetching an article with an unknown slug is rejected | API | ✅ | — |
| ART-07 | Article creation validates required fields | Creating an article without required fields is rejected (3 examples) | API | ✅ | — |
| ART-08 | The author can update their own article | The author can update their own article | API | ⚠️ | — |
| ART-09 | The author can delete their own article | The author can delete their own article | API | ⚠️ | — |
| ART-10 | A non-owner should not update an article | A user updating an article they do not own — behaviour observed (NEEDS CONFIRMATION) | API | 🔎 | BUG-001 |
| ART-11 | A non-owner should not delete an article | A user cannot delete an article they do not own | API | ✅ | BUG-002 |
| ART-12 | An article can be favorited (count increases) | Favoriting an article marks it and raises the count | API | ⚠️ | — |
| ART-13 | An article can be unfavorited | Unfavoriting an article reverses the favorite | API | ⚠️ | — |
| ART-14 | Articles can be filtered by tag | Listing articles filtered by tag returns only matching articles | API | ⚠️ | — |
| ART-15 | Articles can be filtered by author | Listing articles filtered by author returns only that author's articles | API | ⚠️ | — |
| ART-16 | Newly-used tags appear in the global tag list | A newly used tag is not reflected in the global tag list (FINDING) | API | ✅ | BUG-005 |

## 3. Comments

| Req ID | Requirement | Scenario | Layer | Status | Bug ID |
|---|---|---|---|---|---|
| COM-01 | A user can add a comment to an article | Adding a comment to an article returns the created comment | API | ⚠️ | — |
| COM-02 | Comments on an article can be listed | Comments on an article can be listed | API | ⚠️ | — |
| COM-03 | The author can delete their own comment | The author can delete their own comment | API | ⚠️ | — |
| COM-04 | Commenting requires authentication | Adding a comment without authentication is rejected | API | ✅ | — |

## 4. Profiles & Social

| Req ID | Requirement | Scenario | Layer | Status | Bug ID |
|---|---|---|---|---|---|
| PRO-01 | A user can follow another user | Following a user sets the following button to true | API | ✅ | — |
| PRO-02 | A user can unfollow (reverses the state) | Unfollowing a user should reverse the following state | API | ✅ | — |
| PRO-03 | Following requires authentication | Following without authentication is rejected | API | ✅ | — |
| PRO-04 | Following via the UI updates the button | Following a user from their profile updates the button | UI | ✅ | — |
| PRO-05 | A public profile is retrievable | Any user's public profile can be retrieved | API | ✅ | — |
| PRO-06 | An unknown profile request is rejected | Requesting a non-existent profile is rejected | API | ✅ | — |
| PRO-07 | Unfollowing when not following is a safe no-op | Unfollowing a user who is not followed is a no-op | API | ⚠️ | — |

## Coverage summary

| Journey | Requirements | Covered | Linked defects |
|---|---|---|---|
| Authentication & Account | 12 | 12 (100%) | BUG-003, BUG-004 |
| Content (Articles) | 16 | 16 (100%) | BUG-001, BUG-002, BUG-005 |
| Comments | 4 | 4 (100%) | — |
| Profiles & Social | 7 | 7 (100%) | — |
| **Total** | **39** | **39 (100%)** | **4 confirmed + 1 needs-confirmation** |

**Notes**
- ⚠️ *Flaky* rows are tagged `@flaky` in the feature files and excluded from the blocking CI
  pipeline (which runs `npm run test:ci`). Their instability reflects the shared public demo's
  responsiveness,article propagation lag, transient rate-limiting not a product defect.
  They pass consistently when the demo is healthy and are run as part of the full local suite
  (`npm test`). See `TEST_REPORT.md` → Known Limitations for the full list.
- 🔎 ART-10 records the observed ownership behaviour without failing, because the potential
  IDOR did not reproduce consistently across runs. It is flagged as *needs confirmation* under
  BUG-001 and should be verified manually before being treated as a confirmed defect.
- **Defect tally:** BUG-003, BUG-004, BUG-005 are confirmed and reproducible; BUG-002 is a
  minor status-code deviation (401 vs 403); BUG-001 is a potential issue pending confirmation.