import bodyParser from "body-parser";
import cors from "cors";
import morgan from "morgan";

import router from "../routes/routes.js";
import { errorHandler } from "../middlewares/errorHandler.js";
import { CorsOriginsAllowed } from "../utils/utils.js";
import { PORT } from "../constants/enviorment.js";

const initializeServer = (app) => {
  // CORS Configuration
  const corsOption = {
    origin: CorsOriginsAllowed(),
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "ngrok-skip-browser-warning",
    ],
    credentials: true,
  };

  // Middleware
  app.use(cors(corsOption));
  app.use(bodyParser.json());
  app.use(morgan("dev"));

  // Basic Route
  app.get("/", (_req, res) => {
    res.send("<h1>Welcome to the Node Boilerplate</h1>");
  });

  // API Routes
  app.use("/api", router);

  // Error Handler
  app.use(errorHandler);

  // Start the server
  app.listen(PORT, () => {
    console.info(`Running on port ${PORT}`);
  });
};

export default initializeServer;
