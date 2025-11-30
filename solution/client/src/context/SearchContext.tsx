import React, { createContext, useContext, useState, ReactNode } from 'react';
import { SearchType, SearchResult } from '../types/Common';

interface SearchState {
  searchType: SearchType;
  query: string;
  results: SearchResult[];
  isSearching: boolean;
  error: string | null;
}

interface SearchContextType extends SearchState {
  setSearchType: (type: SearchType) => void;
  setQuery: (query: string) => void;
  setResults: (results: SearchResult[]) => void;
  setIsSearching: (isSearching: boolean) => void;
  setError: (error: string | null) => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

interface SearchProviderProps {
  children: ReactNode;
}

export const SearchProvider: React.FC<SearchProviderProps> = ({ children }) => {
  const [searchType, setSearchType] = useState<SearchType>(SearchType.PEOPLE);
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const value: SearchContextType = {
    searchType,
    query,
    results,
    isSearching,
    error,
    setSearchType,
    setQuery,
    setResults,
    setIsSearching,
    setError
  };

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = (): SearchContextType => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};
