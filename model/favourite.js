import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema({
  mealId: String,
  name: String,
  category: String,
  area: String,
  image: String,
  instructions: String,
});

export default mongoose.model("Favorite", favoriteSchema);

