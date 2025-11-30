import { render, waitFor } from '@testing-library/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ApiService from '../services/api';
import { Person } from '../types/Common';
import PersonDetail from './PersonDetail';

vi.mock('../services/api');

describe('PersonDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithRouter = (uid: string = '1') => {
    return render(
      <BrowserRouter>
        <Routes>
          <Route path="/people/:uid" element={<PersonDetail />} />
        </Routes>
      </BrowserRouter>,
      {
        wrapper: ({ children }) => {
          window.history.pushState({}, '', `/people/${uid}`);
          return <>{children}</>;
        },
      }
    );
  };

  const createMockPerson = (overrides?: Partial<Person>): Person => ({
    uid: '1',
    description: 'A person from Tatooine',
    _id: '5f63a36eee9fd7000499be42',
    __v: 0,
    properties: {
      name: 'Luke Skywalker',
      birth_year: '19BBY',
      gender: 'male',
      eye_color: 'blue',
      hair_color: 'blond',
      height: '172',
      mass: '77',
      skin_color: 'fair',
      homeworld: 'Tatooine',
      vehicles: [],
      starships: [],
      url: [],
      films: [],
    },
    ...overrides,
  });

  it('displays loading state initially', () => {
    vi.mocked(ApiService.getPersonDetail).mockImplementation(
      () => new Promise(() => {})
    );

    const { container } = renderWithRouter();

    expect(container.querySelector('p')).toHaveTextContent('Loading...');
  });

  it('displays person details after successful fetch', async () => {
    const mockPerson = createMockPerson({
      properties: {
        name: 'Luke Skywalker',
        birth_year: '19BBY',
        gender: 'male',
        eye_color: 'blue',
        hair_color: 'blond',
        height: '172',
        mass: '77',
        skin_color: 'fair',
        homeworld: 'Tatooine',
        vehicles: [],
        starships: [],
        url: [],
        films: [
          { uid: '1', name: 'A New Hope' },
          { uid: '5', name: 'The Empire Strikes Back' },
        ],
      },
    });

    vi.mocked(ApiService.getPersonDetail).mockResolvedValue(mockPerson);

    const { container } = renderWithRouter();

    await waitFor(() => {
      expect(container.querySelector('.person-name')).toHaveTextContent(
        'Luke Skywalker'
      );
    });

    expect(container.textContent).toContain('19BBY');
    expect(container.textContent).toContain('male');
    expect(container.textContent).toContain('blue');
    expect(container.textContent).toContain('blond');
    expect(container.textContent).toContain('172');
    expect(container.textContent).toContain('77');
  });

  it('displays films list', async () => {
    const mockPerson = createMockPerson({
      properties: {
        name: 'Luke Skywalker',
        birth_year: '19BBY',
        gender: 'male',
        eye_color: 'blue',
        hair_color: 'blond',
        height: '172',
        mass: '77',
        skin_color: 'fair',
        homeworld: 'Tatooine',
        vehicles: [],
        starships: [],
        url: [],
        films: [
          { uid: '1', name: 'A New Hope' },
          { uid: '5', name: 'The Empire Strikes Back' },
        ],
      },
    });

    vi.mocked(ApiService.getPersonDetail).mockResolvedValue(mockPerson);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const movieList = container.querySelector('.movie-list');
      expect(movieList).toBeInTheDocument();
    });

    const movieLinks = container.querySelectorAll('.movie-list a');
    expect(movieLinks).toHaveLength(2);
    expect(movieLinks[0]).toHaveTextContent('A New Hope');
    expect(movieLinks[0]).toHaveAttribute('href', '/films/1');
    expect(movieLinks[1]).toHaveTextContent('The Empire Strikes Back');
    expect(movieLinks[1]).toHaveAttribute('href', '/films/5');
  });

  it('displays error message when fetch fails', async () => {
    vi.mocked(ApiService.getPersonDetail).mockRejectedValue(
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
    vi.mocked(ApiService.getPersonDetail).mockRejectedValue('Unknown error');

    const { container } = renderWithRouter();

    await waitFor(() => {
      expect(container.querySelector('p')).toHaveTextContent(
        'Failed to load person details'
      );
    });
  });

  it('displays "Person not found" when person data is null', async () => {
    vi.mocked(ApiService.getPersonDetail).mockResolvedValue(null as any);

    const { container } = renderWithRouter();

    await waitFor(() => {
      expect(container.querySelector('p')).toHaveTextContent(
        'Person not found'
      );
    });
  });

  it('renders Header component', async () => {
    const mockPerson = createMockPerson();

    vi.mocked(ApiService.getPersonDetail).mockResolvedValue(mockPerson);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const header = container.querySelector('header');
      expect(header).toBeInTheDocument();
      expect(header?.querySelector('h1')).toHaveTextContent('SWStarter');
    });
  });

  it('renders "Back to Search" link', async () => {
    const mockPerson = createMockPerson();

    vi.mocked(ApiService.getPersonDetail).mockResolvedValue(mockPerson);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const backLink = container.querySelector('.back-button');
      expect(backLink).toBeInTheDocument();
      expect(backLink).toHaveTextContent('Back to Search');
      expect(backLink).toHaveAttribute('href', '/');
    });
  });

  it('renders details sections with correct headings', async () => {
    const mockPerson = createMockPerson();

    vi.mocked(ApiService.getPersonDetail).mockResolvedValue(mockPerson);

    const { container } = renderWithRouter();

    await waitFor(() => {
      const headings = container.querySelectorAll('h3');
      expect(headings).toHaveLength(2);
      expect(headings[0]).toHaveTextContent('Details');
      expect(headings[1]).toHaveTextContent('Movies');
    });
  });
});
