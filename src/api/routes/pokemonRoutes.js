const express = require('express');

function createPokemonRoutes(pokemonService, authenticate) {
  const router = express.Router();

  // GET /api/pokemon - List all pokemon with pagination and filters
  router.get('/', authenticate, async (req, res, next) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const filters = {};

      if (req.query.name) {
        filters.name = req.query.name;
      }

      if (req.query.type) {
        filters.type = req.query.type;
      }

      const result = await pokemonService.listPokemon(page, limit, filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  });

  // GET /api/pokemon/:id - Get single pokemon details
  router.get('/:id', authenticate, async (req, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const pokemon = await pokemonService.getPokemonById(id);
      res.status(200).json(pokemon);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = createPokemonRoutes;
