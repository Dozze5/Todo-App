# To-Do App

A full stack to-do list app. Each user signs up, logs in, and sees only their own tasks.

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** SQLite (Node's built-in `node:sqlite`)
- **Login:** passwords hashed with bcrypt, sessions via JWT

## Requirements

- [Node.js](https://nodejs.org/) **22.5 or newer** (needed for the built-in SQLite)

## Setup

```bash
npm run setup                          # installs frontend + server packages
cp server/.env.example server/.env     # Windows PowerShell: Copy-Item server\.env.example server\.env
```

Open `server/.env` and set `JWT_SECRET` to a long random string. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Run in development

```bash
npm run dev
```

This starts both parts together:

- API: http://localhost:3001
- App: **http://localhost:5173** (open this one)

Stop with `Ctrl + C`. The database file `server/todos.db` is created automatically on first run.

## Build for production

```bash
npm run build                # compiles the React app into dist/
npm --prefix server start    # terminal 1: run the API
npm run preview              # terminal 2: serve the built app at http://localhost:4173
```

## Project structure

```
todo-app/
├── src/                 React app (components, styles)
├── server/
│   ├── src/
│   │   ├── index.js         Express server entry point
│   │   ├── db.js            SQLite connection and tables
│   │   ├── routes/          /api/auth and /api/todos
│   │   └── middleware/      requireAuth (checks the JWT)
│   └── .env.example     copy to .env and fill in
└── vite.config.js       forwards /api requests to the server in development
```

## API

| Method | Path                    | Description                 |
|--------|-------------------------|-----------------------------|
| POST   | `/api/auth/register`    | Create an account           |
| POST   | `/api/auth/login`       | Log in, returns a token     |
| GET    | `/api/auth/me`          | Current user                |
| GET    | `/api/todos`            | List your todos             |
| POST   | `/api/todos`            | Add a todo                  |
| PATCH  | `/api/todos/:id`        | Edit text / mark completed  |
| DELETE | `/api/todos/:id`        | Delete a todo               |
| DELETE | `/api/todos/completed`  | Clear completed todos       |

All `/api/todos` routes need an `Authorization: Bearer <token>` header.
