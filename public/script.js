const searchBtn = document.querySelector(".searchBtn");
const searchBox = document.querySelector(".searchBox");
const recipeContainer = document.querySelector(".recipe-container");
const recipeCloseBtn = document.querySelector(".recipe-closeBtn");
const recipeDetailContent = document.querySelector(".recipe-details-Content");

// Fetch recipes
const fetchRecipes = async (query) => {
  recipeContainer.innerHTML = "<h2>Fetching Recipes...</h2>";
  try {
    const res = await fetch(`/api/search?q=${query}`);
    const data = await res.json();

    recipeContainer.innerHTML = "";
    if (!data.meals) {
      recipeContainer.innerHTML = `<h2>No recipes found for "${query}"</h2>`;
      return;
    }

    data.meals.forEach((meal) => {
      const recipeDiv = document.createElement("div");
      recipeDiv.classList.add("recipe");

      recipeDiv.innerHTML = `
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <h3>${meal.strMeal}</h3>
        <p>${meal.strArea} Dish</p>
        <p>Category: ${meal.strCategory}</p>
      `;

      const viewBtn = document.createElement("button");
      viewBtn.textContent = "View Recipe";
      viewBtn.addEventListener("click", () => openRecipePopup(meal));

      const favBtn = document.createElement("button");
      favBtn.textContent = "Add to Favorites ❤️";
      favBtn.addEventListener("click", () => addToFavorites(meal));

      recipeDiv.append(viewBtn, favBtn);
      recipeContainer.appendChild(recipeDiv);
    });
  } catch (err) {
    recipeContainer.innerHTML = "<h2>Error fetching recipes</h2>";
  }
};

// Add to favorites (MongoDB)
const addToFavorites = async (meal) => {
  try {
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mealId: meal.idMeal,
        name: meal.strMeal,
        category: meal.strCategory,
        area: meal.strArea,
        image: meal.strMealThumb,
        instructions: meal.strInstructions,
      }),
    });
    const data = await res.json();
    alert(data.message);
  } catch {
    alert("Failed to save favorite");
  }
};

// Ingredients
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
    <h2>${meal.strMeal}</h2>
    <h3>Ingredients:</h3>
    <ul>${fetchIngredients(meal)}</ul>
    <p>${meal.strInstructions}</p>
  `;
  recipeDetailContent.parentElement.style.display = "block";
};

recipeCloseBtn.addEventListener("click", () => {
  recipeDetailContent.parentElement.style.display = "none";
});

searchBtn.addEventListener("click", (e) => {
  e.preventDefault();
  const query = searchBox.value.trim();
  if (!query) return;
  fetchRecipes(query);
});
