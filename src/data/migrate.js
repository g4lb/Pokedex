require('dotenv').config();
const db = require('./db');
const logger = require('../utils/logger');

const migrations = [
  // Users table
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,

  // Create index on email
  `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`,

  // Pokemon table
  `CREATE TABLE IF NOT EXISTS pokemon (
    id INTEGER PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type1 VARCHAR(50) NOT NULL,
    type2 VARCHAR(50),
    total INTEGER,
    hp INTEGER,
    attack INTEGER,
    defense INTEGER,
    sp_atk INTEGER,
    sp_def INTEGER,
    speed INTEGER,
    generation INTEGER,
    legendary BOOLEAN DEFAULT FALSE
  )`,

  // Create index on name and types for filtering
  `CREATE INDEX IF NOT EXISTS idx_pokemon_name ON pokemon(name)`,
  `CREATE INDEX IF NOT EXISTS idx_pokemon_type1 ON pokemon(type1)`,
  `CREATE INDEX IF NOT EXISTS idx_pokemon_type2 ON pokemon(type2)`,

  // Owned Pokemon (ownership)
  `CREATE TABLE IF NOT EXISTS owned_pokemon (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pokemon_id INTEGER NOT NULL REFERENCES pokemon(id) ON DELETE CASCADE,
    PRIMARY KEY(user_id, pokemon_id)
  )`,

  // Create index for faster lookups
  `CREATE INDEX IF NOT EXISTS idx_owned_pokemon_user ON owned_pokemon(user_id)`,
];

async function runMigrations() {
  try {
    logger.info('Starting database migrations...');
    
    for (const migration of migrations) {
      await db.query(migration);
    }
    
    logger.info('Migrations completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
