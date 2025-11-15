require('dotenv').config();
const db = require('./db');
const logger = require('../utils/logger');
const pokemonData = require('./pokemon.json');

async function seedDatabase() {
  try {
    logger.info('Starting database seeding...');
    
    // Check if pokemon already exist
    const result = await db.query('SELECT COUNT(*) FROM pokemon');
    const count = parseInt(result.rows[0].count);
    
    if (count > 0) {
      logger.info(`Database already contains ${count} pokemon. Skipping seed.`);
      process.exit(0);
    }
    
    // Insert pokemon data
    logger.info(`Seeding ${pokemonData.length} pokemon...`);
    
    for (const pokemon of pokemonData) {
      const name = typeof pokemon.name === 'string' ? pokemon.name : pokemon.name?.english;
      const types = Array.isArray(pokemon.type) ? pokemon.type : [pokemon.type1, pokemon.type2].filter(Boolean);
      const type1 = types?.[0] || 'Unknown';
      const type2 = types?.[1] || null;

      const base = pokemon.base || {};
      const hp = base.HP ?? pokemon.hp ?? 0;
      const attack = base.Attack ?? pokemon.attack ?? 0;
      const defense = base.Defense ?? pokemon.defense ?? 0;
      const spAtk = base['Sp. Attack'] ?? pokemon.sp_atk ?? 0;
      const spDef = base['Sp. Defense'] ?? pokemon.sp_def ?? 0;
      const speed = base.Speed ?? pokemon.speed ?? 0;
      const total = base.Total ?? pokemon.total ?? (hp + attack + defense + spAtk + spDef + speed);

      await db.query(
        `INSERT INTO pokemon (id, name, type1, type2, total, hp, attack, defense, sp_atk, sp_def, speed, generation, legendary)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         ON CONFLICT (id) DO NOTHING`,
        [
          pokemon.id,
          name,
          type1,
          type2,
          total,
          hp,
          attack,
          defense,
          spAtk,
          spDef,
          speed,
          pokemon.generation ?? 1,
          pokemon.legendary ?? false
        ]
      );
    }
    
    logger.info('Database seeding completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();
