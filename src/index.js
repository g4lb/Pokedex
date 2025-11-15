require('dotenv').config();
const express = require('express');
const logger = require('./utils/logger');
const { errorHandler } = require('./api/middleware/errorMiddleware');

// Import DI container
const container = require('./container');

// Import route and middleware factories
const createAuthRoutes = require('./api/routes/authRoutes');
const createPokemonRoutes = require('./api/routes/pokemonRoutes');
const createCollectionRoutes = require('./api/routes/collectionRoutes');
const createAuthMiddleware = require('./api/middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Create middleware with dependencies
const authenticate = createAuthMiddleware(
  container.services.authService,
  container.repositories.userRepository
);

// Create routes with dependencies
const authRoutes = createAuthRoutes(container.services.authService);
const pokemonRoutes = createPokemonRoutes(container.services.pokemonService, authenticate);
const collectionRoutes = createCollectionRoutes(container.services.collectionService, authenticate);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/pokemon', pokemonRoutes);
app.use('/api/collection', collectionRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: { message: 'Route not found', statusCode: 404 } });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});
