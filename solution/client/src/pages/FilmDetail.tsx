import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import ApiService from '../services/api';
import { Film } from '../types/Common';

const FilmDetail: React.FC = () => {
  const { uid } = useParams<{ uid: string }>();
  const [film, setFilm] = useState<Film | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFilmDetail = async () => {
      if (!uid) return;

      setLoading(true);
      setError(null);

      try {
        const filmData = await ApiService.getFilmDetail(uid);
        setFilm(filmData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load film details'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFilmDetail();
  }, [uid]);

  const renderContent = () => {
    if (loading) {
      return <p>Loading...</p>;
    }

    if (error || !film) {
      return (
        <>
          <p>{error || 'Film not found'}</p>
          <Link to="/" className="back-button">
            Back to Search
          </Link>
        </>
      );
    }

    return (
      <section className="details-bg">
        <h2 className="person-name">{film.properties.title}</h2>

        <div className="details-grid">
          <div className="details-column">
            <h3>OPening Crawl</h3>
            <div className="divider"></div>
            <ul className="detail-list">
              <li>
                <span className="label">Episode:</span>{' '}
                {film.properties.episode_id}
              </li>
              <li>
                <span className="label">Director:</span>{' '}
                {film.properties.director}
              </li>
              <li>
                <span className="label">Producer:</span>{' '}
                {film.properties.producer}
              </li>
              <li>
                <span className="label">Release Date:</span>{' '}
                {film.properties.release_date}
              </li>
            </ul>
            <p>{film.properties.opening_crawl}</p>
          </div>
          <div className="movies-column">
            <h3>Characters</h3>
            <div className="divider"></div>
            <ul className="movie-list">
              {film.properties.characters.map((character, index) => (
                <li key={index}>
                  <Link to={`/people/${character.uid}`}>{character.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Link to="/" className="back-button">
          Back to Search
        </Link>
      </section>
    );
  };

  return (
    <>
      <Header />
      <div className="app-shell">
        <div className="content">{renderContent()}</div>
      </div>
    </>
  );
};

export default FilmDetail;
