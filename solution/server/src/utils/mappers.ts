import { SearchResult, SwapiFilm, SwapiPerson } from "../interfaces/common";

/**
 * Maps a SwapiPerson object to a SearchResult DTO
 */
export const mapSwapiPersonToSearchResult = (
  person: SwapiPerson
): SearchResult => {
  return {
    uid: person.uid,
    name: person.properties.name,
    url: person.properties.url[0] || "",
  };
};

/**
 * Maps an array of SwapiPerson objects to SearchResult DTOs
 */
export const mapSwapiPeopleToSearchResults = (
  people: SwapiPerson[]
): SearchResult[] => {
  return people.map(mapSwapiPersonToSearchResult);
};

/**
 * Maps a SwapiFilm object to a SearchResult DTO
 */
export const mapSwapiFilmToSearchResult = (film: SwapiFilm): SearchResult => {
  return {
    uid: film.uid,
    name: film.properties.title,
    url: film.properties.url,
  };
};

/**
 * Maps an array of SwapiFilm objects to SearchResult DTOs
 */
export const mapSwapiFilmToSearchResults = (
  films: SwapiFilm[]
): SearchResult[] => {
  return films.map(mapSwapiFilmToSearchResult);
};

/**
 * Extracts the film UID from a SWAPI film URL
 */
export const extractFilmUid = (filmUrl: string): string => {
  const match = filmUrl.match(/\/films\/(\d+)/);
  return match ? match[1] : "";
};

/**
 * Extracts the person UID from a SWAPI person URL
 */
export const extractPersonUid = (personUrl: string): string => {
  const match = personUrl.match(/\/people\/(\d+)/);
  return match ? match[1] : "";
};
