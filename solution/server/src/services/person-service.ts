import {
  FilmReference,
  PersonDetailDTO,
  SwapiPerson,
} from "../interfaces/common";
import logger from "../logger";
import { extractFilmUid } from "../utils/mappers";
import type { SwapiService } from "./swapi-service";
import swapiService from "./swapi-service";

class PersonService {
  private swapiService: SwapiService;

  constructor(swapiService: SwapiService) {
    this.swapiService = swapiService;
  }

  /**
   * Get person detail with enriched film references
   */
  async getPersonDetail(uid: string): Promise<PersonDetailDTO> {
    logger.debug(`PersonService: Fetching person detail for uid: ${uid}`);

    const person: SwapiPerson = await this.swapiService.getPersonDetail(uid);

    const filmUids = person.properties.films.map(extractFilmUid);

    const filmDetails = await Promise.all(
      filmUids.map((filmUid) => this.swapiService.getFilmDetail(filmUid))
    );

    const filmReferences: FilmReference[] = filmDetails.map((film) => ({
      uid: film.uid,
      name: film.properties.title,
    }));

    // Return populated person DTO
    return {
      ...person,
      properties: {
        ...person.properties,
        films: filmReferences,
      },
    };
  }
}

export { PersonService };
export default new PersonService(swapiService);
