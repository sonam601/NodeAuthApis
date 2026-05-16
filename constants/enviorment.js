import { configDotenv } from "dotenv";
configDotenv();

export const { PORT, NODE_ENV, BASE_URL } = process.env;

// JWT Environment Variables
export const {
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  JWT_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
} = process.env;

// PostgreSQL
export const { DATABASE_URL } = process.env;
