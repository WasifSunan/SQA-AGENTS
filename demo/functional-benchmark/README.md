# Functional tester benchmark

A one-page app (`app/`) with 11 planted bugs, used to check that **qa-functional-tester** finds bugs both inside and outside the PRD and makes QA suggestions.

- `PRD.md`: the requirements given to the agent (5 requirements).
- `ANSWER_KEY.md`: the planted issues. Never give this file to the agent.
- `results/`: output of the full-mode run on 2026-11-18 (findings JSON, screenshots, 26 Playwright regression specs).

## Result (2026-11-18)
| Area | Found |
|---|---|
| Bugs covered by the PRD | 4 / 4 |
| Bugs outside the PRD | 7 / 7 |
| Expected suggestions | 4 / 4 |

It ran 34 cases (15 from the PRD, 19 exploratory) and clicked 12 elements. It logged 10 defects (2 Critical) and 12 suggestions.

## Re-run
```bash
cd demo/functional-benchmark/app && python3 -m http.server 8765
```
Run qa-functional-tester in `full` mode against `http://localhost:8765/index.html` with `PRD.md`, then compare the results with `ANSWER_KEY.md`.
