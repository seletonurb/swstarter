import compression from "compression";
import cors from "cors";
import express, { type Handler } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { AddressInfo } from "net";
import path from "path";
import process from "process";
import config from "./config";
import logger from "./logger";
import {
  notFoundHandler,
  serverErrorHandler,
} from "./middlewares/errorHandlers";
import initRoutes from "./routes";
import analyticsService from "./services/analytics-service";

const app = express();

process.on("unhandledRejection", (reason, promise) => {
  logger.error(
    "Node detected possible Promise Unhandled Rejection at:",
    promise,
    "reason:",
    reason
  );
});

process.on("uncaughtException", (err: Error, origin: unknown) => {
  logger.fatal(
    `[FATAL] Node process crashed due to: ${err.stack}\n Exception origin: ${origin}`
  );
});

process.env.NODE_ENV = process.env.NODE_ENV || "development";

logger.info("Node Environment: " + config.NODE_ENV);
logger.info(`Initialization Date: ${new Date().toString()}`);

app.use(compression() as unknown as Handler);
app.use(helmet({ contentSecurityPolicy: false }) as unknown as Handler);

app.use(
  cors({
    origin: config.ALLOWED_ORIGINS,
  }) as unknown as Handler
);

app.use(express.json({ limit: "2mb" }) as unknown as Handler);
app.use(express.urlencoded({ extended: false }) as unknown as Handler);

app.use(
  "/api",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }) as unknown as Handler
);

initRoutes(app);

const staticResourcesFolder = path.join(__dirname, "../../client/build");
app.use(express.static(staticResourcesFolder) as unknown as Handler);

app.use(notFoundHandler as unknown as Handler);
app.use(serverErrorHandler as unknown as Handler);

const server = app.listen(config.PORT, () => {
  const addressInfo = server.address() as AddressInfo;
  logger.info(
    `Server started successfully. Listening on port ${addressInfo.port}`
  );

  // Start analytics background job
  analyticsService.startStatsRecomputation();
});

export default app;
