import React from 'react';
import SearchForm from '../components/SearchForm';
import SearchResults from '../components/SearchResults';
import { useSearch } from '../context/SearchContext';
import ApiService from '../services/api';

const SearchPage: React.FC = () => {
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSearching(true);
    setError(null);

    try {
      const searchResults = await ApiService.search(searchType, query);
      setResults(searchResults);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An error occurred while searching'
      );
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="app-shell">
      <header>
        <h1>SWStarter</h1>
      </header>

      <div className="content">
        <SearchForm
          searchType={searchType}
          query={query}
          isSearching={isSearching}
          onSearchTypeChange={setSearchType}
          onQueryChange={setQuery}
          onSubmit={handleSubmit}
        />
        <SearchResults
          results={results}
          searchType={searchType}
          error={error}
        />
      </div>
    </div>
  );
};

export default SearchPage;
