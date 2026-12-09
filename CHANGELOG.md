# Changelog

## 1.8.0 - 2026-12-09 - qa-api-tester advanced tests
- **Concurrency and race conditions:** parallel identical and mixed requests (default 10, max 50) on money, stock, booking, redeem-once and state-change endpoints; judged by reading state back, 3 runs each.
- **Multi-step workflows:** chained journeys with happy, mid-failure, out-of-order, repeat-final and other-user variants, saved as `scripts/api/workflows/`.
- **Schema-driven fuzzing:** Schemathesis via `uvx`/`pipx` (no global install), fixed seed, read-only unless writes are allowed; every failure replayed and minimised before logging.
- **Spec quality:** Spectral lint (advisory), live-vs-spec drift, and breaking-change diff against the previous spec; tested spec copied to `qa-output/<date>/contract/`.
- **Webhooks and gateway faults:** bad signature, replay, duplicate, out-of-order and late events; timeouts, 5xx and late success via a localhost mock gateway (`api.mock_gateway`). Never a real gateway.
- **CI-ready suite:** JUnit + HTML reports, a GitHub Actions template (staging/dev only, files created but never committed), Postman/Newman export.
- New `api` block in `qa-config.json`; `findings-api.json` gains `concurrency_targets`, `workflows`, `fuzz`, `contract_report`, `ci_artifacts` and new kinds.
- Advanced tests never run on live domains (production-mode table updated); qa-reporter's API sheet shows the new sections. User-Agent bumped to `QA-Agents/1.8`.
- New `demo/api-benchmark/` (VoltPay): 6 planted API defects and 5 traps with an answer key.

## 1.7.0 - 2026-12-09 - Requirements analysis Excel report
- qa-doc-analyst now delivers an Excel workbook as well as `requirements.json` and `requirements-analysis.md`: Summary (counts, per-module breakdown, top 10 gaps), Requirements (with coverage), Gaps & Ambiguities (Status dropdown, PO answer column), Test Cases (Actual result, Status dropdown, Bug ID, Remarks: ready for execution), Traceability Matrix (scenarios and related gaps) and an empty Bug Tracker with qa-reporter's 23 columns.
- New `scripts/build-analysis-xlsx.py` builds the workbook deterministically from `requirements.json`; app name and owner come from `--app`/`--owner` or `qa-config.json`. Warns on uncovered requirements and unknown requirement IDs.
- Gap schema gains a `module` field.

## 1.6.0 - 2026-11-29 - Live domains (production-passive mode)
- New **production-passive** mode for live domains: read-only, rate-limited checks with a kill switch and a request audit log. No active mode.
- `scripts/prod-gate.py` checks the target against the new `production` block in `qa-config.json` (mode, hosts, approved_by, approval_ref, expiry, contact, time windows) and refuses unknown or unapproved live hosts. The user must also confirm each run in the chat.
- New shared block `templates/shared/production-mode.md` in all 7 testers: the gate, limits, and what each agent may do on a live domain (the security tester gets headers, TLS, cookies, CORS/CSP, client-side secrets, exposed files, GET-only access matrix; no payloads, write probes, brute force or scanners).
- qa-reporter shows a Live-domain test box on the Summary sheet and never uploads the audit log.
- qa-lead, README (new "Testing live domains" section, updated golden rule) and SECURITY.md updated.

## 1.5.1 - 2026-11-29 - Review fixes
- qa-security-tester: removed `ownerId` from the API3 mass-assignment probe (it contradicted the "never send identity or link fields" rule).
- qa-security-tester: mass-assignment and update probes now run only when `qa-config.json` has `"allow_write_probes": true` (default false) on a non-production target; otherwise marked "Not tested".
- qa-reporter: Google Drive upload now asks for confirmation (path, account, file list) unless `"drive_auto_upload": true` or the user asked in the prompt.
- qa-reporter: checks the Bug Tracker has exactly the 23 columns before saving.
- The evidence and triage block shared by the 7 testers now lives once in `templates/shared/evidence-triage.md`. `scripts/sync-shared.py` copies it between `<!-- BEGIN/END SHARED -->` markers in each agent; `install.sh` runs it, and CI fails if a copy drifts.
- Evidence examples now use each agent's own ID prefix (A11Y-, API-, DES-, PERF-, RSP-, SEC-) instead of FUN-001.

