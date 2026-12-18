# DU Indoor Navigator

A campus building and floor inventory for the University of Dhaka. The current workspace supports managing building records and documenting floors before a physical survey. The visual map editor and navigation features are planned for later.

## Requirements

- Node.js 22.12 or newer and npm
- MongoDB locally or a MongoDB Atlas connection string

## Local setup

From the project root, install both applications.

```powershell
cd client
npm install
cd ../server
npm install
cd ..
```

Copy the environment examples and edit `server/.env`.

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

Set `MONGODB_URI` to your database connection string and replace `JWT_SECRET` with a random secret of at least 32 characters. Keep environment files private. The default `CLIENT_URL` is `http://localhost:5173` and must match the frontend origin. Set `VITE_API_URL` in `client/.env` if the API address changes.

Start MongoDB. To add the sample Arts Building and its five floors, run the following from the root.

```powershell
cd server
npm run seed
cd ..
```

The seed command is safe to repeat. It adds missing sample records and preserves existing records with the same building name and floor numbers. The sample has no surveyed address, dimensions, room numbers or departments.

Start the API in one terminal.

```powershell
cd server
npm run dev
```

Start the frontend in another terminal.

```powershell
cd client
npm run dev
```

Open the URL printed by Vite, usually http://localhost:5173. Sign in or create a development account to make changes. Reads are public and all signed-in accounts can manage records. Add role-based access, account verification and rate limiting before deploying publicly.

## Management API

All paths below are relative to `/api`. Send JSON for create and update requests. Mutating requests require an `Authorization: Bearer <token>` header from the login endpoint.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | API health check |
| POST | `/auth/register` | Create an account with email and password |
| POST | `/auth/login` | Obtain a JWT |
| GET | `/auth/me` | Get the signed-in account |
| GET | `/buildings` | List buildings |
| POST | `/buildings` | Create a building |
| GET | `/buildings/:buildingId` | Get building details |
| PATCH | `/buildings/:buildingId` | Update building fields |
| DELETE | `/buildings/:buildingId` | Delete a building and its floors |
| GET | `/buildings/:buildingId/floors` | List floors in number order |
| POST | `/buildings/:buildingId/floors` | Add a floor |
| PATCH | `/buildings/:buildingId/floors/:floorId` | Update a floor |
| DELETE | `/buildings/:buildingId/floors/:floorId` | Delete a floor |

A building requires `name` and a non-negative integer `numberOfFloors`. Optional fields are `alternativeName`, `institution`, `address`, `description` and `status` with values `active` or `inactive`. Building names are unique.

A floor requires `name` and an integer `number`. Use 0 for the ground floor. Numbers are unique within a building. Optional `dimensions` contains positive `width` and `height` in meters, or can be null until surveyed. `description` is optional. The declared building floor total is maintained separately from the recorded floor list.

## Checks

```powershell
cd client
npm run build
cd ../server
npm test
```

The database integration test runs when `TEST_MONGODB_URI` is set. It creates and drops a uniquely named test database on that server. Use a dedicated test MongoDB instance with permission to create and drop databases.

```powershell
$env:TEST_MONGODB_URI = "mongodb://127.0.0.1:27017"
npm test
Remove-Item Env:TEST_MONGODB_URI
```

## Project layout

- `client/src/` contains the admin pages, reusable components, forms and API helper.
- `server/src/models/` contains the Mongoose schemas.
- `server/src/managementRoutes.js` contains the building and floor endpoints.
- `server/src/managementValidation.js` validates incoming data.
- `server/src/managementStore.js` contains database operations.
- `server/src/seedData.js` and `server/src/seed.js` provide the demo seed.
- `server/test/` contains API tests.
