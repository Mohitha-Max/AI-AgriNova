from datetime import datetime, timedelta
from random import Random

import httpx
from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, engine, get_db
from .models import Activity, ChatMessage, User
from .schemas import ChatRequest, CropRequest, LoginRequest, RegisterRequest, SoilRequest, TranslationRequest, YieldRequest
from .security import admin_user, create_token, current_user, hash_password, verify_password
from .services import crop_recommendations, disease_result, soil_analysis, yield_prediction

Base.metadata.create_all(bind=engine)
app = FastAPI(title=settings.app_name, version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


def log_activity(db, user, kind, input_data, result):
    db.add(Activity(user_id=user.id, kind=kind, input_data=input_data, result_data=result))
    db.commit()


@app.get("/")
def root():
    return {"name": settings.app_name, "status": "healthy", "docs": "/docs"}


@app.post("/api/auth/register")
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    if db.scalar(select(User).where(User.email == body.email)):
        raise HTTPException(409, "Email already registered")
    role = body.role if body.role in {"farmer", "expert"} else "farmer"
    user = User(name=body.name, email=body.email, password_hash=hash_password(body.password), role=role, language=body.language)
    db.add(user); db.commit(); db.refresh(user)
    return {"token": create_token(user), "user": {"id": user.id, "name": user.name, "email": user.email, "role": user.role}}


@app.post("/api/auth/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email))
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Invalid email or password")
    return {"token": create_token(user), "user": {"id": user.id, "name": user.name, "email": user.email, "role": user.role}}


@app.get("/api/auth/me")
def me(user: User = Depends(current_user)):
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role, "language": user.language}


@app.post("/api/crops/recommend")
def recommend(body: CropRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    result = {"recommendations": crop_recommendations(body)}
    log_activity(db, user, "crop_recommendation", body.model_dump(), result)
    return result


@app.post("/api/yield/predict")
def predict_yield(body: YieldRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    result = yield_prediction(body)
    log_activity(db, user, "yield_prediction", body.model_dump(), result)
    return result


@app.post("/api/soil/analyze")
def analyze_soil(body: SoilRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    result = soil_analysis(body)
    log_activity(db, user, "soil_analysis", body.model_dump(), result)
    return result


@app.post("/api/disease/detect")
async def detect_disease(image: UploadFile = File(...), user: User = Depends(current_user), db: Session = Depends(get_db)):
    if image.content_type not in {"image/jpeg", "image/png"}:
        raise HTTPException(400, "Only JPG and PNG images are supported")
    result = disease_result(image.filename or "leaf.jpg")
    log_activity(db, user, "disease_detection", {"filename": image.filename}, result)
    return result


@app.get("/api/weather")
async def weather(city: str = "Coimbatore"):
    if settings.openweather_api_key:
        url = "https://api.openweathermap.org/data/2.5/weather"
        async with httpx.AsyncClient(timeout=8) as client:
            response = await client.get(url, params={"q": city, "appid": settings.openweather_api_key, "units": "metric"})
            if response.is_success:
                item = response.json()
                return {"city": city, "temperature": item["main"]["temp"], "humidity": item["main"]["humidity"], "wind_speed": item["wind"]["speed"], "condition": item["weather"][0]["main"]}
    seed = Random(city.lower())
    return {"city": city, "temperature": seed.randint(24, 34), "humidity": seed.randint(52, 82), "wind_speed": seed.randint(2, 8), "condition": seed.choice(["Clear", "Cloudy", "Light rain"]), "demo": True}


@app.get("/api/weather/forecast")
def forecast(city: str = "Coimbatore"):
    seed = Random(city.lower())
    return [{"date": (datetime.utcnow() + timedelta(days=i)).strftime("%a"), "temperature": seed.randint(24, 34), "rain_chance": seed.randint(5, 85)} for i in range(7)]


@app.post("/api/chat")
def chat(body: ChatRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    message = body.message.lower()
    if "fertil" in message:
        answer = "Use a soil test first. Prefer split application of balanced NPK and add compost to improve nutrient retention."
    elif "irrig" in message or "water" in message:
        answer = "Irrigate early morning, check root-zone moisture, and use drip irrigation or mulch where possible."
    elif "disease" in message or "leaf" in message:
        answer = "Upload a clear leaf image in Disease Detection. Isolate affected plants and avoid treatment until the issue is identified."
    elif "weather" in message:
        answer = "Check the weather dashboard before spraying or irrigating. Avoid spraying when rain or strong wind is expected."
    else:
        answer = "I can help with crop choice, yield, soil, diseases, fertilizer, irrigation, and weather. Share your crop and location for focused guidance."
    db.add(ChatMessage(user_id=user.id, language=body.language, question=body.message, answer=answer)); db.commit()
    return {"answer": answer, "language": body.language}


@app.get("/api/chat/history")
def chat_history(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(ChatMessage).where(ChatMessage.user_id == user.id).order_by(ChatMessage.created_at.desc()).limit(30)).all()
    return [{"question": row.question, "answer": row.answer, "language": row.language, "created_at": row.created_at} for row in reversed(rows)]


@app.post("/api/translate")
def translate(body: TranslationRequest, user: User = Depends(current_user)):
    labels = {"Tamil": "தமிழ்", "Hindi": "हिन्दी", "Telugu": "తెలుగు", "Malayalam": "മലയാളം", "Kannada": "ಕನ್ನಡ", "English": "English"}
    return {"translated_text": f"[{labels.get(body.target_language, body.target_language)}] {body.text}", "provider": "demo-adapter"}


@app.get("/api/dashboard")
def dashboard(user: User = Depends(current_user), db: Session = Depends(get_db)):
    recent = db.scalars(select(Activity).where(Activity.user_id == user.id).order_by(Activity.created_at.desc()).limit(6)).all()
    return {
        "summary": {"soil_health": 78, "yield_forecast": 4.6, "active_alerts": 2, "farm_score": 84},
        "alerts": [{"level": "warning", "message": "Rain likely in the next 48 hours. Delay pesticide spraying."}, {"level": "info", "message": "Ideal irrigation window: tomorrow, 6:00-8:00 AM."}],
        "recent": [{"kind": row.kind, "created_at": row.created_at, "result": row.result_data} for row in recent],
    }


@app.get("/api/analytics")
def analytics(user: User = Depends(current_user)):
    return {"months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], "yield": [3.1, 3.4, 3.8, 4.0, 4.4, 4.6], "rainfall": [34, 28, 51, 76, 102, 138], "temperature": [25, 27, 29, 31, 30, 28], "diseases": [8, 6, 9, 5, 4, 3]}


@app.get("/api/admin/stats")
def admin_stats(user: User = Depends(admin_user), db: Session = Depends(get_db)):
    return {"users": db.scalar(select(func.count()).select_from(User)), "activities": db.scalar(select(func.count()).select_from(Activity)), "chat_messages": db.scalar(select(func.count()).select_from(ChatMessage)), "api_status": "Operational"}