## 1.5.0 - 2026-11-25 - Security tester upgrade
- qa-security-tester now covers **OWASP Top 10:2025** (adds A03 Software Supply Chain Failures and A10 Mishandling of Exceptional Conditions; SSRF moved into A01) and the **OWASP API Security Top 10 (2023)** incl. BOLA, mass assignment, excessive data exposure, rate limits and GraphQL.
- New **role/permission access matrix**: every route x role (anonymous, each role, other user's object) tested against expected permissions; output `access-matrix.json` / `.md`, violations become findings.
- New **secrets and client-side scan**: JS bundles, source maps, storage, cookies and API responses scanned for keys, tokens, internal URLs and PII (values masked, keys never used); component versions and CVEs (`npm audit` / `osv-scanner` only with approval).
- Every security finding gets a **CVSS 3.1 vector + score**; severity follows CVSS. `Confirmed/Possible` renamed to `exploit_status` and mapped onto the shared High/Medium/Low confidence.
- Safer probes: mass-assignment/update tests never send id or owner fields, touch only own/QA_SEC_ records, and restore them after. Source maps' `sourcesContent` is scanned for secrets.
- First validation run: 11/12 + 1 partial; gaps fixed (safer probes, source-map scan, severity limit).
- New **PDF security report** (`security-report.pdf`, A4, Playwright print): summary tiles, top risks, coverage, findings table, finding details with evidence, access matrix, secrets/components/housekeeping. Responsive layout: fluid tables with wrapping, minimum font sizes, landscape pages for wide tables, repeated headers, no clipped content (checked before and after printing). Excel Bug Tracker unchanged.
- qa-security-tester: a blocked tool call is never retried in another form; the agent stops that step and asks.
- Validation re-run: 12/12 planted vulnerabilities, 0/6 traps, no test data corrupted, PDF built by the agent (19 pages, 0 overflow).
- qa-reporter: SEC findings show CVSS, OWASP/API category and exploit status in QA comment2; access matrix linked on Summary.

## 1.4.0 - 2026-11-25 - Stronger evidence, Google Sheets copy
- Every finding now has: annotated screenshot (6 px red box, light red fill, caption banner), cropped **focus** image, clean screenshot, repro video, Playwright trace (local only) and masked console + network capture.
- qa-reporter: focus image as a 320 px thumbnail in Attachment with links to all evidence; console/network rendered as images; new **Evidence** sheet; "complete evidence x / y" on Summary.
- qa-reporter: optional automatic upload to Google Drive as a Google Sheet (`google_drive_folder` in qa-config.json); the local report is always built first. Traces and raw JSON are never uploaded.
- qa-bug-filer: attaches focus image, annotated screenshot, console/network image and video; never traces.

## 1.3.0 - 2026-11-25 - Score and Confidence columns
- Bug Tracker now has 23 columns: separate **Score** (e.g. `9/10`) and **Confidence** (e.g. `High (95%)`) columns right after Severity, colour-coded. QA comment1 now starts with `why_it_matters`.
- Continuing an older 21-column tracker inserts the two columns after Severity (old rows marked "Not scored").

## 1.2.0 - 2026-11-25 - Less noise, scored findings
- All 7 testers apply a relevance gate (environment/test-data/third-party/out-of-scope/no impact -> filtered out with reason) before reporting.
- Every finding gets a priority score 0-10 (Impact + Reach + Requirement + Critical area) and a confidence level (High/Medium/Low with %), plus `why_it_matters`.
- Routing: score >= 4 and confidence High/Medium -> Bug Tracker; score <= 3 -> Suggestions (similar items grouped); Low confidence -> Needs Verification.
- qa-reporter: Bug Tracker sorted by score, score/confidence at the start of QA comment1 (21-column format unchanged), new Needs Verification and Filtered Out sheets, score and confidence summary.
- qa-bug-filer: files only confirmed bugs, shows score and confidence in preview and tickets.
- Validated on the functional benchmark (11/11 planted issues found, 0 noise traps reported as bugs); tuned: data loss, security vulnerabilities and crashes earn full Requirement points; `filtered_out` lists only dropped items.

## 1.1.0 - 2026-11-24 - Security hardening
- Added a mandatory "Security guardrails" section to all 10 agents and the qa-lead skill: prompt-injection handling, target scoping, credential protection, no access to the user's accounts or machine secrets, no settings changes, approval for outward actions, no persistence or tunnels.
- `install.sh` now merges team security rules (`team-settings/settings.json`: deny + ask) into `~/.claude/settings.json`, with a backup, and restricts the file to the owner.
- Added `scripts/security-check.sh` and `.github/workflows/security.yml` (guardrail presence, secret patterns, personal paths, blocked terms, gitleaks full-history scan).
- Extended `.gitignore` for evidence, HAR, auth state, cookies and keys.
- Removed personal and client-specific values from README, templates and the reporter default.
- Added SECURITY.md (threat model, controls, residual risks, user responsibilities, incident process).
- Full git history scanned: no secrets found.
