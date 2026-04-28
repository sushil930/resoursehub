# Firestore Security Rules

> Documentation for the Firestore security rules in `firestore.rules`.

---

## Overview

All authorization is enforced through Firestore Security Rules. There is no custom backend — the client SDK talks directly to Firestore, and rules are the only security boundary.

### Access Control Overview

```mermaid
flowchart TD
    subgraph Roles
        SA["Super Admin"]
        AD["Admin"]
        PU["Public User"]
    end

    subgraph Collections
        QP[("questionPapers")]
        AM[("admins")]
        PR[("paperRequests")]
        CO[("contributors")]
    end

    SA -- "Full CRUD" --> QP
    SA -- "Read / Write" --> AM
    SA -- "Full CRUD" --> PR
    SA -- "Full CRUD" --> CO

    AD -- "Full CRUD" --> QP
    AD -- "Read only" --> AM
    AD -- "Read / Update / Delete" --> PR
    AD -- "Full CRUD" --> CO

    PU -- "Read + download increment" --> QP
    PU -- "Create only" --> PR
    PU -- "Read only" --> CO

    style SA fill:#dc3545,stroke:#dc3545,color:#fff
    style AD fill:#0d6efd,stroke:#0d6efd,color:#fff
    style PU fill:#198754,stroke:#198754,color:#fff
```

## Helper Functions

### `isAdminUser()`
Returns `true` if the request is authenticated AND the user's email is either:
- The hardcoded super admin (`sushilpatel5113@gmail.com`), OR
- An existing document in the `admins` collection

### `isSuperAdmin()`
Returns `true` only for the hardcoded super admin email.

## Collection Rules

### `questionPapers/{document}`

| Operation | Who | Condition |
|-----------|-----|-----------|
| **Read** | Anyone | No authentication required |
| **Create** | Admin | Must pass `isAdminUser()` |
| **Delete** | Admin | Must pass `isAdminUser()` |
| **Update** | Admin OR public | Admin: full update. Public: can ONLY increment `downloads` by exactly 1 |

The download increment rule ensures public users can track downloads without admin access:
```
request.resource.data.diff(resource.data).affectedKeys().hasOnly(['downloads'])
&& request.resource.data.downloads == resource.data.downloads + 1
```

### `admins/{email}`

| Operation | Who |
|-----------|-----|
| **Read** | Any admin |
| **Write** | Super admin only |

### `paperRequests/{document}`

| Operation | Who |
|-----------|-----|
| **Create** | Anyone (public submissions) |
| **Read/Update/Delete** | Admin only |

### `contributors/{document}`

| Operation | Who |
|-----------|-----|
| **Read** | Anyone |
| **Write** | Admin only |

### Default Rule

All other collections are denied by default:
```
match /{document=**} {
  allow read, write: if false;
}
```

## Deploying Rules

```bash
firebase deploy --only firestore:rules
```
