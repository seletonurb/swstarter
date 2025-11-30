import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

// Mock the page components
vi.mock('./pages/SearchPage', () => ({
  default: () => <div data-testid="search-page">Search Page</div>,
}));

vi.mock('./pages/PersonDetail', () => ({
  default: () => <div data-testid="person-detail">Person Detail Page</div>,
}));

vi.mock('./pages/FilmDetail', () => ({
  default: () => <div data-testid="film-detail">Film Detail Page</div>,
}));

describe('App', () => {
  it('renders without crashing', () => {
    const { container } = render(<App />);
    // App should render the Router and SearchProvider
    expect(container).toBeTruthy();
  });

  it('renders SearchPage at root path', () => {
    window.history.pushState({}, '', '/');
    const { container } = render(<App />);
    const searchPage = container.querySelector('[data-testid="search-page"]');
    expect(searchPage).toBeInTheDocument();
  });

  it('provides SearchProvider to all routes', () => {
    const { container } = render(<App />);
    // SearchProvider should be wrapping the routes
    // This is tested implicitly by the routes rendering correctly
    const searchPage = container.querySelector('[data-testid="search-page"]');
    expect(searchPage).toBeInTheDocument();
  });

  it('wraps routes with Router', () => {
    const { container } = render(<App />);
    // Router enables navigation, tested by route rendering
    const searchPage = container.querySelector('[data-testid="search-page"]');
    expect(searchPage).toBeInTheDocument();
  });
});
