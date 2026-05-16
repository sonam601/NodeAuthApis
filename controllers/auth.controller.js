import { asyncHandler } from "../middlewares/errorHandler.js";
import { ApiError } from "../middlewares/errorHandler.js";
import { isValidEmail, validatePassword } from "../utils/auth.utils.js";
import { authService } from "../services/index.service.js"; 

/**
 * Register a new user
 */
export const register = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName } = req.body;

  // Validation
  if (!email || !password) {
    throw ApiError(
      "Email and password are required",
      400,
      {},
      "validationError"
    );
  }

  if (!isValidEmail(email)) {
    throw ApiError("Invalid email format", 400, {}, "validationError");
  }

  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    throw ApiError(
      "Password validation failed",
      400,
      { errors: passwordValidation.errors },
      "validationError"
    );
  }

  const result = await authService.register({
    email,
    password,
    firstName,
    lastName,
  });

  res.status(201).json({
    message: "User registered successfully",
    data: result,
  });
});

/**
 * Login user
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    throw ApiError(
      "Email and password are required",
      400,
      {},
      "validationError"
    );
  }

  if (!isValidEmail(email)) {
    throw ApiError("Invalid email format", 400, {}, "validationError");
  }

  const result = await authService.login({ email, password });

  res.status(200).json({
    message: "Login successful",
    data: result,
  });
});

/**
 * Logout user
 */
export const logout = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  await authService.logout(req.user.id);

  res.status(200).json({
    message: "Logout successful",
  });
});

/**
 * Refresh access token
 */
export const refreshToken = asyncHandler(async (req, res) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError("Refresh token is required in Authorization header", 400, {}, "validationError");
  }

  const refreshToken = authHeader.split(' ')[1];

  const result = await authService.refreshToken(refreshToken);

  res.status(200).json({
    message: "Token refreshed successfully",
    data: result,
  });
});

/**
 * Forgot password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw ApiError("Email is required", 400, {}, "validationError");
  }

  if (!isValidEmail(email)) {
    throw ApiError("Invalid email format", 400, {}, "validationError");
  }

  await authService.forgotPassword(email);

  res.status(200).json({
    message: "Password reset email sent successfully",
  });
});

/**
 * Reset password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    throw ApiError(
      "Token and new password are required",
      400,
      {},
      "validationError"
    );
  }

  const passwordValidation = validatePassword(newPassword);
  if (!passwordValidation.isValid) {
    throw ApiError(
      "Password validation failed",
      400,
      { errors: passwordValidation.errors },
      "validationError"
    );
  }

  await authService.resetPassword(token, newPassword);

  res.status(200).json({
    message: "Password reset successfully",
  });
});

/**
 * Change password (authenticated user)
 */
export const changePassword = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw ApiError(
      "Old password and new password are required",
      400,
      {},
      "validationError"
    );
  }

  const passwordValidation = validatePassword(newPassword);
  if (!passwordValidation.isValid) {
    throw ApiError(
      "Password validation failed",
      400,
      { errors: passwordValidation.errors },
      "validationError"
    );
  }

  await authService.changePassword(req.user.id, oldPassword, newPassword);

  res.status(200).json({
    message: "Password changed successfully",
  });
});

/**
 * Get current user profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  const user = await authService.getUserById(req.user.id);

  if (!user) {
    throw ApiError("User not found", 404, {}, "userNotFound");
  }

  res.status(200).json({
    message: "Profile retrieved successfully",
    data: user,
  });
});

/**
 * Update user profile
 */
export const updateProfile = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  const { firstName, lastName } = req.body;

  const user = await authService.updateUserById(req.user.id, firstName, lastName);

  if (!user) {
    throw ApiError("User not found", 404, {}, "userNotFound");
  }

  res.status(200).json({
    message: "Profile updated successfully",
    data: { firstName, lastName }
  });
});
