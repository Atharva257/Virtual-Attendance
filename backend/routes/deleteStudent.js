const express = require("express");
const fs = require("fs");
const path = require("path");
const db = require("../db/connection");
const router = express.Router();

const datasetDir = path.join(__dirname, "../dataset");
const recognizerPath = path.join(__dirname, "../model/trained_model.yml");

router.delete("/students/:id", (req, res) => {
  const userId = parseInt(req.params.id);

  if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });

  // 1. Delete from database
  db.query("DELETE FROM users WHERE id = ?", [userId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    // 2. Delete face images
    fs.readdir(datasetDir, (err, files) => {
      if (err) return res.status(500).json({ error: "Failed to read dataset" });

      files.forEach(file => {
        if (file.startsWith(`User.${userId}.`)) {
          fs.unlinkSync(path.join(datasetDir, file));
        }
      });

      // 3. Retrain recognizer
      const cv = require("opencv4nodejs");
      const images = [];
      const labels = [];

      const updatedFiles = fs.readdirSync(datasetDir);
      updatedFiles.forEach(file => {
        const match = file.match(/^User\.(\d+)\.\d+\.jpg$/);
        if (match) {
          const label = parseInt(match[1]);
          const imgPath = path.join(datasetDir, file);
          const mat = cv.imread(imgPath).bgrToGray().resize(200, 200);
          images.push(mat);
          labels.push(label);
        }
      });

      const recognizer = new cv.LBPHFaceRecognizer();
      if (images.length > 0) {
        recognizer.train(images, labels);
        recognizer.save(recognizerPath);
      } else {
        // If no images left, delete model
        if (fs.existsSync(recognizerPath)) fs.unlinkSync(recognizerPath);
      }

      res.json({ message: "✅ Student and data deleted successfully" });
    });
  });
});

module.exports = router;
