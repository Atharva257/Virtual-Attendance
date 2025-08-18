import cv2
import os
import sys

user_id = sys.argv[1] if len(sys.argv) > 1 else "1"
save_path = "face_recognition_service/dataset"

if not os.path.exists(save_path):
    os.makedirs(save_path)

cam = cv2.VideoCapture(0)
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

print("[INFO] Starting face capture. Look at the camera...")

count = 0
while count < 20:
    ret, frame = cam.read()
    if not ret:
        break
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    for (x, y, w, h) in faces:
        count += 1
        face = gray[y:y+h, x:x+w]
        cv2.imwrite(f"{save_path}/User.{user_id}.{count}.jpg", face)
        cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 0), 2)

    cv2.imshow('Capture Face', frame)
    if cv2.waitKey(100) & 0xFF == ord('q'):
        break

cam.release()
cv2.destroyAllWindows()

print(f"[INFO] Face data collected for user {user_id}.")
