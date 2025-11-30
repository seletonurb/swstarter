import { Request, Response } from "express";
import logger from "../logger";
import { responseErrorHandler } from "../middlewares/errorHandlers";
import type { PersonService } from "../services/person-service";
import personService from "../services/person-service";

class PersonController {
  private personService: PersonService;

  constructor(personService: PersonService) {
    this.personService = personService;
  }

  async getPersonDetail(req: Request, res: Response): Promise<void> {
    try {
      const { uid } = req.params;

      logger.debug(`Person detail request - uid: ${uid}`);

      if (!uid) {
        res.status(400).send({
          message: "Person UID is required",
        });
        return;
      }

      const enrichedPerson = await this.personService.getPersonDetail(uid);

      res.status(200).send({ result: enrichedPerson });
    } catch (err) {
      responseErrorHandler(res, err, "Error on Person Detail GET: ");
    }
  }
}

export { PersonController };
export default new PersonController(personService);
