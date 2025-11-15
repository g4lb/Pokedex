const { NotFoundError, ConflictError, ValidationError } = require('../utils/errors');

class CollectionService {
  constructor(userPokemonRepository, pokemonRepository) {
    this.userPokemonRepository = userPokemonRepository;
    this.pokemonRepository = pokemonRepository;
  }

  async addPokemonToCollection(userId, pokemonId) {
    // Check if Pokemon exists
    const pokemon = await this.pokemonRepository.findById(pokemonId);
    if (!pokemon) {
      throw new NotFoundError(`Pokemon with id ${pokemonId} not found`);
    }

    // Check if user already has this Pokemon
    const hasPokemon = await this.userPokemonRepository.hasPokemon(userId, pokemonId);
    if (hasPokemon) {
      throw new ConflictError('Pokemon already in collection');
    }

    await this.userPokemonRepository.addPokemon(userId, pokemonId);
    return pokemon;
  }

  async removePokemonFromCollection(userId, pokemonId) {
    const result = await this.userPokemonRepository.removePokemon(userId, pokemonId);
    if (!result) {
      throw new NotFoundError('Pokemon not found in collection');
    }
    return { message: 'Pokemon removed from collection' };
  }

  async getUserCollection(userId, page = 1, limit = 20) {
    // Validate pagination
    if (page < 1 || limit < 1 || limit > 100) {
      throw new ValidationError('Invalid pagination parameters');
    }

    const offset = (page - 1) * limit;
    const pokemon = await this.userPokemonRepository.findUserPokemon(userId, limit, offset);
    const total = await this.userPokemonRepository.countUserPokemon(userId);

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
}

module.exports = CollectionService;
