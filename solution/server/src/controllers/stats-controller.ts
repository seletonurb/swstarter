import { Request, Response } from "express";
import { responseErrorHandler } from "../middlewares/errorHandlers";
import type { AnalyticsService } from "../services/analytics-service";
import analyticsService from "../services/analytics-service";

class StatsController {
  private analyticsService: AnalyticsService;

  constructor(analyticsService: AnalyticsService) {
    this.analyticsService = analyticsService;
  }

  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = this.analyticsService.getStats();

      res.status(200).send(stats);
    } catch (err) {
      responseErrorHandler(res, err, "Error on Stats GET: ");
    }
  }
}

export { StatsController };
export default new StatsController(analyticsService);
