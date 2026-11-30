# Full React Project

A small messaging web application with a React client, an Express API, MongoDB storage and a WebSocket connection for live messages.

## What the app contains

- Account registration and sign-in.
- A user directory and public profile pages.
- Profile settings for name, email, page name, status and avatar.
- A chat list, message history, draft text and message/chat removal.
- Theme settings in the client.

## Main screens

| Route | Purpose |
| --- | --- |
| `/register` | Create an account. |
| `/log-in` | Sign in. |
| `/users` | Search and browse users. |
| `/home/:id` | View a public profile and start a chat. |
| `/mesager/:id` | Open the messaging screen. |
| `/settings` | Edit profile, avatar, password and theme. |

After sign-in, the client stores the session token in localForage and uses it for API requests and WebSocket authentication. REST routes derive the current account ID from the verified token. Chat data is stored in each user's MongoDB document.

## Architecture

```mermaid
flowchart LR
    Browser[React client<br/>localhost:3000]
    API[Express API and WebSocket<br/>localhost:5000]
    DB[(MongoDB)]

    Browser -->|HTTP with JWT| API
    Browser <-->|WebSocket with JWT registration| API
    API -->|Mongoose| DB
```

The client uses React Router and Redux. The server groups endpoints under `/reg/log`, `/home`, `/users`, `/user` and `/message`. MongoDB and JWT configuration comes from environment variables, with `server/.env.example` as a template.

## Run locally

1. Install dependencies from the repository root, `client/` and `server/`:

   ```sh
   npm install
   cd client && npm install
   cd ../server && npm install
   ```

2. Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` to a MongoDB database and replace `JWT_SECRET` with a private random value. `server/.env` is ignored by Git.

3. Start the server and client in separate terminals:

   ```sh
   cd server && npm start
   ```

   ```sh
   cd client && npm start
   ```

   The client is configured to proxy API requests to `http://localhost:5000` and opens at `http://localhost:3000`.

## Checks

Run the server tests from `server/`:

```sh
npm test
```

These tests cover token authentication, user data filtering, password change rejection and environment configuration. They do not require a live MongoDB instance. The React app has no dedicated test files yet.

## Current limits

- The WebSocket address is hardcoded to `ws://localhost:5000`, so deployment behind HTTPS needs a secure `wss://` address.
- The full application has not been verified from a clean install with a running MongoDB database.
- Chat history is embedded in user documents, which is simple for a small project but may become difficult to scale.

## Project layout

- `client/src/`: React screens, components, API calls and Redux state.
- `server/routes/`: Express endpoints.
- `server/models/`: Mongoose data models.
- `server/middleware/`: JWT authentication.
- `server/soket.js`: WebSocket message handling.
- `server/config/`: port defaults and environment variable mapping.
- `server/test/`: server-side automated checks.
