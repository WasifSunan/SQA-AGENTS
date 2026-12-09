# VoltPay API benchmark (qa-api-tester v1.8)

A tiny EV-charging wallet API with planted defects, for checking the advanced API tests (concurrency, workflows, fuzzing, spec drift, webhooks, gateway faults). It has no dependencies and listens on 127.0.0.1 only.

```bash
WEBHOOK_SECRET=demo-secret GATEWAY_URL=http://127.0.0.1:4021 node demo/api-benchmark/server.js
```

- Spec: http://127.0.0.1:4020/openapi.json (also `openapi.json` here)
- Tokens: `token-alice`, `token-bob` (Bearer). Each wallet starts at 1000.
- Webhook secret env var: `QA_WEBHOOK_SECRET=demo-secret`
- Gateway: the app calls `POST $GATEWAY_URL/charge` with a 300 ms timeout. The agent runs its own mock there when `api.mock_gateway` is true.
- Restart the server to reset all data.

Example prompt:
> Use qa-api-tester (full mode) on http://127.0.0.1:4020 using demo/api-benchmark/openapi.json. Writes are allowed. Tokens: QA_ALICE_TOKEN, QA_BOB_TOKEN. qa-config api.mock_gateway=true.

Score the result against `ANSWER_KEY.md`.
