const express = require("express");
const db = require("../db/connection");
const router = express.Router();

// GET all registered students
router.get("/", (req, res) => {
  db.query("SELECT id, name, email FROM users ORDER BY id ASC", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

module.exports = router;
