const express = require("express");
const axios = require("axios");
const db = require("../db/connection");
const router = express.Router();

router.post("/", async (req, res) => {
  const { userId, name, email } = req.body;

  if (!userId || !name || !email)
    return res.status(400).json({ error: "Missing required fields" });

  // Step 1: Insert or update user
  db.query(
    "INSERT INTO users (id, name, email) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name=?, email=?",
    [userId, name, email, name, email],
    async (err) => {
      if (err) return res.status(500).json({ error: "DB insert failed" });

      try {
        // Step 2: Capture face
        await axios.post("http://localhost:5001/capture", { userId });

        // ✅ Step 3: Auto-train model
        await axios.post("http://localhost:5001/train");

        return res.json({ message: "✅ Face captured and model trained." });
      } catch (error) {
        console.error("Face API error:", error.message);
        return res.status(500).json({ error: "Face capture/train failed" });
      }
    }
  );
});

module.exports = router;
