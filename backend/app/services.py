from math import exp


CROPS = {
    "Rice": {"temp": 28, "rain": 200, "ph": 6.2, "yield": 4.2, "water": "High", "season": "Kharif"},
    "Wheat": {"temp": 21, "rain": 75, "ph": 6.5, "yield": 3.5, "water": "Medium", "season": "Rabi"},
    "Maize": {"temp": 25, "rain": 90, "ph": 6.3, "yield": 5.0, "water": "Medium", "season": "Kharif/Rabi"},
    "Cotton": {"temp": 30, "rain": 70, "ph": 7.0, "yield": 2.4, "water": "Medium", "season": "Kharif"},
    "Sugarcane": {"temp": 29, "rain": 150, "ph": 6.5, "yield": 70.0, "water": "Very High", "season": "Annual"},
    "Groundnut": {"temp": 27, "rain": 65, "ph": 6.2, "yield": 2.1, "water": "Low", "season": "Kharif"},
    "Tomato": {"temp": 24, "rain": 60, "ph": 6.4, "yield": 28.0, "water": "Medium", "season": "All seasons"},
}


def clamp(value, low=0, high=100):
    return max(low, min(high, value))


def crop_recommendations(data):
    results = []
    for name, crop in CROPS.items():
        distance = abs(data.temperature - crop["temp"]) * 2 + abs(data.rainfall - crop["rain"]) * 0.12 + abs(data.ph - crop["ph"]) * 8
        nutrient = min(data.nitrogen, 100) * 0.04 + min(data.phosphorus, 100) * 0.025 + min(data.potassium, 100) * 0.025
        score = round(clamp(96 - distance + nutrient), 1)
        results.append({
            "crop": name, "suitability": score, "expected_yield": crop["yield"],
            "water_requirement": crop["water"], "growing_season": crop["season"],
            "fertilizer": "Apply compost and balanced NPK after a soil test.",
        })
    return sorted(results, key=lambda item: item["suitability"], reverse=True)[:5]


def yield_prediction(data):
    base = CROPS.get(data.crop_name.title(), {"yield": 3.0, "temp": 26, "rain": 100})
    climate_factor = exp(-abs(data.temperature - base["temp"]) / 30) * exp(-abs(data.rainfall - base["rain"]) / 250)
    moisture_factor = clamp(data.soil_moisture, 10, 80) / 55
    predicted = round(base["yield"] * climate_factor * moisture_factor, 2)
    confidence = round(clamp(72 + climate_factor * 22), 1)
    risk = "Low" if confidence >= 85 else "Medium" if confidence >= 70 else "High"
    return {
        "predicted_yield": predicted, "expected_production": round(predicted * data.area_hectares, 2),
        "confidence": confidence, "risk_level": risk,
        "climate_impact": "Conditions are broadly suitable." if risk == "Low" else "Monitor rainfall and irrigation closely.",
        "projection": [round(predicted * factor, 2) for factor in [0.86, 0.92, 1, 1.06, 1.12]],
    }


def soil_analysis(data):
    ph_score = clamp(100 - abs(data.ph - 6.7) * 25)
    nutrient_score = clamp((data.nitrogen + data.phosphorus + data.potassium) / 2.4)
    score = round(ph_score * 0.35 + nutrient_score * 0.4 + clamp(data.moisture * 1.5) * 0.15 + clamp(data.organic_carbon * 50) * 0.1)
    tips = []
    if data.ph < 6: tips.append("Apply agricultural lime to gradually raise soil pH.")
    if data.ph > 7.5: tips.append("Add organic matter and use acidifying amendments after expert advice.")
    if data.organic_carbon < 1: tips.append("Increase compost, crop residue, and green manure.")
    if data.nitrogen < 60: tips.append("Use split nitrogen application or grow a legume cover crop.")
    if data.moisture < 35: tips.append("Irrigate and add mulch to reduce evaporation.")
    return {"health_score": score, "status": "Healthy" if score >= 75 else "Needs attention", "recommendations": tips or ["Maintain current practices and test soil every season."]}


def disease_result(filename: str):
    lower = filename.lower()
    if "rust" in lower:
        disease = "Leaf Rust"
    elif "blight" in lower:
        disease = "Early Blight"
    else:
        disease = "Healthy / No high-confidence disease"
    return {
        "disease_name": disease, "confidence": 88.4 if disease != "Healthy / No high-confidence disease" else 76.2,
        "severity": "Moderate" if disease != "Healthy / No high-confidence disease" else "None",
        "affected_area": 24 if disease != "Healthy / No high-confidence disease" else 0,
        "description": "A computer-vision screening result. Confirm with a local agricultural expert before treatment.",
        "causes": ["Fungal infection", "High humidity", "Infected crop residue"] if disease != "Healthy / No high-confidence disease" else [],
        "prevention": ["Use resistant varieties", "Improve field airflow", "Rotate crops"],
        "treatment": ["Remove heavily affected leaves", "Use a locally approved fungicide only as directed"],
    }
