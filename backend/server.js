require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const studentRoutes = require('./src/routes/students');

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:4200')
  .split(',').map(value => value.trim());

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed by CORS'));
  }
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'student-management-api' });
});
app.use('/api/students', studentRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
const DATABASE_NAME = process.env.MONGODB_DB || 'student_management';
async function start() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is missing. Configure backend/.env');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI, { dbName: DATABASE_NAME });
  console.log(`MongoDB connected to database "${DATABASE_NAME}"`);
  app.listen(PORT, () => console.log(`API running on port ${PORT}`));
}
start().catch(error => {
  console.error('Database connection failed:', error.message);
  process.exit(1);
});
