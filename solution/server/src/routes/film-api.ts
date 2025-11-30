import express from "express";
import filmController from "../controllers/film-controller";

export const filmAPIRouter = express.Router();

filmAPIRouter
  .route("/films/:uid")
  .get((req, res) => filmController.getFilmDetail(req, res));
