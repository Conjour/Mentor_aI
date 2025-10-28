import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChefHat, Plus, X, Share2, CheckCircle2, XCircle, Clock, Users } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import type { Recipe } from "@shared/schema";

export default function RecipeBuilder() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  
  const [newRecipe, setNewRecipe] = useState({
    title: "",
    description: "",
    servings: 1,
    prepTime: 0,
    cookTime: 0,
    difficulty: "easy",
    cuisine: "",
    dietaryTags: [] as string[],
    isPublic: false
  });
  
  const [ingredients, setIngredients] = useState([{ name: "", amount: "", unit: "", calories: "", protein: "", carbs: "", fat: "" }]);
  const [instructions, setInstructions] = useState([{ stepNumber: 1, instruction: "" }]);

  const { data: recipes = [], isLoading, error: recipesError } = useQuery<Recipe[]>({
    queryKey: ["/api/users", user?.id, "recipes"],
    enabled: !!user?.id,
  });

  const { data: communityRecipes } = useQuery<Recipe[]>({
    queryKey: ["/api/recipes/community"],
    enabled: !!user,
  });

  // Ensure communityRecipes is always an array
  const safeCommunityRecipes = Array.isArray(communityRecipes) ? communityRecipes : [];

  const createRecipeMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", `/api/users/${user?.id}/recipes`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "recipes"] });
      toast({ title: "Recipe created successfully!" });
      setIsCreateDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to create recipe", 
        description: error.message || "Please check your inputs",
        variant: "destructive" 
      });
    },
  });

  const deleteRecipeMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest("DELETE", `/api/users/${user?.id}/recipes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "recipes"] });
      toast({ title: "Recipe deleted" });
    },
  });

  const verifyRecipeMutation = useMutation({
    mutationFn: async ({ recipeId, ...data }: any) =>
      apiRequest("POST", `/api/recipes/${recipeId}/verify`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "recipes"] });
      toast({ title: "Recipe verification complete!" });
    },
  });

  const resetForm = () => {
    setNewRecipe({
      title: "",
      description: "",
      servings: 1,
      prepTime: 0,
      cookTime: 0,
      difficulty: "easy",
      cuisine: "",
      dietaryTags: [],
      isPublic: false
    });
    setIngredients([{ name: "", amount: "", unit: "", calories: "", protein: "", carbs: "", fat: "" }]);
    setInstructions([{ stepNumber: 1, instruction: "" }]);
  };

  const handleCreateRecipe = () => {
    if (!newRecipe.title) {
      toast({ title: "Please enter a recipe title", variant: "destructive" });
      return;
    }

    const totalCalories = ingredients.reduce((sum, ing) => sum + (parseInt(ing.calories as string) || 0), 0);
    const totalProtein = ingredients.reduce((sum, ing) => sum + (parseInt(ing.protein as string) || 0), 0);
    const totalCarbs = ingredients.reduce((sum, ing) => sum + (parseInt(ing.carbs as string) || 0), 0);
    const totalFat = ingredients.reduce((sum, ing) => sum + (parseInt(ing.fat as string) || 0), 0);

    const filteredIngredients = ingredients.filter(ing => ing.name).map(ing => ({
      ...ing,
      calories: parseInt(ing.calories as string) || 0,
      protein: parseInt(ing.protein as string) || 0,
      carbs: parseInt(ing.carbs as string) || 0,
      fat: parseInt(ing.fat as string) || 0,
    }));

    const filteredInstructions = instructions.filter(inst => inst.instruction);

    createRecipeMutation.mutate({
      ...newRecipe,
      servings: Number(newRecipe.servings),
      prepTime: Number(newRecipe.prepTime),
      cookTime: Number(newRecipe.cookTime),
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
      ingredients: filteredIngredients,
      instructions: filteredInstructions
    });
  };

  const addIngredient = () => {
    setIngredients([...ingredients, { name: "", amount: "", unit: "", calories: "", protein: "", carbs: "", fat: "" }]);
  };

  const addInstruction = () => {
    setInstructions([...instructions, { stepNumber: instructions.length + 1, instruction: "" }]);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; icon: any }> = {
      pending: { color: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400", icon: Clock },
      verified: { color: "bg-green-500/20 text-green-700 dark:text-green-400", icon: CheckCircle2 },
      rejected: { color: "bg-red-500/20 text-red-700 dark:text-red-400", icon: XCircle }
    };
    const { color, icon: Icon } = variants[status] || variants.pending;
    return (
      <Badge className={color}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    );
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ChefHat className="w-8 h-8" />
            Recipe Builder
          </h1>
          <p className="text-muted-foreground mt-1">Create, share, and verify nutritious recipes</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-recipe">
              <Plus className="w-4 h-4 mr-2" />
              New Recipe
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Recipe</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Recipe Title</Label>
                  <Input
                    data-testid="input-recipe-title"
                    value={newRecipe.title}
                    onChange={(e) => setNewRecipe({ ...newRecipe, title: e.target.value })}
                    placeholder="Healthy Protein Bowl"
                  />
                </div>
                <div className="col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    data-testid="input-recipe-description"
                    value={newRecipe.description}
                    onChange={(e) => setNewRecipe({ ...newRecipe, description: e.target.value })}
                    placeholder="A delicious and nutritious meal..."
                  />
                </div>
                <div>
                  <Label>Servings</Label>
                  <Input
                    data-testid="input-servings"
                    type="number"
                    value={newRecipe.servings}
                    onChange={(e) => setNewRecipe({ ...newRecipe, servings: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>Difficulty</Label>
                  <Select value={newRecipe.difficulty} onValueChange={(v) => setNewRecipe({ ...newRecipe, difficulty: v })}>
                    <SelectTrigger data-testid="select-difficulty">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Prep Time (min)</Label>
                  <Input
                    data-testid="input-prep-time"
                    type="number"
                    value={newRecipe.prepTime}
                    onChange={(e) => setNewRecipe({ ...newRecipe, prepTime: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>Cook Time (min)</Label>
                  <Input
                    data-testid="input-cook-time"
                    type="number"
                    value={newRecipe.cookTime}
                    onChange={(e) => setNewRecipe({ ...newRecipe, cookTime: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <Label className="flex justify-between items-center mb-2">
                  Ingredients
                  <Button size="sm" variant="outline" onClick={addIngredient} data-testid="button-add-ingredient">
                    <Plus className="w-4 h-4" />
                  </Button>
                </Label>
                <ScrollArea className="h-48">
                  {ingredients.map((ing, idx) => (
                    <div key={idx} className="grid grid-cols-6 gap-2 mb-2">
                      <Input
                        data-testid={`input-ingredient-name-${idx}`}
                        placeholder="Name"
                        value={ing.name}
                        onChange={(e) => {
                          const newIngs = [...ingredients];
                          newIngs[idx].name = e.target.value;
                          setIngredients(newIngs);
                        }}
                        className="col-span-2"
                      />
                      <Input
                        data-testid={`input-ingredient-amount-${idx}`}
                        placeholder="Amount"
                        value={ing.amount}
                        onChange={(e) => {
                          const newIngs = [...ingredients];
                          newIngs[idx].amount = e.target.value;
                          setIngredients(newIngs);
                        }}
                      />
                      <Input
                        data-testid={`input-ingredient-unit-${idx}`}
                        placeholder="Unit"
                        value={ing.unit}
                        onChange={(e) => {
                          const newIngs = [...ingredients];
                          newIngs[idx].unit = e.target.value;
                          setIngredients(newIngs);
                        }}
                      />
                      <Input
                        data-testid={`input-ingredient-calories-${idx}`}
                        placeholder="Cal"
                        type="number"
                        value={ing.calories}
                        onChange={(e) => {
                          const newIngs = [...ingredients];
                          newIngs[idx].calories = e.target.value;
                          setIngredients(newIngs);
                        }}
                      />
                      <Input
                        data-testid={`input-ingredient-protein-${idx}`}
                        placeholder="Pro"
                        type="number"
                        value={ing.protein}
                        onChange={(e) => {
                          const newIngs = [...ingredients];
                          newIngs[idx].protein = e.target.value;
                          setIngredients(newIngs);
                        }}
                      />
                    </div>
                  ))}
                </ScrollArea>
              </div>

              <div>
                <Label className="flex justify-between items-center mb-2">
                  Instructions
                  <Button size="sm" variant="outline" onClick={addInstruction} data-testid="button-add-instruction">
                    <Plus className="w-4 h-4" />
                  </Button>
                </Label>
                <ScrollArea className="h-48">
                  {instructions.map((inst, idx) => (
                    <div key={idx} className="mb-2">
                      <Textarea
                        data-testid={`input-instruction-${idx}`}
                        placeholder={`Step ${idx + 1}`}
                        value={inst.instruction}
                        onChange={(e) => {
                          const newInsts = [...instructions];
                          newInsts[idx].instruction = e.target.value;
                          setInstructions(newInsts);
                        }}
                      />
                    </div>
                  ))}
                </ScrollArea>
              </div>

              <Button 
                onClick={handleCreateRecipe} 
                disabled={createRecipeMutation.isPending}
                className="w-full"
                data-testid="button-submit-recipe"
              >
                {createRecipeMutation.isPending ? "Creating..." : "Create Recipe"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="my-recipes" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="my-recipes" data-testid="tab-my-recipes">My Recipes</TabsTrigger>
          <TabsTrigger value="community" data-testid="tab-community">Community</TabsTrigger>
        </TabsList>

        <TabsContent value="my-recipes" className="space-y-4">
          {recipesError ? (
            <Card>
              <CardContent className="py-8 text-center">
                <XCircle className="w-12 h-12 mx-auto mb-4 text-destructive opacity-50" />
                <p className="text-destructive font-semibold mb-2">Failed to load recipes</p>
                <p className="text-sm text-muted-foreground mb-4">{recipesError.message || 'Please try refreshing the page'}</p>
                <Button onClick={() => window.location.reload()} variant="outline">
                  Refresh Page
                </Button>
              </CardContent>
            </Card>
          ) : isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading recipes...</div>
          ) : recipes.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <ChefHat className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No recipes yet. Create your first recipe!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recipes.map((recipe) => (
                <Card key={recipe.id} className="hover-elevate" data-testid={`card-recipe-${recipe.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{recipe.title}</CardTitle>
                      {getStatusBadge(recipe.verificationStatus || 'pending')}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">{recipe.description}</p>
                    <div className="flex gap-2 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      {recipe.servings} servings
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Calories: {recipe.totalCalories || 0}</div>
                      <div>Protein: {recipe.totalProtein || 0}g</div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedRecipe(recipe)}
                        data-testid={`button-view-${recipe.id}`}
                      >
                        View
                      </Button>
                      {recipe.verificationStatus === 'pending' && (
                        <Button
                          size="sm"
                          onClick={() => verifyRecipeMutation.mutate({
                            recipeId: recipe.id,
                            status: 'verified',
                            totalCalories: recipe.totalCalories,
                            totalProtein: recipe.totalProtein,
                            totalCarbs: recipe.totalCarbs,
                            totalFat: recipe.totalFat
                          })}
                          data-testid={`button-verify-${recipe.id}`}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Verify
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteRecipeMutation.mutate(recipe.id)}
                        data-testid={`button-delete-${recipe.id}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="community" className="space-y-4">
          {safeCommunityRecipes.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <Share2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No community recipes yet. Be the first to share!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {safeCommunityRecipes.map((recipe) => (
                <Card key={recipe.id} className="hover-elevate" data-testid={`card-community-recipe-${recipe.id}`}>
                  <CardHeader>
                    <CardTitle className="text-lg">{recipe.title}</CardTitle>
                    <Badge variant="outline" className="w-fit">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2">{recipe.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                      <div>Calories: {recipe.totalCalories || 0}</div>
                      <div>Protein: {recipe.totalProtein || 0}g</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
