# SplitEasy

## Week 4 - Settle Up

Open a group to see balances and the payments needed to settle it. The server
splits the total equally across the group and matches the largest debt with
the largest credit until balances are cleared. Calculations use paise. When
the total cannot be divided evenly, the first members in the group receive
one extra paisa of share each. The displayed average can differ from an
individual share by one paisa.

The protected `GET /api/groups/:id/settlements` endpoint returns `total`,
`sharePerPerson` (the rounded average), `balances` with each member's paid
amount, share and balance, and `payments` with `from`, `to` and `amount`.
Positive balances receive money. Negative balances owe money.

Run the automated tests and client checks from the project root.

```sh
npm test --prefix server
npm run lint --prefix client
npm run build --prefix client
```

## Deployment

### Render backend

1. Create a Web Service from this repository with root directory `server`.
2. Use `npm ci` for the build command and `npm start` for the start command.
3. Set `MONGO_URI` to the MongoDB Atlas connection string and `JWT_SECRET` to
   a strong random secret. Set `CLIENT_URL` to the exact Vercel origin, with
   no trailing slash. Render supplies `PORT`.
4. Configure Atlas Network Access to allow the backend's outbound addresses.
   If your hosting setup requires `0.0.0.0/0`, use strong database credentials
   and a database user with limited permissions. This setting permits
   connections from any IP address.
5. Verify `/api/health` on the Render service.

### Vercel frontend

1. Import this repository into Vercel with root directory `client` and the
   Vite preset. Use `npm run build` and output directory `dist`.
2. Set `VITE_API_URL` to the Render service URL followed by `/api`.
3. Deploy, then set Render's `CLIENT_URL` to the deployed Vercel origin.
   Redeploy after changing the frontend environment variable, since Vite
   embeds it at build time.
4. Check registration, login, group creation, expenses and Settle Up on the
   live app. Use a second account to check that another user's groups are private.

The free Render service may sleep when idle. The first request after a break
can take about a minute. Keep real credentials in hosting environment settings
or local `.env` files, and never commit them.

For submission, add the deployed app link, the backend `/api/health` link,
and the repository link to the Week 4 submission form. Add screenshots of the
live dashboard and Settle Up to this README after deployment.

SplitEasy is a full-stack expense-splitting application built using React, Node.js, Express, and MongoDB.
It allows users to register, log in, create groups for trips or shared activities, record expenses, track individual contributions, and view group-wise expense summaries.
The application uses JWT authentication to protect user data and MongoDB Atlas to store information persistently.
Features
Authentication
• User registration and login.
• Password hashing using bcryptjs.
• JWT-based authentication.
• Protected API routes.
• Automatic session verification after refreshing the application.
• Logout functionality.
Group Management
• Create groups with 2–6 members.
• View groups created by the logged-in user.
• Open individual groups.
• Delete groups along with their associated expenses.
• User-specific group access.
Expense Management
• Add expenses within a group.
• Record descriptions, amounts, categories, and payer details.
• Edit existing expenses.
• Delete expenses.
• View group-wise expense lists.
• Track individual contributions and balances.
• Calculate total group expenses.
Data Security
• Passwords are stored as bcrypt hashes.
• JWT tokens are used for authenticated requests.
• Users can access only their own groups.
• Expense operations are restricted to the appropriate group owner.
Tech Stack
Frontend
• React
• Vite
• CSS
Backend
• Node.js
• Express.js
• Mongoose
• bcryptjs
• jsonwebtoken
Database
• MongoDB Atlas
API Testing
• Postman
Project Structure
SplitEasy/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Group.js
│   │   └── Expense.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── groupRoutes.js
│   │
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── .gitignore
└── README.md
Requirements
• Node.js 20.19+ or 22.12+
• MongoDB Atlas account
• npm
Setup Instructions
1. Clone the Repository
git clone <your-github-repository-url>
cd spliteasy
2. Configure the Backend
Navigate to the server directory:
cd server
npm install
Create a .env file using .env.example.
Configure the following environment variables:
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key
CLIENT_URL=http://localhost:5173
Replace the MongoDB placeholder with your MongoDB Atlas connection string.
Use a strong, random JWT secret. Keep the .env file private and never commit actual credentials to GitHub.
3. Configure the Frontend
Open another terminal from the project root:
cd client
npm install
Create a .env file using .env.example:
VITE_API_URL=http://localhost:5000/api
4. Run the Application
Start the backend:
cd server
npm run dev
The backend connects to MongoDB Atlas and starts the API server on port 5000.
Start the frontend in a separate terminal:
cd client
npm run dev
Open the local URL provided by Vite to access SplitEasy.
API Endpoints
All group and expense endpoints require a valid JWT access token in the Authorization header:
Authorization: Bearer <token>
Authentication
Method
Endpoint
Description
POST
/api/auth/register
Register a new user
POST
/api/auth/login
Log in an existing user
GET
/api/auth/me
Retrieve the authenticated user's details
Group Management
Method
Endpoint
Description
GET
/api/groups
Retrieve the logged-in user's groups
POST
/api/groups
Create a new group
DELETE
/api/groups/:id
Delete a group and its expenses
Expense Management
Method
Endpoint
Description
GET
/api/groups/:id/expenses
Retrieve expenses belonging to a group
POST
/api/groups/:id/expenses
Add an expense to a group
PUT
/api/groups/:id/expenses/:expenseId
Update an existing expense
DELETE
/api/groups/:id/expenses/:expenseId
Delete an expense
Validation and Security
• User names and email addresses are required during registration.
• Email addresses are stored in lowercase and must be unique.
• Passwords must contain at least six characters.
• Passwords are hashed using bcryptjs before storage.
• JWT tokens expire after seven days.
• Missing or invalid authentication tokens return HTTP 401.
• Invalid input returns HTTP 400.
• Groups belonging to other users cannot be accessed.
• Invalid or unauthorized group access returns HTTP 404.
• The payer of an expense must belong to the selected group.
• Group membership is limited to 2–6 unique members.
Testing
The backend API endpoints were tested using Postman.
Testing included:
• User registration and login.
• Password validation and authentication.
• Retrieving authenticated user details.
• Creating and retrieving groups.
• Adding, updating, and deleting expenses.
• Deleting groups and their associated expenses.
• Rejecting requests without valid authentication.
• Verifying user-specific group access using two separate accounts.
• Checking that one user cannot access another user's group expenses.
Frontend testing included:
• Registration and login.
• Group creation and navigation.
• Expense creation, editing, and deletion.
• Group expense summaries.
• Session persistence after refreshing the page.
• Logout and session clearing.
Frontend and Backend Integration
The React frontend communicates with the Express backend through REST API endpoints.
JWT tokens are stored in the browser's local storage and included in authenticated API requests.
The backend verifies tokens through authentication middleware before allowing access to protected resources.
Mongoose handles database operations, while MongoDB Atlas provides persistent storage for user accounts, groups, and expenses.
This ensures that application data remains available across page refreshes while maintaining user-specific access control.

