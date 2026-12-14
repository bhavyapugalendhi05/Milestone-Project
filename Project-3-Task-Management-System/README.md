# Task Management System API

A beginner-friendly REST API built with Node.js, Express.js, MongoDB and Mongoose.

## Features
- Create, view, update and delete tasks (CRUD)
- Task status: Pending, In Progress, Completed
- Task priority: Low, Medium, High
- Search tasks by title
- Filter by status and priority
- Sort by latest, oldest or due date
- Task summary counts
- Input validation and JSON error responses

## Tech stack
Node.js, Express.js, MongoDB, Mongoose, dotenv, Postman.

## Setup
1. Install Node.js and make sure MongoDB is running locally, or create a MongoDB Atlas database.
2. Open this project folder in VS Code.
3. Open the terminal and run:
   ```bash
   npm install
   ```
4. Copy `.env.example` to a new file named `.env`.
5. Set `MONGO_URI` in `.env` to your local MongoDB URI or your own Atlas connection string. Do not upload `.env` to GitHub.
6. Start the server:
   ```bash
   npm run dev
   ```
7. Open `http://localhost:5000/` to check the server.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Server status |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks?status=Pending` | Filter by status |
| GET | `/api/tasks?priority=High` | Filter by priority |
| GET | `/api/tasks?search=assignment` | Search by title |
| GET | `/api/tasks?sort=latest` | Sort newest first |
| GET | `/api/tasks?sort=oldest` | Sort oldest first |
| GET | `/api/tasks?sort=dueDate` | Sort by due date |
| GET | `/api/tasks/stats` | Task summary |

## Sample POST/PATCH JSON
```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-20"
}
```

## Postman
Import `postman/Task-Management-System.postman_collection.json` into Postman. For requests using `:id`, replace the `taskId` collection variable with an ID returned by the create-task request.

## AI usage note
AI assistance was used to generate an initial project structure and provide code explanations. Review and understand each file, run the API locally, and be prepared to explain the routes, controller functions, schema, middleware and database connection.

## Before submission
- Test every endpoint in Postman and save screenshots of successful CRUD and error responses.
- Create a public GitHub repository and commit your work regularly (the brief asks for at least 12 meaningful commits).
- Configure MongoDB Atlas and deploy the API to Render, Railway or another suitable platform.
- Add your deployed API URL and your own screenshots here.
