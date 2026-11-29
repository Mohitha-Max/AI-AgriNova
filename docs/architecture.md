# AI-AgriNova Architecture

```mermaid
flowchart LR
  U[Farmer / Expert / Admin] --> UI[React Responsive Web App]
  UI -->|JWT + REST| API[FastAPI Application]
  API --> AUTH[Authentication and RBAC]
  API --> AG[Crop, Yield, Soil Services]
  API --> CV[Disease Vision Adapter]
  API --> NLP[Chat, Voice, Translation Adapters]
  API --> CLIMATE[Weather and Climate API Adapter]
  API --> DB[(PostgreSQL)]
  AG --> ML[Scikit-learn Model Artifacts]
  CV --> CNN[TensorFlow / EfficientNet Model]
  CLIMATE --> EXT[OpenWeather / NASA POWER / SoilGrids]
```

The current application includes deterministic fallback services so every workflow
is demonstrable without paid API keys or trained model files. Production model
adapters can replace the fallback functions without changing the frontend API.

## Production scaling

- Run FastAPI behind a managed load balancer with multiple workers.
- Store uploaded images in object storage and process vision jobs asynchronously.
- Add Redis for caching weather data, rate limiting, and background jobs.
- Use Alembic migrations and managed PostgreSQL backups.
- Put all secrets in the deployment platform's secret manager.
- Restrict CORS and add audit logs, request limits, and model monitoring.
