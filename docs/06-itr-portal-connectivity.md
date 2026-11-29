# ITR Portal Connectivity

How the app will exchange data with the Income Tax Department's e-filing portal (incometax.gov.in).

> **Status:** Research. The `/itr` page currently shows a placeholder. Nothing here is built yet, and the approach needs to be confirmed before work starts.

## Goals

1. Track the filing status of each client's return without logging in to the portal manually.
2. Pull pre-filled data (Form 26AS, AIS/TIS, prefill JSON) to speed up preparation.
3. Upload prepared returns and record acknowledgement numbers.

## Options

| Option | How it works | Pros | Cons |
| --- | --- | --- | --- |
| **A. Manual upload/download** | Staff download prefill JSON and 26AS/AIS from the portal and upload them to the app; the prepared ITR JSON is downloaded from the app and uploaded on the portal | No approvals needed; can be built now | Manual steps for every client |
| **B. ERI API** | Register as an **e-Return Intermediary (ERI)** with the Income Tax Department and use its official APIs | Official, supported; can file and fetch on the client's behalf with their consent | Registration and approval process; technical and security requirements; client consent via OTP is needed per action |
| **C. Third-party provider** | Use an approved ERI / GSP-style provider that exposes the APIs | Faster than registering ourselves | Ongoing cost; client data shared with the provider |

Browser automation of the portal (logging in with client credentials and scraping pages) is **not recommended**: it is fragile, may breach the portal's terms of use, and requires storing client passwords.

**Suggested path:** start with **Option A**, so the ITR workflow is usable early, and evaluate **B or C** in parallel.

## Phase 1 — Manual flow (Option A)

1. Staff create an ITR ticket for the client and assessment year.
2. Staff upload the prefill JSON, 26AS and AIS to the ticket.
3. The app parses the files and shows a summary: income heads, TDS and tax already paid.
4. Staff prepare the return outside the app (for now) and upload the final ITR JSON.
5. After filing on the portal, staff record the **acknowledgement number** and filing date.
6. The return status is tracked manually: Filed → e-Verified → Processed → Refund issued / Demand raised.

## Phase 2 — Direct connectivity (Option B or C)

- Client consent captured through the portal's OTP flow
- Automatic fetch of prefill data, 26AS and AIS
- Filing status and refund status refreshed on a schedule
- Return upload and e-verification initiated from the app

## Data model (proposed)

**`itr_filings`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | |
| `client_id` | `uuid` | → `clients.id` |
| `ticket_id` | `uuid` | → `tickets.id`, nullable |
| `assessment_year` | `text` | e.g. `2026-27` |
| `itr_form` | `text` | ITR-1 to ITR-7 |
| `status` | `text` | `preparing`, `filed`, `e_verified`, `processed`, `refund_issued`, `demand_raised` |
| `ack_number` | `text` | Acknowledgement number from the portal |
| `filed_on` | `date` | |
| `refund_amount` / `demand_amount` | `numeric` | |

## Security

- **Never store clients' portal passwords.**
- Uploaded tax documents go in a private storage bucket with access limited by role.
- If Option B or C is chosen, API credentials must be kept as server-only environment variables (not prefixed `NEXT_PUBLIC_`).

## Open questions

- Will the firm register as an ERI itself, or use a provider?
- Should return preparation (computing tax) happen in the app, or stay in existing tax software?
- How long must downloaded tax documents be retained?
