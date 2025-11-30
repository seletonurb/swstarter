import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchType } from '../types/Common';
import SearchForm from './SearchForm';

describe('SearchForm', () => {
  const defaultProps = {
    searchType: SearchType.PEOPLE,
    query: '',
    isSearching: false,
    onSearchTypeChange: vi.fn(),
    onQueryChange: vi.fn(),
    onSubmit: vi.fn(),
  };

  it('renders the search form with all elements', () => {
    const { container } = render(<SearchForm {...defaultProps} />);

    expect(container.querySelector('.search-panel')).toBeInTheDocument();
    expect(container.querySelector('h2')).toHaveTextContent(
      'What are you searching for?'
    );
    expect(container.querySelector('form')).toBeInTheDocument();
  });

  it('renders radio buttons for People and Movies', () => {
    const { container } = render(<SearchForm {...defaultProps} />);

    const radios = container.querySelectorAll('input[type="radio"]');
    expect(radios).toHaveLength(2);

    const labels = container.querySelectorAll('.radio-group label');
    expect(labels[0]).toHaveTextContent('People');
    expect(labels[1]).toHaveTextContent('Movies');
  });

  it('checks People radio by default', () => {
    const { container } = render(<SearchForm {...defaultProps} />);

    const peopleRadio = container.querySelector(
      'input[type="radio"][name="type"]'
    ) as HTMLInputElement;
    expect(peopleRadio.checked).toBe(true);
  });

  it('checks Films radio when searchType is FILMS', () => {
    const { container } = render(
      <SearchForm {...defaultProps} searchType={SearchType.FILMS} />
    );

    const radios = container.querySelectorAll(
      'input[type="radio"]'
    ) as NodeListOf<HTMLInputElement>;
    expect(radios[0].checked).toBe(false);
    expect(radios[1].checked).toBe(true);
  });

  it('calls onSearchTypeChange when radio button is clicked', () => {
    const onSearchTypeChange = vi.fn();
    const { container } = render(
      <SearchForm {...defaultProps} onSearchTypeChange={onSearchTypeChange} />
    );

    const filmsRadio = container.querySelectorAll('input[type="radio"]')[1];
    fireEvent.click(filmsRadio);

    expect(onSearchTypeChange).toHaveBeenCalledWith(SearchType.FILMS);
  });

  it('renders text input with correct value', () => {
    const { container } = render(<SearchForm {...defaultProps} query="luke" />);

    const input = container.querySelector(
      'input[type="text"]'
    ) as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.value).toBe('luke');
  });

  it('calls onQueryChange when text input changes', () => {
    const onQueryChange = vi.fn();
    const { container } = render(
      <SearchForm {...defaultProps} onQueryChange={onQueryChange} />
    );

    const input = container.querySelector('input[type="text"]')!;
    fireEvent.change(input, { target: { value: 'skywalker' } });

    expect(onQueryChange).toHaveBeenCalledWith('skywalker');
  });

  it('renders submit button with default text', () => {
    const { container } = render(<SearchForm {...defaultProps} />);

    const button = container.querySelector('button[type="submit"]');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Search');
    expect(button).not.toBeDisabled();
  });

  it('disables submit button and shows "Searching..." when isSearching is true', () => {
    const { container } = render(
      <SearchForm {...defaultProps} isSearching={true} />
    );

    const button = container.querySelector('button[type="submit"]');
    expect(button).toHaveTextContent('Searching...');
    expect(button).toBeDisabled();
  });

  it('calls onSubmit when form is submitted', () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { container } = render(
      <SearchForm {...defaultProps} onSubmit={onSubmit} />
    );

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
