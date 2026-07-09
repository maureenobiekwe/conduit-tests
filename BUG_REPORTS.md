# Bug Reports — Conduit (RealWorld) API

These are reproducible defects found on the live Conduit API (`https://realworld.show`) that fail against the official [RealWorld API Specification](https://netlify.app). 

*Note: Automated scenarios in this project back these findings. Flaky timing issues are documented separately in `TestReport.md`.*

## Summary Table

| Defect ID | Req ID | Title | Severity | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-001** | ART-10 | Non-owner article update is inconsistent (Potential IDOR) | High | P1 | Needs Confirmation |
| **BUG-002** | ART-11 | Non-owner DELETE returns 401 instead of 403 | Low | P3 | Open |
| **BUG-003** | AUTH-11 | Duplicate email registration is accepted | High | P1 | Open |
| **BUG-004** | AUTH-12 | Registration accepts valid emails at non-existent domains | Medium | P2 | Open |
| **BUG-005** | ART-16 | Global tag list omits tags from newly created articles | Low | P3 | Open |

---

## Detailed Bug Logs

### BUG-001: Non-owner article update is inconsistent (Potential IDOR)
*   **Requirement ID:** ART-10
*   **Endpoint / Method:** `PUT /articles/{slug}`
*   **Severity / Priority:** High (Unconfirmed) / P1
*   **The Problem:** A logged-in user could edit content they do not own, but the test behavior is inconsistent. One automated run passed the edit, while another rejected it. This requires manual testing to verify.
*   **Steps to Reproduce:**
    1. Register User A and create an article to get its `slug`.
    2. Register User B and get their auth token.
    3. Send a `PUT` request to the article's slug using User B's token.
*   **Actual Result:** Inconsistent. Sometimes the edit succeeds (`200 OK`), sometimes it is rejected (`4xx`). It is not reliably reproducible via automation due to shared demo server load.
*   **Expected Result:** `403 Forbidden` The server must consistently block anyone who is not the original author.
*   **Security Impact:** Potentially high if confirmed. If users can edit other people's text, it is a major data integrity violation. 
*   **Fix:** Manually test this endpoint using a tool like Postman. If the bug is real, update the backend to compare the logged-in user ID against the author ID before allowing any edits.

---

### BUG-002: Non-owner delete returns 401 instead of 403
*   **Requirement ID:** ART-11
*   **Endpoint / Method:** `DELETE /articles/{slug}`
*   **Severity / Priority:** Low / P3
*   **The Problem:** The API successfully blocks the deletion, but throws the wrong error code.
*   **Steps to Reproduce:**
    1. Register User A and create an article.
    2. Register User B, get their token, and send a `DELETE` request to User A's article.
*   **Actual Result:** `401 Unauthorized` is returned.
*   **Expected Result:** `403 Forbidden` per the API spec (since the user *is* logged in, just not allowed to delete this specific file).
*   **Security Impact:** None. The data is safely protected; only the status code numbers are wrong.
*   **Fix:** Return a `403` instead of a `401` when blocking unauthorized deletions.

---

### BUG-003: Duplicate email registration is accepted
*   **Requirement ID:** AUTH-11
*   **Endpoint / Method:** `POST /users`
*   **Severity / Priority:** High / P1
*   **The Problem:** The database is missing a uniqueness rule, allowing multiple accounts to share the exact same email address.
*   **Steps to Reproduce:**
    1. Register a user with email `test@example.com`.
    2. Send another `POST /users` request with the exact same email but a different username.
*   **Actual Result:** `201 Created` A second account is successfully made under the same email.
*   **Expected Result:** `422 Unprocessable Entity` with an "email already taken" error message.
*   **Security Impact:** Medium. This breaks account management safety rules and can lead to profile confusion or account takeover issues.
*   **Fix:** Add a unique index constraint on the `email` column at both the API and database levels.

---

### BUG-004: Registration accepts valid emails at non-existent domains
*   **Requirement ID:** AUTH-12
*   **Endpoint / Method:** `POST /users`
*   **Severity / Priority:** Medium / P2
*   **The Problem:** The backend doesn't check if an email domain actually exists before creating an active account.
*   **Steps to Reproduce:**
    1. Register an account using a fake, unresolvable domain (e.g., `qa@thisdomaindoesnotexist.invalid`).
*   **Actual Result:** `201 Created` The account is instantly active and can log in.
*   **Expected Result:** Reject the request or require email verification before letting the user log in.
*   **Security Impact:** Medium. Allows massive spam bot signups, fake metrics, and disposable account abuse.
*   **Fix:** Add DNS/MX record validation to the signup endpoint or add an email activation step.

---

### BUG-005: Global tag list omits newly used tags
*   **Requirement ID:** ART-16
*   **Endpoint / Method:** `GET /tags`
*   **Severity / Priority:** Low / P3
*   **The Problem:** New tags added to fresh articles fail to show up in the global tag database.
*   **Steps to Reproduce:**
    1. Create a brand-new article with a unique tag like `qa-automation`.
    2. Send a `GET` request to the `/tags` endpoint.
*   **Actual Result:** The `tags` array only displays old, pre-seeded tags; `qa-automation` is missing.
*   **Expected Result:** Any tag tied to a saved, live article should automatically show up in the global list.
*   **Security Impact:** None. This is a minor data sync bug that breaks content discovery on the website.
*   **Fix:** Fix the query or indexing task that populates the `/tags` endpoint database cache.

---

## Notes on Classification

*   **BUG-001** is a potential **Broken Object Level Authorization (BOLA/IDOR)** issue (OWASP API Top 10 #1). Because the public demo server is unstable under heavy load, it did not reproduce consistently during automated sweeps (1 out of 2 runs). Marking it as a confirmed "Critical" bug without manual verification would be inaccurate, so it is set to *Needs Confirmation*.
*   **BUG-002** is minor. The deletion security block works perfectly, meaning unauthorized users cannot delete data. The only mistake is that the server uses a `401` message instead of a `403` specification code.
*   **BUG-004** highlights a common issue across many public APIs: accepting emails from domains that cannot actually receive mail. This is documented here to check against the product team's actual business rules, since some platforms purposefully allow signup first and handle verification checks later.
*   All five issues are currently caught by automated scenarios that pass **because they match the live website's current behavior**. If the engineering team deploys updates to fix these endpoints according to the spec, these tests will purposely fail to verify if its a bug or not.