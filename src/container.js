// Dependency Injection Container
// Instantiates all services and repositories with their dependencies

const db = require('./data/db');

// Import repository classes
const UserRepository = require('./data/repositories/userRepository');
const PokemonRepository = require('./data/repositories/pokemonRepository');
const UserPokemonRepository = require('./data/repositories/userPokemonRepository');

// Import service classes
const AuthService = require('./services/authService');
const PokemonService = require('./services/pokemonService');
const CollectionService = require('./services/collectionService');

// Instantiate repositories with db dependency
const userRepository = new UserRepository(db);
const pokemonRepository = new PokemonRepository(db);
const userPokemonRepository = new UserPokemonRepository(db);

// Instantiate services with repository dependencies
const authService = new AuthService(userRepository);
const pokemonService = new PokemonService(pokemonRepository);
const collectionService = new CollectionService(userPokemonRepository, pokemonRepository);

// Export configured instances
module.exports = {
  db,
  repositories: {
    userRepository,
    pokemonRepository,
    userPokemonRepository,
  },
  services: {
    authService,
    pokemonService,
    collectionService,
  },
};
