import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { FilmController } from "./film-controller";
import { FilmDetailDTO } from "../interfaces/common";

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

const filmDetailMock: FilmDetailDTO = {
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
    characters: [
      { uid: "1", name: "Luke Skywalker" },
      { uid: "2", name: "Darth Vader" },
    ],
    planets: [],
    starships: [],
    vehicles: [],
    species: [],
  },
};

test("FilmController", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test("getFilmDetail returns film detail with enriched characters", async () => {
    const filmService = {
      getFilmDetail: async (_uid: string) => filmDetailMock,
    };

    const getFilmSpy = mock.method(filmService, "getFilmDetail", async () => filmDetailMock);

    const controller = new FilmController(filmService as any);

    const req = {
      params: { uid: "1" },
    };
    const res = createResponseDouble();

    await controller.getFilmDetail(req as any, res as any);

    assert.equal(getFilmSpy.mock.callCount(), 1);
    assert.deepEqual(getFilmSpy.mock.calls[0].arguments, ["1"]);

    assert.equal(res.statusCode, 200);
    assert.deepEqual((res.body as any).result, filmDetailMock);
  });

  await t.test("getFilmDetail returns 400 when uid is missing", async () => {
    const filmService = {
      getFilmDetail: async (_uid: string) => filmDetailMock,
    };

    const getFilmSpy = mock.method(filmService, "getFilmDetail");

    const controller = new FilmController(filmService as any);

    const req = {
      params: {},
    };
    const res = createResponseDouble();

    await controller.getFilmDetail(req as any, res as any);

    assert.equal(getFilmSpy.mock.callCount(), 0);
    assert.equal(res.statusCode, 400);
    assert.ok((res.body as any).message.includes("Film UID is required"));
  });

  await t.test("getFilmDetail handles service errors", async () => {
    const filmService = {
      getFilmDetail: async (_uid: string) => {
        throw new Error("Film not found");
      },
    };

    const controller = new FilmController(filmService as any);

    const req = {
      params: { uid: "999" },
    };
    const res = createResponseDouble();

    await controller.getFilmDetail(req as any, res as any);

    assert.equal(res.statusCode, 500);
  });
});
