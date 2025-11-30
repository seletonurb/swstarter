export enum SearchType {
  PEOPLE = "people",
  FILMS = "films",
  UNKNOWN = "unknown",
}

/** SWAPI API Type Definitions */

export interface SwapiPersonDetailResponse {
  message: string;
  result: SwapiPerson;
}

export interface SwapiFilmDetailResponse {
  message: string;
  result: SwapiFilm;
}

export interface SwapiPersonProperties {
  created: string;
  edited: string;
  name: string;
  skin_color: string;
  hair_color: string;
  height: string;
  eye_color: string;
  mass: string;
  homeworld: string;
  birth_year: string;
  vehicles: string[];
  starships: string[];
  films: string[];
  url: string[];
}

export interface SwapiPerson {
  _id: string;
  uid: string;
  description: string;
  __v: number;
  properties: SwapiPersonProperties;
}

export interface SwapiFilmProperties {
  created: string;
  edited: string;

  title: string;
  episode_id: number;
  opening_crawl: string;
  director: string;
  producer: string;
  release_date: string;

  vehicles: string[];
  starships: string[];
  planets: string[];
  characters: string[];
  species: string[];
  url: string;
}

export interface SwapiFilm {
  uid: string;
  description: string;
  _id: string;
  __v: number;
  properties: SwapiFilmProperties;
}

export interface SwapiResponse<T> {
  message: string;
  result: T[];
  apiVersion: string;
  timestamp: string;
  support: any;
  social: any;
}

/** App DTO objects */

export interface SearchResult {
  uid: string;
  name: string;
  url: string;
}

export interface SearchResponse<T> {
  results: T[];
}

export interface FilmReference {
  uid: string;
  name: string;
}

export interface PersonReference {
  uid: string;
  name: string;
}

export interface PersonDetailProperties
  extends Omit<SwapiPersonProperties, "films"> {
  films: FilmReference[];
}

export interface PersonDetailDTO extends Omit<SwapiPerson, "properties"> {
  properties: PersonDetailProperties;
}

export interface FilmDetailProperties
  extends Omit<SwapiFilmProperties, "characters"> {
  characters: PersonReference[];
}

export interface FilmDetailDTO extends Omit<SwapiFilm, "properties"> {
  properties: FilmDetailProperties;
}

/** Analytics/Statistics Interfaces */

export interface QueryEvent {
  query: string;
  searchType: SearchType;
  timestamp: number;
  duration: number;
  resultCount: number;
  success: boolean;
}

export interface TopQueryStat {
  query: string;
  count: number;
  percentage: number;
}

export interface HourlyDistribution {
  [hour: string]: number;
}

export interface ComputedStats {
  topQueries: TopQueryStat[];
  averageDuration: number;
  totalQueries: number;
  successRate: number;
  hourlyDistribution: HourlyDistribution;
}
