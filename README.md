# Building auth from scratch

A small notes app with authentication and authorization written by hand, without an auth library. I built it to learn how logins, sessions, roles and JWTs work.

**Backend:** Node.js, Express 5, SQLite (`node:sqlite`) with raw SQL
**Frontend:** React, Vite, Tailwind CSS

## Features

- Sign up, log in and log out
- Create, edit and delete notes that only their owner can see
- Admin role that can list and delete users
- A second login that returns a JWT, to compare tokens with sessions

## Run it locally

You need Node.js 22.13 or newer. It was built and tested on Node 26.

**1. Install the packages**

```bash
git clone https://github.com/mr-rishuraj/building-auth-from-scratch.git
cd building-auth-from-scratch
npm install
npm install --prefix frontend
```

**2. Create a `.env` file with a random secret**

```bash
echo "JWT_SECRET=$(node -p 'require("crypto").randomBytes(32).toString("hex")')" > .env
```

**3. Start the backend** (port 7777)

```bash
node --watch --env-file=.env server.js
```

**4. Start the frontend** in a second terminal

```bash
npm run dev --prefix frontend
```

Open http://localhost:5173 and create an account. The database file, `app.db`, is created the first time the backend starts.

### Make yourself an admin

Signup always creates a normal user. To change a role, use the `sqlite3` command-line tool, then refresh the page:

```bash
sqlite3 app.db "UPDATE users SET role = 'admin' WHERE email = 'you@example.com';"
```

## API

| Endpoint | Who can use it |
|---|---|
| `POST /auth/signup` | Anyone |
| `POST /auth/login` | Anyone; sets a session cookie |
| `GET /auth/me`, `POST /auth/logout` | Logged-in users |
| `GET /notes`, `POST /notes` | Logged-in users, own notes only |
| `GET`, `PATCH`, `DELETE /notes/:id` | The note's owner |
| `GET /admin/users`, `DELETE /admin/users/:id` | Admins |
| `POST /token/login` | Anyone; returns a JWT valid for 15 minutes |
| `GET /token/me` | Requests with `Authorization: Bearer <token>` |

The frontend uses the session cookie. The `/token` routes are there for comparison.

## How it handles security

| Risk | What the app does |
|---|---|
| Leaked passwords | Stores salted `scrypt` hashes, never the passwords |
| Leaked session table | Stores only a SHA-256 hash of each session token |
| SQL injection | Passes values as query parameters |
| Reading someone else's notes | Checks the owner inside the SQL query, and returns `404` either way |
| Password guessing | Allows 10 attempts per minute per IP address on signup and on each login |
| Finding accounts by login timing | Does the same hashing work whether or not the email exists |
| CSRF | Uses `SameSite=Lax` cookies and checks the `Origin` header |
| Error messages that reveal internals | Sends a short message and logs the details on the server |

### Sessions or JWTs?

If an admin deletes a user, that user's session stops working immediately, but their JWT keeps working until it expires. The server looks up a session on every request, while it only checks a JWT's signature and expiry time. That's why the app itself uses sessions.

## Project structure

```
server.js                app setup and error handler
db.js                    opens SQLite and creates the tables
password.js              hashes and verifies passwords
session.js               creates, finds and deletes sessions
middleware/auth.js       login and role checks
middleware/security.js   rate limiter and origin check
routes/                  auth, notes, admin and token routes
frontend/                React app
play.js                  scratch file from learning SQL
```

## Not ready for production

This is a learning project. A real app would also need:

- HTTPS, with `secure: true` on the session cookie
- Email verification and password reset
- A higher `scrypt` cost
- A rate limiter that survives restarts and works across several servers
- Automated tests
