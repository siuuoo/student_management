# Student Management System — Cloud Computing Mini-project

Stack: Angular (standalone) + Node.js/Express + MongoDB Atlas.

## Prerequisites
- Node.js 20.19+ (or a compatible Node version supported by the installed Angular CLI)
- npm
- MongoDB Atlas account (or local MongoDB for local development)
- Git (optional)

## 1. Configure MongoDB
Create a MongoDB Atlas cluster, create a database user, and allow your development IP in Network Access.
Copy the connection string from **Connect > Drivers**.

## 2. Start the backend
```bash
cd backend
npm install
```
Create `backend/.env` with your Atlas URI and the database name:
```env
PORT=3000
MONGODB_URI=your-mongodb-atlas-connection-string
MONGODB_DB=student_management
FRONTEND_URL=http://localhost:4200
```
```bash
npm run dev
```
API: http://localhost:3000/api/students
Health check: http://localhost:3000/api/health
The API reads and writes the case-sensitive `Student` collection in `student_management`.

## 3. Start the Angular frontend
Open a second terminal:
```bash
cd frontend
npm install
npm start
```
Open http://localhost:4200

## 4. Test CRUD
- Add a student from the form.
- Search by name, email, number, or department.
- Edit and delete a student from the table.
- Dashboard cards and department chart are calculated from the database.

## 5. Deploy
### Backend on Render
1. Push the project to GitHub.
2. Render > New > Web Service > connect the repository.
3. Root Directory: `backend`
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add environment variables `MONGODB_URI` with your Atlas URI, `MONGODB_DB=student_management`, and `NODE_ENV=production`.
7. Deploy and copy the service URL.

### Frontend on Render
1. Render > New > Static Site > same repository.
2. Root Directory: `frontend`
3. Build Command: `npm install && npm run build`
4. Publish Directory: `dist/student-management/browser`
5. Add build environment variable `NG_APP_API_URL` with `https://YOUR-BACKEND.onrender.com/api`.
6. Deploy.

If the Angular build output path differs in your Angular CLI version, inspect `frontend/angular.json` and use the directory containing `index.html`.

### CORS
Set `FRONTEND_URL` in the backend Render service to the deployed frontend URL (without a trailing slash), then redeploy.
For local use, the backend also allows `http://localhost:4200`.

## Security notes
- Never commit `.env`.
- Do not use MongoDB Atlas `0.0.0.0/0` as a permanent production rule; restrict network access where possible.
- Use a strong database password and keep credentials in Render environment variables.
- Validate inputs on the server; the API does this for required fields and email format.

## Important
The source PDF was not machine-readable in this session. This implementation follows the Student Management System scope described in the conversation (CRUD + dashboard statistics + cloud deployment). Compare the final deliverables with your professor's PDF before submission.
