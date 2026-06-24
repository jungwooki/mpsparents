from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS 설정 (React에서 호출 가능하게)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
async def analyze_image(
    radius: UploadFile = File(...),
    ulna: UploadFile = File(...),
    femur: UploadFile = File(...)
):
    # 🔥 지금은 테스트용 가짜 AI 결과
    return {
        "radiusStage": 3,
        "ulnaStage": 3
    }
