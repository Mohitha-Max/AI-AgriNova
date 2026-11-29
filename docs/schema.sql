CREATE TYPE user_role AS ENUM ('farmer', 'expert', 'admin');

CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'farmer',
  language VARCHAR(20) DEFAULT 'English',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE farms (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  name VARCHAR(120), country VARCHAR(80), state VARCHAR(80), district VARCHAR(80),
  area_hectares DOUBLE PRECISION, soil_type VARCHAR(80)
);

CREATE TABLE activities (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  kind VARCHAR(50) NOT NULL,
  input_data JSONB NOT NULL,
  result_data JSONB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE chat_history (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  language VARCHAR(20),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- `activities.kind` stores crop_recommendation, yield_prediction, soil_analysis,
-- disease_detection, weather alerts, translations, and voice interaction logs.
-- Split these into dedicated tables when retention or reporting needs diverge.
