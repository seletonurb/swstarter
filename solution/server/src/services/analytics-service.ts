import {
  ComputedStats,
  HourlyDistribution,
  QueryEvent,
  SearchType,
  TopQueryStat,
} from "../interfaces/common";
import logger from "../logger";
import type { AnalyticsRepository } from "../repositories/analytics-repository";
import analyticsRepository from "../repositories/analytics-repository";

class AnalyticsService {
  private repository: AnalyticsRepository;
  private computedStats: ComputedStats | null = null;
  private statsComputationInterval: NodeJS.Timeout | null = null;

  constructor(repository: AnalyticsRepository) {
    this.repository = repository;
  }

  /**
   * Record a query event
   */
  recordQueryEvent(
    query: string,
    searchType: SearchType,
    duration: number,
    resultCount: number,
    success: boolean
  ): void {
    const event: QueryEvent = {
      query: query.toLowerCase().trim(), // Normalize query for better aggregation
      searchType,
      timestamp: Date.now(),
      duration,
      resultCount,
      success,
    };

    this.repository.recordEvent(event);
  }

  /**
   * Compute statistics from all recorded events
   */
  computeStats(): ComputedStats {
    const events = this.repository.getAllEvents();

    if (events.length === 0) {
      return this.getEmptyStats();
    }

    const totalQueries = events.length;
    const topQueries = this.computeTopQueries(events, totalQueries);
    const averageDuration = this.computeAverageDuration(events);
    const successRate = this.computeSuccessRate(events, totalQueries);
    const hourlyDistribution = this.computeHourlyDistribution(events);

    const stats: ComputedStats = {
      topQueries,
      averageDuration,
      totalQueries,
      successRate,
      hourlyDistribution,
    };

    this.computedStats = stats;
    logger.info(
      `Computed stats: ${totalQueries} queries, ${
        topQueries.length
      } top queries, ${successRate * 100}% success rate`
    );

    return stats;
  }

  /**
   * Compute top 5 queries with percentages
   */
  private computeTopQueries(
    events: QueryEvent[],
    totalQueries: number
  ): TopQueryStat[] {
    const queryCounts = new Map<string, number>();
    events.forEach((event) => {
      const count = queryCounts.get(event.query) || 0;
      queryCounts.set(event.query, count + 1);
    });

    return Array.from(queryCounts.entries())
      .map(([query, count]) => ({
        query,
        count,
        percentage: parseFloat(((count / totalQueries) * 100).toFixed(2)),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  /**
   * Compute average query duration in milliseconds
   */
  private computeAverageDuration(events: QueryEvent[]): number {
    const totalDuration = events.reduce(
      (sum, event) => sum + event.duration,
      0
    );
    return parseFloat((totalDuration / events.length).toFixed(2));
  }

  /**
   * Compute success rate as a decimal (0-1)
   */
  private computeSuccessRate(
    events: QueryEvent[],
    totalQueries: number
  ): number {
    const successfulQueries = events.filter((event) => event.success).length;
    return parseFloat((successfulQueries / totalQueries).toFixed(4));
  }

  /**
   * Compute hourly distribution of queries
   */
  private computeHourlyDistribution(events: QueryEvent[]): HourlyDistribution {
    const hourlyDistribution: HourlyDistribution = {};
    events.forEach((event) => {
      const hour = new Date(event.timestamp).getHours().toString();
      hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1;
    });
    return hourlyDistribution;
  }

  /**
   * Get the current computed statistics
   */
  getStats(): ComputedStats {
    if (!this.computedStats) {
      return this.computeStats();
    }
    return this.computedStats;
  }

  /**
   * Start background job to recompute stats every 5 minutes
   */
  startStatsRecomputation(): void {
    if (this.statsComputationInterval) {
      logger.warn("Stats recomputation interval already started");
      return;
    }

    // Compute initial stats
    this.computeStats();

    // Set up interval to recompute every 5 minutes (300000ms)
    const FIVE_MINUTES = 5 * 60 * 1000;
    this.statsComputationInterval = setInterval(() => {
      logger.info("Recomputing statistics...");
      this.computeStats();
    }, FIVE_MINUTES);

    logger.info("Started stats recomputation job (runs every 5 minutes)");
  }

  /**
   * Get empty stats structure
   */
  private getEmptyStats(): ComputedStats {
    return {
      topQueries: [],
      averageDuration: 0,
      totalQueries: 0,
      successRate: 0,
      hourlyDistribution: {},
    };
  }
}

export { AnalyticsService };
export default new AnalyticsService(analyticsRepository);
