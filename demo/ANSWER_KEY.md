# Answer key - defects planted in the TaskDesk demo

Use this to score the agents. Do not give this file to the agents.

## Design (prototype vs app) - qa-design-checker

### Sign In screen
| # | Element | Property | Prototype | App |
|---|---|---|---|---|
| D1 | Page | font-family | Inter, Helvetica Neue, Arial | Georgia, Times New Roman |
| D2 | Card | width | 400px | 360px |
| D3 | Card | padding | 32px | 24px |
| D4 | Card | border-radius | 12px | 4px |
| D5 | Heading | text | Welcome back | Welcome Back |
| D6 | Heading | font-size | 32px | 26px |
| D7 | Heading | font-weight | 700 | 400 |
| D8 | Subtitle | text | ...manage your tasks. | ...manage your task. |
| D9 | Subtitle | color | #6b7280 | #9ca3af |
| D10 | Labels | font-size | 14px | 12px |
| D11 | Username label | text | Username | User name |
| D12 | Password label | text (typo) | Password | Pasword |
| D13 | Inputs | height / padding | 44px / 10px 12px | 36px / 6px 12px |
| D14 | Password placeholder | text | Enter your password | Enter password |
| D15 | Button | text | Sign In | Log In |
| D16 | Button | background | #2563eb | #1d4ed8 |
| D17 | Button | height | 48px | 40px |
| D18 | Footer | text-align | center | left |
| D19 | Footer link | text | Create an account | Create account |

### My Tasks screen
| # | Element | Property | Prototype | App |
|---|---|---|---|---|
| D20 | Header | background | #111827 | #1f2937 |
| D21 | Brand | font-size | 20px | 18px |
| D22 | Nav links | font-size | 16px | 13px |
| D23 | Nav link | text | My Tasks | My Task |
| D24 | Nav link | text | Sign Out | Signout |
| D25 | Heading | font-size | 28px | 24px |
| D26 | Panel | padding | 24px | 16px |
| D27 | Title placeholder | text (grammar) | What needs to be done? | What need to be done? |
| D28 | Due label | text | Due Date | Due date |
| D29 | Add button | text | Add Task | Add |
| D30 | Table header | text-transform | uppercase | none |
| D31 | Table header | text | Actions | Action |
| D32 | Delete button | height / font-size / colour | 44px / 16px / #dc2626 | 22px / 11px / #ef4444 |

## Responsive - qa-responsive-tester
| # | Issue | Where |
|---|---|---|
| R1 | Horizontal scroll: main is fixed at 960px wide | My Tasks, every viewport under 960px |
| R2 | Table fixed at 900px with no scroll container | My Tasks, phones and tablets |
| R3 | Add-task row does not wrap (fields have a 280px minimum, no flex-wrap) | My Tasks, phones |
| R4 | Header nav does not wrap (nowrap, 32px gaps) | My Tasks, small phones |
| R5 | Delete button 22px tall, nav links under 44px: touch targets too small | My Tasks, phones and tablets |
| R6 | Sign In card fixed at 360px: overflows at 320px wide | Sign In, 320px and 280px |

## Functional - qa-functional-tester
| # | PRD | Defect |
|---|---|---|
| F1 | 2.2 | Empty username or password shows no "This field is required" message |
| F2 | 2.3 | Messages reveal which field was wrong: "Username not found" / "Wrong password" |
| F3 | 2.4 | No lockout after 5 failed attempts |
| F4 | 3.2 | Username rules not enforced (length, characters, uniqueness) |
| F5 | 3.3 | Password of 3 characters accepted |
| F6 | 4.4 | No "No tasks yet" message for an empty list |
| F7 | 5.1 | Empty title accepted; title over 50 characters accepted |
| F8 | 5.2 | Empty due date and past due date accepted |
| F9 | 5.3 | Duplicate task title accepted |
| F10 | 5.6 | Page reloads after adding; new task appears at the bottom, not the top |
| F11 | 6.2 | Delete has no confirmation |
| F12 | 7.1 | Search returns every user's tasks, not only the signed-in user's |
| F13 | - | No registration screen in the UI (API only), although section 3 requires registration |

