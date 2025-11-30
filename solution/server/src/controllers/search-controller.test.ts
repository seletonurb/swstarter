import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { SearchController } from "./search-controller";
import { SearchResult, SearchType, SwapiFilm, SwapiPerson } from "../interfaces/common";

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

const personMock: SwapiPerson = {
  _id: "5f63a36eee9fd7000499be42",
  uid: "1",
  description: "Luke Skywalker",
  __v: 0,
  properties: {
    name: "Luke Skywalker",
    height: "172",
    mass: "77",
    hair_color: "blond",
    skin_color: "fair",
    eye_color: "blue",
    birth_year: "19BBY",
    homeworld: "https://swapi.tech/api/planets/1",
    created: "2021-09-17T17:56:46.000Z",
    edited: "2021-09-17T17:56:46.000Z",
    url: ["https://swapi.tech/api/people/1"],
    films: [],
    vehicles: [],
    starships: [],
  },
};

const filmMock: SwapiFilm = {
  _id: "5f63a36eee9fd7000499be48",
  uid: "1",
  description: "A New Hope",
  __v: 0,
  properties: {
    title: "A New Hope",
    episode_id: 4,
    opening_crawl: "It is a period of civil war...",
    director: "George Lucas",
    producer: "Gary Kurtz, Rick McCallum",
    release_date: "1977-05-25",
    created: "2021-09-17T17:56:46.000Z",
    edited: "2021-09-17T17:56:46.000Z",
    url: "https://swapi.tech/api/films/1",
    characters: [],
    planets: [],
    starships: [],
    vehicles: [],
    species: [],
  },
};

const searchResultMock: SearchResult = {
  uid: "1",
  name: "Luke Skywalker",
  url: "https://swapi.tech/api/people/1",
};

