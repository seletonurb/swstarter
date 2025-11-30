import express from "express";
import statsController from "../controllers/stats-controller";

export const statsAPIRouter = express.Router();

statsAPIRouter
  .route("/stats")
  .get((req, res) => statsController.getStats(req, res));
