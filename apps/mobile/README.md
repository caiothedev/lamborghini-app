# LAMBORGHINI APP - ᴇɴ

Expo (React Native) app with Expo Router. Screens live in `src/app`, and each file there becomes a route.

## Navigation

| Group     | Routes                     | Access                |
| --------- | -------------------------- | --------------------- |
| `(guest)` | `/`, `/login`, `/register` | Signed out users only |
| `(app)`   | `/home`                    | Signed in users only  |

The root layout uses `Stack.Protected`. While the stored session is being checked, a loading indicator is shown. After that, a route the user cannot access sends them back to the first available screen.

by caiothedev<br />
#lamborghini #app #cars
