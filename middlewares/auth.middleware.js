import { verifyToken } from "../utils/auth.utils.js";
import { ApiError } from "./errorHandler.js";

/**
 * Middleware to authenticate JWT token
 */
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      throw ApiError("Access token is required", 401, {}, "unauthorized");
    }

    const decoded = verifyToken(token);
    req.user = decoded; // Attach user data to request
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      throw ApiError("Invalid token", 401, {}, "invalidToken");
    } else if (error.name === "TokenExpiredError") {
      throw ApiError("Token expired", 401, {}, "tokenExpired");
    } else {
      throw ApiError("Authentication failed", 401, {}, "authenticationFailed");
    }
  }
};

/**
 * Optional authentication middleware (doesn't throw error if no token)
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
      const decoded = verifyToken(token);
      req.user = decoded;
    }
    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

/**
 * Middleware to check if user has required role
 */
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) { // use req.user, not req.auth
      throw ApiError(
        "Authentication required",
        401,
        {},
        "authenticationRequired"
      );
    }

    const userRole = req.user.role; // role stored in JWT
    if (!roles.includes(userRole)) {
      throw ApiError(
        "Insufficient permissions",
        403,
        {},
        "insufficientPermissions" 
      );
    }

    next();
  };
};

/**
 * Middleware to check if user is active
 */
export const requireActiveUser = (req, res, next) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  } 

  if (!req.user.is_active) {
    throw ApiError("Account is deactivated", 403, {}, "accountDeactivated");
  }

  next();
};
