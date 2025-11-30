import React from 'react';
import { Link } from 'react-router-dom';
import { SearchResult, SearchType } from '../types/Common';

type SearchResultsProps = {
  results: SearchResult[];
  searchType: SearchType;
  error: string | null;
};

const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  searchType,
  error,
}) => {
  const getDetailPath = (result: SearchResult): string => {
    if (searchType === SearchType.PEOPLE) {
      return `/people/${result.uid}`;
    } else {
      return `/films/${result.uid}`;
    }
  };

  return (
    <section className="results-panel">
      <h2>Results</h2>
      {error && <div className="error-message">{error}</div>}
      {!error && results.length === 0 && (
        <p>No results found. Try searching for something!</p>
      )}
      <ul className="results-list">
        {results.map((result, index) => (
          <li key={index}>
            <span>{result.name}</span>
            <Link to={getDetailPath(result)}>
              <button>See Details</button>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SearchResults;
