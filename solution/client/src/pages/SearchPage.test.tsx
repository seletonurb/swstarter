import { fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchProvider } from '../context/SearchContext';
import ApiService from '../services/api';
import { SearchType } from '../types/Common';
import SearchPage from './SearchPage';

vi.mock('../services/api');

describe('SearchPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithProviders = () =>
    render(
      <MemoryRouter>
        <SearchProvider>
          <SearchPage />
        </SearchProvider>
      </MemoryRouter>
    );

  it('renders the search page with header and form', () => {
    const { container } = renderWithProviders();

    expect(container.querySelector('.app-shell')).toBeInTheDocument();
    expect(container.querySelector('header')).toBeInTheDocument();
    expect(container.querySelector('h1')).toHaveTextContent('SWStarter');
    expect(container.querySelector('.search-panel')).toBeInTheDocument();
    expect(container.querySelector('.results-panel')).toBeInTheDocument();
  });

  it('submits search and displays results', async () => {
    const mockResults = [
      { uid: '1', name: 'Luke Skywalker', url: '/api/people/1' },
    ];

    vi.mocked(ApiService.search).mockResolvedValue(mockResults);

    const { container } = renderWithProviders();

    const input = container.querySelector('input[type="text"]')!;
    fireEvent.change(input, { target: { value: 'luke' } });

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(ApiService.search).toHaveBeenCalledWith(SearchType.PEOPLE, 'luke');
    });

    await waitFor(() => {
      const resultItems = container.querySelectorAll('.results-list li');
      expect(resultItems).toHaveLength(1);
      expect(resultItems[0]).toHaveTextContent('Luke Skywalker');
    });
  });

  it('displays error message when search fails', async () => {
    vi.mocked(ApiService.search).mockRejectedValue(
      new Error('API request failed')
    );

    const { container } = renderWithProviders();

    const input = container.querySelector('input[type="text"]')!;
    fireEvent.change(input, { target: { value: 'invalid' } });

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      const errorMessage = container.querySelector('.error-message');
      expect(errorMessage).toBeInTheDocument();
      expect(errorMessage).toHaveTextContent('API request failed');
    });
  });

  it('displays generic error message for non-Error exceptions', async () => {
    vi.mocked(ApiService.search).mockRejectedValue('Unknown error');

    const { container } = renderWithProviders();

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      const errorMessage = container.querySelector('.error-message');
      expect(errorMessage).toHaveTextContent(
        'An error occurred while searching'
      );
    });
  });

  it('clears previous results when search fails', async () => {
    const mockResults = [
      { uid: '1', name: 'Luke Skywalker', url: '/api/people/1' },
    ];

    vi.mocked(ApiService.search).mockResolvedValueOnce(mockResults);

    const { container } = renderWithProviders();

    // Set query and perform first successful search
    const input = container.querySelector('input[type="text"]')!;
    fireEvent.change(input, { target: { value: 'luke' } });

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(container.querySelectorAll('.results-list li')).toHaveLength(1);
    });

    // Second search that fails
    vi.mocked(ApiService.search).mockRejectedValueOnce(new Error('API Error'));
    fireEvent.submit(form);

    await waitFor(() => {
      expect(container.querySelectorAll('.results-list li')).toHaveLength(0);
    });
  });

  it('shows "Searching..." button text during search', async () => {
    vi.mocked(ApiService.search).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve([]), 100))
    );

    const { container } = renderWithProviders();

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    const button = container.querySelector('button[type="submit"]');
    expect(button).toHaveTextContent('Searching...');
    expect(button).toBeDisabled();

    await waitFor(() => {
      expect(button).toHaveTextContent('Search');
      expect(button).not.toBeDisabled();
    });
  });

  it('changes search type and performs search', async () => {
    const mockResults = [{ uid: '1', name: 'A New Hope', url: '/api/films/1' }];

    vi.mocked(ApiService.search).mockResolvedValue(mockResults);

    const { container } = renderWithProviders();

    const radios = container.querySelectorAll('input[type="radio"]');
    fireEvent.click(radios[1]); // Select Films

    const input = container.querySelector('input[type="text"]')!;
    fireEvent.change(input, { target: { value: 'hope' } });

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(ApiService.search).toHaveBeenCalledWith(SearchType.FILMS, 'hope');
    });
  });
});
