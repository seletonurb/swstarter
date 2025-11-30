import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { PersonService } from "./person-service";
import { PersonDetailDTO, SwapiFilm, SwapiPerson } from "../interfaces/common";

const filmMock1: SwapiFilm = {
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

const filmMock2: SwapiFilm = {
  ...filmMock1,
  uid: "5",
  properties: {
    ...filmMock1.properties,
    title: "The Empire Strikes Back",
    episode_id: 5,
  },
};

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
    films: ["https://swapi.tech/api/films/1", "https://swapi.tech/api/films/5"],
    vehicles: [],
    starships: [],
  },
};

test("PersonService", async (t) => {
  t.afterEach(() => {
    mock.restoreAll();
  });

  await t.test(
    "getPersonDetail fetches person and enriches with film details",
    async () => {
      const swapiService = {
        searchPeople: async (_query: string) => [],
        searchFilms: async (_query: string) => [],
        getPersonDetail: async (_uid: string) => personMock,
        getFilmDetail: async (uid: string) => {
          if (uid === "1") return filmMock1;
          if (uid === "5") return filmMock2;
          throw new Error("Film not found");
        },
      };

      const getPersonSpy = mock.method(swapiService, "getPersonDetail", async () => personMock);
      const getFilmSpy = mock.method(swapiService, "getFilmDetail");

      const service = new PersonService(swapiService as any);
      const result: PersonDetailDTO = await service.getPersonDetail("1");

      assert.equal(getPersonSpy.mock.callCount(), 1);
      assert.deepEqual(getPersonSpy.mock.calls[0].arguments, ["1"]);

      assert.equal(getFilmSpy.mock.callCount(), 2);
      assert.deepEqual(getFilmSpy.mock.calls[0].arguments, ["1"]);
      assert.deepEqual(getFilmSpy.mock.calls[1].arguments, ["5"]);

      assert.equal(result.uid, "1");
      assert.equal(result.properties.name, "Luke Skywalker");
      assert.equal(result.properties.films.length, 2);
      assert.equal(result.properties.films[0].uid, "1");
      assert.equal(result.properties.films[0].name, "A New Hope");
      assert.equal(result.properties.films[1].uid, "5");
      assert.equal(result.properties.films[1].name, "The Empire Strikes Back");
    }
  );

  await t.test("getPersonDetail handles persons with no films", async () => {
    const personWithNoFilms: SwapiPerson = {
      ...personMock,
      properties: {
        ...personMock.properties,
        films: [],
      },
    };

    const swapiService = {
      searchPeople: async (_query: string) => [],
      searchFilms: async (_query: string) => [],
      getPersonDetail: async (_uid: string) => personWithNoFilms,
      getFilmDetail: async (_uid: string) => filmMock1,
    };

    const getFilmSpy = mock.method(swapiService, "getFilmDetail");

    const service = new PersonService(swapiService as any);
    const result = await service.getPersonDetail("1");

    assert.equal(getFilmSpy.mock.callCount(), 0);
    assert.equal(result.properties.films.length, 0);
  });

  await t.test("getPersonDetail propagates errors from swapi service", async () => {
    const swapiService = {
      searchPeople: async (_query: string) => [],
      searchFilms: async (_query: string) => [],
      getPersonDetail: async (_uid: string) => {
        throw new Error("Person not found");
      },
      getFilmDetail: async (_uid: string) => filmMock1,
    };

    const service = new PersonService(swapiService as any);

    await assert.rejects(
      () => service.getPersonDetail("999"),
      /Person not found/
    );
  });
});
