import React from 'react';
import { SearchType } from '../types/Common';

type SearchFormProps = {
  searchType: SearchType;
  query: string;
  isSearching: boolean;
  onSearchTypeChange: (type: SearchType) => void;
  onQueryChange: (query: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
};

const SearchForm: React.FC<SearchFormProps> = ({
  searchType,
  query,
  isSearching,
  onSearchTypeChange,
  onQueryChange,
  onSubmit,
}) => {
  return (
    <section className="search-panel">
      <h2>What are you searching for?</h2>
      <form onSubmit={onSubmit}>
        <div className="radio-group">
          <label>
            <input
              type="radio"
              name="type"
              checked={searchType === SearchType.PEOPLE}
              onChange={() => onSearchTypeChange(SearchType.PEOPLE)}
            />
            People
          </label>
          <label>
            <input
              type="radio"
              name="type"
              checked={searchType === SearchType.FILMS}
              onChange={() => onSearchTypeChange(SearchType.FILMS)}
            />
            Movies
          </label>
        </div>
        <input
          type="text"
          name="query"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        <button type="submit" disabled={isSearching}>
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </form>
    </section>
  );
};

export default SearchForm;
