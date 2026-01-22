-- Run this in Vercel Postgres Query Runner

CREATE TABLE IF NOT EXISTS restaurants (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  max_people INT,
  open_days JSONB,
  note TEXT
);

CREATE TABLE IF NOT EXISTS history (
  id VARCHAR(255) PRIMARY KEY,
  date VARCHAR(50) NOT NULL,
  restaurant_id VARCHAR(255),
  restaurant_name VARCHAR(255)
);
