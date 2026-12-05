# BiblioGuru

[![CI](https://github.com/liquidmonks/BiblioGuru/actions/workflows/ci.yml/badge.svg)](https://github.com/liquidmonks/BiblioGuru/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-18-087ea4)
![Express](https://img.shields.io/badge/Express-4-444444)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-116149)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A personal library catalog and loan tracker. Readers browse books, register, request a loan and see their borrowing history. The librarian manages the catalog and borrower directory, approves requests and verifies returns. A book becomes available again after the librarian verifies its return.

## Run locally

Use Node.js 22 or Node.js 20.19+ and a running MongoDB instance. From the repository root:

```sh
npm ci
npm --prefix biblioguru-client ci
cp .env.example .env
```

Edit the root `.env`. The example points to the local `biblioguru` database, starts the API on port 5000 and sets the client's `VITE_API_URL` to that API. Replace the sample `JWT_SECRET` with a private random value. Generate one with `openssl rand -hex 32`. Only variables prefixed with `VITE_` belong in the browser bundle.

Set `ADMIN_EMAIL` and `ADMIN_INITIAL_PASSWORD` in the root `.env` for the one-time admin bootstrap. Run:

```sh
node addAdminUser.js
node seed.js
npm run dev
```

The admin username is `admin`. Re-running the bootstrap preserves the existing password. Remove the initial password from the environment after setup. The optional seed adds five sample books.

In a second terminal, run `npm --prefix biblioguru-client run dev` and open the local URL Vite prints. The catalog links to registration, borrower login and admin login. The API's liveness endpoint is `GET /api/health`.

## Architecture

- **Client** — `biblioguru-client/src` contains the React router and pages. Vite builds the app, Tailwind supplies the styles, and a shared Axios client sends requests to `VITE_API_URL` with the signed-in account's bearer token.
- **API** — `server.js` exports the Express app. Running it directly connects to MongoDB and initializes the loan index before accepting traffic. Routes delegate to controllers. JWT middleware resolves borrowers and admins against their respective collections.
- **Storage** — Mongoose models store catalog entries, borrower profiles, admin users and loan history. A unique partial index reserves each book while its loan is open. Returns stay reserved until verification.

## API

All paths below are relative to `/api`. Protected routes accept `Authorization: Bearer <token>`. Loan requests and returns use a **book ID**. Admin approval and verification use a **loan ID**.

| Method | Path | Access | Operation |
| --- | --- | --- | --- |
| GET | `/health` | Public | API liveness |
| GET | `/books` | Public | Browse catalog and availability |
| POST | `/books` | Admin | Add a title and author, optionally with an image URL |
| PUT, DELETE | `/books/:id` | Admin | Edit or remove a book |
| POST | `/auth/login` | Public | Admin sign-in with username and password |
| POST | `/borrowers/register` | Public | Register with name, email and password |
| POST | `/borrowers/login` | Public | Borrower sign-in with email and password |
| GET | `/borrowers` | Admin | List borrowers |
| PUT, DELETE | `/borrowers/:id` | Admin | Edit or remove a borrower |
| POST | `/loans/borrow/:id` | Borrower | Request a loan |
| POST | `/loans/return/:id` | Loan owner | Request a return |
| GET | `/loans/history` | Signed in | Read the account's loan history |
| GET | `/loans` | Admin | List loans with book and borrower details |
| POST | `/loans/approve/:id` | Admin | Approve a pending loan |
| POST | `/loans/verify-return/:id` | Admin | Verify a return and release the book |

## Commands

Run these from the repository root.

| Command | Purpose |
| --- | --- |
| `npm start` / `npm run dev` | Start the API / restart it on source changes |
| `npm test` | Run HTTP, JWT and model tests without a database |
| `npm --prefix biblioguru-client run dev` | Start the Vite development server |
| `npm --prefix biblioguru-client run lint` | Check client source with ESLint |
| `npm --prefix biblioguru-client run build` | Build the client in `biblioguru-client/dist` |
| `npm --prefix biblioguru-client run preview` | Serve the built client locally |
| `node addAdminUser.js` / `node userseed.js` | Bootstrap the admin account using either entry point |
| `node seed.js` | Add missing sample books |
| `node resetDatabase.js --confirm` | Delete all loans and clear book checkout fields in the database selected by `MONGO_URI` |

GitHub Actions runs the backend tests, client lint and production build on Node.js 20 and 22. BiblioGuru is distributed under the [MIT license](LICENSE).
