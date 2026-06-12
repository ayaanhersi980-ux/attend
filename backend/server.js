const express = require('express');
const cors = require('cors');
require('dotenv').config();

const initDatabase = require('./config/initDb');
const { testConnection } = require('./config/db');
const employeeRoutes = require('./routes/employees');
const attendanceRoutes = require('./routes/attendance');
const leaveRoutes = require('./routes/leaves');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await testConnection();
    res.json({ success: true, message: 'Attendance API is running', database: 'connected' });
  } catch (err) {
    res.status(503).json({ success: false, message: 'Database not connected', error: err.message });
  }
});

app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);

app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Internal server error' });
});

async function startServer() {
  console.log('Initializing database...');
  const dbReady = await initDatabase();

  if (!dbReady) {
    console.error('Server starting but database is NOT ready. Fix MySQL connection and restart.');
  } else {
    try {
      await testConnection();
      console.log('Database connection verified');
    } catch (err) {
      console.error('Database connection test failed:', err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
