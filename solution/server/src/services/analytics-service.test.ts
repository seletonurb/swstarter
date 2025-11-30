import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { AnalyticsService } from "./analytics-service";
import { QueryEvent, SearchType } from "../interfaces/common";

const eventMock1: QueryEvent = {
  query: "luke",
  searchType: SearchType.PEOPLE,
  timestamp: new Date("2025-11-15T14:30:00.000Z").getTime(),
  duration: 250,
  resultCount: 5,
  success: true,
};

const eventMock2: QueryEvent = {
  query: "vader",
  searchType: SearchType.PEOPLE,
  timestamp: new Date("2025-11-15T14:45:00.000Z").getTime(),
  duration: 300,
  resultCount: 3,
  success: true,
};

const eventMock3: QueryEvent = {
  query: "luke",
  searchType: SearchType.FILMS,
  timestamp: new Date("2025-11-15T15:00:00.000Z").getTime(),
  duration: 150,
  resultCount: 2,
  success: false,
};

test("AnalyticsService", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test("recordQueryEvent normalizes and delegates to repository", () => {
    const repository = {
      recordEvent: (_event: QueryEvent) => {},
      getAllEvents: () => [],
    };

    const recordSpy = mock.method(repository, "recordEvent");
    const service = new AnalyticsService(repository as any);

    service.recordQueryEvent("  LUKE  ", SearchType.PEOPLE, 250, 5, true);

    assert.equal(recordSpy.mock.callCount(), 1);
    const recordedEvent = recordSpy.mock.calls[0].arguments[0];
    assert.equal(recordedEvent.query, "luke");
    assert.equal(recordedEvent.searchType, SearchType.PEOPLE);
    assert.equal(recordedEvent.duration, 250);
    assert.equal(recordedEvent.resultCount, 5);
    assert.equal(recordedEvent.success, true);
    assert.ok(recordedEvent.timestamp > 0);
  });

  await t.test("computeStats returns empty stats when no events", () => {
    const repository = {
      recordEvent: (_event: QueryEvent) => {},
      getAllEvents: () => [],
    };

    const service = new AnalyticsService(repository as any);
    const stats = service.computeStats();

    assert.deepEqual(stats.topQueries, []);
    assert.equal(stats.averageDuration, 0);
    assert.equal(stats.totalQueries, 0);
    assert.equal(stats.successRate, 0);
    assert.deepEqual(stats.hourlyDistribution, {});
  });

  await t.test(
    "computeStats calculates correct statistics with multiple events",
    () => {
      const repository = {
        recordEvent: (_event: QueryEvent) => {},
        getAllEvents: () => [eventMock1, eventMock2, eventMock3],
      };

      const service = new AnalyticsService(repository as any);
      const stats = service.computeStats();

      // Total queries
      assert.equal(stats.totalQueries, 3);

      // Top queries (luke appears twice, vader once)
      assert.equal(stats.topQueries.length, 2);
      assert.equal(stats.topQueries[0].query, "luke");
      assert.equal(stats.topQueries[0].count, 2);
      assert.equal(stats.topQueries[0].percentage, 66.67);
      assert.equal(stats.topQueries[1].query, "vader");
      assert.equal(stats.topQueries[1].count, 1);
      assert.equal(stats.topQueries[1].percentage, 33.33);

      // Average duration: (250 + 300 + 150) / 3 = 233.33
      assert.equal(stats.averageDuration, 233.33);

      // Success rate: 2 successful out of 3 = 0.6667
      assert.equal(stats.successRate, 0.6667);

      // Hourly distribution (check total entries, not specific hours due to timezone)
      const hourKeys = Object.keys(stats.hourlyDistribution);
      const totalHourlyCount = Object.values(stats.hourlyDistribution).reduce(
        (sum, count) => sum + count,
        0
      );
      assert.equal(totalHourlyCount, 3);
      assert.ok(hourKeys.length > 0 && hourKeys.length <= 2);
    }
  );

  await t.test("computeStats limits top queries to 5", () => {
    const events: QueryEvent[] = [
      { ...eventMock1, query: "query1" },
      { ...eventMock1, query: "query2" },
      { ...eventMock1, query: "query3" },
      { ...eventMock1, query: "query4" },
      { ...eventMock1, query: "query5" },
      { ...eventMock1, query: "query6" },
      { ...eventMock1, query: "query7" },
    ];

    const repository = {
      recordEvent: (_event: QueryEvent) => {},
      getAllEvents: () => events,
    };

    const service = new AnalyticsService(repository as any);
    const stats = service.computeStats();

    assert.equal(stats.topQueries.length, 5);
  });

  await t.test("getStats computes if not cached", () => {
    const repository = {
      recordEvent: (_event: QueryEvent) => {},
      getAllEvents: () => [eventMock1],
    };

    const service = new AnalyticsService(repository as any);
    const stats = service.getStats();

    assert.equal(stats.totalQueries, 1);
  });

  await t.test("getStats returns cached stats if available", () => {
    const repository = {
      recordEvent: (_event: QueryEvent) => {},
      getAllEvents: () => [eventMock1],
    };

    const service = new AnalyticsService(repository as any);

    // First call computes
    const stats1 = service.computeStats();
    assert.equal(stats1.totalQueries, 1);

    // Mock repository to return different data
    const getAllSpy = mock.method(repository, "getAllEvents", () => [
      eventMock1,
      eventMock2,
    ]);

    // getStats should return cached value
    const stats2 = service.getStats();
    assert.equal(stats2.totalQueries, 1); // Still cached
    assert.equal(getAllSpy.mock.callCount(), 0); // Not called
  });
});
