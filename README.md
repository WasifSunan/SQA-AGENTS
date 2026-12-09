# QA Agents

Ten QA agents and a one-command pipeline (`/qa-lead`) for Claude Code. They read your PRD, test web and mobile apps, and give you an Excel report with bugs and screenshots.

## The agents

| Agent | What it does | Call it |
|---|---|---|
| ⭐ `/qa-lead` | Runs all the needed agents for you, then makes the report | `/qa-lead full run` |
| 📄 `qa-doc-analyst` | Reads the PRD/BRD, lists what to test, finds missing or unclear points; delivers an Excel test plan | `Use qa-doc-analyst on docs/PRD.pdf` |
| 🧪 `qa-functional-tester` | Tests every feature, button and link like a human, tries edge cases, suggests improvements. Web and mobile (APK). Modes: smoke / full / prd-only / retest | `Use qa-functional-tester` |
| 🔌 `qa-api-tester` | Tests the backend API from Swagger/OpenAPI or Postman: contract, auth, races, workflows, fuzzing, spec drift, webhooks; CI-ready suite | `Use qa-api-tester with docs/openapi.yaml` |
| ♿ `qa-accessibility-tester` | WCAG 2.2 AA: keyboard, screen readers, colours, text size | `Use qa-accessibility-tester` |
| 🎨 `qa-design-checker` | Compares the design with the real app: font, colour, size, spacing, spelling | `Use qa-design-checker, design file design/prototype.html` |
| 📱 `qa-responsive-tester` | Tests phones, tablets, laptops and big screens | `Use qa-responsive-tester` |
| 🔒 `qa-security-tester` | OWASP Top 10:2025 + API Top 10, role access matrix, secrets scan, CVSS scores. ⚠️ Staging only, with permission | `Use qa-security-tester. I am authorised to security-test this staging site.` |
| ⚡ `qa-performance-tester` | Speed under load with k6. ⚠️ Never load-tests live domains (page-load timing only) | `Use qa-performance-tester. Load testing allowed, expected 50 users.` |
| 📊 `qa-reporter` | Makes the Excel report (runs by itself with `/qa-lead`) | `Use qa-reporter, app name Acme Sales` |
| 🐞 `qa-bug-filer` | Sends bugs to Jira, Linear or Asana after showing you a list and getting your yes | `Use qa-bug-filer to file today's bugs to Jira project QA` |

More `/qa-lead` commands: `/qa-lead smoke test` (quick check) and `/qa-lead retest, previous report reports/<file>.xlsx` (retest fixed bugs).

## Requirements

