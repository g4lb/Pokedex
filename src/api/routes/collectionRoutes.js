const express = require('express');

function createCollectionRoutes(collectionService, authenticate) {
  const router = express.Router();

  // GET /api/collection - Get user's pokemon collection
  router.get('/', authenticate, async (req, res, next) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const result = await collectionService.getUserCollection(req.user.id, page, limit);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  });

  // POST /api/collection - Add pokemon to collection
  router.post('/', authenticate, async (req, res, next) => {
    try {
      const { pokemon_id } = req.body;
      const result = await collectionService.addPokemonToCollection(req.user.id, pokemon_id);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  });

  // DELETE /api/collection/:pokemonId - Remove pokemon from collection
  router.delete('/:pokemonId', authenticate, async (req, res, next) => {
    try {
      const pokemonId = parseInt(req.params.pokemonId);
      const result = await collectionService.removePokemonFromCollection(req.user.id, pokemonId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = createCollectionRoutes;
