import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./Favorites.css";

function Favorites({ userToken }) {
  // 1. États pour les personnages favoris, les comics favoris et l'état de chargement
  const [favCharacters, setFavCharacters] = useState([]);
  const [favComics, setFavComics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 2. Récupération des favoris de l'utilisateur connecté (ou réinitialisation si déconnecté)
  useEffect(() => {
    const fetchFavorites = async () => {
      if (!userToken) {
        setFavCharacters([]);
        setFavComics([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/user/favorites`,
          {
            headers: {
              Authorization: `Bearer ${userToken}`,
            },
          },
        );
        setFavCharacters(response.data.favCharacters || []);
        setFavComics(response.data.favComics || []);
      } catch (error) {
        console.log(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFavorites();
  }, [userToken]);

  // 3. Suppression d'un personnage ou d'un comic des favoris puis mise à jour des listes
  const removeFavorite = async (type, item) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/user/favorites`,
        {
          type,
          item,
        },
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        },
      );
      setFavCharacters(response.data.favCharacters || []);
      setFavComics(response.data.favComics || []);
    } catch (error) {
      console.log(error.message);
    }
  };

  // Invitation à se connecter ou s'inscrire si l'utilisateur n'a pas de token
  if (!userToken) {
    return (
      <section className="favorites-page">
        <div className="favorites-section">
          <h2 className="favorites-section-title">Mes favoris</h2>
          <p className="favorites-empty">
            Connecte-toi ou crée un compte pour enregistrer et retrouver tes
            favoris.
          </p>
          <p className="favorites-empty">
            <Link to="/signup">S'inscrire</Link> ou{" "}
            <Link to="/login">Se connecter</Link>
          </p>
        </div>
      </section>
    );
  }

  // Affichage d'attente pendant le chargement des favoris
  if (isLoading) return <p className="loading-text">Chargement...</p>;

  return (
    <section className="favorites-page">
      {/* Section des personnages favoris */}
      <div className="favorites-section">
        <h2 className="favorites-section-title">Personnages favoris</h2>

        {favCharacters.length === 0 ? (
          <p className="favorites-empty">Aucun personnage en favori.</p>
        ) : (
          <div className="favorites-list">
            {favCharacters.map((character) => {
              const characterId = character._id || character.id;

              // Préparation de l'URL sécurisée de l'image et détection des images par défaut
              const hasThumbnail =
                character.thumbnail && character.thumbnail.path;
              const isDefaultImage =
                hasThumbnail &&
                character.thumbnail.path.includes("image_not_available");
              const imageUrl = hasThumbnail
                ? `${character.thumbnail.path.replace("http://", "https://")}/portrait_uncanny.${character.thumbnail.extension}`
                : null;

              return (
                <article key={characterId} className="favorite-card">
                  {/* Lien vers les comics du personnage */}
                  <Link
                    to={`/comics/${characterId}`}
                    className="favorite-card-link"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={character.name}
                        className={
                          isDefaultImage
                            ? "favorite-card-img favorite-card-img--default"
                            : "favorite-card-img"
                        }
                      />
                    ) : (
                      <div className="favorite-card-no-img">Aucune image</div>
                    )}
                    <h3 className="favorite-card-title">{character.name}</h3>
                  </Link>

                  {/* Description et bouton pour retirer le personnage des favoris */}
                  <div className="favorite-card-body">
                    <p className="favorite-card-desc">
                      {character.description}
                    </p>
                    <div className="favorite-card-actions">
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => removeFavorite("character", character)}
                      >
                        Retirer
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Section des comics favoris */}
      <div className="favorites-section">
        <h2 className="favorites-section-title">Comics favoris</h2>

        {favComics.length === 0 ? (
          <p className="favorites-empty">Aucun comic en favori.</p>
        ) : (
          <div className="favorites-list">
            {favComics.map((comic) => {
              const comicId = comic._id || comic.id;

              // Préparation de l'URL sécurisée de l'image et détection des images par défaut
              const hasThumbnail = comic.thumbnail && comic.thumbnail.path;
              const isDefaultImage =
                hasThumbnail &&
                comic.thumbnail.path.includes("image_not_available");
              const imageUrl = hasThumbnail
                ? `${comic.thumbnail.path.replace("http://", "https://")}/portrait_uncanny.${comic.thumbnail.extension}`
                : null;

              return (
                <article key={comicId} className="favorite-card">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={comic.title}
                      className={
                        isDefaultImage
                          ? "favorite-card-img favorite-card-img--default"
                          : "favorite-card-img"
                      }
                    />
                  ) : (
                    <div className="favorite-card-no-img">Aucune image</div>
                  )}

                  {/* Titre, description et bouton pour retirer le comic des favoris */}
                  <div className="favorite-card-body">
                    <h3 className="favorite-card-title">{comic.title}</h3>
                    <p className="favorite-card-desc">{comic.description}</p>
                    <div className="favorite-card-actions">
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => removeFavorite("comic", comic)}
                      >
                        Retirer
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default Favorites;
