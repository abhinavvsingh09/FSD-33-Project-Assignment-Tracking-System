
# Project Assignment Tracking System

A full-stack web application for managing software projects, assigning developers, tracking timelines, and preventing overlapping project assignments.

## Live Application

- **Frontend:** https://projecttrack-fsd.vercel.app
- **Backend API:** https://fsd-33-project-assignment-tracking-system.onrender.com/api

## Features

### Manager
- Register using a manager invitation code
- Secure login and logout
- Create, view, update, and delete projects
- Assign developers to projects
- View developers and assignments
- Prevent overlapping developer assignments
- View project timelines

### Developer
- Register and log in
- View assigned projects
- Check project start and end dates
- Track project status and timelines

### Additional Features
- JWT authentication using HTTP-only cookies
- Role-based access control
- Protected API routes
- Responsive dashboards
- Light and dark themes
- Project search and filtering
- MongoDB database integration

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| API Testing | Postman |
| Version Control | Git, GitHub |
| Deployment | Vercel, Render |

## Project Structure

```text
project-assignment-tracker/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── package.json
│   ├── vercel.json
│   └── index.html
├── .gitignore
└── README.md
```

## Database Models

### User
- name
- email
- password (hashed)
- role: MANAGER or DEVELOPER

### Project
- name
- description
- startDate
- endDate
- createdBy

### Assignment
- project
- developer
- assignedBy

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Log in |
| GET | /api/auth/me | Get logged-in user |
| POST | /api/auth/logout | Log out |

### Projects (Manager Only)

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/projects | Create project |
| GET | /api/projects | List projects |
| GET | /api/projects/:id | Get project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |

### Assignments

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/assignments | Assign developer (Manager) |
| GET | /api/assignments | View assignments (Manager) |
| GET | /api/assignments/my | View own assignments (Developer) |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users/developers | List developers (Manager) |

## Assignment Overlap Validation

The backend prevents a developer from being assigned to projects whose date ranges overlap.

Two projects overlap when:

`existingStart <= newEnd && existingEnd >= newStart`

An overlapping assignment is rejected with an error response.

Project date updates are also validated against existing developer assignments.

## Local Installation

### 1. Clone Repository

```bash
git clone https://github.com/abhinavvsingh09/FSD-33-Project-Assignment-Tracking-System.git

cd FSD-33-Project-Assignment-Tracking-System
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` with:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_jwt_secret
CLIENT_URL=http://localhost:5173
MANAGER_INVITE_CODE=your_private_manager_invitation_code
NODE_ENV=development
```

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open:

`http://localhost:5173`

## Deployment

- **Database:** MongoDB Atlas
- **Backend:** Render (Node.js Web Service)
- **Frontend:** Vercel (Vite)
- **API Connectivity:** Vercel rewrites proxy `/api` requests to Render

Production secrets are configured using backend environment variables and are not committed to GitHub.

## Security

- Passwords hashed using bcryptjs
- JWT stored in HTTP-only cookies
- Protected backend routes
- Role-based authorization
- Manager registration requires an invitation code
- Database access controlled by MongoDB Atlas network rules

## Testing

Tested using Postman and the deployed web application:

- User registration and login
- Manager and Developer role restrictions
- Project CRUD operations
- Developer assignment
- Overlapping assignment rejection
- Project date validation
- Developer dashboard access
- Live frontend-backend authentication

## Author

Developed as a Full Stack Development academic project.
