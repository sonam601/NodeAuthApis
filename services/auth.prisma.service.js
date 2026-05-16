import prisma from "../configs/prisma.js";
import {
  hashPassword,
  comparePassword,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  generatePasswordResetToken,
  sanitizeUser,
} from "../utils/auth.utils.js";
import { ApiError, asyncFunctionHandler } from "../middlewares/errorHandler.js";

export const authService = {
  register: asyncFunctionHandler(async (userData) => {
    const { email, password, firstName, lastName } = userData;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw ApiError("User with this email already exists", 409, {}, "userAlreadyExists");
    }
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName: firstName || null,
        lastName: lastName || null,
        isActive: true,
        refreshTokens: [],
      },
    });
    const token = generateToken({ id: user.id, email: user.email, is_active: user.isActive });
    const refreshToken = generateRefreshToken({ id: user.id, email: user.email, is_active: user.isActive });
    await prisma.user.update({ where: { id: user.id }, data: { refreshTokens: [refreshToken] } });
    return { user: sanitizeUser(user), token, refreshToken };
  }),
  login: asyncFunctionHandler(async ({ email, password }) => {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw ApiError("Invalid email or password", 401, {}, "invalidCredentials");
    if (!user.isActive) throw ApiError("Account is deactivated", 401, {}, "accountDeactivated");
    const ok = await comparePassword(password, user.password);
    if (!ok) throw ApiError("Invalid email or password", 401, {}, "invalidCredentials");
    const token = generateToken({ id: user.id, email: user.email, is_active: user.isActive });
    const refreshToken = generateRefreshToken({ id: user.id, email: user.email, is_active: user.isActive });
    await prisma.user.update({ where: { id: user.id }, data: { refreshTokens: [refreshToken] } });
    return { user: sanitizeUser(user), token, refreshToken };
  }),
  logout: asyncFunctionHandler(async (id) => {
    await prisma.user.update({ where: { id }, data: { refreshTokens: [] } });
    return { message: "Logged out successfully" };
  }),
  refreshToken: asyncFunctionHandler(async (refreshToken) => {
    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) throw ApiError("Invalid refresh token", 401, {}, "invalidRefreshToken");
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user || !user.isActive) throw ApiError("User not found or inactive", 401, {}, "userNotFound");
    const newToken = generateToken({ id: user.id, email: user.email, is_active: user.isActive });
    const newRefreshToken = generateRefreshToken({ id: user.id, email: user.email, is_active: user.isActive });
    const updated = await prisma.user.update({ where: { id: user.id }, data: { refreshTokens: [newRefreshToken] } });
    return { user: sanitizeUser(updated), token: newToken, refreshToken: newRefreshToken };
  }),
  forgotPassword: asyncFunctionHandler(async (email) => {
    const found = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (!found) throw ApiError("User with this email does not exist", 404, {}, "userNotFound");
    const resetToken = generatePasswordResetToken();
    const resetExpires = new Date(Date.now() + 3600000);
    await prisma.user.update({ where: { id: found.id }, data: { passwordResetToken: resetToken, passwordResetExpires: resetExpires } });
    return { message: "Password reset email sent", resetToken };
  }),
  resetPassword: asyncFunctionHandler(async (token, newPassword) => {
    const user = await prisma.user.findFirst({ where: { passwordResetToken: token, passwordResetExpires: { gt: new Date() } } });
    if (!user) throw ApiError("Invalid or expired reset token", 400, {}, "invalidResetToken");
    const hashed = await hashPassword(newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { password: hashed, passwordResetToken: null, passwordResetExpires: null } });
    return { message: "Password reset successfully" };
  }),
  changePassword: asyncFunctionHandler(async (id, oldPassword, newPassword) => {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw ApiError("User not found", 404, {}, "userNotFound");
    const ok = await comparePassword(oldPassword, user.password);
    if (!ok) throw ApiError("Invalid old password", 400, {}, "invalidOldPassword");
    const hashed = await hashPassword(newPassword);
    await prisma.user.update({ where: { id }, data: { password: hashed } });
    return { message: "Password changed successfully" };
  }),
  verifyToken: asyncFunctionHandler(async () => ({ valid: true })),
  getUserById: asyncFunctionHandler(async (id) => {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw ApiError("User not found", 404, {}, "userNotFound");
    return sanitizeUser(user);
  }),
  updateUserById: asyncFunctionHandler(async (id, firstName, lastName) => {
    const user = await prisma.user.update({ where: { id }, data: { firstName, lastName } });
    return user ? sanitizeUser(user) : null;
  }),
};
