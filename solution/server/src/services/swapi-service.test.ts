import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { SwapiService } from "./swapi-service";
import {
  SwapiPerson,
  SwapiFilm,
  SwapiResponse,
  SwapiPersonDetailResponse,
  SwapiFilmDetailResponse,
} from "../interfaces/common";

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
    films: ["https://swapi.tech/api/films/1"],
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

function createMockResponse(data: any, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => data,
  } as Response;
}

test("SwapiService", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test("searchPeople fetches and returns people from API", async () => {
    const responseData: SwapiResponse<SwapiPerson> = {
      message: "ok",
      result: [personMock],
      apiVersion: "1.0",
      timestamp: "2025-11-15T00:00:00.000Z",
      support: {},
      social: {},
    };

    const fetchSpy = mock.method(
      global,
      "fetch",
      async () => createMockResponse(responseData)
    );

    const service = new SwapiService();
    const result = await service.searchPeople("luke");

    assert.equal(fetchSpy.mock.callCount(), 1);
    const callUrl = fetchSpy.mock.calls[0].arguments[0] as string;
    assert.ok(callUrl.includes("/people?name=luke"));

    assert.equal(result.length, 1);
    assert.equal(result[0].uid, "1");
    assert.equal(result[0].properties.name, "Luke Skywalker");
  });

  await t.test("searchPeople encodes query parameter", async () => {
    const responseData: SwapiResponse<SwapiPerson> = {
      message: "ok",
      result: [],
      apiVersion: "1.0",
      timestamp: "2025-11-15T00:00:00.000Z",
      support: {},
      social: {},
    };

    const fetchSpy = mock.method(
      global,
      "fetch",
      async () => createMockResponse(responseData)
    );

    const service = new SwapiService();
    await service.searchPeople("obi wan");

    assert.equal(fetchSpy.mock.callCount(), 1);
    const callUrl = fetchSpy.mock.calls[0].arguments[0] as string;
    assert.ok(callUrl.includes("obi%20wan"));
  });

  await t.test("searchPeople throws when API returns error", async () => {
    const fetchSpy = mock.method(
      global,
      "fetch",
      async () => createMockResponse({}, false, 500)
    );

    const service = new SwapiService();

    await assert.rejects(
      () => service.searchPeople("luke"),
      /SWAPI request failed with status 500/
    );

    assert.equal(fetchSpy.mock.callCount(), 1);
  });

  await t.test("searchFilms fetches all films and filters by title", async () => {
    const film1 = { ...filmMock, properties: { ...filmMock.properties, title: "A New Hope" } };
    const film2 = { ...filmMock, uid: "2", properties: { ...filmMock.properties, title: "The Empire Strikes Back" } };

    const responseData: SwapiResponse<SwapiFilm> = {
      message: "ok",
      result: [film1, film2],
      apiVersion: "1.0",
      timestamp: "2025-11-15T00:00:00.000Z",
      support: {},
      social: {},
    };

    const fetchSpy = mock.method(
      global,
      "fetch",
      async () => createMockResponse(responseData)
    );

    const service = new SwapiService();
    const result = await service.searchFilms("empire");

    assert.equal(fetchSpy.mock.callCount(), 1);
    const callUrl = fetchSpy.mock.calls[0].arguments[0] as string;
    assert.ok(callUrl.includes("/films"));

    assert.equal(result.length, 1);
    assert.equal(result[0].properties.title, "The Empire Strikes Back");
  });

  await t.test("searchFilms returns all films when query is empty", async () => {
    const responseData: SwapiResponse<SwapiFilm> = {
      message: "ok",
      result: [filmMock],
      apiVersion: "1.0",
      timestamp: "2025-11-15T00:00:00.000Z",
      support: {},
      social: {},
    };

    const fetchSpy = mock.method(
      global,
      "fetch",
      async () => createMockResponse(responseData)
    );

    const service = new SwapiService();
    const result = await service.searchFilms("");

    assert.equal(result.length, 1);
    assert.equal(fetchSpy.mock.callCount(), 1);
  });

  await t.test("getPersonDetail fetches person by uid", async () => {
    const responseData: SwapiPersonDetailResponse = {
      message: "ok",
      result: personMock,
    };

    const fetchSpy = mock.method(
      global,
      "fetch",
      async () => createMockResponse(responseData)
    );

    const service = new SwapiService();
    const result = await service.getPersonDetail("1");

    assert.equal(fetchSpy.mock.callCount(), 1);
    const callUrl = fetchSpy.mock.calls[0].arguments[0] as string;
    assert.ok(callUrl.includes("/people/1"));

    assert.equal(result.uid, "1");
    assert.equal(result.properties.name, "Luke Skywalker");
  });

  await t.test("getFilmDetail fetches film by uid", async () => {
    const responseData: SwapiFilmDetailResponse = {
      message: "ok",
      result: filmMock,
    };

    const fetchSpy = mock.method(
      global,
      "fetch",
      async () => createMockResponse(responseData)
    );

    const service = new SwapiService();
    const result = await service.getFilmDetail("1");

    assert.equal(fetchSpy.mock.callCount(), 1);
    const callUrl = fetchSpy.mock.calls[0].arguments[0] as string;
    assert.ok(callUrl.includes("/films/1"));

    assert.equal(result.uid, "1");
    assert.equal(result.properties.title, "A New Hope");
  });
});
