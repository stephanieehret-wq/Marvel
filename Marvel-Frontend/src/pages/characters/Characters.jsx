import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Characters.css";

function Characters({ userToken }) {
  // 1. États pour les données, le chargement, la recherche, la pagination et les favoris
  const [data, setData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [jumpPage, setJumpPage] = useState("");
  const [favorites, setFavorites] = useState([]);

  const navigate = useNavigate();
  const limit = 100; // Nombre maximum de personnages affichés par page

  // 2. Récupération de la liste des personnages à chaque changement de recherche ou de page
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const skip = (page - 1) * limit; // Nombre de personnages à sauter selon la page actuelle

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/characters?name=${search}&skip=${skip}&limit=${limit}`,
        );

        setData(response.data);
        setIsLoading(false);
      } catch (error) {
        console.log(error.message);
        setIsLoading(false);
      }
    };

    fetchData();
  }, [search, page]);

  // 3. Récupération des personnages favoris si l'utilisateur est connecté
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
        setFavorites(response.data.favCharacters || []);
      } catch (error) {
        console.log(error.message);
      }
    };

    fetchFavorites();
  }, [userToken]);

  // 4. Ajout d'un personnage aux favoris (ou redirection vers l'inscription si déconnecté)
  const addFavorite = async (character) => {
    if (!userToken) {
      navigate("/signup");
      return;
    }

    const characterId = character._id || character.id;
    const exists = favorites.some(
      (item) => (item._id || item.id) === characterId,
    );

    // Évite d'envoyer une requête si le personnage est déjà dans les favoris
    if (exists) {
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/user/favorites`,
        {
          type: "character",
          item: character,
        },
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        },
      );
      setFavorites(response.data.favCharacters || []);
    } catch (error) {
      console.log(error.message);
    }
  };

  // Affichage d'attente tant que la requête n'est pas terminée
  if (isLoading) return <p className="loading-text">Chargement...</p>;

  // 5. Calculs et fonctions pour la pagination
  const totalPages = data?.count ? Math.ceil(data.count / limit) : 1;

  // Garde un numéro de page compris entre 1 et totalPages, puis remonte en haut
  const goToPage = (targetPage) => {
    let validPage = targetPage;
    if (validPage < 1) {
      validPage = 1;
    } else if (validPage > totalPages) {
      validPage = totalPages;
    }

    setPage(validPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Gère l'envoi du formulaire "Aller à la page N°"
  const handleJumpSubmit = (event) => {
    event.preventDefault();
    const pageNumber = Number(jumpPage);

    if (pageNumber >= 1 && pageNumber <= totalPages) {
      goToPage(pageNumber);
      setJumpPage("");
    }
  };

  // Prépare le tableau des boutons de pages à afficher (avec "..." si besoin)
  const getPageItems = () => {
    if (totalPages <= 1) return [1];

    const pages = [1];
    const startPage = Math.max(2, page - 1);
    const endPage = Math.min(totalPages - 1, page + 1);

    if (startPage > 2) {
      pages.push("dots-left");
    }

    for (let current = startPage; current <= endPage; current += 1) {
      pages.push(current);
    }

    if (endPage < totalPages - 1) {
      pages.push("dots-right");
    }

    pages.push(totalPages);
    return pages;
  };

  const pageItems = getPageItems();

  return (
    <section className="characters-page">
      {/* En-tête de la page avec titre et barre de recherche */}
      <div className="page-header">
        <h1 className="page-title">Personnages</h1>
        <input
          className="search-input"
          type="text"
          placeholder="Rechercher un personnage..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1); // Revient à la page 1 dès qu'on tape une nouvelle recherche
          }}
        />
      </div>

      {/* Grille des cartes de personnages */}
      <div className="characters-list">
        {data?.results?.map((character) => {
          const characterId = character._id || character.id;

          // Vérifie si ce personnage fait déjà partie des favoris
          const isFavorite = favorites.some(
            (item) => (item._id || item.id) === characterId,
          );

          // Construction de l'URL de l'image en HTTPS et détection des images par défaut Marvel
          const hasThumbnail = character.thumbnail && character.thumbnail.path;
          const isDefaultImage =
            hasThumbnail &&
            (character.thumbnail.path
              .toLowerCase()
              .includes("image_not_available") ||
              character.thumbnail.path
                .toLowerCase()
                .includes("image_not_found"));
          const imageUrl = hasThumbnail
            ? `${character.thumbnail.path.replace("http://", "https://")}/portrait_uncanny.${character.thumbnail.extension}`
            : null;

          return (
            <article key={characterId} className="character-card">
              {/* Lien vers les comics associés à ce personnage */}
              <Link
                to={`/comics/${characterId}`}
                className="character-card-link"
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={character.name}
                    className={
                      isDefaultImage
                        ? "character-card-img character-card-img--default"
                        : "character-card-img"
                    }
                  />
                ) : (
                  <div className="character-card-no-img">Aucune image</div>
                )}
                <h3 className="character-card-title">{character.name}</h3>
              </Link>

              {/* Description et bouton d'ajout aux favoris */}
              <div className="character-card-body">
                <p className="character-card-desc">{character.description}</p>
                <div className="character-card-actions">
                  <button
                    type="button"
                    className={
                      isFavorite ? "fav-btn fav-btn--active" : "fav-btn"
                    }
                    onClick={() => addFavorite(character)}
                  >
                    {isFavorite ? "Dans les favoris" : "Ajouter aux favoris"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Barre de pagination (affichée uniquement s'il y a plus d'une page) */}
      {totalPages > 1 && (
        <nav className="pagination pagination-wrapper" aria-label="Pagination">
          <div className="pagination-controls">
            <button
              type="button"
              className="pagination-btn"
              disabled={page === 1}
              onClick={() => goToPage(page - 1)}
            >
              Précédent
            </button>

            <div className="pagination-pages">
              {pageItems.map((item, index) => {
                if (item === "dots-left" || item === "dots-right") {
                  return (
                    <span key={`${item}-${index}`} className="pagination-dots">
                      ...
                    </span>
                  );
                }

                const isActive = item === page;
                return (
                  <button
                    key={item}
                    type="button"
                    className={
                      isActive
                        ? "pagination-btn pagination-btn--active"
                        : "pagination-btn"
                    }
                    onClick={() => goToPage(item)}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="pagination-btn"
              disabled={page === totalPages}
              onClick={() => goToPage(page + 1)}
            >
              Suivant
            </button>
          </div>

          {/* Indication de la page actuelle et champ de saut direct */}
          <div className="pagination-meta">
            <span className="pagination-info">
              Page <strong>{page}</strong> sur <strong>{totalPages}</strong>
            </span>

            <form className="pagination-jump" onSubmit={handleJumpSubmit}>
              <label
                htmlFor="characters-jump-page"
                className="pagination-jump-label"
              >
                Aller à :
              </label>
              <input
                id="characters-jump-page"
                type="number"
                min={1}
                max={totalPages}
                value={jumpPage}
                onChange={(e) => setJumpPage(e.target.value)}
                placeholder="N°"
                className="pagination-jump-input"
              />
              <button
                type="submit"
                className="pagination-btn pagination-btn--go"
              >
                OK
              </button>
            </form>
          </div>
        </nav>
      )}
    </section>
  );
}

export default Characters;
//build trigger
