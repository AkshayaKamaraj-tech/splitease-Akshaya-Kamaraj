SplitEasy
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
CLIENT_ORIGIN=http://localhost:5173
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
MethodEndpointDescriptionPOST/api/auth/registerRegister a new userPOST/api/auth/loginLog in an existing userGET/api/auth/meRetrieve the authenticated user's detailsGroup Management
MethodEndpointDescriptionGET/api/groupsRetrieve the logged-in user's groupsPOST/api/groupsCreate a new groupDELETE/api/groups/:idDelete a group and its expensesExpense Management
MethodEndpointDescriptionGET/api/groups/:id/expensesRetrieve expenses belonging to a groupPOST/api/groups/:id/expensesAdd an expense to a groupPUT/api/groups/:id/expenses/:expenseIdUpdate an existing expenseDELETE/api/groups/:id/expenses/:expenseIdDelete an expenseValidation and Security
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

