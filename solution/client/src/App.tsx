import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SearchProvider } from './context/SearchContext';
import SearchPage from './pages/SearchPage';
import PersonDetail from './pages/PersonDetail';
import FilmDetail from './pages/FilmDetail';

const App: React.FC = () => {
  return (
    <Router>
      <SearchProvider>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/people/:uid" element={<PersonDetail />} />
          <Route path="/films/:uid" element={<FilmDetail />} />
        </Routes>
      </SearchProvider>
    </Router>
  );
};

export default App;
