import cv2
import numpy as np
import os
import sys

try:
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_path = os.path.join(base_dir, "face_recognization_service/face_recognition_service", "dataset")
    trainer_path = os.path.join(base_dir, "face_recognization_service", "trainer.yml")

    recognizer = cv2.face.LBPHFaceRecognizer_create()
    faces = []
    ids = []

    print("[INFO] Training model...")

    if not os.path.exists(dataset_path):
        print(f"[ERROR] Dataset folder not found at: {dataset_path}")
        sys.exit(0)  # Treat as non-critical

    image_files = [file for file in os.listdir(dataset_path) if file.endswith(".jpg")]
    if not image_files:
        print("[WARN] No training images found in dataset. Skipping retrain.")
        sys.exit(0)  # Exit successfully

    for file in image_files:
        try:
            path = os.path.join(dataset_path, file)
            img = cv2.imread(path, 0)
            face_id = int(file.split(".")[1])
            faces.append(img)
            ids.append(face_id)
            print(f"[OK] Processed: {file}")
        except Exception as e:
            print(f"[WARN] Skipped {file}: {e}")

    recognizer.train(faces, np.array(ids))
    recognizer.save(trainer_path)

    print(f"[✅] Model trained and saved at: {trainer_path}")
    sys.exit(0)

except Exception as e:
    print(f"[❌] Training failed: {str(e)}")
    sys.exit(1)
