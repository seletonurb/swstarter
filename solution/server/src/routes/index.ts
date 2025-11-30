import { Express } from "express";
import CONSTANTS from "../constants";
import { filmAPIRouter } from "./film-api";
import { personAPIRouter } from "./person-api";
import { searchAPIRouter } from "./search-api";
import { statsAPIRouter } from "./stats-api";

const initRoutes = (app: Express) => {
  app.use(CONSTANTS.API_BASE, searchAPIRouter);
  app.use(CONSTANTS.API_BASE, personAPIRouter);
  app.use(CONSTANTS.API_BASE, filmAPIRouter);
  app.use(CONSTANTS.API_BASE, statsAPIRouter);
};

export default initRoutes;
