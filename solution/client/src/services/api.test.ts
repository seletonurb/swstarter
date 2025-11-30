import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchType } from '../types/Common';
import ApiService from './api';

describe('ApiService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('search', () => {
    it('returns search results on successful request', async () => {
      const mockResults = [
        { uid: '1', name: 'Luke Skywalker', url: '/api/people/1' },
        { uid: '2', name: 'Darth Vader', url: '/api/people/2' },
      ];

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ results: mockResults }),
      });

      const results = await ApiService.search(SearchType.PEOPLE, 'luke');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/search?type=people&query=luke'
      );
      expect(results).toEqual(mockResults);
    });

    it('encodes query parameter correctly', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ results: [] }),
      });

      await ApiService.search(SearchType.PEOPLE, 'luke skywalker');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/search?type=people&query=luke%20skywalker'
      );
    });

    it('returns empty array when results are not provided', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({}),
      });

      const results = await ApiService.search(SearchType.FILMS, 'star');

      expect(results).toEqual([]);
    });

    it('throws error when response is not ok', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      });

      await expect(
        ApiService.search(SearchType.PEOPLE, 'test')
      ).rejects.toThrow('API request failed with status 404');
    });

    it('throws error when fetch fails', async () => {
      const networkError = new Error('Network error');
      global.fetch = vi.fn().mockRejectedValue(networkError);

      await expect(
        ApiService.search(SearchType.PEOPLE, 'test')
      ).rejects.toThrow('Network error');
    });
  });

  describe('getPersonDetail', () => {
    it('returns person details on successful request', async () => {
      const mockPerson = {
        uid: '1',
        properties: {
          name: 'Luke Skywalker',
          birth_year: '19BBY',
          gender: 'male',
          eye_color: 'blue',
          hair_color: 'blond',
          height: '172',
          mass: '77',
          films: [],
        },
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: mockPerson }),
      });

      const result = await ApiService.getPersonDetail('1');

      expect(global.fetch).toHaveBeenCalledWith('/api/people/1');
      expect(result).toEqual(mockPerson);
    });

    it('throws error when response is not ok', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      });

      await expect(ApiService.getPersonDetail('1')).rejects.toThrow(
        'API request failed with status 500'
      );
    });

    it('throws error when fetch fails', async () => {
      const networkError = new Error('Network error');
      global.fetch = vi.fn().mockRejectedValue(networkError);

      await expect(ApiService.getPersonDetail('1')).rejects.toThrow(
        'Network error'
      );
    });
  });

  describe('getFilmDetail', () => {
    it('returns film details on successful request', async () => {
      const mockFilm = {
        uid: '1',
        properties: {
          title: 'A New Hope',
          episode_id: 4,
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          release_date: '1977-05-25',
          opening_crawl: 'It is a period of civil war...',
          characters: [],
        },
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: mockFilm }),
      });

      const result = await ApiService.getFilmDetail('1');

      expect(global.fetch).toHaveBeenCalledWith('/api/films/1');
      expect(result).toEqual(mockFilm);
    });

    it('throws error when response is not ok', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      });

      await expect(ApiService.getFilmDetail('1')).rejects.toThrow(
        'API request failed with status 404'
      );
    });

    it('throws error when fetch fails', async () => {
      const networkError = new Error('Network error');
      global.fetch = vi.fn().mockRejectedValue(networkError);

      await expect(ApiService.getFilmDetail('1')).rejects.toThrow(
        'Network error'
      );
    });
  });
});
