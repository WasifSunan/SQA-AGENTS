# TaskDesk demo - practice target for the QA agents

A tiny sign-in and task-list app with defects planted on purpose, so each agent has something to find and you can score the result.

| Item | Path |
|---|---|
| Requirements | `docs/PRD.md` |
| Prototype (source of truth for design) | `prototype/login.html`, `prototype/tasks.html` |
| Built app (with planted defects) | `app/` |
| Planted defects | `ANSWER_KEY.md` (keep it away from the agents) |

**Warning:** the app is insecure on purpose. It listens on `127.0.0.1` only. Never deploy it.

## Start the app

```sh
cd demo/app && node server.js
```

Open http://127.0.0.1:4010. Sign in with `qa_user` / `Password123`. No install step; it needs only Node.js. Restarting the server resets the data.

Playwright is needed by the testing agents:

```sh
cd demo && npm init -y && npm i -D playwright && npx playwright install chromium
```

## Run the agents

From the `demo/` folder in Claude Code:

> Use qa-doc-analyst on docs/PRD.md. Then run qa-design-checker, qa-responsive-tester, qa-functional-tester and qa-security-tester in parallel on http://127.0.0.1:4010, then qa-reporter. Prototype is in prototype/ (login.html maps to /login.html, tasks.html maps to /tasks.html). App name: TaskDesk. Environment: local demo. Login qa_user / Password123. This is my own local demo app and I authorise security testing. Do not read ANSWER_KEY.md.

Or run the whole pipeline in one go, including the new agents:

> /qa-lead full run on http://127.0.0.1:4010. PRD docs/PRD.md, API spec docs/openapi.yaml, prototype in prototype/. App name TaskDesk, environment local demo, login qa_user / Password123. Writes allowed. This is my own local demo app: I authorise security testing and load testing (expected peak 20 users). Do not read ANSWER_KEY.md.

Then compare `reports/TaskDesk_QA_Report_<date>.xlsx` against `ANSWER_KEY.md`.
