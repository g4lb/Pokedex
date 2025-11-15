class PokemonRepository {
  constructor(db) {
    this.db = db;
  }

  async findAll(limit, offset, filters = {}) {
    let query = 'SELECT * FROM pokemon WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    // Apply filters
    if (filters.name) {
      query += ` AND LOWER(name) LIKE LOWER($${paramIndex})`;
      params.push(`%${filters.name}%`);
      paramIndex++;
    }

    if (filters.type) {
      query += ` AND (LOWER(type1) = LOWER($${paramIndex}) OR LOWER(type2) = LOWER($${paramIndex}))`;
      params.push(filters.type);
      paramIndex++;
    }

    // Add ordering and pagination
    query += ` ORDER BY id LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const result = await this.db.query(query, params);
    return result.rows;
  }

  async count(filters = {}) {
    let query = 'SELECT COUNT(*) FROM pokemon WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (filters.name) {
      query += ` AND LOWER(name) LIKE LOWER($${paramIndex})`;
      params.push(`%${filters.name}%`);
      paramIndex++;
    }

    if (filters.type) {
      query += ` AND (LOWER(type1) = LOWER($${paramIndex}) OR LOWER(type2) = LOWER($${paramIndex}))`;
      params.push(filters.type);
      paramIndex++;
    }

    const result = await this.db.query(query, params);
    return parseInt(result.rows[0].count);
  }

  async findById(id) {
    const result = await this.db.query(
      'SELECT * FROM pokemon WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }
}

module.exports = PokemonRepository;
