import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { StatsController } from "./stats-controller";
import { ComputedStats } from "../interfaces/common";

type ResponseDouble = {
  statusCode: number;
  body: unknown;
  status(code: number): ResponseDouble;
  send(payload: unknown): ResponseDouble;
};

function createResponseDouble(): ResponseDouble {
  return {
    statusCode: 200,
    body: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    send(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
}

const statsMock: ComputedStats = {
  topQueries: [
    { query: "luke", count: 10, percentage: 50 },
    { query: "vader", count: 10, percentage: 50 },
  ],
  averageDuration: 250.5,
  totalQueries: 20,
  successRate: 0.95,
  hourlyDistribution: {
    "14": 10,
    "15": 10,
  },
};

test("StatsController", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test("getStats returns statistics from service", async () => {
    const analyticsService = {
      recordQueryEvent: (_q: string, _t: any, _d: number, _r: number, _s: boolean) => {},
      computeStats: () => statsMock,
      getStats: () => statsMock,
      startStatsRecomputation: () => {},
    };

    const getStatsSpy = mock.method(analyticsService, "getStats", () => statsMock);

    const controller = new StatsController(analyticsService as any);

    const req = {};
    const res = createResponseDouble();

    await controller.getStats(req as any, res as any);

    assert.equal(getStatsSpy.mock.callCount(), 1);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, statsMock);
  });

  await t.test("getStats handles errors from service", async () => {
    const analyticsService = {
      recordQueryEvent: (_q: string, _t: any, _d: number, _r: number, _s: boolean) => {},
      computeStats: () => statsMock,
      getStats: () => {
        throw new Error("Service error");
      },
      startStatsRecomputation: () => {},
    };

    const controller = new StatsController(analyticsService as any);

    const req = {};
    const res = createResponseDouble();

    await controller.getStats(req as any, res as any);

    assert.equal(res.statusCode, 500);
  });
});
