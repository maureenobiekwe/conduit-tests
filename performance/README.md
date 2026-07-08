# Performance testing (k6)

`load-test.js` is a small load test for the Conduit API, separate from the Playwright suite.
Playwright checks **correctness** (does it work); k6 checks **behaviour under load**
(how fast, how reliably, with several users at once).

## What it does

Runs a short ramp-up/hold/ramp-down load (5 virtual users, ~40 seconds total) against three
endpoints that mirror the same three journeys as the main suite:
1. `POST /api/users` — register (Authentication)
2. `GET /api/articles` — list articles (Content, read path)
3. `POST /api/articles` — create an article (Content, write path)

**Thresholds** (the test fails if these aren't met):
- 95% of requests complete in under 1000ms
- Fewer than 5% of requests fail

The load is deliberately small and short, this is a demo server other people use too, not a private load-testing target.

## Running it

1. Install k6 (one-time):
   - Windows: run `winget install k6 --source winget` in **PowerShell or Command Prompt**
     (not Git Bash `winget` isn't reliably available there). VS Code's integrated terminal
     defaults to PowerShell on Windows, so running it there works too. Close and reopen your
     terminal after installing so it picks up the new command.
   - Other platforms: see https://k6.io/docs/get-started/installation/
2. From the project root:
   ```
   k6 run performance/load-test.js
   ```
3. k6 prints a summary in the terminal, request counts, response times, and whether each
   threshold passed or failed.

## Latest results

Ran `k6 run performance/load-test.js` against the live demo, both thresholds passed:

| Metric | Result | Threshold |
|---|---|---|
| 95th percentile response time | 617.46ms | under 1000ms |
| Error rate | 0.00% | under 5% |
| Total requests | 246 | — |
| Full iterations (register → list → create) | 82 | — |
| Concurrent virtual users | up to 5 | — |
| Checks passed | 328 / 328 (100%) | — |

Full summary:
```
█ THRESHOLDS
  http_req_duration
  ✓ 'p(95)<1000' p(95)=617.46ms
  http_req_failed
  ✓ 'rate<0.05' rate=0.00%

█ TOTAL RESULTS
  checks_total.......: 328     8.13228/s
  checks_succeeded...: 100.00% 328 out of 328
  checks_failed......: 0.00%   0 out of 328
  ✓ register: successful status
  ✓ list articles: successful status
  ✓ list articles: has an articles array
  ✓ create article: successful status

  http_req_duration..............: avg=285.37ms min=184.39ms med=227.85ms max=1.49s p(90)=427.18ms p(95)=617.46ms
  http_req_failed................: 0.00%  0 out of 246
  http_reqs......................: 246    6.09921/s
  iterations.....................: 82     2.03307/s
  vus_max........................: 5      min=5        max=5
running (0m40.3s), 0/5 VUs, 82 complete and 0 interrupted iterations
```

The demo API handled light concurrent load with no errors and consistently fast response
times, comfortably within both thresholds.