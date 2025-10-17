import crypto from 'crypto';

interface FatSecretConfig {
  clientId: string;
  clientSecret: string;
}

interface FoodSearchResult {
  food_id: string;
  food_name: string;
  brand_name?: string;
  food_description: string;
  food_type: string;
}

interface FoodDetail {
  food_id: string;
  food_name: string;
  brand_name?: string;
  food_type: string;
  food_url?: string;
  servings: {
    serving: Array<{
      serving_id: string;
      serving_description: string;
      serving_url?: string;
      metric_serving_amount?: string;
      metric_serving_unit?: string;
      number_of_units?: string;
      measurement_description?: string;
      calories: string;
      carbohydrate?: string;
      protein?: string;
      fat?: string;
      saturated_fat?: string;
      polyunsaturated_fat?: string;
      monounsaturated_fat?: string;
      trans_fat?: string;
      cholesterol?: string;
      sodium?: string;
      potassium?: string;
      fiber?: string;
      sugar?: string;
      vitamin_a?: string;
      vitamin_c?: string;
      calcium?: string;
      iron?: string;
    }>;
  };
}

interface RecipeSearchResult {
  recipe_id: string;
  recipe_name: string;
  recipe_description: string;
  recipe_url?: string;
  recipe_image?: string;
  recipe_types?: string[];
  cooking_time_min?: number;
  number_of_servings?: number;
  calories?: string;
  carbohydrate?: string;
  protein?: string;
  fat?: string;
}

interface RecipeDetail {
  recipe_id: string;
  recipe_name: string;
  recipe_description: string;
  recipe_url?: string;
  recipe_images?: {
    recipe_image?: string;
  };
  recipe_types?: {
    recipe_type?: string[];
  };
  cooking_time_min?: string;
  number_of_servings?: string;
  ingredients?: {
    ingredient?: Array<{
      ingredient_description: string;
      ingredient_url?: string;
      number_of_units?: string;
      measurement_description?: string;
      food_id?: string;
    }>;
  };
  directions?: {
    direction?: Array<{
      direction_number: string;
      direction_description: string;
    }>;
  };
  serving_sizes?: {
    serving?: {
      calories: string;
      carbohydrate?: string;
      protein?: string;
      fat?: string;
      saturated_fat?: string;
      polyunsaturated_fat?: string;
      monounsaturated_fat?: string;
      cholesterol?: string;
      sodium?: string;
      potassium?: string;
      fiber?: string;
      sugar?: string;
    };
  };
}

export class FatSecretClient {
  private clientId: string;
  private clientSecret: string;
  private baseUrl = 'https://platform.fatsecret.com/rest/server.api';
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor(config: FatSecretConfig) {
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
  }

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    if (!this.clientId || !this.clientSecret) {
      throw new Error('FatSecret credentials not configured');
    }

    const authString = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    
    const response = await fetch('https://oauth.fatsecret.com/connect/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${authString}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        scope: 'basic',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('FatSecret OAuth error:', response.status, errorText);
      throw new Error(`FatSecret OAuth failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    this.tokenExpiresAt = Date.now() + (data.expires_in * 1000) - 60000; // Refresh 1 min early
    
    return this.accessToken;
  }

  private async apiRequest(params: Record<string, string>): Promise<any> {
    const token = await this.getAccessToken();
    
    const queryParams = new URLSearchParams({
      format: 'json',
      ...params,
    });

    const response = await fetch(`${this.baseUrl}?${queryParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`FatSecret API error: ${response.statusText}`);
    }

    return response.json();
  }

  async searchFoods(query: string, maxResults: number = 20): Promise<FoodSearchResult[]> {
    const data = await this.apiRequest({
      method: 'foods.search',
      search_expression: query,
      max_results: maxResults.toString(),
    });

    if (!data.foods || !data.foods.food) {
      return [];
    }

    const foods = Array.isArray(data.foods.food) ? data.foods.food : [data.foods.food];
    return foods;
  }

  async getFoodById(foodId: string): Promise<FoodDetail | null> {
    const data = await this.apiRequest({
      method: 'food.get.v2',
      food_id: foodId,
    });

    if (!data.food) {
      return null;
    }

    return data.food;
  }

  async searchByBarcode(barcode: string): Promise<FoodDetail | null> {
    const data = await this.apiRequest({
      method: 'food.find_id_for_barcode',
      barcode: barcode,
    });

    if (!data.food_id || !data.food_id.value) {
      return null;
    }

    return this.getFoodById(data.food_id.value);
  }

  async searchRecipes(query: string, maxResults: number = 20): Promise<RecipeSearchResult[]> {
    const data = await this.apiRequest({
      method: 'recipes.search',
      search_expression: query,
      max_results: maxResults.toString(),
    });

    if (!data.recipes || !data.recipes.recipe) {
      return [];
    }

    const recipes = Array.isArray(data.recipes.recipe) ? data.recipes.recipe : [data.recipes.recipe];
    return recipes;
  }

  async getRecipeById(recipeId: string): Promise<RecipeDetail | null> {
    const data = await this.apiRequest({
      method: 'recipe.get.v2',
      recipe_id: recipeId,
    });

    if (!data.recipe) {
      return null;
    }

    return data.recipe;
  }

  parseNutrientValue(value: string | undefined): number | null {
    if (!value) return null;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? null : parsed;
  }
}

export const fatSecretClient = new FatSecretClient({
  clientId: process.env.FATSECRET_CLIENT_ID || '',
  clientSecret: process.env.FATSECRET_CLIENT_SECRET || '',
});
