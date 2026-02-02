-- TreePlanterz Database Schema
-- Daily Planting Tracker

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS species_entries CASCADE;
DROP TABLE IF EXISTS entries CASCADE;
DROP TABLE IF EXISTS species CASCADE;
DROP TABLE IF EXISTS quotes CASCADE;
DROP TABLE IF EXISTS planters CASCADE;

-- Planters table
CREATE TABLE planters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  current_shift INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_planters_email ON planters(email);

-- Entries table
CREATE TABLE entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  planter_id UUID NOT NULL REFERENCES planters(id) ON DELETE CASCADE,
  block_number VARCHAR(100) NOT NULL,
  shift INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_entries_planter ON entries(planter_id);
CREATE INDEX idx_entries_created_at ON entries(created_at);
CREATE INDEX idx_entries_shift ON entries(shift);

-- Species entries table
CREATE TABLE species_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id UUID NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
  species_name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  bagup_number VARCHAR(100) NOT NULL,
  seed_lot VARCHAR(100),
  use_fertilizer BOOLEAN NOT NULL DEFAULT FALSE,
  fertilizer_price DECIMAL(10, 2) CHECK (fertilizer_price IS NULL OR fertilizer_price >= 0)
);

CREATE INDEX idx_species_entries_entry ON species_entries(entry_id);
CREATE INDEX idx_species_entries_species ON species_entries(species_name);

-- Species table
CREATE TABLE species (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) UNIQUE NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_species_name ON species(name);

-- Insert default species
INSERT INTO species (name, is_default) VALUES
  ('white pine', TRUE),
  ('black spruce', TRUE),
  ('white spruce', TRUE),
  ('douglas fir', TRUE),
  ('larch', TRUE);

-- Quotes table
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  author VARCHAR(255),
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_quotes_category ON quotes(category);

-- Insert sample quotes (will add more later)
INSERT INTO quotes (text, author, category) VALUES
  ('The best time to plant a tree was 20 years ago. The second best time is now.', 'Chinese Proverb', 'motivation'),
  ('He who plants a tree plants a hope.', 'Lucy Larcom', 'hope'),
  ('Someone is sitting in the shade today because someone planted a tree a long time ago.', 'Warren Buffett', 'legacy');
