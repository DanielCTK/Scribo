import logging
import os
import time
import cv2
import json
import numpy as np
import tensorflow as tf
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# --- 1. CONFIG ---
for handler in logging.root.handlers[:]:
    logging.root.removeHandler(handler)

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("ScribbleScan")

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, 'model')
MEMORY_FILE = os.path.join(BASE_DIR, 'memory.json')
IMG_SIZE = 28 

# MAPS (Cập nhật khớp với model Colab mới)
CHAR_MAP = {i: chr(i + 65) for i in range(26)}
DIGIT_MAP = {i: str(i) for i in range(10)}

# Danh sách ký tự đặc biệt MỚI (Khớp với code Colab ở trên)
# Lưu ý: Model mới bao gồm cả G, g để test
SPECIAL_CHARS_LIST = ['!', '@', '#', '$', '%', '&', '?', '+', '-', '=', '(', ')', '<', '>', '{', '}', '[', ']', '*', 'G', 'g'] 
SPECIAL_MAP = {i: char for i, char in enumerate(SPECIAL_CHARS_LIST)}

# LOAD MODELS
def load_ai_model(filename):
    path = os.path.join(MODEL_DIR, filename)
    try: return tf.keras.models.load_model(path)
    except: return None

model_digits = load_ai_model('model_so.h5')
model_letters = load_ai_model('model_chu.h5')
model_special = load_ai_model('model_dac_biet.h5')

# --- 2. MEMORY SYSTEM ---
global_memory = []
if os.path.exists(MEMORY_FILE):
    try:
        with open(MEMORY_FILE, 'r') as f: global_memory = json.load(f)
    except: pass

def save_memory():
    with open(MEMORY_FILE, 'w') as f: json.dump(global_memory, f)

def check_memory(input_flat, type_model):
    if not global_memory: return None
    best_match = None
    min_mse = 1000000
    for item in global_memory:
        if item['type'] != type_model: continue
        mse = np.mean((np.array(input_flat) - np.array(item['image'])) ** 2)
        if mse < 0.05 and mse < min_mse:
            min_mse = mse
            best_match = item['label']
    return best_match

last_processed_roi = {}

# --- 3. PROCESSING LOGIC ---
def process_image(img_gray, type_model):
    # Blur
    blurred = cv2.GaussianBlur(img_gray, (5, 5), 0)
    
    # Threshold: Dùng OTSU
    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    
    # Morph Open: Xóa nhiễu
    kernel = np.ones((3, 3), np.uint8)
    thresh = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel)
    
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    if not contours: return []

    # --- LOGIC LỌC MỚI CHO KÝ TỰ ĐẶC BIỆT ---
    valid_rois = []
    
    # Tìm vật thể to nhất để làm chuẩn
    max_area = 0
    for c in contours:
        max_area = max(max_area, cv2.contourArea(c))
    
    # Sắp xếp contours từ trái sang phải
    boundingBoxes = [cv2.boundingRect(c) for c in contours]
    (contours, boundingBoxes) = zip(*sorted(zip(contours, boundingBoxes), key=lambda b: b[1][0]))

    for c in contours:
        x, y, w, h = cv2.boundingRect(c)
        area = w * h
        
        # Ngưỡng lọc nhiễu
        min_area_threshold = 50 # Mặc định cho số/chữ
        
        # Ký tự đặc biệt (dấu chấm, phẩy, gạch ngang) rất nhỏ
        # Nên ta hạ thấp ngưỡng lọc xuống
        if type_model == 'special':
            min_area_threshold = 20 

        # Chỉ lấy những vật thể có kích thước đáng kể so với vật thể to nhất
        # Hoặc lớn hơn ngưỡng tối thiểu
        if area > min_area_threshold:
            # Nếu là ký tự đặc biệt, chấp nhận các mảnh nhỏ (như dấu chấm)
            # Nếu là số/chữ, yêu cầu khắt khe hơn để tránh nhiễu
            if type_model == 'special' or area > (max_area * 0.1):
                roi = thresh[y:y+h, x:x+w]
                valid_rois.append(roi)
                
    return valid_rois

def preprocess_for_ai(roi):
    h, w = roi.shape
    max_dim = max(h, w)
    
    # Padding rộng hơn cho AI dễ nhìn
    pad_amt = int(max_dim * 0.2) # Padding 20%
    pad_top = (max_dim - h) // 2 + pad_amt
    pad_bottom = max_dim - h - pad_top + pad_amt * 2
    pad_left = (max_dim - w) // 2 + pad_amt
    pad_right = max_dim - w - pad_left + pad_amt * 2
    
    padded = cv2.copyMakeBorder(roi, pad_top, pad_bottom, pad_left, pad_right, cv2.BORDER_CONSTANT, value=0)
    resized = cv2.resize(padded, (IMG_SIZE, IMG_SIZE), interpolation=cv2.INTER_AREA)
    normalized = resized.astype('float32') / 255.0
    return normalized.reshape(1, IMG_SIZE, IMG_SIZE, 1)

# --- 4. API ---
@app.post("/predict")
async def predict(
    type: str = Form(..., description="digit, letter, special"),
    file: UploadFile = File(...)
):
    if type == 'digit':   model, label_map = model_digits, DIGIT_MAP
    elif type == 'letter': model, label_map = model_letters, CHAR_MAP
    elif type == 'special': model, label_map = model_special, SPECIAL_MAP
    else: return {"success": False, "error": "Invalid type"}

    if not model: return {"success": False, "error": "Model not loaded"}

    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
        
        # Truyền type vào để logic xử lý biết đường lọc
        rois = process_image(img, type)
        
        if not rois: return {"success": False, "text": "", "error": "No character detected"}

        result_text = ""
        total_conf = 0.0

        for roi in rois:
            processed_img = preprocess_for_ai(roi)
            input_flat = processed_img.flatten().tolist()
            
            # Lưu lại để dùng cho Correct
            last_processed_roi['image'] = input_flat
            last_processed_roi['type'] = type

            # 1. Check Memory
            mem_res = check_memory(input_flat, type)
            if mem_res:
                char, conf = mem_res, 100.0
                logger.info(f"🧠 Memory hit: {char}")
            else:
                # 2. Check AI
                pred = model.predict(processed_img, verbose=0)
                idx = int(np.argmax(pred))
                conf = float(np.max(pred) * 100)
                char = label_map.get(idx, "?")
                logger.info(f"🤖 AI prediction: {char} ({conf:.1f}%)")

            result_text += char
            total_conf += conf

        avg_conf = float(round(total_conf / len(rois), 2)) if rois else 0.0
        return {"success": True, "text": result_text, "confidence": avg_conf}

    except Exception as e:
        logger.exception("Error")
        return {"success": False, "error": str(e)}

class CorrectionData(BaseModel):
    correct_label: str
    type: str

@app.post("/correct")
async def correct_prediction(data: CorrectionData):
    if 'image' not in last_processed_roi:
        return {"success": False, "error": "No image to correct"}
    
    global_memory.append({
        "image": last_processed_roi['image'],
        "label": data.correct_label,
        "type": data.type
    })
    save_memory()
    return {"success": True, "message": f"Learned: {data.correct_label}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)