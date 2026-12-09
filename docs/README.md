# DOCUMENTATION - ᴇɴ

Technical reference for the features of the web app and the API used by the mobile app.

## Structure

| Path                    | Content                                                        |
| ----------------------- | -------------------------------------------------------------- |
| `apps/web`              | Next.js app, Prisma schema, server actions and the mobile API  |
| `apps/web/src/_lib`     | Domain services shared by pages, server actions and API routes |
| `apps/web/e2e`          | Playwright tests                                               |
| `apps/mobile`           | Expo app with expo-router                                      |
| `packages/catalog`      | Model families, models and image paths                         |
| `packages/translations` | Every visible text, in `pt-BR` and `en-US`                     |
| `packages/validators`   | Zod schemas shared by web and mobile                           |

Business rules live in the services of `apps/web/src/_lib` (`appointments`, `dealerships`, `vehicles`, `events`, `auth`). Pages, server actions and API routes only call them, so the web and the mobile app follow the same rules.

## Environment variables

| Variable              | Description                                                 |
| --------------------- | ----------------------------------------------------------- |
| `DATABASE_URL`        | PostgreSQL connection                                       |
| `NEXT_PUBLIC_APP_URL` | Public URL, used in metadata and in the links sent by email |
| `AUTH_SECRET`         | Key that encrypts the 2FA secrets. Required in production   |

## Authentication

- Web sessions use an httpOnly cookie. The mobile app sends `Authorization: Bearer <token>`. Tokens are stored as SHA-256 hashes.
- **Email verification:** a link valid for 24 hours is sent after registration. It can be sent again from `/home/profile` once every 60 seconds. The link opens `/verify-email`, where the user confirms.
- **Two-step verification (TOTP):** enabled in `/home/profile` with any authenticator app (RFC 6238, 6 digits, 30 seconds). The secret is encrypted with AES-256-GCM. Activation returns 10 single-use recovery codes. A code cannot be used twice.
- With 2FA enabled, signing in creates a challenge valid for 10 minutes with up to 5 attempts. The web asks for the code in `/login/two-factor`.
- In development, emails are printed in the server log.

## Service appointments

- Available Monday to Friday, during the service hours of each dealership, in its own time zone.
- Bookings start 24 hours ahead and go up to 90 days ahead.
- Each time slot takes up to 2 appointments, and a customer cannot book the same time twice.
- Appointments can be cancelled up to 2 hours before the scheduled time.

## Mobile API

Base path: `/api/mobile`. Errors return `{ "error": { "formError"?, "fieldErrors"? } }` with translation keys. Routes marked with a lock require the Bearer token.

| Method | Route                             | Description                                                     |
| ------ | --------------------------------- | --------------------------------------------------------------- |
| POST   | `/auth/register`                  | Creates the account and returns the session                     |
| POST   | `/auth/login`                     | Returns the session or `{ twoFactorRequired, challengeToken }`  |
| POST   | `/auth/two-factor`                | `{ challengeToken, code }` completes a sign in with 2FA         |
| POST   | `/auth/forgot-password`           | Sends the password reset link                                   |
| GET    | `/auth/session` (lock)            | Current user                                                    |
| POST   | `/auth/logout` (lock)             | Ends the session                                                |
| POST   | `/auth/verify-email` (lock)       | Sends the verification email again                              |
| GET    | `/vehicles` (lock)                | Vehicles of the user                                            |
| GET    | `/vehicles/:id` (lock)            | Vehicle details                                                 |
| GET    | `/appointments` (lock)            | Appointments of the user                                        |
| POST   | `/appointments` (lock)            | `{ dealershipId, serviceType, date, time, vehicleId?, notes? }` |
| GET    | `/appointments/:id` (lock)        | Appointment details                                             |
| POST   | `/appointments/:id/cancel` (lock) | Cancels the appointment                                         |
| GET    | `/dealerships`                    | Filters: `q`, `lat` and `lng` (sorted by distance), `service=1` |
| GET    | `/dealerships/:id`                | Dealership details                                              |
| GET    | `/dealerships/:id/slots?date=`    | Available times of a day (`YYYY-MM-DD`) and the booking window  |
| GET    | `/events`                         | Upcoming events                                                 |
| GET    | `/events/:id`                     | Event details                                                   |

## Mobile notifications

The app schedules local reminders with `expo-notifications`: one day and two hours before each appointment, and seven days before the next service of each vehicle. The reminders are rebuilt every time the home screen loads and removed on sign out. Expo Go does not support remote push on Android, which is why only local notifications are used.

## Demo data

`npm run db:seed --workspace lamborghini-web` creates 8 dealerships, 4 events and the account `demo@lamborghini.dev` / `Lamborghini2026` with two vehicles. The seed can run more than once.

by caiothedev<br />
#docs
