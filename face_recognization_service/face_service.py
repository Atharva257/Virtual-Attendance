from flask import Flask, request, jsonify
from flask_cors import CORS
import os, cv2, numpy as np

app = Flask(__name__)
CORS(app)

dataset_path = "face_recognition_service/dataset"
recognizer_path = "face_recognition_service/trainer.yml"

# ✅ Ensure dataset folder exists on startup
if not os.path.exists(dataset_path):
    os.makedirs(dataset_path)
    print("📁 Created dataset directory.")

# ============================
# ✅ Route: Capture Image
# ============================
@app.route('/capture', methods=['POST'])
def capture():
    user_id = request.json['userId']
    cam = cv2.VideoCapture(0)
    if not cam.isOpened():
        return jsonify({"error": "Camera not accessible"}), 500

    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    count = 0
    total_required = 5  # number of images per user

    while True:
        ret, frame = cam.read()
        if not ret:
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.3, 5)

        for (x, y, w, h) in faces:
            face_img = gray[y:y+h, x:x+w]
            face_img = cv2.resize(face_img, (200, 200))
            count += 1
            filename = f"{dataset_path}/User.{user_id}.{count}.jpg"
            cv2.imwrite(filename, face_img)
            print(f"✅ Saved: {filename}")
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)

            # Pause briefly to allow for slight movement between shots
            cv2.waitKey(500)

        cv2.imshow("Capturing Face (Press Q to exit)", frame)
        if cv2.waitKey(100) & 0xFF == ord('q'):
            break

        if count >= total_required:
            break

    cam.release()
    cv2.destroyAllWindows()

    if count >= total_required:
        return jsonify({"message": f"✅ {count} face images captured."})
    else:
        return jsonify({"error": "❌ Not enough images captured."}), 400


# ============================
# ✅ Route: Train the Model
# ============================
@app.route('/train', methods=['POST'])
def train():
    try:
        recognizer = cv2.face.LBPHFaceRecognizer_create()
        faces, ids = [], []

        image_files = [f for f in os.listdir(dataset_path) if f.endswith(".jpg")]
        if len(image_files) == 0:
            return jsonify({"error": "No training images found"}), 400

        for filename in image_files:
            path = os.path.join(dataset_path, filename)
            gray = cv2.imread(path, 0)
            face_id = int(filename.split('.')[1])  # Extract user ID from filename
            faces.append(gray)
            ids.append(face_id)

        recognizer.train(faces, np.array(ids))
        recognizer.save(recognizer_path)
        print(f"✅ Model trained and saved to {recognizer_path}")
        return jsonify({"message": "Training complete"})

    except Exception as e:
        print("❌ Training error:", str(e))
        return jsonify({"error": str(e)}), 500


# ============================
# ✅ Route: Recognize Face
# ============================
@app.route('/recognize', methods=['POST'])
def recognize():
    try:
        if not os.path.exists(recognizer_path):
            return jsonify({"error": "Model not trained yet"}), 400

        recognizer = cv2.face.LBPHFaceRecognizer_create()
        recognizer.read(recognizer_path)

        cam = cv2.VideoCapture(0)
        if not cam.isOpened():
            return jsonify({"error": "Camera not accessible"}), 500

        face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )

        while True:
            ret, frame = cam.read()
            if not ret:
                break

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(gray, 1.3, 5)

            for (x, y, w, h) in faces:
                face_roi = cv2.resize(gray[y:y+h, x:x+w], (200, 200))
                id_, conf = recognizer.predict(face_roi)
                print(f"Predicted: ID={id_}, Confidence={conf}")

                if conf < 45:
                    print(f"✅ Match: User {id_} with confidence {conf}")
                    cam.release()
                    cv2.destroyAllWindows()
                    return jsonify({ "userId": id_ })
                else:
                    print("❌ Face not recognized reliably.")
                    cam.release()
                    cv2.destroyAllWindows()
                    return jsonify({
                        "error": "Face not matched. Please register first and capture your face."
                    }), 401

        cam.release()
        cv2.destroyAllWindows()
        return jsonify({ "error": "No face detected" }), 400

    except Exception as e:
        print("❌ Error in recognition:", e)
        return jsonify({ "error": str(e) }), 500



# ============================
# ✅ Start Server
# ============================
if __name__ == '__main__':
    app.run(port=5001)
