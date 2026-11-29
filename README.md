# AI-AgriNova

AI-AgriNova is a complete, responsive smart-agriculture MVP based on the supplied
project brief. It combines a React farmer dashboard with a FastAPI backend,
PostgreSQL-ready storage, AI/ML training scaffolding, and adapters for external
weather, chatbot, translation, voice, and computer-vision services.

## Included modules

- JWT registration/login, password hashing, profile, and role-based admin access
- Top-five crop recommendation with suitability, yield, water, season, and fertilizer guidance
- Crop yield prediction with risk, confidence, production, and projection chart
- Soil health analysis and improvement recommendations
- JPG/PNG disease-screening workflow with treatment and prevention guidance
- Current weather and seven-day forecast endpoints
- Multilingual chatbot history, browser voice input/output, and translation adapter
- Farmer dashboard, alerts, analytics charts, digital farm record placeholder, and admin monitoring
- Docker deployment, PostgreSQL schema, architecture diagram, and crop-model training pipeline

The demo service logic works without API keys. Set provider keys and replace the
adapter/fallback functions before using recommendations for real farm decisions.

## Run with Docker

1. Install Docker Desktop.
2. From this folder run:

```powershell
docker compose up --build
```

3. Open `http://localhost:3000`. API documentation is at `http://localhost:8000/docs`.

To add the demo admin:

```powershell
docker compose exec backend python -m app.seed
```

Admin login: `admin@agrinova.ai` / `Admin@123`. Change this immediately outside a demo.

## Run locally

Backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Frontend, in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

The local backend defaults to SQLite for easy setup. Set `DATABASE_URL` to use PostgreSQL.

## External integrations

- Add `OPENWEATHER_API_KEY` for live current weather.
- Replace the demo chat handler with OpenAI or Llama 3 in `backend/app/main.py`.
- Replace the translation adapter with Google Translate or LibreTranslate.
- Browser Web Speech APIs provide the current voice demo; Whisper and managed TTS can be connected behind new FastAPI endpoints.
- Replace filename-based disease fallback with a TensorFlow model inference adapter.
- NASA POWER and SoilGrids can be added to the weather/soil adapters and cached by location.

## ML training

Train a crop classifier using a CSV with `nitrogen`, `phosphorus`, `potassium`,
`temperature`, `humidity`, `ph`, `rainfall`, and `label`:

```powershell
cd backend
python ml/train_crop_model.py data/crops.csv --output models/crop_recommendation.joblib
```

Validate the model on region-specific data before deploying it. Track dataset
version, metrics, bias, drift, and agronomist approval.

## Security and production checklist

- Replace all demo secrets and credentials.
- Restrict CORS to the deployed frontend.
- Use HTTPS, rate limits, email verification, password reset tokens, and audit logs.
- Add Alembic migrations, automated tests, monitoring, backups, and object storage.
- Require agricultural-expert review for treatment and pesticide recommendations.

See [architecture](docs/architecture.md) and [database schema](docs/schema.sql).
