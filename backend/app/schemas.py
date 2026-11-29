from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8)
    role: str = "farmer"
    language: str = "English"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class CropRequest(BaseModel):
    country: str = "India"
    state: str = ""
    district: str = ""
    soil_type: str = "Loamy"
    soil_moisture: float = 45
    temperature: float = 28
    humidity: float = 65
    rainfall: float = 120
    season: str = "Kharif"
    nitrogen: float = 70
    phosphorus: float = 45
    potassium: float = 45
    ph: float = 6.8


class YieldRequest(BaseModel):
    crop_name: str
    area_hectares: float = 1
    temperature: float = 28
    rainfall: float = 120
    humidity: float = 65
    soil_moisture: float = 45


class SoilRequest(BaseModel):
    moisture: float = 45
    ph: float = 6.8
    organic_carbon: float = 0.8
    nitrogen: float = 70
    phosphorus: float = 45
    potassium: float = 45


class ChatRequest(BaseModel):
    message: str = Field(min_length=2)
    language: str = "English"


class TranslationRequest(BaseModel):
    text: str
    target_language: str
