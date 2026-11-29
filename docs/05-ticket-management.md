# Ticket Management

Tickets track every piece of work done for a client: a return to file, a notice to reply to, a document to collect, or a question to answer.

> **Status:** Planned. The `/tickets` page currently shows a placeholder.

## Ticket types

| Type | Example |
| --- | --- |
| ITR filing | File ITR-2 for AY 2026-27 |
| GST return | File GSTR-3B for October 2026 |
| Notice | Reply to a 143(1) intimation |
| Document request | Collect Form 16 from the client |
| Query | Client asks about advance tax |
| Other | Anything else |

## Lifecycle

```
Open → In progress → Waiting on client → Resolved → Closed
                ↑______________|
```

| Status | Meaning |
| --- | --- |
| Open | Created, not yet started |
| In progress | Someone is working on it |
| Waiting on client | Blocked on documents or information from the client |
| Resolved | Work done; awaiting final check |
| Closed | Complete. Reopening creates a new activity entry |

## Ticket fields

| Field | Required | Notes |
| --- | --- | --- |
| Title | Yes | Short summary |
| Client | Yes | Every ticket belongs to one client |
| Type | Yes | See above |
| Status | Yes | Defaults to Open |
| Priority | Yes | Low, Normal, High, Urgent |
| Assignee | No | Staff member responsible |
| Due date | No | For statutory deadlines, e.g. 31 July for non-audit ITRs |
| Period | No | Assessment year (ITR) or tax period (GST) |
| Description | No | |

## Activity

Each ticket keeps a timeline of:

- Comments from staff
- Status and assignee changes (recorded automatically)
- Attached files (stored in a private Supabase Storage bucket)

## Views

- **My tickets** — assigned to the signed-in user
- **All open** — filterable by client, type, assignee, priority
- **Due soon** — due within the next 7 days or overdue
- **Per client** — shown on the client's page

## Data model (proposed)

**`tickets`**: `id`, `client_id`, `title`, `description`, `type`, `status`, `priority`, `assignee_id`, `due_date`, `period`, `created_by`, `created_at`, `updated_at`, `closed_at`

**`ticket_activity`**: `id`, `ticket_id`, `actor_id`, `kind` (`comment`, `status_change`, `assignment`, `attachment`), `body`, `metadata` (`jsonb`), `created_at`

## Access

- `admin` and `staff` can create, update and comment on tickets.
- `viewer` can read tickets only.

See [Authentication & Authorization](03-authentication-and-authorization.md) and [Client Onboarding](04-client-onboarding.md).
