import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Clock, Users, ChefHat } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface FatSecretRecipe {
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

interface FatSecretRecipeDetail {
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

export default function RecipeLibrary() {
  const [searchQuery, setSearchQuery] = useState("chicken");
  const [activeSearch, setActiveSearch] = useState("chicken");
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);

  const { data: recipes, isLoading: searchLoading } = useQuery<FatSecretRecipe[]>({
    queryKey: [`/api/fatsecret/recipes/search?q=${activeSearch}`],
    enabled: !!activeSearch,
  });

  const { data: recipeDetail, isLoading: detailLoading } = useQuery<FatSecretRecipeDetail>({
    queryKey: [`/api/fatsecret/recipe/${selectedRecipe}`],
    enabled: !!selectedRecipe,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveSearch(searchQuery.trim());
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Recipe Library</h1>
        <p className="text-muted-foreground">
          Browse thousands of recipes from FatSecret's comprehensive database
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search recipes (e.g., chicken, pasta, salad)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-recipe-search"
            />
          </div>
          <Button type="submit" data-testid="button-search-recipes">
            Search
          </Button>
        </div>
      </form>

      {searchLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : recipes && recipes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <Card
              key={recipe.recipe_id}
              className="hover-elevate cursor-pointer transition-all"
              onClick={() => setSelectedRecipe(recipe.recipe_id)}
              data-testid={`card-recipe-${recipe.recipe_id}`}
            >
              <CardHeader>
                <CardTitle className="text-lg line-clamp-2">{recipe.recipe_name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {recipe.recipe_description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {recipe.cooking_time_min && (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      {recipe.cooking_time_min} min
                    </Badge>
                  )}
                  {recipe.number_of_servings && (
                    <Badge variant="secondary" className="gap-1">
                      <Users className="h-3 w-3" />
                      {recipe.number_of_servings} servings
                    </Badge>
                  )}
                </div>
                
                {recipe.calories && (
                  <div className="flex gap-4 text-sm">
                    <div>
                      <div className="font-semibold">{recipe.calories}</div>
                      <div className="text-muted-foreground text-xs">Calories</div>
                    </div>
                    {recipe.protein && (
                      <div>
                        <div className="font-semibold">{recipe.protein}g</div>
                        <div className="text-muted-foreground text-xs">Protein</div>
                      </div>
                    )}
                    {recipe.carbohydrate && (
                      <div>
                        <div className="font-semibold">{recipe.carbohydrate}g</div>
                        <div className="text-muted-foreground text-xs">Carbs</div>
                      </div>
                    )}
                    {recipe.fat && (
                      <div>
                        <div className="font-semibold">{recipe.fat}g</div>
                        <div className="text-muted-foreground text-xs">Fat</div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <ChefHat className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              No recipes found. Try searching for something else.
            </p>
          </CardContent>
        </Card>
      )}

      <Dialog open={!!selectedRecipe} onOpenChange={() => setSelectedRecipe(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          {detailLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : recipeDetail ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{recipeDetail.recipe_name}</DialogTitle>
                <DialogDescription>{recipeDetail.recipe_description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  {recipeDetail.cooking_time_min && (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      {recipeDetail.cooking_time_min} minutes
                    </Badge>
                  )}
                  {recipeDetail.number_of_servings && (
                    <Badge variant="secondary" className="gap-1">
                      <Users className="h-3 w-3" />
                      {recipeDetail.number_of_servings} servings
                    </Badge>
                  )}
                </div>

                {recipeDetail.serving_sizes?.serving && (
                  <div>
                    <h3 className="font-semibold mb-3">Nutrition Per Serving</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 rounded-md bg-muted">
                        <div className="text-2xl font-bold">{recipeDetail.serving_sizes.serving.calories}</div>
                        <div className="text-sm text-muted-foreground">Calories</div>
                      </div>
                      {recipeDetail.serving_sizes.serving.protein && (
                        <div className="text-center p-3 rounded-md bg-muted">
                          <div className="text-2xl font-bold">{recipeDetail.serving_sizes.serving.protein}g</div>
                          <div className="text-sm text-muted-foreground">Protein</div>
                        </div>
                      )}
                      {recipeDetail.serving_sizes.serving.carbohydrate && (
                        <div className="text-center p-3 rounded-md bg-muted">
                          <div className="text-2xl font-bold">{recipeDetail.serving_sizes.serving.carbohydrate}g</div>
                          <div className="text-sm text-muted-foreground">Carbs</div>
                        </div>
                      )}
                      {recipeDetail.serving_sizes.serving.fat && (
                        <div className="text-center p-3 rounded-md bg-muted">
                          <div className="text-2xl font-bold">{recipeDetail.serving_sizes.serving.fat}g</div>
                          <div className="text-sm text-muted-foreground">Fat</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {recipeDetail.ingredients?.ingredient && (
                  <div>
                    <h3 className="font-semibold mb-3">Ingredients</h3>
                    <ul className="space-y-2">
                      {Array.isArray(recipeDetail.ingredients.ingredient)
                        ? recipeDetail.ingredients.ingredient.map((ing, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-primary mt-1">•</span>
                              <span>{ing.ingredient_description}</span>
                            </li>
                          ))
                        : (
                            <li className="flex items-start gap-2">
                              <span className="text-primary mt-1">•</span>
                              <span>{recipeDetail.ingredients.ingredient.ingredient_description}</span>
                            </li>
                          )
                      }
                    </ul>
                  </div>
                )}

                {recipeDetail.directions?.direction && (
                  <div>
                    <h3 className="font-semibold mb-3">Directions</h3>
                    <ol className="space-y-3">
                      {(Array.isArray(recipeDetail.directions.direction)
                        ? recipeDetail.directions.direction
                        : [recipeDetail.directions.direction]
                      ).map((dir, idx) => (
                        <li key={idx} className="flex gap-3">
                          <span className="font-semibold text-primary min-w-[2rem]">
                            {dir.direction_number}.
                          </span>
                          <span>{dir.direction_description}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {recipeDetail.recipe_url && (
                  <div>
                    <Button
                      variant="outline"
                      onClick={() => window.open(recipeDetail.recipe_url, '_blank')}
                      data-testid="button-view-original"
                    >
                      View Original Recipe
                    </Button>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
