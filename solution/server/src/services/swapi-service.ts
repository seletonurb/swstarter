import config from "../config";
import {
  SwapiFilm,
  SwapiFilmDetailResponse,
  SwapiPerson,
  SwapiPersonDetailResponse,
  SwapiResponse,
} from "../interfaces/common";
import logger from "../logger";

class SwapiService {
  async searchPeople(query: string): Promise<SwapiPerson[]> {
    try {
      const url = `${config.SWAPI_BASE_URL}/people?name=${encodeURIComponent(
        query
      )}`;
      logger.debug(`Fetching people from SWAPI: ${url}`);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`SWAPI request failed with status ${response.status}`);
      }

      const data = (await response.json()) as SwapiResponse<SwapiPerson>;
      logger.debug(
        `Found ${data?.result?.length} people matching query: ${query}`
      );

      return data.result || [];
    } catch (error) {
      logger.error(`Error fetching people from SWAPI: ${error}`);
      throw error;
    }
  }

  async searchFilms(query: string): Promise<SwapiFilm[]> {
    try {
      const url = `${config.SWAPI_BASE_URL}/films`;
      logger.debug(`Fetching films from SWAPI: ${url}`);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`SWAPI request failed with status ${response.status}`);
      }

      const data = (await response.json()) as SwapiResponse<SwapiFilm>;
      logger.debug(`Found ${data?.result?.length} films`);

      const results = data.result || [];

      if (query && query.trim() !== "") {
        const lowerQuery = query.toLowerCase();
        return results.filter((film) =>
          film.properties.title.toLowerCase().includes(lowerQuery)
        );
      }

      return results;
    } catch (error) {
      logger.error(`Error fetching films from SWAPI: ${error}`);
      throw error;
    }
  }

  async getPersonDetail(uid: string): Promise<SwapiPerson> {
    try {
      const url = `${config.SWAPI_BASE_URL}/people/${uid}`;
      logger.debug(`Fetching person detail from SWAPI: ${url}`);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`SWAPI request failed with status ${response.status}`);
      }

      const data = (await response.json()) as SwapiPersonDetailResponse;

      return data.result;
    } catch (error) {
      logger.error(`Error fetching person detail from SWAPI: ${error}`);
      throw error;
    }
  }

  async getFilmDetail(uid: string): Promise<SwapiFilm> {
    try {
      const url = `${config.SWAPI_BASE_URL}/films/${uid}`;
      logger.debug(`Fetching film detail from SWAPI: ${url}`);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`SWAPI request failed with status ${response.status}`);
      }

      const data = (await response.json()) as SwapiFilmDetailResponse;

      return data.result;
    } catch (error) {
      logger.error(`Error fetching film detail from SWAPI: ${error}`);
      throw error;
    }
  }
}

export { SwapiService };
export default new SwapiService();
