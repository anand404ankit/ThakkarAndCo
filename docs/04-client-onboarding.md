# Client Onboarding

How a new client is added to the system, from first contact to being ready for ITR/GST work.

> **Status:** Built, except document uploads (step 3), which are next.
>
> **Setup:** in the Supabase SQL Editor, run [`20261201000000_create_clients.sql`](../supabase/migrations/20261201000000_create_clients.sql) and then [`20261202000000_clients_pan_optional_for_drafts.sql`](../supabase/migrations/20261202000000_clients_pan_optional_for_drafts.sql) (after the earlier migrations).

## Using it

| Page | URL | Who |
| --- | --- | --- |
| Client list, with search by name / PAN / GSTIN and a status filter | `/clients` | Everyone |
| Onboard a new client | `/clients/new` | Admin, Staff |
| Client details | `/clients/[id]` | Everyone |
| Edit a client / complete a draft | `/clients/[id]/edit` | Admin, Staff |

When adding a client there are two buttons:

- **Onboard client** — saves the client as **Active**. Every field marked `*` must be filled in; the button stays disabled until they are, and the form lists what's missing.
- **Save as draft** — only needs the **Basic details** section: client type, legal name, date of birth / incorporation, email and mobile. PAN and everything else can be added later via **Complete onboarding**.

Changing a client's status to **Active** on the edit page applies the same full checks.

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
| Mobile | Yes | 10-digit Indian mobile number (a +91 or 0 prefix is removed) |
| Address | Yes | Address, city, state (decides GST state code) and 6-digit PIN code |

### Tax identifiers

| Field | Required | Format check |
| --- | --- | --- |
| PAN | To onboard (optional for drafts) | `AAAAA9999A` — 5 letters, 4 digits, 1 letter. The 4th letter must match the client type: P Individual, H HUF, F Firm/LLP, C Company, T Trust |
| Aadhaar | Individuals only | 12 digits. Only the last 4 digits are stored |
| GSTIN | If GST-registered | 15 characters: 2-digit state code + PAN + entity number + `Z` + check digit. The app checks the check digit, that it contains the client's PAN, and that its state code matches the selected state |
| TAN | If applicable | `AAAA99999A` |

PAN (and GSTIN) must be unique, so the same client cannot be onboarded twice. A draft may have no PAN yet; an active client must have one (also enforced in the database).

### Documents

| Document | Required for |
| --- | --- |
| PAN card | All clients |
| Aadhaar card | Individuals |
| GST registration certificate | GST clients |
| Cancelled cheque / bank details | Refunds |
| Previous year's ITR | ITR clients, where available |

## Data model

**`clients`**

| Column | Type |
| --- | --- |
| `id` | `uuid` |
| `client_type` | `text` |
| `name` | `text` |
| `pan` | `text`, unique; nullable for drafts, required when active |
| `gstin` | `text`, nullable |
| `email`, `mobile` | `text` |
| `date_of_birth` | `date` — date of incorporation for non-individuals |
| `address_line`, `city`, `pincode` | `text` |
| `state_code` | `text` — GST state code, e.g. `36` Telangana |
| `aadhaar_last4`, `tan` | `text`, nullable |
| `notes` | `text` |
| `created_by` | `uuid` → `profiles.id` |
| `services` | `text[]` — `itr`, `gst` |
| `assigned_to` | `uuid` → `profiles.id` |
| `status` | `text` — `draft`, `active`, `inactive` |
| `created_at`, `updated_at` | `timestamptz` |

**`client_documents`** (planned, with document uploads)

| Column | Type |
| --- | --- |
| `id` | `uuid` |
| `client_id` | `uuid` → `clients.id` |
| `doc_type` | `text` |
| `storage_path` | `text` — path in the `client-documents` bucket |
| `uploaded_by` | `uuid` → `profiles.id` |
| `uploaded_at` | `timestamptz` |

## Access

- `admin` and `staff` can create and edit clients; only `admin` can delete (no delete button yet).
- `viewer` can see clients but not change them.
- These rules are enforced by Row Level Security in the database, as well as in the app.
- Documents live in a **private** bucket and are only viewable through short-lived signed URLs.

See [Authentication & Authorization](03-authentication-and-authorization.md) for roles.
