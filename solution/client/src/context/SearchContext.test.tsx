import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchType } from '../types/Common';
import { SearchProvider, useSearch } from './SearchContext';

// Test component to access context
const TestComponent = () => {
  const {
    searchType,
    query,
    results,
    isSearching,
    error,
    setSearchType,
    setQuery,
    setResults,
    setIsSearching,
    setError,
  } = useSearch();

  return (
    <div>
      <div data-testid="search-type">{searchType}</div>
      <div data-testid="query">{query}</div>
      <div data-testid="results-count">{results.length}</div>
      <div data-testid="is-searching">{isSearching.toString()}</div>
      <div data-testid="error">{error || 'null'}</div>
      <button onClick={() => setSearchType(SearchType.FILMS)}>Set Films</button>
      <button onClick={() => setQuery('luke')}>Set Query</button>
      <button
        onClick={() => setResults([{ uid: '1', name: 'Luke', url: '/1' }])}
      >
        Set Results
      </button>
      <button onClick={() => setIsSearching(true)}>Set Searching</button>
      <button onClick={() => setError('Test error')}>Set Error</button>
    </div>
  );
};

describe('SearchContext', () => {
  it('provides default values', () => {
    const { container } = render(
      <SearchProvider>
        <TestComponent />
      </SearchProvider>
    );

    expect(
      container.querySelector('[data-testid="search-type"]')
    ).toHaveTextContent(SearchType.PEOPLE);
    expect(container.querySelector('[data-testid="query"]')).toHaveTextContent(
      ''
    );
    expect(
      container.querySelector('[data-testid="results-count"]')
    ).toHaveTextContent('0');
    expect(
      container.querySelector('[data-testid="is-searching"]')
    ).toHaveTextContent('false');
    expect(container.querySelector('[data-testid="error"]')).toHaveTextContent(
      'null'
    );
  });

  it('updates searchType when setSearchType is called', () => {
    const { container } = render(
      <SearchProvider>
        <TestComponent />
      </SearchProvider>
    );

    const button = container.querySelector(
      'button:nth-of-type(1)'
    ) as HTMLButtonElement;

    act(() => {
      button.click();
    });

    expect(
      container.querySelector('[data-testid="search-type"]')
    ).toHaveTextContent(SearchType.FILMS);
  });

  it('updates query when setQuery is called', () => {
    const { container } = render(
      <SearchProvider>
        <TestComponent />
      </SearchProvider>
    );

    const button = container.querySelector(
      'button:nth-of-type(2)'
    ) as HTMLButtonElement;

    act(() => {
      button.click();
    });

    expect(container.querySelector('[data-testid="query"]')).toHaveTextContent(
      'luke'
    );
  });

  it('updates results when setResults is called', () => {
    const { container } = render(
      <SearchProvider>
        <TestComponent />
      </SearchProvider>
    );

    const button = container.querySelector(
      'button:nth-of-type(3)'
    ) as HTMLButtonElement;

    act(() => {
      button.click();
    });

    expect(
      container.querySelector('[data-testid="results-count"]')
    ).toHaveTextContent('1');
  });

  it('updates isSearching when setIsSearching is called', () => {
    const { container } = render(
      <SearchProvider>
        <TestComponent />
      </SearchProvider>
    );

    const button = container.querySelector(
      'button:nth-of-type(4)'
    ) as HTMLButtonElement;

    act(() => {
      button.click();
    });

    expect(
      container.querySelector('[data-testid="is-searching"]')
    ).toHaveTextContent('true');
  });

  it('updates error when setError is called', () => {
    const { container } = render(
      <SearchProvider>
        <TestComponent />
      </SearchProvider>
    );

    const button = container.querySelector(
      'button:nth-of-type(5)'
    ) as HTMLButtonElement;

    act(() => {
      button.click();
    });

    expect(container.querySelector('[data-testid="error"]')).toHaveTextContent(
      'Test error'
    );
  });

  it('throws error when useSearch is used outside SearchProvider', () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useSearch must be used within a SearchProvider');

    consoleSpy.mockRestore();
  });
});
