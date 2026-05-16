import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import initializeServer from "./configs/initServer.js";

const app = express();

// ESM __dirname handling
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Static folder for file uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

initializeServer(app);
