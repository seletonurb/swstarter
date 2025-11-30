import { Request, Response } from "express";
import logger from "../logger";
import { responseErrorHandler } from "../middlewares/errorHandlers";
import type { FilmService } from "../services/film-service";
import filmService from "../services/film-service";

class FilmController {
  private filmService: FilmService;

  constructor(filmService: FilmService) {
    this.filmService = filmService;
  }

  async getFilmDetail(req: Request, res: Response): Promise<void> {
    try {
      const { uid } = req.params;

      logger.debug(`Film detail request - uid: ${uid}`);

      if (!uid) {
        res.status(400).send({
          message: "Film UID is required",
        });
        return;
      }

      const enrichedFilm = await this.filmService.getFilmDetail(uid);

      res.status(200).send({ result: enrichedFilm });
    } catch (err) {
      responseErrorHandler(res, err, "Error on Film Detail GET: ");
    }
  }
}

export { FilmController };
export default new FilmController(filmService);
