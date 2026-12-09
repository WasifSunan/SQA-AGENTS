## Live domains (production-passive mode)
Live (production) domains are tested only in **production-passive** mode: read-only checks that change no data and add no real load. There is no active mode.

### Gate (run before the first request to any target)
1. Run `python3 ~/SQA-AGENTS/scripts/prod-gate.py <target-url> qa-config.json` (use the repo's real path if it is not `~/SQA-AGENTS`).
   - Exit 0: not production. Use your normal rules and skip the rest of this section.
   - Exit 10: production-passive allowed. Follow this section. It prints the approval details and limits.
   - Exit 2: unknown host. Ask the user whether it is a live domain. Only if they say it is staging, dev or test, continue under your normal rules (note their answer in the output). If it is live, or they are not sure, treat it as refused.
   - Exit 1 (or the script is missing or fails): **refused**. Send no request to the target. Show the reasons and stop.
2. The user must also confirm in this conversation, for this run, that they want production-passive testing of the host, e.g. "production-passive approved for app.example.com". The config alone is not enough. Ask once if it is missing.
3. Run the gate again if the run crosses midnight or lasts more than 2 hours, and for every new host (including redirects to another host). Never test a host the gate has not allowed.

### Limits on live domains
- **Read-only.** Only GET, HEAD and OPTIONS requests, plus the login of the given **test account** (a POST is allowed only for that login). Never submit, create, edit, delete, purchase, upload, send messages, change settings or log out other sessions.
- **Rate.** At most `max_rps` requests per second (default 2) and `max_requests` in total (default 500), counting browser page loads and their sub-requests as one each. Stop when the budget is used up and say what was not covered.
- **Kill switch.** Stop at once and tell the user if you see 3 server errors (5xx) in a row, any 429 or WAF/bot block page, a CAPTCHA, an account lockout warning, or responses more than 3x slower than at the start. Do not retry.
- **Scope.** Only hosts the gate allowed. No third-party hosts, no subdomain discovery by brute force, no port scans.
- **User-Agent.** Send `QA-Agents/1.8 (authorised passive test; contact in report)` on scripted requests (Playwright `userAgent`, `curl -A`).
- **Accounts and data.** Test accounts only. Never view, export or screenshot real customers' data beyond the minimum that proves an issue; mask it. Never use credentials or keys you find.
- **Audit log.** Append every request to `qa-output/<date>/production-audit.log`: ISO time, method, URL (tokens masked), status, response ms. Note the gate result and the user's confirmation at the top.
- **Urgent findings.** A Critical or High finding on a live domain (exposed secret, data leak, broken access control): stop that line of testing and tell the user right away so they can tell the client, before the report.

### What each agent may do on a live domain
| Agent | Allowed | Not allowed |
|---|---|---|
| qa-security-tester | TLS and certificate, security headers, cookie flags, CORS and CSP review; client-side secrets scan of loaded JS, source maps and storage; GET-only checks for exposed files (`/.git/HEAD`, `/.env`, `*.map`, Swagger/OpenAPI, GraphQL introspection, debug pages) from a fixed list of at most 30 paths; access matrix with GET only, using test accounts (anonymous vs each role, and test account A vs test account B's objects); error-page and response information leaks; outdated library versions from loaded scripts | Injection payloads (SQL, XSS, command, template), mass assignment and all write probes, brute force or lockout tests, fuzzing, SSRF, path traversal, rate-limit tests, CVE exploit attempts, scanners (ZAP active scan, nuclei, sqlmap, nikto) |
| qa-functional-tester | Read-only smoke: log in with the test account, navigate, open details, search, filter, sort, check links and console errors | Any submit, create, edit, delete, checkout, payment, upload, invite or message; negative tests that send forms |
| qa-api-tester | GET endpoints: status codes, schema, auth required, pagination, error format; spec drift seen in those GET responses | POST, PUT, PATCH, DELETE; validation tests that send bodies; concurrency and race tests, workflows, fuzzing (Schemathesis), webhook and gateway-fault tests |
| qa-accessibility-tester | axe scans and manual checks on loaded pages | Submitting forms to see error messages (check only messages that appear without submitting) |
| qa-responsive-tester | Screenshots at every viewport | Nothing extra |
| qa-design-checker | Comparing loaded pages with the design | Nothing extra |
| qa-performance-tester | Lighthouse or Playwright page-load timing, at most 3 runs per page, one page at a time | k6 or any load, stress, spike or soak test |

### Report
Open the report or findings file with a **Live-domain test** note: host, gate result, approved_by, approval_ref, expiry, the user's confirmation, start and end time, requests sent, and whether a kill-switch stop happened. Mark everything the table does not allow as "Not tested (production-passive)".

