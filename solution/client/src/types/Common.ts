export enum SearchType {
  PEOPLE = 'people',
  FILMS = 'films',
  UNKNOWN = 'unknown',
}

export interface FilmReference {
  uid: string;
  name: string;
}

export interface PersonReference {
  uid: string;
  name: string;
}

export interface PersonProperties {
  name: string;
  gender: string;
  skin_color: string;
  hair_color: string;
  height: string;
  eye_color: string;
  mass: string;
  homeworld: string;
  birth_year: string;
  vehicles: string[];
  starships: string[];
  films: FilmReference[];
  url: string[];
}

export interface Person {
  uid: string;
  description: string;
  _id: string;
  __v: number;
  properties: PersonProperties;
}

export interface FilmProperties {
  title: string;
  episode_id: number;
  opening_crawl: string;
  director: string;
  producer: string;
  release_date: string;
  characters: PersonReference[];
  planets: string[];
  starships: string[];
  vehicles: string[];
  species: string[];
  url: string;
}

export interface Film {
  uid: string;
  description: string;
  _id: string;
  __v: number;
  properties: FilmProperties;
}

export interface SearchResult {
  uid: string;
  name: string;
  url: string;
}
