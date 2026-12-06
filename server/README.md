# Sahulat API

## Run locally

Set `MONGO_URI`, a 32+ character `JWT_SECRET`, and `ADMIN_INVITE_CODE` in `.env`.
Set the Cloudinary variables to enable provider document uploads.

```sh
npm install
npm run seed
npm run dev
```

`npm run seed` clears and recreates the Sahulat collections. Run it only when that reset
is intended. It prints the fake demo credentials and admin invite code.

All seed accounts use `SahulatDemo!2026`:

- Admin: `admin@sahulat.test`
- Customers: `customer1@sahulat.test`, `customer2@sahulat.test`
- Providers: `provider1@sahulat.test`, `provider2@sahulat.test`,
  `provider3@sahulat.test`

## API summary

Protected routes use `Authorization: Bearer <JWT>`. Admin routes require the admin role.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register customer or provider |
| POST | `/api/auth/register-admin` | Public + invite | Register admin |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Signed in | Current user |
| GET | `/api/services` | Public | List active services |
| POST | `/api/providers/apply` | Provider | Apply/upload documents |
| GET | `/api/providers/me` | Provider | Own profile and documents |
| GET | `/api/providers` | Public | Verified provider directory |
| GET | `/api/admin/providers` | Admin | List provider applications |
| PATCH | `/api/admin/providers/:id/verify` | Admin | Verify provider |
| PATCH | `/api/admin/providers/:id/reject` | Admin | Reject with reason |
| POST | `/api/bookings` | Customer | Request booking |
| GET | `/api/bookings` | Signed in | Role-scoped, paginated bookings |
| GET | `/api/bookings/:id` | Owner/provider/admin | Booking detail |
| PATCH | `/api/bookings/:id/status` | Owner/provider/admin | Transition booking |
| GET | `/api/bookings/:id/history` | Owner/provider/admin | Read-only status history |
| POST | `/api/bookings/:id/pay` | Booking customer | Idempotent wallet payment |
| GET | `/api/bookings/:id/receipt` | Customer/admin | Receipt and payment history |
| GET | `/api/wallet` | Signed in | Balance and recent transactions |
| GET | `/api/notifications` | Signed in | Notifications and unread count |
| PATCH | `/api/notifications/:id/read` | Signed in | Mark own notification read |
| PATCH | `/api/notifications/read-all` | Signed in | Mark own notifications read |
| GET | `/api/admin/stats` | Admin | Booking aggregates and totals |
| GET | `/api/admin/bookings` | Admin | Search/filter bookings |

Booking search date filters apply to `scheduledAt`. Provider area matching uses the
provider user's `area`; the current profile schema does not store multiple service areas.

Socket.IO authenticates with `auth: { token: "<JWT>" }`. Server events include
`booking:new`, `booking:statusChanged`, and `notification:new`.
