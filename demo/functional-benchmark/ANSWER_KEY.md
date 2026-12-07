# Planted issues (hidden from agent)
## PRD-based
P1 Phone accepts 10 digits (REQ-3 says exactly 11)
P2 Whitespace-only name accepted (REQ-2)
P3 Delete removes wrong row when search filter active (index bug)
P4 Search is case-sensitive
## Beyond PRD (exploratory)
E1 Help link -> 404
E2 Privacy link href="#" (dead)
E3 Export CSV button does nothing
E4 Double-click Add -> duplicate rows
E5 HTML/script in name rendered via innerHTML (XSS)
E6 Footer "Contact" opens About page (label mismatch)
E7 Duplicate customers allowed
## Expected suggestions
S1 Phone input has no label (placeholder only)
S2 Delete has no confirmation
S3 No success message after add
S4 Data lost on reload (no persistence) / requirement gap
