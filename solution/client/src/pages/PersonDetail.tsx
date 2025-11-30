import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import ApiService from '../services/api';
import { Person } from '../types/Common';

const PersonDetail: React.FC = () => {
  const { uid } = useParams<{ uid: string }>();
  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPersonDetail = async () => {
      if (!uid) return;

      setLoading(true);
      setError(null);

      try {
        const personData = await ApiService.getPersonDetail(uid);
        setPerson(personData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load person details'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPersonDetail();
  }, [uid]);

  const renderContent = () => {
    if (loading) {
      return <p>Loading...</p>;
    }

    if (error || !person) {
      return (
        <>
          <p>{error || 'Person not found'}</p>
          <Link to="/" className="back-button">
            Back to Search
          </Link>
        </>
      );
    }

    return (
      <section className="details-bg">
        <h2 className="person-name">{person.properties.name}</h2>

        <div className="details-grid">
          <div className="details-column">
            <h3>Details</h3>
            <div className="divider"></div>
            <ul className="detail-list">
              <li>
                <span className="label">Birth Year:</span>{' '}
                {person.properties.birth_year}
              </li>
              <li>
                <span className="label">Gender:</span>{' '}
                {person.properties.gender}
              </li>
              <li>
                <span className="label">Eye Color:</span>{' '}
                {person.properties.eye_color}
              </li>
              <li>
                <span className="label">Hair Color:</span>{' '}
                {person.properties.hair_color}
              </li>
              <li>
                <span className="label">Height:</span>{' '}
                {person.properties.height}
              </li>
              <li>
                <span className="label">Mass:</span> {person.properties.mass}
              </li>
            </ul>
          </div>
          <div className="movies-column">
            <h3>Movies</h3>
            <div className="divider"></div>
            <ul className="movie-list">
              {person.properties.films.map((film, index) => (
                <li key={index}>
                  <Link to={`/films/${film.uid}`}>{film.name}</Link>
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

export default PersonDetail;
