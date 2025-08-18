const express = require('express');
const axios = require('axios');
const db = require('../db/connection');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    // Call Python recognition API
    const response = await axios.post('http://localhost:5001/recognize');
    const userId = response.data.userId;

    if (userId) {
      db.query("INSERT INTO attendance (user_id, status) VALUES (?, ?)", [userId, 'present'], (err) => {
        if (err) return res.status(500).json({ message: 'DB error' });
        res.json({ message: "Attendance marked", userId });
      });
    } else {
      res.status(400).json({ message: "Face not recognized" });
    }
  } catch (err) {
    res.status(500).json({ message: "Recognition failed", error: err.message });
  }
});

module.exports = router;
