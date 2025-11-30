import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SearchType } from '../types/Common';
import SearchResults from './SearchResults';

describe('SearchResults', () => {
  const defaultProps = {
    results: [],
    searchType: SearchType.PEOPLE,
    error: null,
  };

  it('renders the results panel', () => {
    const { container } = render(
      <BrowserRouter>
        <SearchResults {...defaultProps} />
      </BrowserRouter>
    );

    expect(container.querySelector('.results-panel')).toBeInTheDocument();
    expect(container.querySelector('h2')).toHaveTextContent('Results');
  });

  it('displays "No results found" message when results are empty', () => {
    const { container } = render(
      <BrowserRouter>
        <SearchResults {...defaultProps} />
      </BrowserRouter>
    );

    expect(container.querySelector('p')).toHaveTextContent(
      'No results found. Try searching for something!'
    );
  });

  it('displays error message when error is provided', () => {
    const { container } = render(
      <BrowserRouter>
        <SearchResults {...defaultProps} error="API Error" />
      </BrowserRouter>
    );

    const errorMessage = container.querySelector('.error-message');
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveTextContent('API Error');
  });

  it('does not display "No results found" when error is shown', () => {
    const { container } = render(
      <BrowserRouter>
        <SearchResults {...defaultProps} error="API Error" />
      </BrowserRouter>
    );

    const paragraphs = container.querySelectorAll('p');
    const noResultsText = Array.from(paragraphs).find((p) =>
      p.textContent?.includes('No results found')
    );
    expect(noResultsText).toBeUndefined();
  });

  it('renders list of results for people', () => {
    const results = [
      { uid: '1', name: 'Luke Skywalker', url: '/api/people/1' },
      { uid: '2', name: 'Darth Vader', url: '/api/people/2' },
    ];

    const { container } = render(
      <BrowserRouter>
        <SearchResults
          results={results}
          searchType={SearchType.PEOPLE}
          error={null}
        />
      </BrowserRouter>
    );

    const listItems = container.querySelectorAll('.results-list li');
    expect(listItems).toHaveLength(2);

    expect(listItems[0].querySelector('span')).toHaveTextContent(
      'Luke Skywalker'
    );
    expect(listItems[1].querySelector('span')).toHaveTextContent('Darth Vader');
  });

  it('renders list of results for films', () => {
    const results = [
      { uid: '1', name: 'A New Hope', url: '/api/films/1' },
      { uid: '4', name: 'The Phantom Menace', url: '/api/films/4' },
    ];

    const { container } = render(
      <BrowserRouter>
        <SearchResults
          results={results}
          searchType={SearchType.FILMS}
          error={null}
        />
      </BrowserRouter>
    );

    const listItems = container.querySelectorAll('.results-list li');
    expect(listItems).toHaveLength(2);

    expect(listItems[0].querySelector('span')).toHaveTextContent('A New Hope');
    expect(listItems[1].querySelector('span')).toHaveTextContent(
      'The Phantom Menace'
    );
  });

  it('creates correct detail links for people results', () => {
    const results = [
      { uid: '1', name: 'Luke Skywalker', url: '/api/people/1' },
    ];

    const { container } = render(
      <BrowserRouter>
        <SearchResults
          results={results}
          searchType={SearchType.PEOPLE}
          error={null}
        />
      </BrowserRouter>
    );

    const link = container.querySelector('a');
    expect(link).toHaveAttribute('href', '/people/1');
  });

  it('creates correct detail links for film results', () => {
    const results = [{ uid: '1', name: 'A New Hope', url: '/api/films/1' }];

    const { container } = render(
      <BrowserRouter>
        <SearchResults
          results={results}
          searchType={SearchType.FILMS}
          error={null}
        />
      </BrowserRouter>
    );

    const link = container.querySelector('a');
    expect(link).toHaveAttribute('href', '/films/1');
  });

  it('renders "See Details" button for each result', () => {
    const results = [
      { uid: '1', name: 'Luke Skywalker', url: '/api/people/1' },
      { uid: '2', name: 'Darth Vader', url: '/api/people/2' },
    ];

    const { container } = render(
      <BrowserRouter>
        <SearchResults
          results={results}
          searchType={SearchType.PEOPLE}
          error={null}
        />
      </BrowserRouter>
    );

    const buttons = container.querySelectorAll('button');
    expect(buttons).toHaveLength(2);
    buttons.forEach((button) => {
      expect(button).toHaveTextContent('See Details');
    });
  });
});
