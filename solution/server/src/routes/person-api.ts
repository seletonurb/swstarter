import express from "express";
import personController from "../controllers/person-controller";

export const personAPIRouter = express.Router();

personAPIRouter
  .route("/people/:uid")
  .get((req, res) => personController.getPersonDetail(req, res));
