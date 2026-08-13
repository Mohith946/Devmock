# DevMock — A Developer API Mocking Platform

**Capstone Project · Computer Science & Engineering · MERN + Firebase Auth**

Design a JSON response in the dashboard, get a live URL that serves it as a real
HTTP API. Frontend teams stop waiting on backends that don't exist yet.

---

## How it works

1. A developer signs in with Firebase Auth (email/password or Google).
2. On the dashboard they define a route — say `/api/users` — and paste the raw
   JSON they want it to return.
3. That is stored in MongoDB as `{ userId, endpointPath, jsonPayload }`.
4. **Anyone** can then call the public URL and get that exact JSON back, with the
   right status code and `Content-Type: application/json`:

```
GET http://localhost:5000/mock/<your-firebase-uid>/api/users
```

A single dynamic wildcard route on the server stands in for every mock API that
every user has ever created.

---

## Architecture

```
Internship/
├── backend/                       # Express + MongoDB
│   ├── config/db.js               # Mongoose connection to Atlas
│   ├── config/firebase.js         # firebase-admin init from service account
│   ├── models/Endpoint.js         # userId · endpointPath · jsonPayload
│   ├── middleware/auth.js         # Verifies Firebase ID tokens
│   ├── routes/endpoints.js        # Protected CRUD — the dashboard's API
│   ├── routes/mock.js             # ★ THE CORE FEATURE — public wildcard route
│   └── server.js
└── frontend/                      # React (Vite)
    └── src/
        ├── firebase.js            # Firebase client SDK config
        ├── context/AuthContext.jsx
        ├── api/client.js          # Axios + auto-attached ID token
        ├── pages/Login.jsx
        ├── pages/Dashboard.jsx
        ├── components/EndpointForm.jsx
        └── components/EndpointList.jsx
```

### The core feature — `backend/routes/mock.js`

```js
router.get('/:userId/*', async (req, res) => {
  const endpointPath = normalizePath(req.params[0]);   // "api/users" -> "/api/users"
  const endpoint = await Endpoint.findOne({ userId: req.params.userId, endpointPath });
  if (!endpoint) return res.status(404).json({ /* helpful hint */ });
  res.status(endpoint.statusCode).json(endpoint.jsonPayload);
});
```

Express fills `req.params[0]` with everything the trailing `*` matched, so one
route handles paths of any depth (`/v1/orders/latest/items`). No external
routing library involved — just HTTP method, URL parsing, and a database lookup.

### Two security zones

| Routes | Auth | Why |
|---|---|---|
| `/api/endpoints/*` | Firebase ID token required, CORS locked to the dashboard origin | Only you manage your endpoints |
| `/mock/*` | None, CORS open to everyone | A mock API has to be callable from any app or tool |

---

## Setup

### 1. MongoDB Atlas

1. Create a free cluster at <https://cloud.mongodb.com>.
2. **Database Access** → add a user with a password.
3. **Network Access** → add your IP (or `0.0.0.0/0` for development).
4. **Connect → Drivers** → copy the connection string.
   URL-encode any special characters in the password.

### 2. Firebase

1. Create a project at <https://console.firebase.google.com>.
2. **Authentication → Sign-in method** → enable **Email/Password** and **Google**.
3. **Project settings → General** → add a Web app → copy the `firebaseConfig`
   values into `frontend/.env`.
4. **Project settings → Service accounts** → *Generate new private key* → copy
   `project_id`, `client_email` and `private_key` from the downloaded JSON into
   `backend/.env`.

### 3. Backend

```bash
cd backend
cp .env.example .env      # then fill in MONGO_URI + the three FIREBASE_ vars
npm install
npm run dev               # http://localhost:5000
```

> The `FIREBASE_PRIVATE_KEY` value keeps its surrounding double quotes and its
> literal `\n` escapes exactly as they appear in the JSON file — the server
> converts them back to real newlines at startup.

### 4. Frontend

```bash
cd frontend
cp .env.example .env      # then fill in the VITE_FIREBASE_* values
npm install
npm run dev               # http://localhost:5173
```

---

## API reference

### Management API — requires `Authorization: Bearer <firebase-id-token>`

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/endpoints` | List your endpoints, newest first |
| `GET` | `/api/endpoints/:id` | Fetch one |
| `POST` | `/api/endpoints` | Create — `{ endpointPath, jsonPayload, statusCode? }` |
| `PUT` | `/api/endpoints/:id` | Update any of those fields |
| `DELETE` | `/api/endpoints/:id` | Delete |

`jsonPayload` may be sent as a raw JSON **string** (what the textarea produces —
the server parses and validates it, returning a readable 400 on a syntax error)
or as an already-parsed object/array.

### Public mock API — no auth

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/mock/:userId/*` | Returns the stored payload for that path |
| `GET` | `/health` | Liveness check |

---

## Try it from the command line

```bash
# Your uid is shown in the dashboard topbar, and the "Copy" button on any
# endpoint card puts the full live URL on your clipboard.

curl -i http://localhost:5000/mock/<uid>/api/users

HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
X-Powered-By: DevMock

{"users":[{"id":1,"name":"Ada Lovelace","role":"admin"}],"total":2}
```

Or from any frontend, exactly like a real API:

```js
const res = await fetch('http://localhost:5000/mock/<uid>/api/users');
const data = await res.json();
```

---

## Design decisions worth defending in a viva

- **Paths are normalized on write** (`api/users` → `/api/users`, trailing slashes
  stripped) so a lookup is always a single exact-match index hit rather than a
  regex scan.
- **Compound unique index on `{ userId, endpointPath }`** — two users can both
  own `/api/users`, but one user cannot create it twice. A duplicate returns
  `409`, not a silent overwrite.
- **JSON is parsed before it is stored**, so an invalid body is rejected at
  create time instead of blowing up when the mock URL is called.
- **The hit counter is fire-and-forget** — the response never waits on the
  increment, and a failed counter never fails the request.
- **Status code is configurable**, so you can mock `404`s and `500`s to test
  error handling, not just the happy path.

---

## Scope check

Built entirely on HTTP methods, JSON parsing, Express routing and a MongoDB
lookup. No mocking libraries, no proxy layer, no code generation — the whole
platform is one wildcard route plus a CRUD dashboard around it.
