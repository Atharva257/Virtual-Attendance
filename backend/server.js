const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 5000;

// ✅ Enable CORS for development
app.use(cors({ origin: '*' })); // Allow all origins (for local testing)

// ✅ Parse JSON body
app.use(bodyParser.json());

// ✅ Connect DB
const db = require('./db/connection');

// ✅ Routes
const captureRoute = require('./routes/capture');
const recognizeRoute = require('./routes/recognize');
const attendanceRoute = require('./routes/attendance');
const adminRoute = require('./routes/admin');
const registerRoute = require('./routes/register');
const deleteStudentRoute = require("./routes/deleteStudent");
const studentsRoute = require("./routes/students");

// ✅ API Routes
app.use('/api/capture', captureRoute);
app.use('/api/recognize', recognizeRoute);
app.use('/api/attendance', attendanceRoute);
app.use('/api/admin', adminRoute);
app.use('/api/register', registerRoute);
app.use("/api/student",deleteStudentRoute);
app.use("/api/students", studentsRoute);

// ✅ Serve static frontend files (optional, if needed)
app.use(express.static(path.join(__dirname, '..', 'frontend')));
// Example: Put adminLogin.html, admin-dashboard.html etc. inside /frontend

// ✅ Start Server
app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});
