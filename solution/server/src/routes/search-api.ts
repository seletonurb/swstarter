import express from "express";
import searchController from "../controllers/search-controller";

export const searchAPIRouter = express.Router();

searchAPIRouter
  .route("/search")
  .get((req, res) => searchController.search(req, res));
