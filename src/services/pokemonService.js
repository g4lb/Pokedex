const { NotFoundError, ValidationError } = require('../utils/errors');

class PokemonService {
  constructor(pokemonRepository) {
    this.pokemonRepository = pokemonRepository;
  }

  async listPokemon(page = 1, limit = 20, filters = {}) {
    // Validate pagination
    if (page < 1 || limit < 1 || limit > 100) {
      throw new ValidationError('Invalid pagination parameters');
    }

    const offset = (page - 1) * limit;
    const pokemon = await this.pokemonRepository.findAll(limit, offset, filters);
    const total = await this.pokemonRepository.count(filters);

    return {
      data: pokemon,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getPokemonById(id) {
    const pokemon = await this.pokemonRepository.findById(id);
    if (!pokemon) {
      throw new NotFoundError(`Pokemon with id ${id} not found`);
    }
    return pokemon;
  }
}

module.exports = PokemonService;
