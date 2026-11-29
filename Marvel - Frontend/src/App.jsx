import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Cookies from "js-cookie";

import Header from "./components/header/Header";
import Characters from "./pages/characters/Characters";
import Comics from "./pages/comics/Comics";
import CharacterComics from "./pages/charactersComics/CharacterComics";
import Favorites from "./pages/favorites/Favorites";
import Signup from "./pages/signUp/SignUp";
import Login from "./pages/login/Login";

import "./App.css";

function App() {
  const [userToken, setUserToken] = useState(Cookies.get("token") || null);

  const handleToken = (token) => {
    if (token) {
      Cookies.set("token", token, { expires: 7 });
      setUserToken(token);
    } else {
      Cookies.remove("token");
      setUserToken(null);
    }
  };

  return (
    <Router>
      <Header userToken={userToken} handleToken={handleToken} />
      <main>
        <Routes>
          <Route path="/" element={<Characters userToken={userToken} />} />
          <Route path="/comics" element={<Comics userToken={userToken} />} />
          <Route
            path="/comics/:characterId"
            element={<CharacterComics userToken={userToken} />}
          />
          <Route
            path="/favorites"
            element={<Favorites userToken={userToken} />}
          />
          <Route
            path="/signup"
            element={<Signup handleToken={handleToken} />}
          />
          <Route path="/login" element={<Login handleToken={handleToken} />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
