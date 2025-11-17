const recipeContainer = document.querySelector(".recipe-container");
const recipeCloseBtn = document.querySelector(".recipe-closeBtn");
const recipeDetailContent = document.querySelector(".recipe-details-Content");

// Fetch favorites
const fetchFavorites = async () => {
  recipeContainer.innerHTML = "<h2>Loading favorites...</h2>";
  try {
    const res = await fetch("/api/favorites");
    const favorites = await res.json();

    recipeContainer.innerHTML = "";
    if (!favorites.length) {
      recipeContainer.innerHTML = "<h2>No favorites added yet!</h2>";
      return;
    }

    favorites.forEach((meal) => {
      const recipeDiv = document.createElement("div");
      recipeDiv.classList.add("recipe");

      recipeDiv.innerHTML = `
        <img src="${meal.image}" alt="${meal.name}">
        <h3>${meal.name}</h3>
        <p>${meal.area} Dish</p>
        <p>Category: ${meal.category}</p>
      `;

      const viewBtn = document.createElement("button");
      viewBtn.textContent = "View Recipe";
      viewBtn.addEventListener("click", () => openRecipePopup(meal));

      const removeBtn = document.createElement("button");
      removeBtn.textContent = "Remove from Favorites ❌";
      removeBtn.addEventListener("click", () => removeFavorite(meal._id));

      recipeDiv.append(viewBtn, removeBtn);
      recipeContainer.appendChild(recipeDiv);
    });
  } catch {
    recipeContainer.innerHTML = "<h2>Error loading favorites</h2>";
  }
};

// Remove favorite
const removeFavorite = async (id) => {
  if (!confirm("Remove this recipe?")) return;
  await fetch(`/api/favorites/${id}`, { method: "DELETE" });
  fetchFavorites();
};

const fetchIngredients = (meal) => {
  let list = "";
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim()) list += `<li>${measure} ${ing}</li>`;
  }
  return list;
};
// Popup
const openRecipePopup = (meal) => {
  recipeDetailContent.innerHTML = `
    <h2>${meal.name}</h2>
    <h3>Instructions:</h3>
    <ul>${fetchIngredients(meal)}</ul>
    <p>${meal.instructions}</p>
  `;
  recipeDetailContent.parentElement.style.display = "block";
};

recipeCloseBtn.addEventListener("click", () => {
  recipeDetailContent.parentElement.style.display = "none";
});

window.addEventListener("load", fetchFavorites);
