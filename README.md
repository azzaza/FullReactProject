# Full React Project

A web application with a React client and an Express server. The server uses MongoDB through Mongoose and includes routes for users, authentication and messages, as well as WebSocket code.

## Structure

- `client/`: React application. See its README for Create React App commands.
- `server/`: Express application, routes, models and configuration.
- Root `package.json`: scripts for starting the client and server together.

## Setup

Install dependencies in the root, client and server directories with `npm install`. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` to your MongoDB connection string and `JWT_SECRET` to a random secret. The server loads that file when it starts; environment variables already set take precedence. `server/.env` is ignored by Git. The default server port is configured in `server/config/default.json`.

The root `npm run dev` script starts the client and server; the client alone can be started with `npm run client`. Run `npm test` in `server/` to verify the environment variable mapping. Full application startup has not yet been verified on a clean installation.

The client has a proxy configured for `http://localhost:5000`. Check the server configuration and client proxy together if using a different port.
