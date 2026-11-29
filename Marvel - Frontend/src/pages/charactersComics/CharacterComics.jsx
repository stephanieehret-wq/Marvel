import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./CharacterComics.css";

function CharacterComics({ userToken }) {
  // 1. Récupération de l'ID du personnage dans l'URL et déclarations des états
  const { characterId } = useParams();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);

  const navigate = useNavigate();

  // 2. Récupération des comics liés à ce personnage à chaque changement de characterId
  useEffect(() => {
    const fetchCharacterComics = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/comics/${characterId}`,
        );
        setData(response.data);
        setIsLoading(false);
      } catch (error) {
        console.log(error.message);
        setIsLoading(false);
      }
    };

    fetchCharacterComics();
  }, [characterId]);

  // 3. Récupération des comics favoris si l'utilisateur est connecté
  useEffect(() => {
    const fetchFavorites = async () => {
      if (!userToken) {
        setFavorites([]);
        return;
      }

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/user/favorites`,
          {
            headers: {
              Authorization: `Bearer ${userToken}`,
            },
          },
        );
        setFavorites(response.data.favComics || []);
      } catch (error) {
        console.log(error.message);
      }
    };

    fetchFavorites();
  }, [userToken]);

  // 4. Ajout d'un comic aux favoris (ou redirection vers l'inscription si déconnecté)
  const handleAddFavorite = async (comic) => {
    if (!userToken) {
      navigate("/signup");
      return;
    }

    const comicId = comic._id || comic.id;
    const exists = favorites.some((item) => (item._id || item.id) === comicId);

    // Évite d'envoyer une requête si le comic est déjà dans les favoris
    if (exists) {
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/user/favorites`,
        {
          type: "comic",
          item: comic,
        },
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        },
      );
      setFavorites(response.data.favComics || []);
    } catch (error) {
      console.log(error.message);
    }
  };

  // Affichage d'attente tant que les données ne sont pas chargées
  if (isLoading) return <p className="loading-text">Chargement...</p>;

  // Extraction sécurisée de la liste de comics et du nom du personnage selon la réponse API
  const comics = data?.comics || data?.results || [];
  const characterName = data?.name || "Personnage";

  return (
    <section className="character-comics-page">
      {/* En-tête avec titre dynamique et lien de retour */}
      <div className="page-header">
        <h1 className="page-title">Comics de {characterName}</h1>
        <Link to="/characters" className="back-link">
          Retour aux personnages
        </Link>
      </div>

      {/* Message si aucun comic n'est associé, sinon liste des cartes */}
      {comics.length === 0 ? (
        <p className="empty-text">Aucun comic trouvé pour ce personnage.</p>
      ) : (
        <div className="character-comics-list">
          {comics.map((comic) => {
            const comicId = comic._id || comic.id;

            // Vérifie si ce comic est déjà présent dans les favoris
            const isFavorite = favorites.some(
              (item) => (item._id || item.id) === comicId,
            );

            // Préparation de l'URL sécurisée de l'image et détection des images par défaut
            const hasThumbnail =
              comic.thumbnail?.path && comic.thumbnail?.extension;
            const isDefaultImage =
              hasThumbnail &&
              (comic.thumbnail.path
                .toLowerCase()
                .includes("image_not_available") ||
                comic.thumbnail.path.toLowerCase().includes("image_not_found"));
            const imageUrl = hasThumbnail
              ? `${comic.thumbnail.path.replace("http://", "https://")}/portrait_uncanny.${comic.thumbnail.extension}`
              : null;

            return (
              <article key={comicId} className="character-comic-card">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={comic.title}
                    className={
                      isDefaultImage
                        ? "character-comic-img character-comic-img--default"
                        : "character-comic-img"
                    }
                  />
                ) : (
                  <div className="character-comic-no-img">Aucune image</div>
                )}

                {/* Titre, description et bouton favori du comic */}
                <div className="character-comic-body">
                  <h2 className="character-comic-title">{comic.title}</h2>
                  <p className="character-comic-desc">
                    {comic.description || "Aucune description disponible."}
                  </p>
                  <div className="character-comic-actions">
                    <button
                      type="button"
                      className={
                        isFavorite ? "fav-btn fav-btn--active" : "fav-btn"
                      }
                      onClick={() => handleAddFavorite(comic)}
                    >
                      {isFavorite ? "Dans les favoris" : "Ajouter aux favoris"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CharacterComics;
