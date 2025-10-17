interface SpoonacularConfig {
  apiKey: string;
}

export interface SpoonacularRecipe {
  id: number;
  title: string;
  image?: string;
  imageType?: string;
  readyInMinutes?: number;
  servings?: number;
  sourceUrl?: string;
  summary?: string;
}

export interface SpoonacularRecipeDetail extends SpoonacularRecipe {
  extendedIngredients?: Array<{
    id: number;
    original: string;
    name: string;
    amount: number;
    unit: string;
  }>;
  analyzedInstructions?: Array<{
    steps: Array<{
      number: number;
      step: string;
    }>;
  }>;
  nutrition?: {
    nutrients: Array<{
      name: string;
      amount: number;
      unit: string;
    }>;
  };
}

export class SpoonacularClient {
  private apiKey: string;
  private baseUrl = 'https://api.spoonacular.com';

  constructor(config: SpoonacularConfig) {
    this.apiKey = config.apiKey;
  }

  async searchRecipes(query: string, number: number = 20): Promise<SpoonacularRecipe[]> {
    const url = `${this.baseUrl}/recipes/complexSearch?query=${encodeURIComponent(query)}&number=${number}&addRecipeInformation=true&apiKey=${this.apiKey}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Spoonacular API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.results || [];
  }

  async getRecipeById(recipeId: number): Promise<SpoonacularRecipeDetail | null> {
    const url = `${this.baseUrl}/recipes/${recipeId}/information?includeNutrition=true&apiKey=${this.apiKey}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`Spoonacular API error: ${response.statusText}`);
    }

    return response.json();
  }
}

export const spoonacularClient = new SpoonacularClient({
  apiKey: process.env.SPOONACULAR_API_KEY || '',
});