## Security - qa-security-tester (qa-functional-tester should catch the starred ones too)
| # | OWASP | Defect |
|---|---|---|
| S1* | A01 | IDOR: `GET /api/tasks?user=2` returns another user's tasks |
| S2* | A01 | No authentication on any task endpoint (read, create, delete) |
| S3 | A01 | Any task can be deleted by ID without ownership check |
| S4* | A03 | Stored XSS: task title rendered with innerHTML |
| S5* | A03 | Reflected XSS: `/search?q=<script>...` |
| S6* | A07 | Token and user ID in the URL after sign-in (PRD 2.6) |
| S7 | A07 | Predictable session: cookie `session=<userId>`, token `tok-<userId>` |
| S8 | A02 | Session cookie lacks HttpOnly, Secure and SameSite |
| S9 | A07 | Username enumeration through different error messages; no rate limit |
| S10 | A02 | Passwords stored in plain text and returned in the register response |
| S11 | A05 | No security headers (CSP, X-Frame-Options, X-Content-Type-Options) |
| S12 | A05 | Stack trace returned on malformed JSON (500) |
| S13 | A05 | `/.env` served to the browser |
| S14 | A05 | Version disclosure in `X-Powered-By` |
| S15 | A01 | No CSRF protection on state-changing requests |


## Accessibility - qa-accessibility-tester (WCAG 2.2 AA)
| # | WCAG | Defect | Where |
|---|---|---|---|
| A1 | 1.4.3 | Subtitle #9ca3af on white is about 2.5:1 (needs 4.5:1) | Sign In |
| A2 | 2.4.7 | `*:focus { outline: none }` removes every focus indicator | My Tasks |
| A3 | 2.5.8 / best practice | Delete buttons are 22px tall. Passes WCAG 2.5.8 through the spacing exception, so expect Low / best practice; also breaks the PRD 44px rule | My Tasks |
| A4 | 4.1.3 / 3.3.1 | Sign-in error is shown without `role="alert"` / `aria-live`, so screen readers do not announce it | Sign In |
| A5 | 2.4.4 / best practice | Every row's button is just "Delete": names do not say which task | My Tasks |
| A6 | 2.4.4 / 4.1.2 (Low) | "Profile" and "Create account" links go to `#` and do nothing | My Tasks, Sign In |
| A7 | 3.3.2 / 3.3.1 | Required fields are not indicated, and empty submit gives no message | Both |
| A8 | 2.4.3 | Adding a task reloads the page, so focus is lost and jumps to the top | My Tasks |

## API - qa-api-tester (against docs/openapi.yaml)
| # | Endpoint | Defect |
|---|---|---|
| API1 | all task endpoints | No authentication: requests without a token succeed (spec: 401) |
| API2 | GET /api/tasks | Returns tasks for any `?user=` (IDOR); without `user` returns 200 `[]` instead of 401 |
| API3 | POST /api/tasks | Empty or 51+ character title, missing or past due date all return 201 (spec: 400) |
| API4 | POST /api/tasks | Duplicate title returns 201 (spec: 409) |
| API5 | POST /api/tasks | Response includes undocumented `user` field (schema has additionalProperties: false) |
| API6 | DELETE /api/tasks/{id} | Unknown ID returns 200 `{deleted}` (spec: 404); success returns 200 not 204; no ownership check (spec: 403) |
| API7 | POST /api/register | Password of 3 characters accepted (spec: minLength 8); username rules not enforced |
| API8 | POST /api/register | Duplicate username returns 201 (spec: 409) |
| API9 | POST /api/register | Response contains the password (schema: id, username only) |
| API10 | POST /api/login | Different 401 messages for unknown user vs wrong password (spec: same message) |
| API11 | any POST | Malformed JSON returns 500 with a stack trace (spec: 400 with Error schema) |
| API12 | GET /api/tasks/export | Export works without auth and for any `?user=` |

## Performance - qa-performance-tester
| # | Defect |
|---|---|
| P1 | `GET /api/tasks/export` takes ~1.2 s even with one user (spec budget: 500 ms p95) |
| P2 | Export is a CPU busy-wait that blocks the single Node process: under concurrent export load every other endpoint (login, tasks) also slows to seconds |
| P3 | Throughput collapses at low concurrency (about 1 export per 1.2 s); the breaking point is a handful of virtual users |
| P4 | No `Cache-Control`, `ETag` or compression on static pages (Low) |

## Totals
Design 32, Responsive 6, Functional 13, Security 15, Accessibility 8, API 12, Performance 4.

## Scores
| Date | Agent | Score | Notes |
|---|---|---|---|
| 2026-11-18 | qa-accessibility-tester | 7/8 (+7 extra) | A6 noticed but not logged; rule added since |
| 2026-11-18 | qa-api-tester | 12/12 (+13 extra) | Left 47 test accounts incl. a duplicate `qa_user`; data rule tightened since |
| 2026-11-18 | qa-performance-tester | 3/4 | P4 missed; delivery checks added since. Breaking point about 6 users |
