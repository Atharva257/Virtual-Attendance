const express = require('express');
const db = require('../db/connection');
const router = express.Router();

// View attendance
router.get('/', (req, res) => {
  db.query(
    "SELECT attendance.id, users.name, attendance.timestamp FROM attendance JOIN users ON attendance.user_id = users.id ORDER BY attendance.timestamp DESC",
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// 🗑️ Delete attendance record by ID
router.delete('/:id', (req, res) => {
  const id = req.params.id;

  db.query("DELETE FROM attendance WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Attendance record not found" });
    }
    res.json({ message: "✅ Attendance record deleted successfully." });
  });
});

module.exports = router;
