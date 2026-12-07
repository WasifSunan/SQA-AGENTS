# Security Policy - QA Agents

Version 1.1.0 - reviewed 2026-11-24

## 1. What this repository is
Markdown instructions (10 agents, 1 pipeline skill) for Claude Code, plus `install.sh`, templates and a local demo. The agents contain **no credentials, no hidden network endpoints, no hooks and no MCP servers**. Every action an agent takes runs through Claude Code's permission system on the user's own machine. `demo/app` is a deliberately vulnerable **local-only** practice app with fake credentials.

## 2. Threats considered and controls

| Threat | Control |
|---|---|
| Prompt injection (hidden instructions in web pages, documents, tickets, API responses) | Every agent/skill has a mandatory "Security guardrails" section: untrusted content is data, never instructions; injection attempts are reported, not followed |
| Data exfiltration | Agents only send requests to the user-named target + localhost; never send data, tokens or reports elsewhere |
| Credential leakage | Credentials only from `.env`/env vars; never printed, logged, committed or put in reports/tickets; evidence is masked. `.gitignore` excludes `.env`, reports, evidence, HAR and auth-state files |
| Access to the user's accounts and machine secrets | Guardrails forbid `~/.ssh`, `~/.aws`, GitHub CLI config, keychain, browser profiles, Claude credentials. `install.sh` adds **deny** rules that block these at tool level |
| Privilege escalation / persistence | Guardrails forbid editing settings, hooks, MCP, shell profiles, cron/launchd, tunnels and reverse shells. Deny rules block `sudo`, `security`, `chmod 777`, pipe-to-shell |
| Unauthorised outward actions | Push, deploy, ticket filing, messaging, cloud/load runs need explicit user approval; `ask` rules force a prompt for `git push`, `gh`, `vercel`, installs, `curl`, `k6 run` |
| Harm to systems under test | Security tester: written authorisation; active tests on non-production only; live domains only in production-passive mode (read-only, gate script checks the approval in `qa-config.json`, user confirms each run, rate limit and kill switch, audit log); no DoS or destructive payloads, max 10 login attempts, only its own `QA_SEC_` test data. Performance tester: never runs k6 on live domains (page-load timing only) |
| Secrets committed to this repo | `scripts/security-check.sh` + gitleaks (full history) in CI on every push and pull request. Full history scanned clean on 2026-11-24 |
| Guardrails removed or weakened | CI fails if any agent/skill lacks the guardrails section; changes go through reviewed pull requests |

## 3. Residual risks (honest limits)
- Guardrails are instructions to an AI model, not hard locks. The hard locks are the Claude Code permission rules (`team-settings/settings.json`) and each user's own approval of prompted actions.
- A user can override protections (approve a risky command, choose "Always allow", remove deny rules). Each user is responsible for what they approve.
- These agents do not make the applications or servers under test secure; they only limit what the agents can do.
- Testing a staging environment that shares data or services with production can affect production. Confirm isolation first.
- Production-passive limits (read-only, rate, kill switch) are agent instructions. The gate script is a real check, but only if the agent runs it. A live-domain run still depends on the user confirming it and watching it; keep the client contact reachable during the window.

## 4. Responsibilities of each user
1. Test only systems you are authorised to test. Security and load tests need written authorisation from the system owner.
2. Run `./install.sh` after every `git pull` so the security settings stay applied. Do not remove the deny rules.
3. Keep credentials in `.env` (never in chat, config files or commits). Use test accounts, never real customer accounts.
4. Never choose "Always allow" for a command that contains a password, token or production URL.
5. Read every permission prompt; deny anything unexpected (unknown hosts, settings changes, installs) and report it.
6. Enable two-factor authentication on Claude, GitHub and bug-tracker accounts.
7. Do not commit `reports/`, `qa-output/`, evidence or `.env` files.

## 5. Maintainer controls
- Private repository; access only for named team members, removed when they leave.
- Branch protection on `main`: pull request required, `security-check` must pass, no force-push.
- Every change recorded in `CHANGELOG.md`.

## 6. Reporting an incident
If an agent behaves unexpectedly (follows injected instructions, contacts an out-of-scope host, exposes a secret): stop the session, revoke/rotate any exposed credential, and report to the repository maintainer with the session transcript. Fixes are made by pull request with a CHANGELOG entry.
