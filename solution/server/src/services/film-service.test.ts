import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { FilmService } from "./film-service";
import { FilmDetailDTO, SwapiFilm, SwapiPerson } from "../interfaces/common";

const personMock1: SwapiPerson = {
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

const personMock2: SwapiPerson = {
  ...personMock1,
  uid: "2",
  properties: {
    ...personMock1.properties,
    name: "Darth Vader",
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
    characters: [
      "https://swapi.tech/api/people/1",
      "https://swapi.tech/api/people/2",
    ],
    planets: [],
    starships: [],
    vehicles: [],
    species: [],
  },
};

test("FilmService", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test(
    "getFilmDetail fetches film and enriches with character details",
    async () => {
      const swapiService = {
        searchPeople: async (_query: string) => [],
        searchFilms: async (_query: string) => [],
        getPersonDetail: async (uid: string) => {
          if (uid === "1") return personMock1;
          if (uid === "2") return personMock2;
          throw new Error("Person not found");
        },
        getFilmDetail: async (_uid: string) => filmMock,
      };

      const getFilmSpy = mock.method(swapiService, "getFilmDetail", async () => filmMock);
      const getPersonSpy = mock.method(swapiService, "getPersonDetail");

      const service = new FilmService(swapiService as any);
      const result: FilmDetailDTO = await service.getFilmDetail("1");

      assert.equal(getFilmSpy.mock.callCount(), 1);
      assert.deepEqual(getFilmSpy.mock.calls[0].arguments, ["1"]);

      assert.equal(getPersonSpy.mock.callCount(), 2);
      assert.deepEqual(getPersonSpy.mock.calls[0].arguments, ["1"]);
      assert.deepEqual(getPersonSpy.mock.calls[1].arguments, ["2"]);

      assert.equal(result.uid, "1");
      assert.equal(result.properties.title, "A New Hope");
      assert.equal(result.properties.characters.length, 2);
      assert.equal(result.properties.characters[0].uid, "1");
      assert.equal(result.properties.characters[0].name, "Luke Skywalker");
      assert.equal(result.properties.characters[1].uid, "2");
      assert.equal(result.properties.characters[1].name, "Darth Vader");
    }
  );

  await t.test("getFilmDetail handles films with no characters", async () => {
    const filmWithNoCharacters: SwapiFilm = {
      ...filmMock,
      properties: {
        ...filmMock.properties,
        characters: [],
      },
    };

    const swapiService = {
      searchPeople: async (_query: string) => [],
      searchFilms: async (_query: string) => [],
      getPersonDetail: async (_uid: string) => personMock1,
      getFilmDetail: async (_uid: string) => filmWithNoCharacters,
    };

    const getPersonSpy = mock.method(swapiService, "getPersonDetail");

    const service = new FilmService(swapiService as any);
    const result = await service.getFilmDetail("1");

    assert.equal(getPersonSpy.mock.callCount(), 0);
    assert.equal(result.properties.characters.length, 0);
  });

  await t.test("getFilmDetail propagates errors from swapi service", async () => {
    const swapiService = {
      searchPeople: async (_query: string) => [],
      searchFilms: async (_query: string) => [],
      getPersonDetail: async (_uid: string) => personMock1,
      getFilmDetail: async (_uid: string) => {
        throw new Error("Film not found");
      },
    };

    const service = new FilmService(swapiService as any);

    await assert.rejects(
      () => service.getFilmDetail("999"),
      /Film not found/
    );
  });
});
