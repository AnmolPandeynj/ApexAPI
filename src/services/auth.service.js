const { User } = require('../models');
const TokenService = require('./token.service');
const ApiError = require('../utils/ApiError');

/**
 * Auth Service – handles registration, login, token refresh, and logout.
 * All business logic lives here; controllers remain thin.
 */
class AuthService {
  /**
   * Register a new user.
   */
  static async register({ name, email, password, role }) {
    // Check for existing email
    const existing = await User.scope('withPassword').findOne({ where: { email } });
    if (existing) {
      throw ApiError.conflict('Email is already registered');
    }

    // Create user
    const user = await User.create({ name, email, password, role });

    // Generate tokens
    const tokens = TokenService.generateTokenPair(user);

    // Store refresh token
    await User.update(
      { refresh_token: tokens.refreshToken },
      { where: { id: user.id } }
    );

    return {
      user: user.toJSON(),
      tokens,
    };
  }

  /**
   * Login with email and password.
   */
  static async login({ email, password }) {
    // Find user with password included
    const user = await User.scope('withPassword').findOne({ where: { email } });

    if (!user || !(await user.comparePassword(password))) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Generate tokens
    const tokens = TokenService.generateTokenPair(user);

    // Store refresh token
    await User.update(
      { refresh_token: tokens.refreshToken },
      { where: { id: user.id } }
    );

    return {
      user: user.toJSON(),
      tokens,
    };
  }

  /**
   * Refresh access token using a valid refresh token.
   */
  static async refreshToken(refreshToken) {
    try {
      const decoded = TokenService.verifyRefreshToken(refreshToken);

      const user = await User.scope('withRefreshToken').findByPk(decoded.id);

      if (!user || user.refresh_token !== refreshToken) {
        throw ApiError.unauthorized('Invalid refresh token');
      }

      // Generate new token pair (token rotation)
      const tokens = TokenService.generateTokenPair(user);

      // Update stored refresh token
      await User.update(
        { refresh_token: tokens.refreshToken },
        { where: { id: user.id } }
      );

      return { tokens };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }
  }

  /**
   * Logout – invalidate the refresh token.
   */
  static async logout(userId) {
    await User.update(
      { refresh_token: null },
      { where: { id: userId } }
    );
  }

  /**
   * Get current user profile.
   */
  static async getProfile(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }
    return user;
  }
}

module.exports = AuthService;
