export interface MealDBRecipe {
  idMeal: string;
  strMeal: string;
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  strMealThumb?: string;
  strTags?: string;
  strYoutube?: string;
  strSource?: string;
  [key: string]: string | undefined;
}

export interface MealDBCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export class MealDBClient {
  private baseUrl = 'https://www.themealdb.com/api/json/v1/1';

  async searchRecipes(query: string): Promise<MealDBRecipe[]> {
    const url = `${this.baseUrl}/search.php?s=${encodeURIComponent(query)}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`MealDB API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.meals || [];
  }

  async getCategories(): Promise<MealDBCategory[]> {
    const url = `${this.baseUrl}/categories.php`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`MealDB API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.categories || [];
  }

  async getRecipesByCategory(category: string): Promise<MealDBRecipe[]> {
    const url = `${this.baseUrl}/filter.php?c=${encodeURIComponent(category)}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`MealDB API error: ${response.statusText}`);
    }

    const data = await response.json();
    const meals = data.meals || [];
    
    // Filter endpoint returns limited data, fetch full details for each recipe
    const fullRecipes = await Promise.all(
      meals.slice(0, 20).map(async (meal: any) => {
        return this.getRecipeById(meal.idMeal);
      })
    );
    
    return fullRecipes.filter(recipe => recipe !== null) as MealDBRecipe[];
  }

  async getRecipeById(recipeId: string): Promise<MealDBRecipe | null> {
    const url = `${this.baseUrl}/lookup.php?i=${recipeId}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`MealDB API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.meals?.[0] || null;
  }

  parseIngredients(recipe: MealDBRecipe): Array<{ ingredient: string; measure: string }> {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`];
      const measure = recipe[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push({
          ingredient: ingredient.trim(),
          measure: measure?.trim() || '',
        });
      }
    }
    return ingredients;
  }
}

export const mealDBClient = new MealDBClient();
