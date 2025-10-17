import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Clock, Users, ChefHat } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface SpoonacularRecipe {
  id: number;
  title: string;
  image?: string;
  imageType?: string;
  readyInMinutes?: number;
  servings?: number;
  sourceUrl?: string;
  summary?: string;
}

interface SpoonacularRecipeDetail extends SpoonacularRecipe {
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

export default function RecipeLibrary() {
  const [searchQuery, setSearchQuery] = useState("chicken");
  const [activeSearch, setActiveSearch] = useState("chicken");
  const [selectedRecipe, setSelectedRecipe] = useState<number | null>(null);

  const { data: recipes, isLoading: searchLoading } = useQuery<SpoonacularRecipe[]>({
    queryKey: [`/api/recipes/search?q=${activeSearch}`],
    enabled: !!activeSearch,
  });

  const { data: recipeDetail, isLoading: detailLoading } = useQuery<SpoonacularRecipeDetail>({
    queryKey: [`/api/recipes/${selectedRecipe}`],
    enabled: !!selectedRecipe,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveSearch(searchQuery.trim());
    }
  };

  const getNutrient = (name: string) => {
    return recipeDetail?.nutrition?.nutrients.find(n => n.name === name);
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Recipe Library</h1>
        <p className="text-muted-foreground">
          Browse thousands of recipes from Spoonacular's comprehensive database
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
              key={recipe.id}
              className="hover-elevate cursor-pointer transition-all"
              onClick={() => setSelectedRecipe(recipe.id)}
              data-testid={`card-recipe-${recipe.id}`}
            >
              {recipe.image && (
                <div className="w-full h-48 overflow-hidden rounded-t-md">
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-lg line-clamp-2">{recipe.title}</CardTitle>
                {recipe.summary && (
                  <CardDescription 
                    className="line-clamp-2"
                    dangerouslySetInnerHTML={{ __html: recipe.summary }}
                  />
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {recipe.readyInMinutes && (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      {recipe.readyInMinutes} min
                    </Badge>
                  )}
                  {recipe.servings && (
                    <Badge variant="secondary" className="gap-1">
                      <Users className="h-3 w-3" />
                      {recipe.servings} servings
                    </Badge>
                  )}
                </div>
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
                <DialogTitle className="text-2xl">{recipeDetail.title}</DialogTitle>
                {recipeDetail.summary && (
                  <DialogDescription dangerouslySetInnerHTML={{ __html: recipeDetail.summary }} />
                )}
              </DialogHeader>

              {recipeDetail.image && (
                <img
                  src={recipeDetail.image}
                  alt={recipeDetail.title}
                  className="w-full h-64 object-cover rounded-md"
                />
              )}

              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  {recipeDetail.readyInMinutes && (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      {recipeDetail.readyInMinutes} minutes
                    </Badge>
                  )}
                  {recipeDetail.servings && (
                    <Badge variant="secondary" className="gap-1">
                      <Users className="h-3 w-3" />
                      {recipeDetail.servings} servings
                    </Badge>
                  )}
                </div>

                {recipeDetail.nutrition && (
                  <div>
                    <h3 className="font-semibold mb-3">Nutrition Per Serving</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {getNutrient('Calories') && (
                        <div className="text-center p-3 rounded-md bg-muted">
                          <div className="text-2xl font-bold">{Math.round(getNutrient('Calories')!.amount)}</div>
                          <div className="text-sm text-muted-foreground">Calories</div>
                        </div>
                      )}
                      {getNutrient('Protein') && (
                        <div className="text-center p-3 rounded-md bg-muted">
                          <div className="text-2xl font-bold">{Math.round(getNutrient('Protein')!.amount)}g</div>
                          <div className="text-sm text-muted-foreground">Protein</div>
                        </div>
                      )}
                      {getNutrient('Carbohydrates') && (
                        <div className="text-center p-3 rounded-md bg-muted">
                          <div className="text-2xl font-bold">{Math.round(getNutrient('Carbohydrates')!.amount)}g</div>
                          <div className="text-sm text-muted-foreground">Carbs</div>
                        </div>
                      )}
                      {getNutrient('Fat') && (
                        <div className="text-center p-3 rounded-md bg-muted">
                          <div className="text-2xl font-bold">{Math.round(getNutrient('Fat')!.amount)}g</div>
                          <div className="text-sm text-muted-foreground">Fat</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {recipeDetail.extendedIngredients && recipeDetail.extendedIngredients.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">Ingredients</h3>
                    <ul className="space-y-2">
                      {recipeDetail.extendedIngredients.map((ing) => (
                        <li key={ing.id} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{ing.original}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {recipeDetail.analyzedInstructions && recipeDetail.analyzedInstructions[0]?.steps && (
                  <div>
                    <h3 className="font-semibold mb-3">Directions</h3>
                    <ol className="space-y-3">
                      {recipeDetail.analyzedInstructions[0].steps.map((step) => (
                        <li key={step.number} className="flex gap-3">
                          <span className="font-semibold text-primary min-w-[2rem]">
                            {step.number}.
                          </span>
                          <span>{step.step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {recipeDetail.sourceUrl && (
                  <div>
                    <Button
                      variant="outline"
                      onClick={() => window.open(recipeDetail.sourceUrl, '_blank')}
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
