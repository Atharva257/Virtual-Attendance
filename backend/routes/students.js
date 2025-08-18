const express = require("express");
const fs = require("fs");
const path = require("path");
const db = require("../db/connection");
const { exec } = require("child_process");
// const dataset = require("../../face_recognization_service/face_recognition_service/dataset")

const router = express.Router();

// DELETE /api/students/:id
router.delete("/:id", async (req, res) => {
  const userId = req.params.id;
  console.log("🚨 DELETE request received for user ID:", userId); // Step 1

  // 1. Delete attendance records
  db.query("DELETE FROM attendance WHERE user_id = ?", [userId], (attErr) => {
    if (attErr) {
      console.error("❌ Error deleting attendance:", attErr.message);
      return res.status(500).json({ error: "Failed to delete attendance records." });
    }
    console.log("✅ Attendance records deleted for user", userId); // Step 2

    // 2. Delete user
    db.query("DELETE FROM users WHERE id = ?", [userId], (userErr) => {
      if (userErr) {
        console.error("❌ DB Error deleting user:", userErr.message);
        return res.status(500).json({ error: "Failed to delete user from database." });
      }
      console.log("✅ User deleted from users table:", userId); // Step 3

      // 3. Delete user images from dataset
      const datasetDir = path.join(__dirname, "../../face_recognization_service/face_recognition_service/dataset");
      console.log("📂 Dataset Directory Path:", datasetDir); // Step 4

      fs.readdir(datasetDir, (readErr, files) => {
        if (readErr) {
          console.error("❌ Failed to read dataset folder:", readErr.message);
          return res.status(500).json({ error: "Failed to read dataset." });
        }
        console.log("📁 Files in dataset:", files.length); // Step 5

        const pattern = new RegExp(`^User\\.${userId}\\.`); // Matches User.1.1.jpg etc.
        const userFiles = files.filter(file => pattern.test(file));
        console.log(`🔎 Found ${userFiles.length} image(s) for User.${userId}`); // Step 6

        let deletedCount = 0;

        userFiles.forEach(file => {
          const filePath = path.join(datasetDir, file);
          try {
            fs.unlinkSync(filePath);
            deletedCount++;
            console.log(`🗑️ Deleted: ${file}`); // Step 7
          } catch (err) {
            console.warn(`⚠️ Could not delete ${file}:`, err.message);
          }
        });

        // 4. Retrain the model
        const trainScript = path.join(__dirname, "../../face_recognization_service/train.py");
        console.log("⚙️ Running training script:", trainScript); // Step 8

        exec(`python "${trainScript}"`, (trainErr, stdout, stderr) => {
          if (trainErr) {
            console.warn("⚠️ Model retrain skipped or failed:", stderr || trainErr.message);
            return res.json({
              message: `⚠️ User ${userId} deleted, ${deletedCount} image(s) removed. Model retraining skipped or failed.`,
            });
          }

          console.log(`✅ Model retrained. STDOUT:\n`, stdout);
          res.json({
              message: `✅ User ${userId} deleted, ${deletedCount} image(s) removed, and model retrained.`,
           });
        });
      });
    });
  });
});

module.exports = router;
