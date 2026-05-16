import { NODE_ENV } from "../constants/enviorment.js";
import { ApiCodeTypes } from "../constants/codes.js";

/**
 * Global error handler middleware for Express
 */
export const errorHandler = (error, req, res, next) => {
  if (error.code) {
    const result = handlePostgressErrors(error, req, res);
    if (result) return;
  }

  const statusCode =
    error.statusCode || error.status || error.code || error.status_code || 500;

  const message =
    error.message ||
    error.msg ||
    error.error_description ||
    error.errorMessage ||
    error.description ||
    error.error ||
    error.reason ||
    error.detail ||
    "Something went wrong";

  const _type =
    error._type ||
    error.type ||
    error.error_type ||
    error.name ||
    error.code ||
    "unknownError";

  const stack = NODE_ENV === "development" ? error.stack : null;

  res.status(statusCode < 600 ? statusCode : 500).json({
    _type,
    message,
    info: error.info || {},
    ...(stack && { stack }),
  });
};

/**
 * PostgreSQL error handler
 */
const handlePostgressErrors = (error, _req, res) => {
  const postgresErrors = {
    23505: {
      statusCode: 409,
      message: "Duplicate entry",
      _type: "uniqueViolation",
    },
    23503: {
      statusCode: 400,
      message: "Foreign key violation",
      _type: "foreignKeyViolation",
    },
    23502: {
      statusCode: 400,
      message: "Null value violation",
      _type: "notNullViolation",
    },
    22001: {
      statusCode: 400,
      message: "Value too long for column",
      _type: "stringTooLong",
    },
    42601: {
      statusCode: 400,
      message: "Syntax error in SQL query",
      _type: "syntaxError",
    },
    42883: {
      statusCode: 400,
      message: "Undefined function",
      _type: "undefinedFunction",
    },
    "42P01": {
      statusCode: 500,
      message: "Table does not exist",
      _type: "undefinedTable",
    },
    "42P02": {
      statusCode: 500,
      message: "Parameter does not exist",
      _type: "undefinedParameter",
    },
  };

  const errorMeta = postgresErrors[error.code];
  if (errorMeta) {
    const { statusCode, message, _type } = errorMeta;
    res.status(statusCode).json({
      _type,
      message,
      info: error.detail || "",
      ...(error?.hint && { stack: error.hint }),
    });
    return true;
  }

  return false;
};

/**
 * Custom API Error generator
 */
export const ApiError = (
  message = "Internal Server Error",
  status = 500,
  info = {},
  type = ""
) => {
  const error = new Error(message);
  error.statusCode = status;
  error._type = type || ApiCodeTypes[status] || "internalServerError";
  error.info = info;
  return error;
};

/**
 * Async route handler with automatic error forwarding
 */
export const asyncHandler = (fn, onError = null) => {
  return async (req, res, next) => {
    req.context = req.context || {};

    try {
      await fn(req, res, next);
    } catch (err) {
      const context = req.context;
      const client = context.client;

      if (client && context.transactionStarted) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackErr) {
        } finally {
          client.release();
          context.client = null;
          context.transactionStarted = false;
        }
      } else if (client) {
        client.release();
        context.client = null;
      }

      if (onError) return onError(err, req, res, next);
      if (next) return next(err);
    }
  };
};

/**
 * Async standalone function handler (non-route)
 */
export const asyncFunctionHandler = (fn, onError = null) => {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (err) {
      if (onError) return onError(err, ...args);
      throw err;
    }
  };
};

/**
 * Async function handler with transactional context
 */
export const asyncTransactionFunctionHandler = (mainFn, errorFn) => {
  return async function wrapped(...args) {
    const context = {};
    try {
      return await mainFn(...args, context);
    } catch (err) {
      if (errorFn) await errorFn(context);
      throw err;
    }
  };
};