test("SearchController", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test("search returns people results for valid people query", async () => {
    const swapiService = {
      searchPeople: async (_query: string) => [personMock],
      searchFilms: async (_query: string) => [],
      getPersonDetail: async (_uid: string) => personMock,
      getFilmDetail: async (_uid: string) => filmMock,
    };
    const analyticsService = {
      recordQueryEvent: (_q: string, _t: SearchType, _d: number, _r: number, _s: boolean) => {},
      computeStats: () => ({} as any),
      getStats: () => ({} as any),
      startStatsRecomputation: () => {},
    };

    const searchPeopleSpy = mock.method(swapiService, "searchPeople", async () => [personMock]);
    const recordSpy = mock.method(analyticsService, "recordQueryEvent");

    const controller = new SearchController(swapiService as any, analyticsService as any);

    const req = {
      query: { type: SearchType.PEOPLE, query: "luke" },
    };
    const res = createResponseDouble();

    await controller.search(req as any, res as any);

    assert.equal(searchPeopleSpy.mock.callCount(), 1);
    assert.deepEqual(searchPeopleSpy.mock.calls[0].arguments, ["luke"]);

    assert.equal(recordSpy.mock.callCount(), 1);
    const analyticsCall = recordSpy.mock.calls[0].arguments;
    assert.equal(analyticsCall[0], "luke");
    assert.equal(analyticsCall[1], SearchType.PEOPLE);
    assert.equal(analyticsCall[3], 1); // resultCount
    assert.equal(analyticsCall[4], true); // success

    assert.equal(res.statusCode, 200);
    assert.deepEqual((res.body as any).results, [searchResultMock]);
  });

  await t.test("search returns films results for valid films query", async () => {
    const swapiService = {
      searchPeople: async (_query: string) => [],
      searchFilms: async (_query: string) => [filmMock],
      getPersonDetail: async (_uid: string) => personMock,
      getFilmDetail: async (_uid: string) => filmMock,
    };
    const analyticsService = {
      recordQueryEvent: (_q: string, _t: SearchType, _d: number, _r: number, _s: boolean) => {},
      computeStats: () => ({} as any),
      getStats: () => ({} as any),
      startStatsRecomputation: () => {},
    };

    const searchFilmsSpy = mock.method(swapiService, "searchFilms", async () => [filmMock]);
    const recordSpy = mock.method(analyticsService, "recordQueryEvent");

    const controller = new SearchController(swapiService as any, analyticsService as any);

    const req = {
      query: { type: SearchType.FILMS, query: "hope" },
    };
    const res = createResponseDouble();

    await controller.search(req as any, res as any);

    assert.equal(searchFilmsSpy.mock.callCount(), 1);
    assert.deepEqual(searchFilmsSpy.mock.calls[0].arguments, ["hope"]);

    assert.equal(recordSpy.mock.callCount(), 1);
    const analyticsCall = recordSpy.mock.calls[0].arguments;
    assert.equal(analyticsCall[0], "hope");
    assert.equal(analyticsCall[1], SearchType.FILMS);
    assert.equal(analyticsCall[3], 1); // resultCount
    assert.equal(analyticsCall[4], true); // success

    assert.equal(res.statusCode, 200);
  });

  await t.test("search returns 400 for invalid search type", async () => {
    const swapiService = {
      searchPeople: async (_query: string) => [],
      searchFilms: async (_query: string) => [],
      getPersonDetail: async (_uid: string) => personMock,
      getFilmDetail: async (_uid: string) => filmMock,
    };
    const analyticsService = {
      recordQueryEvent: (_q: string, _t: SearchType, _d: number, _r: number, _s: boolean) => {},
      computeStats: () => ({} as any),
      getStats: () => ({} as any),
      startStatsRecomputation: () => {},
    };

    const searchPeopleSpy = mock.method(swapiService, "searchPeople");
    const searchFilmsSpy = mock.method(swapiService, "searchFilms");

    const controller = new SearchController(swapiService as any, analyticsService as any);

    const req = {
      query: { type: "invalid", query: "test" },
    };
    const res = createResponseDouble();

    await controller.search(req as any, res as any);

    assert.equal(searchPeopleSpy.mock.callCount(), 0);
    assert.equal(searchFilmsSpy.mock.callCount(), 0);

    assert.equal(res.statusCode, 400);
    assert.ok((res.body as any).message.includes("Invalid search type"));
  });

  await t.test("search returns 400 when type is missing", async () => {
    const swapiService = {
      searchPeople: async (_query: string) => [],
      searchFilms: async (_query: string) => [],
      getPersonDetail: async (_uid: string) => personMock,
      getFilmDetail: async (_uid: string) => filmMock,
    };
    const analyticsService = {
      recordQueryEvent: (_q: string, _t: SearchType, _d: number, _r: number, _s: boolean) => {},
      computeStats: () => ({} as any),
      getStats: () => ({} as any),
      startStatsRecomputation: () => {},
    };

    const controller = new SearchController(swapiService as any, analyticsService as any);

    const req = {
      query: { query: "test" },
    };
    const res = createResponseDouble();

    await controller.search(req as any, res as any);

    assert.equal(res.statusCode, 400);
  });

  await t.test("search records analytics on failure", async () => {
    const swapiService = {
      searchPeople: async (_query: string) => {
        throw new Error("API error");
      },
      searchFilms: async (_query: string) => [],
      getPersonDetail: async (_uid: string) => personMock,
      getFilmDetail: async (_uid: string) => filmMock,
    };
    const analyticsService = {
      recordQueryEvent: (_q: string, _t: SearchType, _d: number, _r: number, _s: boolean) => {},
      computeStats: () => ({} as any),
      getStats: () => ({} as any),
      startStatsRecomputation: () => {},
    };

    const recordSpy = mock.method(analyticsService, "recordQueryEvent");

    const controller = new SearchController(swapiService as any, analyticsService as any);

    const req = {
      query: { type: SearchType.PEOPLE, query: "luke" },
    };
    const res = createResponseDouble();

    await controller.search(req as any, res as any);

    assert.equal(recordSpy.mock.callCount(), 1);
    const analyticsCall = recordSpy.mock.calls[0].arguments;
    assert.equal(analyticsCall[4], false); // success = false

    assert.equal(res.statusCode, 500);
  });
});
