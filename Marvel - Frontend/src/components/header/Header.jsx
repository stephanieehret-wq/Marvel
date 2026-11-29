import { Link, useLocation, useNavigate } from "react-router-dom";
import logoMarvel from "../../assets/logoMarvel.png";
import "./Header.css";
function Header({ userToken, handleToken }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    handleToken(null);
    navigate("/");
  };

  return (
    <header>
      <Link to="/" className="brand-logo">
        <img src={logoMarvel} alt="Marvel" />
      </Link>

      <nav>
        <Link to="/" className={pathname === "/" ? "active" : undefined}>
          Personnages
        </Link>
        <Link
          to="/comics"
          className={pathname === "/comics" ? "active" : undefined}
        >
          Comics
        </Link>
        <Link
          to="/favorites"
          className={pathname === "/favorites" ? "active" : undefined}
        >
          Favoris
        </Link>

        {userToken ? (
          <button
            type="button"
            className="logout-btn nav-auth"
            onClick={handleLogout}
          >
            Se déconnecter
          </button>
        ) : (
          <>
            <Link
              to="/signup"
              className={
                pathname === "/signup" ? "active nav-auth" : "nav-auth"
              }
            >
              S'inscrire
            </Link>
            <Link
              to="/login"
              className={pathname === "/login" ? "active" : undefined}
            >
              Se connecter
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;
