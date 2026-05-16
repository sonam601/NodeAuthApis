import express from "express";
import {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
} from "../controllers/auth.controller.js";
import {
  authenticateToken,
  requireActiveUser,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public routes (no authentication required)
router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/refresh-token", refreshToken);

// Protected routes (authentication required)
router.post("/logout", authenticateToken, requireActiveUser, logout);
router.post(
  "/change-password",
  authenticateToken,
  requireActiveUser,
  changePassword
);
router.get("/profile", authenticateToken, requireActiveUser, getProfile);
router.put("/profile", authenticateToken, requireActiveUser, updateProfile);

export default router;
