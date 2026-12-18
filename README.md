# DU Indoor Navigator

A beginner-friendly MERN foundation for indoor mapping at the University of Dhaka. The initial focus is the five-floor Arts Building (কলাভবন).

## What is included

- React and Vite frontend with Tailwind CSS and a responsive landing page
- React Konva and Konva dependencies for a future visual map editor
- Express API with a health endpoint and consistent JSON error responses
- MongoDB connection through Mongoose
- JWT authentication with registration, login and a protected profile endpoint
- Frontend API health communication and backend tests

The floor plan on the landing page is an illustration. Interactive mapping, route planning, AI scanning and AR are outside this initial setup.

## Prerequisites

Install Node.js 22.12 or newer, npm, and a local MongoDB server or a MongoDB Atlas connection string.

## Local development

From the project root, install each application's dependencies.

```bash
cd client
npm install
cd ..
```

```bash
cd server
npm install
```

Copy the example environment files from the project root. On PowerShell, use the following commands.

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

Edit `server/.env` and set `MONGODB_URI` to your MongoDB connection string. Replace `JWT_SECRET` with a random secret of at least 32 characters. Keep this file private. The default `CLIENT_URL` allows the Vite development origin. If Vite uses a different port, update it accordingly.

The client reads `VITE_API_URL` from `client/.env`. The default is `http://localhost:5000/api`. Change it if you change the server port. Variables prefixed with `VITE_` are public in the browser.

Start MongoDB, then open two terminals from the project root.

Terminal 1 starts the API.

```bash
cd server
npm run dev
```

Terminal 2 starts the frontend.

```bash
cd client
npm run dev
```

Open the URL printed by Vite, usually http://localhost:5173. The API health check is at http://localhost:5000/api/health. Each application has its own dependencies and commands. The frontend can display its landing page while the API is offline. The server connects to MongoDB before accepting requests.

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that the API is responding |
| POST | `/api/auth/register` | Create an account with `email` and `password` |
| POST | `/api/auth/login` | Obtain a JWT using `email` and `password` |
| GET | `/api/auth/me` | Get the current user with an `Authorization: Bearer <token>` header |

Send authentication request bodies as JSON. Passwords must be at least 8 characters and at most 72 UTF-8 bytes. Tokens expire after one hour. Authentication endpoints are a starting point. Add rate limiting, email verification and other production protections before public deployment.

## Checks

```bash
cd client
npm run build
```

```bash
cd server
npm test
```

The API tests exercise health and error responses without requiring MongoDB. To start the server without watch mode, run `npm start` inside `server/`.

## Project layout

```text
du-indoor-navigator/
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       └── styles.css
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── auth.js
│   │   ├── authRoutes.js
│   │   ├── config.js
│   │   ├── database.js
│   │   ├── errors.js
│   │   ├── models/User.js
│   │   └── server.js
│   └── test/app.test.js
├── .gitignore
└── README.md
```

Each application includes a `package-lock.json` after installation. Commit these files to keep dependency versions reproducible.
