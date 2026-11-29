# Client Onboarding

How a new client is added to the system, from first contact to being ready for ITR/GST work.

> **Status:** Planned. The `/clients` page currently shows a placeholder.

## Onboarding steps

1. **Create the client record** — basic and contact details.
2. **Add tax identifiers** — PAN, and GSTIN if GST-registered.
3. **Upload KYC documents** — stored in a private Supabase Storage bucket.
4. **Select services** — ITR, GST, or both.
5. **Assign a staff member** responsible for the client.
6. **Mark as active** — the client now appears in ITR/GST workflows and can have tickets.

## Client information

### Basic details

| Field | Required | Notes |
| --- | --- | --- |
| Client type | Yes | Individual, HUF, Firm, LLP, Company, Trust |
| Name | Yes | Legal name as per PAN |
| Date of birth / incorporation | Yes | |
| Email | Yes | |
| Mobile | Yes | 10-digit Indian mobile number |
| Address | Yes | Including state (decides GST state code) |

### Tax identifiers

| Field | Required | Format check |
| --- | --- | --- |
| PAN | Yes | `AAAAA9999A` — 5 letters, 4 digits, 1 letter |
| Aadhaar | Individuals only | 12 digits. Store only the last 4 digits unless the full number is needed for filing |
| GSTIN | If GST-registered | 15 characters: 2-digit state code + PAN + entity number + `Z` + check digit |
| TAN | If applicable | `AAAA99999A` |

PAN must be unique, so the same client cannot be onboarded twice.

### Documents

| Document | Required for |
| --- | --- |
| PAN card | All clients |
| Aadhaar card | Individuals |
| GST registration certificate | GST clients |
| Cancelled cheque / bank details | Refunds |
| Previous year's ITR | ITR clients, where available |

## Data model (proposed)

**`clients`**

| Column | Type |
| --- | --- |
| `id` | `uuid` |
| `client_type` | `text` |
| `name` | `text` |
| `pan` | `text`, unique |
| `gstin` | `text`, nullable |
| `email`, `mobile` | `text` |
| `address`, `state` | `text` |
| `services` | `text[]` — `itr`, `gst` |
| `assigned_to` | `uuid` → `profiles.id` |
| `status` | `text` — `draft`, `active`, `inactive` |
| `created_at`, `updated_at` | `timestamptz` |

**`client_documents`**

| Column | Type |
| --- | --- |
| `id` | `uuid` |
| `client_id` | `uuid` → `clients.id` |
| `doc_type` | `text` |
| `storage_path` | `text` — path in the `client-documents` bucket |
| `uploaded_by` | `uuid` → `profiles.id` |
| `uploaded_at` | `timestamptz` |

## Access

- `admin` and `staff` can create and edit clients.
- `viewer` can see clients but not change them.
- Documents live in a **private** bucket and are only viewable through short-lived signed URLs.

See [Authentication & Authorization](03-authentication-and-authorization.md) for roles.
