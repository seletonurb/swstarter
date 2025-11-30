import assert from "node:assert/strict";
import test from "node:test";
import {
  extractFilmUid,
  extractPersonUid,
  mapSwapiFilmToSearchResult,
  mapSwapiFilmToSearchResults,
  mapSwapiPersonToSearchResult,
  mapSwapiPeopleToSearchResults,
} from "./mappers";
import { SwapiFilm, SwapiPerson } from "../interfaces/common";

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

test("mappers", async (t) => {
  await t.test("mapSwapiPersonToSearchResult maps person to search result", () => {
    const result = mapSwapiPersonToSearchResult(personMock);

    assert.equal(result.uid, "1");
    assert.equal(result.name, "Luke Skywalker");
    assert.equal(result.url, "https://swapi.tech/api/people/1");
  });

  await t.test("mapSwapiPersonToSearchResult handles empty url array", () => {
    const personWithNoUrl = {
      ...personMock,
      properties: {
        ...personMock.properties,
        url: [],
      },
    };

    const result = mapSwapiPersonToSearchResult(personWithNoUrl);

    assert.equal(result.uid, "1");
    assert.equal(result.name, "Luke Skywalker");
    assert.equal(result.url, "");
  });

  await t.test("mapSwapiPeopleToSearchResults maps array of people", () => {
    const person2 = {
      ...personMock,
      uid: "2",
      properties: {
        ...personMock.properties,
        name: "Darth Vader",
        url: ["https://swapi.tech/api/people/2"],
      },
    };

    const results = mapSwapiPeopleToSearchResults([personMock, person2]);

    assert.equal(results.length, 2);
    assert.equal(results[0].uid, "1");
    assert.equal(results[0].name, "Luke Skywalker");
    assert.equal(results[1].uid, "2");
    assert.equal(results[1].name, "Darth Vader");
  });

  await t.test("mapSwapiFilmToSearchResult maps film to search result", () => {
    const result = mapSwapiFilmToSearchResult(filmMock);

    assert.equal(result.uid, "1");
    assert.equal(result.name, "A New Hope");
    assert.equal(result.url, "https://swapi.tech/api/films/1");
  });

  await t.test("mapSwapiFilmToSearchResults maps array of films", () => {
    const film2 = {
      ...filmMock,
      uid: "5",
      properties: {
        ...filmMock.properties,
        title: "The Empire Strikes Back",
        url: "https://swapi.tech/api/films/5",
      },
    };

    const results = mapSwapiFilmToSearchResults([filmMock, film2]);

    assert.equal(results.length, 2);
    assert.equal(results[0].uid, "1");
    assert.equal(results[0].name, "A New Hope");
    assert.equal(results[1].uid, "5");
    assert.equal(results[1].name, "The Empire Strikes Back");
  });

  await t.test("extractFilmUid extracts uid from film URL", () => {
    assert.equal(
      extractFilmUid("https://swapi.tech/api/films/1"),
      "1"
    );
    assert.equal(
      extractFilmUid("https://swapi.tech/api/films/42"),
      "42"
    );
  });

  await t.test("extractFilmUid returns empty string for invalid URL", () => {
    assert.equal(extractFilmUid("invalid-url"), "");
    assert.equal(extractFilmUid("https://swapi.tech/api/people/1"), "");
    assert.equal(extractFilmUid(""), "");
  });

  await t.test("extractPersonUid extracts uid from person URL", () => {
    assert.equal(
      extractPersonUid("https://swapi.tech/api/people/1"),
      "1"
    );
    assert.equal(
      extractPersonUid("https://swapi.tech/api/people/42"),
      "42"
    );
  });

  await t.test("extractPersonUid returns empty string for invalid URL", () => {
    assert.equal(extractPersonUid("invalid-url"), "");
    assert.equal(extractPersonUid("https://swapi.tech/api/films/1"), "");
    assert.equal(extractPersonUid(""), "");
  });
});
