const search = document.getElementById('submit');
const submit = document.getElementById('submit');
const random = document.getElementById('random-btn');
const mealsEl = document.getElementById('result-area');
const resultHeading = document.getElementById('result-heading');
const single_mealEl = document.getElementById('single-meal');

// Search meal and fetch from API
function searchMeal(e) {
    e.preventDefault();

    // Clear single meal
    single_mealEl.innerHTML = '';

    // Get search term
    const term = document.getElementById('ingredient-input').value;

    // Check for empty
    if (term.trim()) {
        // Use search.php instead of filter.php to get full details for filtering by Area
        fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${term}`)
            .then(res => res.json())
            .then(data => {
                console.log(data);
                resultHeading.innerHTML = `<h2>Searching for Desi '${term}'...</h2>`;

                if (data.meals === null) {
                    resultHeading.innerHTML = `<p>No results found. Try searching for 'Chicken', 'Paneer', or 'Dal'!<p>`;
                    mealsEl.innerHTML = '';
                } else {
                    // FILTER FOR INDIAN MEALS ONLY
                    const indianMeals = data.meals.filter(meal => meal.strArea === 'Indian');

                    if (indianMeals.length === 0) {
                        resultHeading.innerHTML = `<p>Found '${term}', but it's not Indian! Try a Desi dish.<p>`;
                        mealsEl.innerHTML = '';
                    } else {
                        resultHeading.innerHTML = `<h2>Desi results for '${term}':</h2>`;
                        mealsEl.innerHTML = indianMeals
                            .map(
                                meal => `
              <div class="recipe-card" data-mealID="${meal.idMeal}">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
                <div class="recipe-info" data-mealID="${meal.idMeal}">
                  <h3>${meal.strMeal}</h3>
                </div>
              </div>
            `
                            )
                            .join('');
                    }
                }
            });
        // Clear search text
        document.getElementById('ingredient-input').value = '';
    } else {
        alert('Please enter a search term');
    }
}

// Fetch meal by ID
function getMealById(mealID) {
    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`)
        .then(res => res.json())
        .then(data => {
            const meal = data.meals[0];

            addMealToDOM(meal);
        });
}

// Fetch random INDIAN meal from API
function getRandomMeal() {
    // Clear meals and heading
    mealsEl.innerHTML = '';
    resultHeading.innerHTML = '';

    // First fetch ALL Indian meals
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=Indian`)
        .then(res => res.json())
        .then(data => {
            // Pick a random index
            const randomIndex = Math.floor(Math.random() * data.meals.length);
            const randomMealID = data.meals[randomIndex].idMeal;

            // Fetch details for that specific ID
            getMealById(randomMealID);
        });
}

// Helper to determine Veg/Non-Veg
function getDietSymbol(category) {
    const nonVegCategories = ['Chicken', 'Beef', 'Pork', 'Lamb', 'Goat', 'Seafood', 'Fish'];
    const isNonVeg = nonVegCategories.includes(category);

    if (isNonVeg) {
        return '<span class="diet-icon non-veg" title="Non-Vegetarian"></span>';
    } else {
        return '<span class="diet-icon veg" title="Vegetarian"></span>';
    }
}

// Add meal to DOM
function addMealToDOM(meal) {
    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
        if (meal[`strIngredient${i}`]) {
            ingredients.push(
                `${meal[`strIngredient${i}`]} - ${meal[`strMeasure${i}`]}`
            );
        } else {
            break;
        }
    }

    // Split instructions by new line and filter empty strings
    const instructions = meal.strInstructions
        .split(/\r\n|\r|\n/)
        .filter(instr => instr.trim() !== '');

    const dietSymbol = getDietSymbol(meal.strCategory);

    single_mealEl.innerHTML = `
    <div class="single-meal">
      <h1>${meal.strMeal} ${dietSymbol}</h1>
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
      <div class="single-meal-info">
        ${meal.strCategory ? `<p>${meal.strCategory}</p>` : ''}
        ${meal.strArea ? `<p>${meal.strArea}</p>` : ''}
      </div>
      <div class="main">
        <h2>Instructions</h2>
        <ol class="instructions-list">
            ${instructions.map(instr => `<li>${instr}</li>`).join('')}
        </ol>
        
        <div class="ingredients-header">
            <h2>Ingredients</h2>
            <button id="copy-btn" class="copy-btn" title="Copy Ingredients">
                <i class="far fa-copy"></i> Copy Ingredients
            </button>
        </div>
        <ul>
          ${ingredients.map(ing => `<li>${ing}</li>`).join('')}
        </ul>

        ${meal.strYoutube ? `
        <div class="video-container">
            <a href="${meal.strYoutube}" target="_blank" class="video-link">
                <i class="fab fa-youtube"></i> Watch how to make ${meal.strMeal} on YouTube
            </a>
        </div>
        ` : ''}
      </div>
    </div>
  `;

    // Add event listener for copy button
    const copyBtn = document.getElementById('copy-btn');
    copyBtn.addEventListener('click', () => {
        const header = `Ingredients of ${meal.strMeal}`;
        const list = ingredients.map((ing, index) => `${index + 1}. ${ing}`).join('\n');
        const textToCopy = `${header}\n${list}`;

        navigator.clipboard.writeText(textToCopy).then(() => {
            // Visual feedback
            const originalHTML = '<i class="far fa-copy"></i> Copy Ingredients';
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyBtn.classList.add('copied');

            setTimeout(() => {
                copyBtn.innerHTML = originalHTML;
                copyBtn.classList.remove('copied');
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    });

    // Scroll to the single meal element
    single_mealEl.scrollIntoView({ behavior: 'smooth' });
}

// Event listeners
submit.addEventListener('submit', searchMeal);
random.addEventListener('click', getRandomMeal);

mealsEl.addEventListener('click', e => {
    const mealInfo = e.path ? e.path.find(item => {
        if (item.classList) {
            return item.classList.contains('recipe-info');
        } else {
            return false;
        }
    }) : false;

    // Fallback for browsers where e.path is not supported
    let target = e.target;
    let mealID = null;

    while (target && target !== mealsEl) {
        if (target.classList.contains('recipe-card')) {
            mealID = target.getAttribute('data-mealID');
            break;
        }
        target = target.parentElement;
    }

    if (mealID) {
        getMealById(mealID);
    }
});
