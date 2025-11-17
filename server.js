import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import Favorite from "./model/favourite.js"; // ✅ check lowercase path matches file name!

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public")); // ✅ serve HTML, CSS, JS files

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ MongoDB connection
mongoose
  .connect(process.env.MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection failed:", err));

// ✅ Route: Fetch recipes from TheMealDB
app.get("/api/search", async (req, res) => {
  const query = req.query.q;
  try {
    const response = await fetch(`${process.env.MEAL_API}/search.php?s=${query}`);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching recipes" });
  }
});

// ✅ Route: Add favorite recipe
app.post("/api/favorites", async (req, res) => {
  try {
    console.log("📩 Received favorite:", req.body); // 👈 Add this line

    const { mealId, name, category, area, image, instructions } = req.body;
    const existing = await Favorite.findOne({ mealId });
    if (existing) return res.json({ message: "Already in favorites" });

    const fav = new Favorite({ mealId, name, category, area, image, instructions });
    await fav.save();

    res.json({ message: "✅ Added to favorites", fav });
  } catch (err) {
    console.error("❌ Error saving favorite:", err);
    res.status(500).json({ message: "Failed to add favorite" });
  }
});


// ✅ Route: Get all favorites (for favorites.html)
// ✅ Get all favorites (for favorite.html)
app.get("/api/favorites", async (req, res) => {
  try {
    const favorites = await Favorite.find();
    res.json(favorites);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch favorites" });
  }
});


// ✅ Route: Delete a favorite
app.delete("/api/favorites/:id", async (req, res) => {
  try {
    await Favorite.findByIdAndDelete(req.params.id);
    res.json({ message: "Recipe removed from favorites" });
  } catch (err) {
    res.status(500).json({ message: "Failed to remove recipe" });
  }
});

// ✅ Serve favorites.html manually (optional, redundant but fine)
app.get("/favorite.html", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "favorite.html"));
});

// ✅ Start server
app.listen(process.env.PORT, () => console.log(`🚀 Server running on http://localhost:${process.env.PORT}`));