- **macOS first.** The steps below are written for a Mac (Homebrew, Terminal).
- **Linux:** works. Install Node.js, git and Python with your package manager instead of `brew`, then follow the same steps.
- **Windows:** use WSL2 (Ubuntu) and follow the Linux route. For mobile testing, `adb` must be able to reach the phone or emulator from WSL.
- **Tools:** [Claude Code](https://docs.claude.com/en/docs/claude-code), Node.js 18+, Python 3, git. Optional: Maestro + Android platform tools (mobile), k6 (performance).

## Part 1: Install (only once)

1. **Open Terminal:** press Cmd + Space, type Terminal, and press Enter.
2. **Install the basic tools.** Run one line at a time:
   ```sh
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   brew install node git python
   npm install -g @anthropic-ai/claude-code
   npx playwright install
   pip3 install openpyxl
   ```
   If it asks for your Mac password, type it and press Enter. You won't see the letters as you type; that's normal.
3. **Download the agents:**
   ```sh
   git clone https://github.com/WasifSunan/SQA-AGENTS.git ~/SQA-AGENTS
   ```
4. **Install the agents:**
   ```sh
   cd ~/SQA-AGENTS && ./install.sh
   ```
   You should see lines like `linked qa-functional-tester.md` and `security settings applied`. The install also adds the security rules to your Claude settings (a backup of your old settings is kept). Read [SECURITY.md](SECURITY.md) once.
5. **Log in to Claude:** run `claude`, log in with your Claude account in the browser, then type `/exit`.

## Part 2: Test a web app (every time)

1. **Make a folder for the app.** Your report is saved here:
   ```sh
   mkdir -p ~/Projects/AppName && cd ~/Projects/AppName
   ```
2. **Start Claude:** `claude`
3. **Tell Claude about the project:**
   ```
   Project: Acme Sales App
   URL: https://staging.example.com
   PRD: drag the PRD file into this window
   Login: tester1 / Test@123
   Environment: staging
   Build: v2.3
   Writes allowed: yes
   ```
4. **Start testing:** `/qa-lead full run`
5. **Answer if it asks**, e.g. "Can I make a payment?" Type yes or no.
6. **Get your report:** `open reports`. The Excel report is there, with bugs and screenshots.

About logins: typing a test-account login in the chat is fine. For real or important accounts, use environment variables instead (see "Logins without typing them in chat").

## Part 3: Test a mobile app (APK)

**Setup (once):**
```sh
curl -Ls "https://get.maestro.mobile.dev" | bash
brew install android-platform-tools
```
On the phone, turn on USB debugging: Settings → About phone → tap Build number 7 times → go back → Developer options → USB debugging. Or use an emulator from Android Studio.

**Will it run automatically?** Almost. You do 3 small things first:

| You do | Claude does the rest by itself |
|---|---|
| 1. Connect the phone with a cable, or open the emulator<br>2. Unlock the phone and keep the screen on<br>3. Give Claude the APK and type `/qa-lead full run` | Installs the APK, opens the app, taps and tests everything, takes screenshots, makes the Excel report |

It will not start if no phone or emulator is connected, if the phone is locked, or if you only put the APK in a folder without telling Claude about it.

**Steps:**
1. Check the phone is ready: `adb devices` should list one device.
2. Open Claude in your project folder: `cd ~/Projects/AppName && claude`
3. Tell Claude about the app:
   ```
   Project: Acme Mobile
   APK: drag the APK file into this window
   PRD: drag the PRD file into this window
   Login: tester1 / Test@123
   Build: v2.3
   ```
4. Start testing: `/qa-lead full run`. Don't touch the phone while it runs.
5. Get your report: `open reports`

**New APK?** `/qa-lead retest, new APK ~/Downloads/app-v2.4.apk, previous report reports/<file>.xlsx`

| Agent | Works with APK? |
|---|---|
| qa-functional-tester | ✅ Yes, the main mobile tester |
| qa-doc-analyst, qa-reporter, qa-bug-filer | ✅ Yes |
| qa-api-tester | ✅ Yes, tests the app's backend |
| qa-performance-tester | ✅ Backend load only |
| qa-design-checker | ⚠️ Partly, with design screenshots |
| qa-security-tester | ⚠️ Backend API only |
| qa-accessibility-tester, qa-responsive-tester | ❌ Web only |

## Part 4: Updates, rules and problems

**Get updates:**
```sh
cd ~/SQA-AGENTS && git pull && ./install.sh
```
Updates only change the agent files. Your reports, memory and project files are not touched.
Then close Claude and open it again.

**Golden rules**
- ✅ Test staging or test sites. Live domains only in production-passive mode, with written client approval (see "Testing live domains").
- ✅ Use test accounts only; don't use real customer accounts.
- ✅ Check the Critical and High bugs yourself before sharing the report.
- ❌ Don't run security or load testing unless you are authorised.
- 🔒 Keep passwords in `.env`, never type them in chat. When Claude asks permission for a command containing a password, choose **Allow once**, never "Always allow".
- 🔒 If Claude asks to run something unexpected (unknown website, changing settings, installing software), choose **No**.
- 🔒 Never commit `reports/`, `qa-output/` or `.env` files.

**Problems?**
| Problem | Fix |
|---|---|
| `command not found: claude` | Do Part 1, step 2 again |
| Agents not showing | Close Claude and open it again |
| Phone not found (`adb devices` shows nothing) | Reconnect the cable, unlock the phone, tap Allow on the USB debugging popup |
| Report not made | Type `Use qa-reporter, app name <name>` |

**What's in the Excel report**
| Sheet | What it shows |
|---|---|
| Summary | Totals, pass rate, serious bugs, what wasn't tested |
| Test Cases | Every test with Pass/Fail and screenshot |
| Bug Tracker | Every confirmed bug with steps, a zoomed-in screenshot of the problem (red box + caption), a **Score** (0–10) and **Confidence** (High/Medium/Low %), highest score first |
| Evidence | For every bug: focus image, full annotated and clean screenshots, video, trace (local only) and console/network capture |
| Needs Verification | Possible bugs the agent is not sure about; check these yourself |
| Filtered Out | Items the agent dropped as irrelevant, with the reason |
| Suggestions | Improvement ideas (not bugs) |
| Element Coverage | Every button and link clicked, and its result |
| Trend | Comparison with earlier rounds |

Accessibility, API, Performance and Visual Changes sheets are added when those agents run.

**Google Sheets copy (optional)**

The Excel report is always saved on your Mac in `reports/`. To also get it as a Google Sheet automatically:
1. In Claude, type `/mcp`, choose **claude.ai Google Drive** and sign in (once).
2. In your project's `qa-config.json`, set `"google_drive_folder": "QA Reports"` (any folder name).

After each report, the agent uploads it to `QA Reports/<App>/<date>/` in your Drive as a Google Sheet, with screenshots and videos in a private `evidence/` folder. Traces and raw network files are never uploaded. The reporter shows the folder and file list and asks before uploading; set `"drive_auto_upload": true` to skip that question. Leave `google_drive_folder` empty to turn uploads off.

**How bugs are scored**

Every bug gets a **Score** out of 10 (how much it matters) and a **Confidence** (how sure the agent is that it's a real bug).

| Score part | Points |
|---|---|
| Impact | 4 = data loss, wrong money/stock, security hole, crash, blocked core flow · 3 = core feature wrong · 2 = partly wrong or has a workaround · 1 = cosmetic |
| Reach | 3 = all users or a core flow · 2 = a common page or role · 1 = rare edge case |
| Requirement | 2 = breaks the PRD/a standard, or causes data loss, a security hole or a crash · 1 = breaks a normal user expectation · 0 = preference |
| Critical area | +1 for payments, stock, login or personal data (or `critical_modules` in qa-config.json) |

| Confidence | Meaning |
|---|---|
| High (80–100%) | Happened 3/3 times, has screenshot/API proof, expected behaviour is written in the PRD |
| Medium (50–79%) | Happened 2/3 times, or expected behaviour is assumed |
| Low (under 50%) | Seen once or unclear → goes to **Needs Verification**, not the Bug Tracker |

Score 4+ with High/Medium confidence → **Bug Tracker**. Score 0–3 → **Suggestions** (similar items merged). Environment, test-data, third-party or out-of-scope items → **Filtered Out** with a reason. Scores are the agent's estimate: always check Critical and High bugs yourself.

---

## For advanced users

### Where results go
```
qa-output/<date>/   requirements.json, findings-*.json, evidence/, scripts/
reports/            <AppName>_QA_Report_<date>.xlsx, evidence/
```

### Project settings (optional)
Copy `templates/qa-config.json` to the project folder and fill it in once: app name, allowed environments, roles (environment variable names, never passwords), timezone, currency, critical modules, severity rules, browsers, WCAG level, performance targets and bug tracker. What you type in the chat overrides it.

### Logins without typing them in chat
For real or sensitive accounts, set them in Terminal before starting Claude:
```sh
export QA_USER=tester1 QA_PASS='secret'
claude
```
The agents read `QA_USER`, `QA_PASS` and `QA_<ROLE>_USER` / `QA_<ROLE>_PASS` automatically.

### Regression in CI
`templates/github/qa-regression.yml` re-runs the saved Playwright scripts on every push and pull request in Chromium, Firefox and WebKit. Copy it to `.github/workflows/` in the app's repo and follow the comments at the top.

### Testing live domains (production-passive mode)
The agents can run **read-only** checks on a live domain: security headers, TLS, cookies, exposed files, client-side secrets, GET-only access checks with test accounts, read-only smoke, accessibility, layout and page-load timing. They never submit forms, change data, send attack payloads or load-test a live site.

Before the first run on a live domain:
1. Get **written approval** from the client (email or contract) naming the hosts and dates.
2. Ask the client for **test accounts on production** (one per role, two for access checks).
3. Tell the client's operations or security contact the time window and the User-Agent `QA-Agents/1.6`, so they recognise the traffic.
4. Fill in the `production` block in the project's `qa-config.json`: set `mode` to `"passive"` and fill in `hosts`, `approved_by`, `approval_ref` (e.g. the email date or SOW number), `expires`, `contact` and, if agreed, `windows` (times use `timezone`).
5. Check it: `python3 ~/SQA-AGENTS/scripts/prod-gate.py https://app.client.com qa-config.json`. You should see `ALLOWED production-passive`.
6. In the chat, confirm each run, e.g. `Use qa-security-tester on https://app.client.com. production-passive approved for app.client.com.`

Each agent runs the same check first and refuses if the host is not listed, the approval has expired, a field is empty or it is outside the window. Requests are limited (2 per second, 500 per run by default). The agent stops itself on errors, rate limits or WAF blocks, and logs every request to `qa-output/<date>/production-audit.log`. Critical findings are reported to you straight away so you can tell the client. When the engagement ends, set `mode` back to `"off"`.

### Editing agents: shared blocks
The evidence and triage rules (`templates/shared/evidence-triage.md`) and the live-domain rules (`templates/shared/production-mode.md`) used by all 7 testers live once in `templates/shared/`. In each agent, the text between `<!-- BEGIN SHARED: evidence-triage prefix=XXX -->` and `<!-- END SHARED -->` is generated, so don't edit it there.
To change a shared rule: edit the template, run `python3 scripts/sync-shared.py`, and commit the template and the updated agents together. `{{PREFIX}}` becomes each agent's finding ID prefix (SEC, A11Y, ...). CI fails if an agent's copy differs from the template.

### Extra tools
- k6 for performance testing: `brew install k6`
- Optional skills in `~/.claude/skills/` (the agents work without them): `playwright-e2e`, `playwright-mobile-web`, `responsive-layout-breaker`, `screenshot-baseline-generator`, `maestro-qa`, `owasp-security`, `qa-report`, `bug-report`.

### Demo and benchmarks
- `demo/`: TaskDesk practice app with a PRD, OpenAPI spec, prototype and planted bugs for every agent, plus an answer key and score history. See `demo/README.md`.
- `demo/functional-benchmark/`: one-page app with 11 planted bugs for the functional tester (scored 11/11 on 2026-11-18; re-validated with scoring on 2026-11-25: 11/11 found, 0 noise traps reported as bugs).

## License

MIT, see [LICENSE](LICENSE). Contributions and issues welcome.
