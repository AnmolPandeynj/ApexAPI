const jwt = require('jsonwebtoken');
const config = require('../config/environment');

/**
 * Token Service – encapsulates all JWT operations.
 */
class TokenService {
  /**
   * Generate an access token.
   * @param {object} user - User object with id, email, role
   * @returns {string} JWT access token
   */
  static generateAccessToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  }

  /**
   * Generate a refresh token.
   * @param {object} user - User object with id
   * @returns {string} JWT refresh token
   */
  static generateRefreshToken(user) {
    return jwt.sign(
      { id: user.id },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn }
    );
  }

  /**
   * Generate both access and refresh tokens.
   * @param {object} user
   * @returns {{ accessToken: string, refreshToken: string }}
   */
  static generateTokenPair(user) {
    return {
      accessToken: this.generateAccessToken(user),
      refreshToken: this.generateRefreshToken(user),
    };
  }

  /**
   * Verify a refresh token.
   * @param {string} token
   * @returns {object} Decoded payload
   */
  static verifyRefreshToken(token) {
    return jwt.verify(token, config.jwt.refreshSecret);
  }
}

module.exports = TokenService;
