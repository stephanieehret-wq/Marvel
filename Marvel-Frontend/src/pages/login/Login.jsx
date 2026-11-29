import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../signUp/SignUp.css";

const Login = ({ handleToken }) => {
  // 1. États pour les champs du formulaire et le message d'erreur
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  // 2. Envoi des identifiants au backend lors de la soumission du formulaire
  const handleSubmit = async (event) => {
    event.preventDefault(); // Empêche le rechargement de la page
    setErrorMessage(""); // Réinitialise l'erreur précédente

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/user/login`,
        { email, password },
      );

      // Si un token est renvoyé, on l'enregistre et on redirige vers l'accueil
      if (response.data.token) {
        handleToken(response.data.token);
        navigate("/");
      }
    } catch (error) {
      // Affiche le message du serveur si disponible, sinon un message générique
      setErrorMessage(
        error.response?.data?.message || "Email ou mot de passe incorrect.",
      );
    }
  };

  return (
    <section className="auth-page">
      {/* Formulaire de connexion */}
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1 className="auth-title">Se connecter</h1>

        {/* Champ email */}
        <div className="auth-field">
          <label className="auth-label" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="auth-input"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        {/* Champ mot de passe */}
        <div className="auth-field">
          <label className="auth-label" htmlFor="login-password">
            Mot de passe
          </label>
          <input
            id="login-password"
            type="password"
            className="auth-input"
            placeholder="Mot de passe"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {/* Message d'erreur éventuel */}
        {errorMessage && <p className="auth-error">{errorMessage}</p>}

        {/* Bouton de validation et lien vers l'inscription */}
        <button type="submit" className="auth-submit-btn">
          Se connecter
        </button>

        <p className="auth-switch">
          Pas encore de compte ? <Link to="/signup">S'inscrire</Link>
        </p>
      </form>
    </section>
  );
};

export default Login;
