import { SearchResult, SearchType, Person, Film } from '../types/Common';

class ApiService {
  async search(type: SearchType, query: string): Promise<SearchResult[]> {
    try {
      const url = `/api/search?type=${type}&query=${encodeURIComponent(query)}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      return data.results ?? [];
    } catch (error) {
      console.error('Error fetching search results:', error);
      throw error;
    }
  }

  async getPersonDetail(uid: string): Promise<Person> {
    try {
      const url = `/api/people/${uid}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error('Error fetching person detail:', error);
      throw error;
    }
  }

  async getFilmDetail(uid: string): Promise<Film> {
    try {
      const url = `/api/films/${uid}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error('Error fetching film detail:', error);
      throw error;
    }
  }
}

export default new ApiService();
