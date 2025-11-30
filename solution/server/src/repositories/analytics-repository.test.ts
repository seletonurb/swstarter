import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { AnalyticsRepository } from "./analytics-repository";
import { QueryEvent, SearchType } from "../interfaces/common";
import logger from "../logger";

const baseEvent: QueryEvent = {
  query: "luke",
  searchType: SearchType.PEOPLE,
  timestamp: Date.now(),
  duration: 245,
  resultCount: 5,
  success: true,
};

test("AnalyticsRepository", async (t) => {
  let repository: AnalyticsRepository;

  t.beforeEach(() => {
    repository = new AnalyticsRepository();
  });

  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test("recordEvent stores and logs an event", () => {
    const loggerSpy = mock.method(logger, "debug", () => {});

    repository.recordEvent(baseEvent);

    assert.equal(loggerSpy.mock.callCount(), 1);
    assert.ok(
      loggerSpy.mock.calls[0].arguments[0].includes("luke"),
      "log message should include query"
    );
    assert.ok(
      loggerSpy.mock.calls[0].arguments[0].includes("245ms"),
      "log message should include duration"
    );

    const events = repository.getAllEvents();
    assert.equal(events.length, 1);
    assert.deepEqual(events[0], baseEvent);
  });

  await t.test("recordEvent stores multiple events", () => {
    const event1 = { ...baseEvent, query: "vader" };
    const event2 = { ...baseEvent, query: "leia", searchType: SearchType.FILMS };

    repository.recordEvent(event1);
    repository.recordEvent(event2);

    const events = repository.getAllEvents();
    assert.equal(events.length, 2);
    assert.equal(events[0].query, "vader");
    assert.equal(events[1].query, "leia");
    assert.equal(events[1].searchType, SearchType.FILMS);
  });

  await t.test("getAllEvents returns empty array initially", () => {
    const events = repository.getAllEvents();
    assert.deepEqual(events, []);
  });
});
