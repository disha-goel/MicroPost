# microText Frontend

React + Vite + TypeScript app for microText.

## Development
- Start backend on http://localhost:4000
- Dev server:

```sh
npm run dev
```

Vite dev proxy forwards `/api` to `http://localhost:4000`.

## Neon Auth (required for gated pages)
Create `frontend/.env.local` with values from your Neon Auth application:

```
VITE_NEON_ISSUER="https://auth.neon.tech/"
VITE_NEON_CLIENT_ID="<your-client-id>"
VITE_REDIRECT_URI="http://localhost:5173/auth/callback"
VITE_NEON_SCOPE="openid profile email offline_access"
VITE_NEON_AUDIENCE="microtext-backend"
```

Restart the dev server after changing env.

## Build
```sh
npm run build
```

## Pages
- Home: list messages with like/dislike
- New: create a message
