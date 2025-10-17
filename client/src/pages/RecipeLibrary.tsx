import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Globe, ChefHat, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MealDBRecipe {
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

interface MealDBCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export default function RecipeLibrary() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"search" | "browse">("browse");

  const { data: categories } = useQuery<MealDBCategory[]>({
    queryKey: ["/api/recipes/categories"],
  });

  const { data: searchResults, isLoading: searchLoading } = useQuery<MealDBRecipe[]>({
    queryKey: [`/api/recipes/search?q=${activeSearch}`],
    enabled: !!activeSearch && activeTab === "search",
  });

  const { data: categoryRecipes, isLoading: categoryLoading } = useQuery<MealDBRecipe[]>({
    queryKey: [`/api/recipes/category/${selectedCategory}`],
    enabled: !!selectedCategory && activeTab === "browse",
  });

  const { data: recipeDetail, isLoading: detailLoading } = useQuery<MealDBRecipe>({
    queryKey: [`/api/recipes/${selectedRecipe}`],
    enabled: !!selectedRecipe,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveSearch(searchQuery.trim());
      setActiveTab("search");
      setSelectedCategory(null);
    }
  };

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setActiveTab("browse");
    setActiveSearch("");
  };

  const parseIngredients = (recipe: MealDBRecipe) => {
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
  };

  const recipes = activeTab === "search" ? searchResults : categoryRecipes;
  const isLoading = activeTab === "search" ? searchLoading : categoryLoading;

  // Prioritize high-protein categories for wellness
  const priorityCategories = ["Seafood", "Chicken", "Beef", "Lamb", "Pork", "Vegetarian", "Vegan"];
  const sortedCategories = categories
    ? [...categories].sort((a, b) => {
        const aIndex = priorityCategories.indexOf(a.strCategory);
        const bIndex = priorityCategories.indexOf(b.strCategory);
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
        return a.strCategory.localeCompare(b.strCategory);
      })
    : [];

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Recipe Library</h1>
        <p className="text-muted-foreground">
          Discover high-protein, nutrient-rich recipes for optimal wellness
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "search" | "browse")} className="mb-6">
        <TabsList>
          <TabsTrigger value="browse" data-testid="tab-browse">Browse by Category</TabsTrigger>
          <TabsTrigger value="search" data-testid="tab-search">Search Recipes</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="mt-6">
          <form onSubmit={handleSearch} className="mb-8">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search recipes (e.g., prawn, salmon, chicken)..."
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
        </TabsContent>

        <TabsContent value="browse" className="mt-6">
          <div className="mb-8">
            <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
              Recipe Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {sortedCategories.map((category) => (
                <Button
                  key={category.idCategory}
                  variant={selectedCategory === category.strCategory ? "default" : "outline"}
                  onClick={() => handleCategoryClick(category.strCategory)}
                  data-testid={`button-category-${category.strCategory?.toLowerCase() || 'unknown'}`}
                  className="gap-2"
                >
                  {category.strCategory}
                  {category.strCategory === "Seafood" && (
                    <Badge variant="secondary" className="ml-1 text-xs">High Protein</Badge>
                  )}
                </Button>
              ))}
            </div>
            {selectedCategory && (
              <div className="mt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCategory(null)}
                  data-testid="button-clear-category"
                  className="gap-1"
                >
                  <X className="h-4 w-4" />
                  Clear filter
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-48 w-full mb-4" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : recipes && recipes.length > 0 ? (
        <>
          {selectedCategory && (
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold">{recipes.length}</span> {selectedCategory} recipes
              </p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <Card
                key={recipe.idMeal}
                className="hover-elevate cursor-pointer transition-all overflow-hidden"
                onClick={() => setSelectedRecipe(recipe.idMeal)}
                data-testid={`card-recipe-${recipe.idMeal}`}
              >
                {recipe.strMealThumb && (
                  <div className="w-full h-48 overflow-hidden">
                    <img
                      src={recipe.strMealThumb}
                      alt={recipe.strMeal}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-lg line-clamp-2">{recipe.strMeal}</CardTitle>
                  <CardDescription className="flex flex-wrap gap-2 mt-2">
                    {recipe.strCategory && (
                      <Badge variant="secondary">{recipe.strCategory}</Badge>
                    )}
                    {recipe.strArea && (
                      <Badge variant="outline" className="gap-1">
                        <Globe className="h-3 w-3" />
                        {recipe.strArea}
                      </Badge>
                    )}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </>
      ) : activeTab === "search" && activeSearch ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ChefHat className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-2">
              No recipes found for "{activeSearch}"
            </p>
            <p className="text-sm text-muted-foreground">
              Try browsing by category or search for common ingredients
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <ChefHat className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              Select a category above to browse recipes
            </p>
          </CardContent>
        </Card>
      )}

      <Dialog open={!!selectedRecipe} onOpenChange={() => setSelectedRecipe(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          {detailLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : recipeDetail ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{recipeDetail.strMeal}</DialogTitle>
                <DialogDescription className="flex flex-wrap gap-2 mt-2">
                  {recipeDetail.strCategory && (
                    <Badge variant="secondary">{recipeDetail.strCategory}</Badge>
                  )}
                  {recipeDetail.strArea && (
                    <Badge variant="outline" className="gap-1">
                      <Globe className="h-3 w-3" />
                      {recipeDetail.strArea}
                    </Badge>
                  )}
                </DialogDescription>
              </DialogHeader>

              {recipeDetail.strMealThumb && (
                <img
                  src={recipeDetail.strMealThumb}
                  alt={recipeDetail.strMeal}
                  className="w-full h-64 object-cover rounded-md"
                />
              )}

              <div className="space-y-6">
                {parseIngredients(recipeDetail).length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">Ingredients</h3>
                    <ul className="space-y-2">
                      {parseIngredients(recipeDetail).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>
                            {item.measure} {item.ingredient}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {recipeDetail.strInstructions && (
                  <div>
                    <h3 className="font-semibold mb-3">Instructions</h3>
                    <div className="whitespace-pre-wrap text-sm">
                      {recipeDetail.strInstructions}
                    </div>
                  </div>
                )}

                {recipeDetail.strTags && (
                  <div>
                    <h3 className="font-semibold mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {recipeDetail.strTags.split(',').map((tag, idx) => (
                        <Badge key={idx} variant="outline">
                          {tag.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {recipeDetail.strSource && (
                    <Button
                      variant="outline"
                      onClick={() => window.open(recipeDetail.strSource, '_blank')}
                      data-testid="button-view-original"
                    >
                      View Original Recipe
                    </Button>
                  )}
                  {recipeDetail.strYoutube && (
                    <Button
                      variant="outline"
                      onClick={() => window.open(recipeDetail.strYoutube, '_blank')}
                      data-testid="button-view-youtube"
                    >
                      Watch Video
                    </Button>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
