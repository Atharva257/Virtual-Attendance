👁️ Face Recognition Attendance System
A smart, simple, and practical system for automating attendance using face recognition. Built with Node.js, Python (OpenCV), and MySQL, this project helps you manage students, capture facial data, and auto-train a recognition model — all from one place.

Whether you're building for a college, lab, or small organization, this system gives you a hands-free way to track attendance with just a camera.

🔧 What This Project Does
👤 Register students and capture their face data automatically

🧠 Train a face recognition model using OpenCV's LBPH algorithm

🗑️ Delete students, including their face images, and retrain the model on the fly

📦 Works with a MySQL database to store user and attendance records

⚙️ Includes smart fallback when no data exists — no random crashes, just smooth operation

💻 Clean backend written in Node.js with Python integration via child_process

🧱 Tech Stack
Layer	Tech
Frontend	HTML, CSS, Vanilla JS
Backend	Node.js (Express.js)
Face Detection	Python + OpenCV (LBPH)
Database	MySQL

🚀 How It Works
Register a student via the web interface.

The system captures their face images and stores them in the dataset folder.

It then re-trains the model automatically using Python + OpenCV.

When a student is deleted, all their images are cleaned up, and the model retrains again.

If no users are left, the system skips training without crashing.

📁 Project Structure

├── frontend/
│ ├── index.html
│ ├── adminlogin.html
│ ├── admin-dashboard.html
│ ├── capture.html
│ ├── recognize.html
│ ├── attendence.html
│ ├── students.html
│ └── sql/
│ └── schema.sql

├── backend/
│ ├── server.js
│ ├── db/
│ │ └── connection.js
│ ├── controllers/
│ │ └── attendanceController.js
│ ├── routes/
│ ├── admin.js
│ ├── attendance.js
│ ├── capture.js
│ ├── deleteStudent.js
│ ├── recognize.js
│ ├── register.js
│ └── students.js

├── face_recoginization_service/
│ ├── dataset/
│ ├── trainer.yml
│ ├── capture.py
│ ├── recognize.py
│ ├── train.py
│ ├── face_service.py
│ ├── requirement.txt
│ └── venv/

├── sql/
│ └── schema.sql


💡 Why I Built This
Manual attendance is slow and error-prone. I wanted to build something that:

Feels practical and real-world

Combines the power of Node.js and Python

Is simple enough for others to learn from or adapt

🙌 Contribute or Fork It
Feel free to fork, improve, or adapt this system to your school, startup, or personal project. Contributions are welcome!
