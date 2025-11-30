import { render, waitFor } from '@testing-library/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ApiService from '../services/api';
import { Film } from '../types/Common';
import FilmDetail from './FilmDetail';

vi.mock('../services/api');

describe('FilmDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithRouter = (uid: string = '1') => {
    return render(
      <BrowserRouter>
        <Routes>
          <Route path="/films/:uid" element={<FilmDetail />} />
        </Routes>
      </BrowserRouter>,
      {
        wrapper: ({ children }) => {
          window.history.pushState({}, '', `/films/${uid}`);
          return <>{children}</>;
        },
      }
    );
  };

  const createMockFilm = (overrides?: Partial<Film>): Film => ({
    uid: '1',
    description: 'A New Hope',
    _id: '5f63a36eee9fd7000499be50',
    __v: 0,
    properties: {
      title: 'A New Hope',
      episode_id: 4,
      opening_crawl: 'It is a period of civil war...',
      director: 'George Lucas',
      producer: 'Gary Kurtz',
      release_date: '1977-05-25',
      characters: [],
      planets: [],
      starships: [],
      vehicles: [],
      species: [],
      url: 'https://swapi.tech/api/films/1',
    },
    ...overrides,
  });

  it('displays loading state initially', () => {
    vi.mocked(ApiService.getFilmDetail).mockImplementation(
      () => new Promise(() => {})
    );

    const { container } = renderWithRouter();

    expect(container.querySelector('p')).toHaveTextContent('Loading...');
  });

  it('displays film details after successful fetch', async () => {
    const mockFilm = createMockFilm({
      properties: {
        title: 'A New Hope',
        episode_id: 4,
        director: 'George Lucas',
        producer: 'Gary Kurtz, Rick McCallum',
        release_date: '1977-05-25',
        opening_crawl: 'It is a period of civil war...',
        characters: [
          { uid: '1', name: 'Luke Skywalker' },
          { uid: '2', name: 'C-3PO' },
        ],
        planets: [],
        starships: [],
        vehicles: [],
        species: [],
        url: 'https://swapi.tech/api/films/1',
      },
    });

    vi.mocked(ApiService.getFilmDetail).mockResolvedValue(mockFilm);

    const { container } = renderWithRouter();

    await waitFor(() => {
      expect(container.querySelector('.person-name')).toHaveTextContent(
        'A New Hope'
      );
    });

    expect(container.textContent).toContain('4');
    expect(container.textContent).toContain('George Lucas');
    expect(container.textContent).toContain('Gary Kurtz, Rick McCallum');
    expect(container.textContent).toContain('1977-05-25');
    expect(container.textContent).toContain('It is a period of civil war...');
  });

  it('displays characters list', async () => {
    const mockFilm = createMockFilm({
      properties: {
        title: 'A New Hope',
        episode_id: 4,
        director: 'George Lucas',
        producer: 'Gary Kurtz',
        release_date: '1977-05-25',
        opening_crawl: 'It is a period of civil war...',
        characters: [
          { uid: '1', name: 'Luke Skywalker' },
          { uid: '2', name: 'C-3PO' },
        ],
        planets: [],
        starships: [],
        vehicles: [],
        species: [],
        url: 'https://swapi.tech/api/films/1',
      },
    });

    vi.mocked(ApiService.getFilmDetail).mockResolvedValue(mockFilm);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const movieList = container.querySelector('.movie-list');
      expect(movieList).toBeInTheDocument();
    });

    const characterLinks = container.querySelectorAll('.movie-list a');
    expect(characterLinks).toHaveLength(2);
    expect(characterLinks[0]).toHaveTextContent('Luke Skywalker');
    expect(characterLinks[0]).toHaveAttribute('href', '/people/1');
    expect(characterLinks[1]).toHaveTextContent('C-3PO');
    expect(characterLinks[1]).toHaveAttribute('href', '/people/2');
  });

  it('displays error message when fetch fails', async () => {
    vi.mocked(ApiService.getFilmDetail).mockRejectedValue(
      new Error('API Error')
    );

    const { container } = renderWithRouter();

    await waitFor(() => {
      expect(container.querySelector('p')).toHaveTextContent('API Error');
    });

    const backLink = container.querySelector('.back-button');
    expect(backLink).toBeInTheDocument();
    expect(backLink).toHaveAttribute('href', '/');
  });

  it('displays generic error message for non-Error exceptions', async () => {
    vi.mocked(ApiService.getFilmDetail).mockRejectedValue('Unknown error');

    const { container } = renderWithRouter();

    await waitFor(() => {
      expect(container.querySelector('p')).toHaveTextContent(
        'Failed to load film details'
      );
    });
  });

  it('displays "Film not found" when film data is null', async () => {
    vi.mocked(ApiService.getFilmDetail).mockResolvedValue(null as any);

    const { container } = renderWithRouter();

    await waitFor(() => {
      expect(container.querySelector('p')).toHaveTextContent('Film not found');
    });
  });

  it('renders Header component', async () => {
    const mockFilm = createMockFilm();

    vi.mocked(ApiService.getFilmDetail).mockResolvedValue(mockFilm);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const header = container.querySelector('header');
      expect(header).toBeInTheDocument();
      expect(header?.querySelector('h1')).toHaveTextContent('SWStarter');
    });
  });

  it('renders "Back to Search" link', async () => {
    const mockFilm = createMockFilm();

    vi.mocked(ApiService.getFilmDetail).mockResolvedValue(mockFilm);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const backLink = container.querySelector('.back-button');
      expect(backLink).toBeInTheDocument();
      expect(backLink).toHaveTextContent('Back to Search');
      expect(backLink).toHaveAttribute('href', '/');
    });
  });

  it('renders details sections with correct headings', async () => {
    const mockFilm = createMockFilm();

    vi.mocked(ApiService.getFilmDetail).mockResolvedValue(mockFilm);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const headings = container.querySelectorAll('h3');
      expect(headings).toHaveLength(2);
      expect(headings[0]).toHaveTextContent('OPening Crawl');
      expect(headings[1]).toHaveTextContent('Characters');
    });
  });

  it('displays all film property labels', async () => {
    const mockFilm = createMockFilm();

    vi.mocked(ApiService.getFilmDetail).mockResolvedValue(mockFilm);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const labels = container.querySelectorAll('.label');
      const labelTexts = Array.from(labels).map((l) => l.textContent);
      expect(labelTexts).toContain('Episode:');
      expect(labelTexts).toContain('Director:');
      expect(labelTexts).toContain('Producer:');
      expect(labelTexts).toContain('Release Date:');
    });
  });
});
