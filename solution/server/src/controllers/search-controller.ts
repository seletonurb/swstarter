import { Request, Response } from "express";
import { SearchType } from "../interfaces/common";
import logger from "../logger";
import { responseErrorHandler } from "../middlewares/errorHandlers";
import type { AnalyticsService } from "../services/analytics-service";
import analyticsService from "../services/analytics-service";
import type { SwapiService } from "../services/swapi-service";
import swapiService from "../services/swapi-service";
import {
  mapSwapiFilmToSearchResults,
  mapSwapiPeopleToSearchResults,
} from "../utils/mappers";

class SearchController {
  private swapiService: SwapiService;
  private analyticsService: AnalyticsService;

  constructor(swapiService: SwapiService, analyticsService: AnalyticsService) {
    this.swapiService = swapiService;
    this.analyticsService = analyticsService;
  }

  async search(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();
    let success = false;
    let resultCount = 0;
    const type = req.query.type as string;
    const query = (req.query.query as string) || "";

    try {
      logger.debug(`Search request - type: ${type}, query: ${query}`);

      if (!type || (type !== SearchType.PEOPLE && type !== SearchType.FILMS)) {
        this.recordAnalytics(query, type, startTime, resultCount, false);
        res.status(400).send({
          message: `Invalid search type. Must be "${SearchType.PEOPLE}" or "${SearchType.FILMS}"`,
        });
        return;
      }

      let results;
      if (type === SearchType.PEOPLE) {
        const people = await this.swapiService.searchPeople(query);
        results = mapSwapiPeopleToSearchResults(people);
      } else {
        const films = await this.swapiService.searchFilms(query);
        results = mapSwapiFilmToSearchResults(films);
      }

      resultCount = results.length;
      success = true;

      // Record successful query
      this.recordAnalytics(query, type, startTime, resultCount, success);

      res.status(200).send({ results });
    } catch (err) {
      // Record failed query
      this.recordAnalytics(query, type, startTime, resultCount, false);

      responseErrorHandler(res, err, "Error on Search GET: ");
    }
  }

  /**
   * Helper method to record analytics events
   * Only valid search types (PEOPLE or FILMS) are recorded
   */
  private recordAnalytics(
    query: string,
    type: string,
    startTime: number,
    resultCount: number,
    success: boolean
  ): void {
    const duration = Date.now() - startTime;

    // Only record analytics for valid search types
    if (type === SearchType.PEOPLE || type === SearchType.FILMS) {
      this.analyticsService.recordQueryEvent(
        query,
        type as SearchType,
        duration,
        resultCount,
        success
      );
    }
  }
}

export { SearchController };
export default new SearchController(swapiService, analyticsService);
