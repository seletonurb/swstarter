import {
  FilmDetailDTO,
  PersonReference,
  SwapiFilm,
} from "../interfaces/common";
import logger from "../logger";
import { extractPersonUid } from "../utils/mappers";
import type { SwapiService } from "./swapi-service";
import swapiService from "./swapi-service";

class FilmService {
  private swapiService: SwapiService;

  constructor(swapiService: SwapiService) {
    this.swapiService = swapiService;
  }

  /**
   * Get film detail with populated character references
   */
  async getFilmDetail(uid: string): Promise<FilmDetailDTO> {
    logger.debug(`FilmService: Fetching film detail for uid: ${uid}`);

    const film: SwapiFilm = await this.swapiService.getFilmDetail(uid);

    const personUids = film.properties.characters.map(extractPersonUid);

    const personDetails = await Promise.all(
      personUids.map((personUid) =>
        this.swapiService.getPersonDetail(personUid)
      )
    );

    const characterReferences: PersonReference[] = personDetails.map(
      (person) => ({
        uid: person.uid,
        name: person.properties.name,
      })
    );

    // Return populated film DTO
    return {
      ...film,
      properties: {
        ...film.properties,
        characters: characterReferences,
      },
    };
  }
}

export { FilmService };
export default new FilmService(swapiService);
