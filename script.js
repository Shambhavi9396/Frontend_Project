const form = document.getElementById('search-form');
const input = document.getElementById('ingredient-input');
const message = document.getElementById('message');
const recipesContainer = document.getElementById('recipes');
const loader = document.getElementById('loader');
const backgroundImageDiv = document.querySelector('.background-image');

const API_KEY = 'f2c380a7a92e4bf98cf6801f6de0517d'; 

// Map of common ingredient keywords to background images
const ingredientBackgrounds = {
  chicken: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1280&q=80',
  tomato: 'https://images.unsplash.com/photo-1561043433-aaf687c4cf4e?auto=format&fit=crop&w=1280&q=80',
  garlic: 'https://images.unsplash.com/photo-1559561853-cb62d95b7611?auto=format&fit=crop&w=1280&q=80',
  beef: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=1280&q=80',
  fish: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1280&q=80',
  mushroom: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1280&q=80',
  egg: 'https://images.unsplash.com/photo-1516687408715-0331d3bf4a09?auto=format&fit=crop&w=1280&q=80',
  default: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1280&q=80' // general food background
};

function updateBackground(ingredientInput) {
  const ingredients = ingredientInput.toLowerCase().split(',').map(i => i.trim());
  let bgImage = ingredientBackgrounds.default;

  for (const ingredient of ingredients) {
    if (ingredientBackgrounds[ingredient]) {
      bgImage = ingredientBackgrounds[ingredient];
      break;
    }
  }
  backgroundImageDiv.style.backgroundImage = `url('${bgImage}')`;
}

async function fetchRecipes(ingredients) {
  const url = `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${encodeURIComponent(ingredients)}&number=15&apiKey=${API_KEY}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('API error ' + response.status);
  }
  return response.json();
}

function createRecipeCard(recipe) {
  const card = document.createElement('div');
  card.classList.add('recipe-card');

  card.innerHTML = `
    <img class="recipe-img" src="${recipe.image}" alt="${recipe.title}" />
    <div class="recipe-content">
      <div class="recipe-title">${recipe.title}</div>
      <div class="recipe-info">Used Ingredients: ${recipe.usedIngredientCount}, Missing Ingredients: ${recipe.missedIngredientCount}</div>
      <a class="recipe-link" href="https://spoonacular.com/recipes/${recipe.title.toLowerCase().replace(/ /g, '-')}-${recipe.id}" target="_blank" rel="noopener noreferrer">View Recipe</a>
    </div>
  `;
  return card;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const ingredients = input.value.trim();

  if (ingredients.length === 0) {
    message.textContent = 'Please enter some ingredients.';
    return;
  }

  updateBackground(ingredients); // Update background image based on input

  message.textContent = '';
  recipesContainer.innerHTML = '';
  loader.style.display = 'block';

  try {
    const recipes = await fetchRecipes(ingredients);
    loader.style.display = 'none';

    if (recipes.length === 0) {
      message.textContent = 'No recipes found for those ingredients.';
      return;
    }

    recipes.forEach((recipe) => {
      recipesContainer.appendChild(createRecipeCard(recipe));
    });

    const aiHint = document.createElement('div');
    aiHint.classList.add('ai-hint');
    aiHint.textContent = '🤖 Powered by AI - Optimized recipe suggestions based on your ingredients!';
    recipesContainer.appendChild(aiHint);
  } catch (error) {
    loader.style.display = 'none';
    message.textContent = 'Error fetching recipes. Try again later.';
    console.error(error);
  }
});
