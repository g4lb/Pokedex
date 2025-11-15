const { UnauthorizedError } = require('../../utils/errors');

function createAuthMiddleware(authService, userRepository) {
  async function authenticate(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new UnauthorizedError('No token provided');
      }

      const token = authHeader.substring(7);
      const decoded = authService.verifyToken(token);
      
      const user = await userRepository.findById(decoded.userId);
      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  }

  return authenticate;
}

module.exports = createAuthMiddleware;
