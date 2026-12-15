# SplitEasy

SplitEasy is a full-stack expense-splitting application built using React, Node.js, Express, and MongoDB.

It helps users manage trip members, record shared expenses, track individual contributions, and view expense summaries. People and expenses are stored in MongoDB Atlas, ensuring that data persists even after refreshing the application.

## Features

- Add and remove trip members.
- Record expenses with descriptions, amounts, categories, and payer details.
- View all recorded expenses.
- Delete expenses.
- Track individual contributions and balances.
- Store people and expenses persistently using MongoDB Atlas.
- Validate user input and display meaningful error messages.

## Tech Stack

**Frontend**
- React
- Vite
- CSS

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB Atlas

## Project Structure

```text
SplitEasy/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── models/
│   │   ├── Person.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── peopleRoutes.js
│   │   └── expenseRoutes.js
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB Atlas account
- npm

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd spliteasy
```

### 2. Configure the Backend

Navigate to the server folder:

```bash
cd server
npm install
```

Create a `.env` file using `.env.example`.

Configure the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_ORIGIN=http://localhost:5173
```

Replace the MongoDB placeholder with your actual Atlas connection string.

Keep your `.env` file private. Never commit database credentials to GitHub.

### 3. Configure the Frontend

Open another terminal from the project root:

```bash
cd client
npm install
```

Create a `.env` file using `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run the Application

Start the backend:

```bash
cd server
npm run dev
```

The backend connects to MongoDB before starting the server on port 5000.

Start the frontend in a separate terminal:

```bash
cd client
npm run dev
```

Open the local URL provided by Vite to access SplitEasy.

## Frontend and Backend Integration

The React frontend communicates with the Express backend through REST API endpoints.

The backend processes requests, validates the data, and uses Mongoose to interact with MongoDB Atlas.

When the application loads, the frontend retrieves existing people and expenses from the database. Any additions or deletions are sent to the backend and saved in MongoDB, allowing the data to persist across page refreshes.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/people` | Retrieve all people |
| POST | `/api/people` | Add a new person |
| DELETE | `/api/people/:id` | Delete a person and their associated expenses |
| GET | `/api/expenses` | Retrieve all expenses, newest first |
| POST | `/api/expenses` | Create a new expense |
| PUT | `/api/expenses/:id` | Update an existing expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

### Validation

- Person names cannot be empty or duplicated.
- Expense descriptions are required.
- Expense amounts must be greater than zero.
- The payer must be an existing person.
- Invalid requests return appropriate error messages with HTTP 400 status codes.
- Requests involving nonexistent IDs return HTTP 404 status codes.

## Testing

The API endpoints were tested using Postman.

Testing included:
- Retrieving people and expenses.
- Adding new people and expenses.
- Preventing duplicate people.
- Validating expense descriptions and amounts.
- Rejecting unknown payers.
- Updating and deleting expenses.
- Deleting people and their associated expenses.
- Verifying that data persists after refreshing the frontend.

##
