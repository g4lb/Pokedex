class UserPokemonRepository {
  constructor(db) {
    this.db = db;
  }

  async addPokemon(userId, pokemonId) {
    const result = await this.db.query(
      'INSERT INTO owned_pokemon (user_id, pokemon_id) VALUES ($1, $2) RETURNING user_id, pokemon_id',
      [userId, pokemonId]
    );
    return result.rows[0];
  }

  async removePokemon(userId, pokemonId) {
    const result = await this.db.query(
      'DELETE FROM owned_pokemon WHERE user_id = $1 AND pokemon_id = $2 RETURNING user_id',
      [userId, pokemonId]
    );
    return result.rows[0];
  }

  async findUserPokemon(userId, limit, offset) {
    const result = await this.db.query(
      `SELECT p.* 
       FROM pokemon p 
       INNER JOIN owned_pokemon op ON p.id = op.pokemon_id 
       WHERE op.user_id = $1 
       ORDER BY p.id 
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return result.rows;
  }

  async countUserPokemon(userId) {
    const result = await this.db.query(
      'SELECT COUNT(*) FROM owned_pokemon WHERE user_id = $1',
      [userId]
    );
    return parseInt(result.rows[0].count);
  }

  async hasPokemon(userId, pokemonId) {
    const result = await this.db.query(
      'SELECT user_id FROM owned_pokemon WHERE user_id = $1 AND pokemon_id = $2',
      [userId, pokemonId]
    );
    return result.rows.length > 0;
  }
}

module.exports = UserPokemonRepository;
