const catchAsync = require('../utils/catchAsync');
const AuthService = require('../services/auth.service');

/**
 * Auth Controller – thin layer, delegates to AuthService.
 */
const register = catchAsync(async (req, res) => {
  const result = await AuthService.register(req.body);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: result,
  });
});

const login = catchAsync(async (req, res) => {
  const result = await AuthService.login(req.body);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
  });
});

const refreshToken = catchAsync(async (req, res) => {
  const result = await AuthService.refreshToken(req.body.refreshToken);

  res.status(200).json({
    success: true,
    message: 'Token refreshed successfully',
    data: result,
  });
});

const logout = catchAsync(async (req, res) => {
  await AuthService.logout(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

const getProfile = catchAsync(async (req, res) => {
  const user = await AuthService.getProfile(req.user.id);

  res.status(200).json({
    success: true,
    data: { user },
  });
});

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
};
