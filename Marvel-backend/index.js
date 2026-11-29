const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const axios = require("axios");
const mongoose = require("mongoose");
const uid2 = require("uid2");
const SHA256 = require("crypto-js/sha256");
const encBase64 = require("crypto-js/enc-base64");

dotenv.config();

const app = express();
const apiKey = process.env.MARVEL_API_KEY;

app.use(cors(), express.json());

// Connexion à MongoDB Atlas
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connecté à MongoDB !"))
  .catch((error) => console.log("Erreur MongoDB :", error.message));
// Modèle utilisateur avec favoris stockés en base
const User = mongoose.model("User", {
  email: { type: String, unique: true, required: true },
  username: { type: String, required: true },
  token: String,
  hash: String,
  salt: String,
  favCharacters: { type: Array, default: [] },
  favComics: { type: Array, default: [] },
});

// Middleware de vérification du token
const isAuthenticated = async (req, res, next) => {
  try {
    if (!req.headers.authorization) {
      return res.status(401).json({ message: "Non autorisé" });
    }
    const token = req.headers.authorization.replace("Bearer ", "");
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(401).json({ message: "Non autorisé" });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Route de test
app.get("/", (req, res) => {
  res.json({ message: "Hello" });
});

// La route des personnages
app.get("/characters", async (req, res) => {
  try {
    const limit = req.query.limit || 100;
    const skip = req.query.skip || 0;
    const name = req.query.name || "";
    const params = {
      apiKey,
      limit,
      skip,
    };
    if (name) {
      params.name = name;
    }

    const response = await axios.get(
      "https://lereacteur-marvel-api.herokuapp.com/characters",
      { params },
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// La route des comics
app.get("/comics", async (req, res) => {
  try {
    const limit = req.query.limit || 100;
    const skip = req.query.skip || 0;
    const title = req.query.title || "";
    const params = {
      apiKey,
      limit,
      skip,
    };
    if (title) {
      params.title = title;
    }

    const response = await axios.get(
      "https://lereacteur-marvel-api.herokuapp.com/comics",
      { params },
    );
    const sortedResults = response.data.results.sort((a, b) =>
      a.title > b.title ? 1 : -1,
    );
    res.json({ ...response.data, results: sortedResults });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// La route pour lier les personnages aux comics
app.get("/comics/:characterId", async (req, res) => {
  try {
    const characterId = req.params.characterId;

    const response = await axios.get(
      "https://lereacteur-marvel-api.herokuapp.com/comics/" + characterId,
      {
        params: {
          apiKey,
        },
      },
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Inscription
app.post("/user/signup", async (req, res) => {
  try {
    const { email, username, password } = req.body;
    if (!email || !username || !password) {
      return res.status(400).json({ message: "Tous les champs sont requis." });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Cet email est déjà utilisé." });
    }

    const salt = uid2(16);
    const hash = SHA256(password + salt).toString(encBase64);
    const token = uid2(32);

    const newUser = new User({ email, username, token, hash, salt });
    await newUser.save();

    res.status(201).json({
      _id: newUser._id,
      token: newUser.token,
      username: newUser.username,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Connexion
app.post("/user/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect." });
    }

    const newHash = SHA256(password + user.salt).toString(encBase64);
    if (newHash !== user.hash) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect." });
    }

    res.json({
      _id: user._id,
      token: user.token,
      username: user.username,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Lire les favoris de l'utilisateur connecté
app.get("/user/favorites", isAuthenticated, (req, res) => {
  res.json({
    favCharacters: req.user.favCharacters,
    favComics: req.user.favComics,
  });
});

// Ajouter ou retirer un favori en base
app.post("/user/favorites", isAuthenticated, async (req, res) => {
  try {
    const { type, item } = req.body; // type = "character" ou "comic"
    const itemId = item._id || item.id;
    const field = type === "character" ? "favCharacters" : "favComics";

    const exists = req.user[field].some(
      (fav) => (fav._id || fav.id) === itemId,
    );

    if (exists) {
      req.user[field] = req.user[field].filter(
        (fav) => (fav._id || fav.id) !== itemId,
      );
    } else {
      req.user[field].push(item);
    }

    await req.user.save();

    res.json({
      favCharacters: req.user.favCharacters,
      favComics: req.user.favComics,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.all(/.*/, (req, res) => {
  res.status(404).json({ message: "Cette route n'existe pas." });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server has started");
});
