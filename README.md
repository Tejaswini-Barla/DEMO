# Team Task Manager

Full-stack project for team task management with:

- Frontend: React
- Backend: Node.js + Express
- Database: MySQL
- Auth: JWT
- Roles: Admin / Member

## Folder Structure

- `backend/`
- `frontend/`

## Features

- Signup / Login
- Role-based access control
- Project creation and team management with user picker
- Task creation, assignment, status updates, delete
- Dashboard with task counts and overdue tracking

## Backend Setup

1. Go to `backend`
2. Copy `.env.example` to `.env`
3. Fill in your MySQL credentials and JWT secret
4. Install dependencies with `npm install`
5. Start with `npm run dev`

Local MySQL values for your setup:

- `DATABASE_HOST=localhost`
- `DATABASE_PORT=3306`
- `DATABASE_NAME=management`
- `DATABASE_USER=root`
- `DATABASE_PASSWORD=ROOT`

Important env values:

- `DATABASE_HOST`
- `DATABASE_PORT`
- `DATABASE_NAME`
- `DATABASE_USER`
- `DATABASE_PASSWORD`
- `JWT_SECRET`
- `CLIENT_URL`

## Frontend Setup

1. Go to `frontend`
2. Copy `.env.example` to `.env`
3. Set `VITE_API_URL` to your backend API URL
4. Install dependencies with `npm install`
5. Start with `npm run dev`

For local development:

- `VITE_API_URL=http://localhost:5000/api`

## Railway Deployment

Backend:

- Create a Railway project
- Add a MySQL database
- Set the backend env vars from Railway MySQL connection details
- Use `npm install` and `npm start`

Frontend:

- Deploy the React app separately on Railway or another static host
- Set `VITE_API_URL` to the deployed backend URL
- Build with `npm run build`
- Start the production server with `npm start`

## Notes

- Admin users can create projects.
- Members can view assigned work and update task status.
- Project creators and admins can manage members and tasks.
- Initial project members are selected from existing users, not typed as raw IDs.
