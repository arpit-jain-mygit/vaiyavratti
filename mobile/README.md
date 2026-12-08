# Vaiyavratti app (Android, iPhone and web)

One Expo (React Native) codebase for all three. It uses the API in `backend/`. It has all the screens of the Angular app in `frontend/`, which stays in the repo for now.

## Run it on your computer

1. Start the backend (first time: create the environment). It keeps data in memory only, and prints login codes in its window instead of emailing them.

   ```powershell
   cd backend
   python -m venv .venv
   .venv\Scripts\python -m pip install -r requirements-dev.txt
   .venv\Scripts\python -m scripts.dev_server
   ```

2. In a second window, start the app and open http://localhost:8081:

   ```powershell
   cd mobile
   npm ci
   npm run web
   ```

## Run it on your phone

1. Install **Expo Go** from the Play Store or App Store. Put the phone on the same Wi-Fi as the computer.
2. Start the backend with `--lan` added: `.venv\Scripts\python -m scripts.dev_server --lan`. Use this only on a network you trust. Windows may ask to allow Python through the firewall.
3. Run `npm start` in `mobile` and scan the QR code.

## Checks

`npm run typecheck`, `npm run lint` and `npm test`. The pull request checks run these and a web build.

## Release builds

Set `EXPO_PUBLIC_API_URL` to the API address before building. A release build without it cannot reach the API. The value is visible inside the app, so never put a secret in an `EXPO_PUBLIC_` variable.

Not decided yet: the Android package name and iPhone bundle ID. They cannot be changed after the first store release.

## Layout

- `src/app/` - screens. The file name is the address (Expo Router).
- `src/components/` - shared parts of screens.
- `src/api/` - calls to the backend.
- `src/session/` - sign-in. The token is in the phone's secure storage, or in localStorage on the web.
- `src/data/` - Hindi text lists. The sadhu list is temporary until the directory comes from the API.

## Not built yet

- The directory comes from a file in the app (`src/data/sadhus.ts`), not from the API. The trust has not confirmed its cities, contacts and phone numbers.
- Volunteer registrations are saved, but no screen lists them for admins.
