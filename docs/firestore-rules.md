# Firestore Security Rules

> Documentation for the Firestore security rules in `firestore.rules`.

---

## Overview

All authorization is enforced through Firestore Security Rules. There is no custom backend — the client SDK talks directly to Firestore, and rules are the only security boundary.

### Access Control Overview

![Access Control Overview](./images/rules-access.png)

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
