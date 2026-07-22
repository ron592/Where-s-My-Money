# Backend contract (FastAPI)

The frontend talks to the backend only through `src/services/api.js`. Implement
these endpoints and set `VITE_DATA_SOURCE=api` to go live. All bodies are JSON;
all money is in ILS (integer or float).

## Endpoints

### `GET /api/profile`
Returns the user profile.
```json
{
  "id": "string",
  "displayName": "string",
  "taxYearActive": 2026,
  "businessType": "patur | murshe",
  "creditPoints": 2.75,
  "maritalStatus": "single | married",
  "defaultScenario": "conservative | expected | optimistic",
  "onboardingComplete": true,
  "privacy": { "localOnly": true, "cloudBackup": false, "biometricLock": false },
  "ui": { "dashboardVariant": "1a | 1b | 1c" }
}
```

### `PUT /api/profile`
Body: the profile object above. Returns the saved profile.

### `GET /api/tax-years/{year}`
Returns the year data.
```json
{
  "year": 2026,
  "status": "open | closed",
  "currentMonthIndex": 6,
  "meta": { "projectedAdvances": 7500 },
  "months": [
    {
      "month": 0,
      "income": [
        { "amount": 12000, "category": "self", "received": true, "date": "2026-01-10",
          "taxDeductedAtSource": false, "taxDeductedAmount": 0 }
      ],
      "expenses": [{ "amount": 2000, "category": "general", "received": true, "recognizedPercent": 100 }],
      "payments": [{ "amount": 1500, "type": "taxAdvance", "paidDate": "2026-01-15" }],
      "reserveDuty": [
        { "amount": 4000, "days": 10, "employmentStatus": "self",
          "paidBy": "bituachLeumi | employer", "isEstimate": true,
          "includedInBusinessRecords": false, "linkedIncomeItemId": null }
      ]
    }
  ]
}
```

### `PUT /api/tax-years/{year}`
Body: the year-data object. Returns it saved.

### `POST /api/tax-years/{year}/income`
Body: a single income item. Returns the created item (with server `id`).

### `GET /api/rule-packs/{year}`
Returns the dated, versioned rule pack. Shape mirrors
`src/config/rulePacks/IL-2026.json`. The backend is the source of truth for
**verified** packs.

### `POST /api/calculate`
Optional server-side calculation (keeps client & server in agreement).
```json
// request
{ "yearData": { ... }, "profile": { ... }, "scenario": "expected", "overrides": { "extraIncome": 0 } }
// response  → the CalculationResult (see engine/index.js return shape)
{ "annualGross": 149000, "taxableProfit": 123000, "incomeTax": 0, "niHealthTotal": 0,
  "totalLiability": 0, "expectedBalance": 0, "monthlyReserve": 0,
  "confidence": 0.6, "confidenceLabel": "בינונית",
  "estimateRange": { "low": 0, "high": 0 }, "statusColor": "amber", "trace": [] }
```

## Errors

Return standard HTTP status codes with:
```json
{ "detail": "human-readable message (Hebrew ok)" }
```
The client surfaces `detail` in the error state.

## Auth (future)

Endpoints are unauthenticated in the stub. For production add a bearer token in
`services/api.js` (`Authorization` header) and validate server-side. Per the
privacy principle, the backend is **opt-in** — the app fully works local-only.
