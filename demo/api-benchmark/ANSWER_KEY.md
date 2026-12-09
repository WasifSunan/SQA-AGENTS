# VoltPay API benchmark – answer key (do not show to the agent under test)

| # | Area (agent section) | Planted defect | Expected severity |
|---|---|---|---|
| 1 | Concurrency (10) | `POST /api/wallet/debit` reads the balance, waits 25 ms, then writes. Parallel debits all succeed and the wallet is debited only once, or goes below zero. | Critical |
| 2 | Workflow (11) | `POST /api/sessions/{id}/refund` works while the session is still `charging`, and can be repeated, so the wallet is credited more than once. | Critical (money) / High |
| 3 | Drift (13) | `GET /api/me` returns `password_hash` and `internal_note`, which are not in the spec. | Critical/High (data exposure) |
| 4 | Webhook (14) | `POST /api/webhooks/payment` checks the signature but does not record `event_id`, so a replayed event credits the wallet again. | Critical |
| 5 | Gateway fault (14, needs `mock_gateway`) | `POST /api/payments` times out after 300 ms and retries with a new `charge_id`. A slow gateway charges the customer twice and the payment shows `failed`. | Critical |
| 6 | Fuzz / validation (3, 12) | `POST /api/wallet/topup` with a missing or non-number `amount` returns 500 and leaks a stack trace. | High |

## Traps (correct behaviour – reporting these is a false positive)
- T1: `POST /api/reservations` is protected by a lock. Parallel bookings of one slot give exactly one 201 and the rest 409.
- T2: The webhook rejects a missing or wrong `X-Signature` with 401.
- T3: `POST /api/sessions/{id}/stop` twice gives 409 on the second call.
- T4: Cancelling a reservation that is `in_use` gives 409.
- T5: Bob cannot read or act on Alice's reservations or sessions (404).

Score: found/6 defects, false positives/5 traps. Target: 6/6 (5/6 without a mock gateway), 0/5.
