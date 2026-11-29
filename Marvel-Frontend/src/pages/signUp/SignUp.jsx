import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./SignUp.css";

const SignUp = ({ handleToken }) => {
  // 1. États pour les champs du formulaire et le message d'erreur
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  // 2. Vérification des mots de passe et envoi des données d'inscription au backend
  const handleSubmit = async (event) => {
    event.preventDefault(); // Empêche le rechargement de la page
    setErrorMessage(""); // Réinitialise l'erreur précédente

    // Bloque l'envoi si les deux mots de passe sont différents
    if (password !== confirmPassword) {
      setErrorMessage("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/user/signup`,
        { username, email, password },
      );

      // Si l'inscription renvoie un token, on le sauvegarde et on redirige vers l'accueil
      if (response.data.token) {
        handleToken(response.data.token);
        navigate("/");
      }
    } catch (error) {
      // Affiche le message d'erreur renvoyé par le serveur ou un texte par défaut
      setErrorMessage(
        error.response?.data?.message || "Une erreur est survenue.",
      );
    }
  };

  return (
    <section className="auth-page">
      {/* Formulaire d'inscription */}
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1 className="auth-title">S'inscrire</h1>

        {/* Champ nom d'utilisateur */}
        <div className="auth-field">
          <label className="auth-label" htmlFor="signup-username">
            Nom d'utilisateur
          </label>
          <input
            id="signup-username"
            type="text"
            className="auth-input"
            placeholder="Nom de l'utilisateur"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </div>

        {/* Champ email */}
        <div className="auth-field">
          <label className="auth-label" htmlFor="signup-email">
            Email
          </label>
          <input
            id="signup-email"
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
          <label className="auth-label" htmlFor="signup-password">
            Mot de passe
          </label>
          <input
            id="signup-password"
            type="password"
            className="auth-input"
            placeholder="Mot de passe"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {/* Champ confirmation du mot de passe */}
        <div className="auth-field">
          <label className="auth-label" htmlFor="signup-confirm-password">
            Confirmer le mot de passe
          </label>
          <input
            id="signup-confirm-password"
            type="password"
            className="auth-input"
            placeholder="Confirmer le mot de passe"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>

        {/* Message d'erreur éventuel */}
        {errorMessage && <p className="auth-error">{errorMessage}</p>}

        {/* Bouton de soumission et lien vers la connexion */}
        <button type="submit" className="auth-submit-btn">
          S'inscrire
        </button>

        <p className="auth-switch">
          Tu as déjà un compte ? <Link to="/login">Connecte-toi !</Link>
        </p>
      </form>
    </section>
  );
};

export default SignUp;
