import { QueryEvent } from "../interfaces/common";
import logger from "../logger";

class AnalyticsRepository {
  private queryEvents: QueryEvent[] = [];

  /**
   * Record a query event
   */
  recordEvent(event: QueryEvent): void {
    this.queryEvents.push(event);
    logger.debug(
      `Recorded query event: ${event.query} (${event.searchType}) - ${event.duration}ms`
    );
  }

  /**
   * Get all query events
   */
  getAllEvents(): QueryEvent[] {
    return this.queryEvents;
  }
}

export { AnalyticsRepository };
export default new AnalyticsRepository();
