# SplitEasy

SplitEasy is a React app with an Express and MongoDB backend. People and expenses are stored in MongoDB and remain available after a page refresh.

## Requirements

- Node.js 20.19+ or 22.12+ (Vite 8 requirement)
- A MongoDB Atlas connection string

## Configure MongoDB

1. Create a free Atlas cluster, database user, and network access entry for your current IP.
2. If `server/.env` does not already exist, copy `server/.env.example` to `server/.env`. If it exists, keep it and check that it has a `MONGO_URI` entry.
3. Put your Atlas connection string in `MONGO_URI`. Replace the placeholders and URL-encode special characters in the password. Keep `server/.env` private; it is ignored by Git.

## Run the app

Open two terminals from the repository root.

Terminal 1, start the API:

```powershell
cd server
npm install
npm run dev
```

The API connects to MongoDB before it starts listening on port 5000. The root URL `http://localhost:5000/` should say that SplitEasy is running.

Terminal 2, start React:

```powershell
cd client
npm install
npm run dev
```

Open the local URL printed by Vite. In development, Vite forwards `/api` requests to `http://localhost:5000`. To use another API origin, create `client/.env` with `VITE_API_URL=https://your-api.example/api`. If the client and API have different origins, set `CLIENT_ORIGIN` in `server/.env` to the client origin.

## API routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/people` | List people |
| POST | `/api/people` | Add a person with `{ "name": "Aman" }` |
| DELETE | `/api/people/:id` | Remove a person and expenses involving them |
| GET | `/api/expenses` | List expenses, newest first |
| POST | `/api/expenses` | Add an expense with `{ "description": "Dinner", "amount": 900, "paidBy": "Aman" }` |
| PUT | `/api/expenses/:id` | Edit an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

Expense requests require a non-empty description, an amount above zero, and an existing person for `paidBy`. Invalid input returns a clear 400 response; missing IDs return 404. The app also saves category and participant names so its existing category and balance views continue to work.

## Route checks

Use Postman or Thunder Client against `http://localhost:5000`. Add a person first, then use their exact name in the expense body. Check both successful requests and invalid cases (duplicate or empty person name, empty description, amount `0`, and an unknown `paidBy`). Use the `_id` returned by MongoDB for the edit and delete routes. Removing a person also removes expenses they paid for or participated in.
