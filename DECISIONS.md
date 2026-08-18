# Engineering Decision Record (DECISIONS.md)

**Project**: Config-Driven Roofing Estimator & Owner Panel  
**Company**: Northline Roofing & Exteriors (Hyderabad, Telangana)  
**Author**: Candidate  

---

### 1. Technology Stack Rationale

- **Frontend (`React + Vite + Tailwind CSS`)**: React provides a declarative paradigm ideal for dynamic, stateful dynamic forms. Vite delivers sub-second HMR for developer velocity. Tailwind CSS ensures a modern, responsive visual hierarchy without bloated CSS bundles.
- **Backend (`Node.js + Express.js`)**: Lightweight, battle-tested REST API platform with quick JSON serialization and simple middleware composition.
- **Database (`MongoDB + Mongoose`)**: MongoDB's document model fits configuration schemas and variable customer answer maps naturally. Mongoose enforces document validation while supporting flexible schema evolution across configuration versions.

---

### 2. Configuration-Driven Architecture

In standard web applications, form fields and pricing multipliers are often hardcoded into React components. However, roofing business parameters (e.g. material rates, waste factors, height surcharges) change frequently due to supply chain fluctuations.

**Decision**:
- MongoDB is the single source of truth (`Config` collection).
- The public frontend calls `GET /api/config` upon initialization and renders whatever active questions are returned.
- If Dale updates Architectural Shingle from $5.90 to $7.00/sq ft, the change is saved in MongoDB, and the frontend automatically picks it up on the next estimate without any code redeployment or backend restarts.

---

### 3. Plain English Pricing Formula

The calculation engine follows a deterministic 5-step process:

1. **Base Material Cost**: Multiply the roof square footage by the chosen material's rate per sq ft, then add the waste allowance (10%).
   `Base Material = Area × Rate × 1.10`
2. **Tear-Off Labor Cost**: Multiply roof square footage by the layer tear-off rate ($0 for new build, $1.15 for 1 layer, $2.05 for 2+ layers).
   `Tear Off = Area × TearOffRate`
3. **Height & Pitch Surcharge**: Combine base material and tear-off costs, then apply pitch (slope) and story height multipliers.
   `Adjusted Subtotal = (Base Material + Tear Off) × PitchMultiplier × StoryMultiplier`
4. **Permit Fee**: Add a flat $350 permit fee to the subtotal to determine the **Mid Estimate**.
   `Mid Estimate = Adjusted Subtotal + $350`
5. **Estimate Range**: Apply a ±12% spread around the Mid Estimate and round both bounds to the nearest whole dollar.
   `Low = Mid × 0.88`, `High = Mid × 1.12`

---

### 4. Server-Side Calculation Rationale

Client-side calculation poses a critical risk: users could tamper with JavaScript execution or HTTP payloads to fabricate lower quotes.

**Decision**:
- The browser only submits raw user responses to `POST /api/estimate`.
- The backend fetches active rates directly from MongoDB and computes the price range server-side.
- The server stores the lead record before returning the calculated range to the client.

---

### 5. Authentication Approach

Admin authentication uses **JWT tokens** combined with HTTP-only cookies and Bearer headers.
- Unauthenticated access to `/admin` routes or `/api/admin/*` endpoints is strictly rejected with HTTP 401 Unauthorized.
- Passwords and JWT secrets are injected via process environment variables (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET`).

---

### 6. Configuration Versioning & Historical Leads

When Dale edits pricing parameters in the Owner Panel, the system creates a new `Config` document with `config_version = current_version + 1` and deactivates previous versions.

- Each lead record explicitly stores `config_version`.
- Historical leads retain their original configuration version so past estimates remain explainable even after pricing rules change.

---

### 7. Seed Data Handling & Legacy V1 Leads

The historical v1 lead in seed data contains legacy fields (`chimney_count`, `gutter_replace`) that do not exist in current v3 config.

**Decision**:
- The `Lead` schema uses Mongoose `Schema.Types.Mixed` for the `answers` dictionary.
- Legacy leads are stored without loss of historical data.
- The Owner Panel dynamically renders all key-value pairs present in `lead.answers`, allowing historical records to display smoothly alongside modern v3 submissions.

---

### 8. Out-of-Scope Rationale (24-Hour Assignment Scope)

To ensure a production-ready core deliverable within 24 hours, the following stretch items were deliberately deferred:
- Customer PDF estimate email generation.
- Full multi-tenant organization switching.
- Adding arbitrary new custom questions dynamically from UI without developer schema updates.

---

### 9. Engineering Questions for Dale (Business Owner)

1. Should customer quotes automatically trigger an email notification with a PDF attachment?
2. Are local sales taxes required in the online estimate or handled during on-site contracts?
3. Is the $350 permit fee fixed across all municipalities in the region, or does it vary by city ordinance?
4. Do estimates expire after 30 days due to material volatility?
5. Should Marcus be able to add brand-new custom question types (e.g. checkbox arrays) directly from the owner UI?

---

### 10. Next-Week Implementation Plan

With an additional week of development time, I would build:
- **Configuration Diff Viewer**: Visual side-by-side comparison between `config_version` iterations.
- **CSV / Excel Lead Export**: One-click export for bookkeeper reporting.
- **Automated Webhook Notifications**: Instant Slack/Email alerts whenever a high-value lead submits an estimate.
