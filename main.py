from fastapi import FastAPI, File, UploadFile, Form, Response
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
import cv2
import numpy as np
from PIL import Image
import io

app = FastAPI(title="Sistem Deteksi Sampah API")

# Izinkan akses dari file HTML lokal
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Model
MODEL_PATH = "best.pt"
try:
    print("Memuat model YOLO...")
    model = YOLO(MODEL_PATH)
    print("Model siap!")
except Exception as e:
    print(f"Error load model: {e}")
    model = None

@app.post("/detect/")
async def detect_trash(
    file: UploadFile = File(...), 
    conf_threshold: float = Form(0.25)
):
    if not model:
        return {"error": "Model tidak tersedia"}

    try:
        # Baca gambar dari request web
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        image_np = np.array(image)
        image_bgr = cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR)

        # Proses Deteksi
        results = model.predict(source=image_bgr, conf=conf_threshold, verbose=False)
        annotated_frame = results[0].plot()

        # Encode gambar hasil deteksi
        success, encoded_image = cv2.imencode('.jpg', annotated_frame)
        if not success:
            return {"error": "Gagal encode gambar"}

        # Kembalikan gambar langsung ke web
        return Response(content=encoded_image.tobytes(), media_type="image/jpeg")

    except Exception as e:
        return {"error": str(e)}