import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChefHat, Plus, X, Share2, CheckCircle2, XCircle, Clock, Users, AlertTriangle, Info, Search } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState, useMemo } from "react";
import type { Recipe } from "@shared/schema";

export default function RecipeBuilder() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(null);
  const [isNutritionSearchOpen, setIsNutritionSearchOpen] = useState(false);
  const [searchingIngredientIndex, setSearchingIngredientIndex] = useState<number | null>(null);
  const [nutritionSearchQuery, setNutritionSearchQuery] = useState("");
  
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
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  
  // Nutrition search query
  const { data: nutritionSearchResults, isLoading: isSearchingNutrition, error: nutritionSearchError } = useQuery<any[]>({
    queryKey: [`/api/nutrition/search?query=${encodeURIComponent(nutritionSearchQuery)}`],
    enabled: nutritionSearchQuery.length > 0,
    retry: false
  });
  
  // Real-time macro validation
  const macroValidation = useMemo(() => {
    const totalCalories = ingredients.reduce((sum, ing) => sum + (parseInt(ing.calories as string) || 0), 0);
    const totalProtein = ingredients.reduce((sum, ing) => sum + (parseInt(ing.protein as string) || 0), 0);
    const totalCarbs = ingredients.reduce((sum, ing) => sum + (parseInt(ing.carbs as string) || 0), 0);
    const totalFat = ingredients.reduce((sum, ing) => sum + (parseInt(ing.fat as string) || 0), 0);
    
    const expectedCalories = (totalProtein * 4) + (totalCarbs * 4) + (totalFat * 9);
    const calorieDiff = Math.abs(totalCalories - expectedCalories);
    const calorieError = calorieDiff / Math.max(expectedCalories, 1);
    
    const hasIngredients = ingredients.some(ing => ing.name);
    const hasMacros = totalProtein > 0 || totalCarbs > 0 || totalFat > 0;
    
    const warnings = [];
    
    if (hasIngredients && !hasMacros) {
      warnings.push({
        type: 'error',
        message: 'Add nutritional information for ingredients to avoid rejection'
      });
    }
    
    if (hasMacros && calorieError > 0.15) {
      warnings.push({
        type: 'warning',
        message: `Calorie mismatch: Got ${totalCalories}cal, expected ~${Math.round(expectedCalories)}cal from macros. AI may reject this recipe.`
      });
    }
    
    if (totalCalories > 0 && totalProtein === 0 && totalCarbs === 0 && totalFat === 0) {
      warnings.push({
        type: 'error',
        message: 'Calories without protein/carbs/fat is invalid'
      });
    }
    
    return {
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
      expectedCalories: Math.round(expectedCalories),
      warnings,
      isValid: warnings.filter(w => w.type === 'error').length === 0
    };
  }, [ingredients]);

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

  const updateRecipeMutation = useMutation({
    mutationFn: async ({ recipeId, data }: any) =>
      apiRequest("PUT", `/api/users/${user?.id}/recipes/${recipeId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "recipes"] });
      toast({ title: "Recipe updated successfully!" });
      setIsCreateDialogOpen(false);
      setEditingRecipeId(null);
      resetForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to update recipe", 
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
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "recipes"] });
      
      if (data.verificationStatus === 'rejected') {
        setRejectionReason(data.verificationNotes || 'Recipe rejected by AI verification');
        toast({ 
          title: "Recipe Rejected", 
          description: "AI found issues with the macro calculations. Check rejection reason below.",
          variant: "destructive" 
        });
      } else {
        toast({ title: "Recipe verified successfully!" });
      }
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
    setEditingRecipeId(null);
  };

  const loadRecipeForEdit = async (recipe: any) => {
    setEditingRecipeId(recipe.id);
    setNewRecipe({
      title: recipe.title || "",
      description: recipe.description || "",
      servings: recipe.servings || 1,
      prepTime: recipe.prepTime || 0,
      cookTime: recipe.cookTime || 0,
      difficulty: recipe.difficulty || "easy",
      cuisine: recipe.cuisine || "",
      dietaryTags: recipe.dietaryTags || [],
      isPublic: recipe.isPublic || false
    });
    
    // Load ingredients
    const ingredientsData = recipe.ingredients || [];
    if (ingredientsData.length > 0) {
      setIngredients(ingredientsData.map((ing: any) => ({
        name: ing.name || "",
        amount: ing.amount || "",
        unit: ing.unit || "",
        calories: String(ing.calories || ""),
        protein: String(ing.protein || ""),
        carbs: String(ing.carbs || ""),
        fat: String(ing.fat || "")
      })));
    }
    
    // Load instructions
    const instructionsData = recipe.instructions || [];
    if (instructionsData.length > 0) {
      setInstructions(instructionsData.map((inst: any, idx: number) => ({
        stepNumber: idx + 1,
        instruction: inst.instruction || ""
      })));
    }
    
    setIsCreateDialogOpen(true);
  };

  const handleViewRecipe = (recipe: any) => {
    setSelectedRecipe(recipe);
    setIsViewDialogOpen(true);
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

    const recipeData = {
      ...newRecipe,
      servings: Number(newRecipe.servings),
      prepTime: Number(newRecipe.prepTime),
      cookTime: Number(newRecipe.cookTime),
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
      ingredients: filteredIngredients,
      instructions: filteredInstructions,
      verificationStatus: 'pending'
    };

    if (editingRecipeId) {
      updateRecipeMutation.mutate({ recipeId: editingRecipeId, data: recipeData });
    } else {
      createRecipeMutation.mutate(recipeData);
    }
  };

  const addIngredient = () => {
    setIngredients([...ingredients, { name: "", amount: "", unit: "", calories: "", protein: "", carbs: "", fat: "" }]);
  };

  const addInstruction = () => {
    setInstructions([...instructions, { stepNumber: instructions.length + 1, instruction: "" }]);
  };

  const openNutritionSearch = (index: number) => {
    const ingredient = ingredients[index];
    setSearchingIngredientIndex(index);
    setNutritionSearchQuery(ingredient.name || "");
    setIsNutritionSearchOpen(true);
  };

  const selectNutritionData = async (food: any) => {
    if (searchingIngredientIndex === null) return;

    try {
      const foodDetail = await fetch(`/api/nutrition/food/${food.food_id}`).then(res => res.json());
      
      if (foodDetail.servings && foodDetail.servings.serving) {
        const serving = Array.isArray(foodDetail.servings.serving) 
          ? foodDetail.servings.serving[0] 
          : foodDetail.servings.serving;
        
        const updatedIngredients = [...ingredients];
        const ingredient = updatedIngredients[searchingIngredientIndex];
        
        // Auto-populate macros from first serving
        ingredient.calories = Math.round(parseFloat(serving.calories) || 0).toString();
        ingredient.protein = Math.round(parseFloat(serving.protein || 0)).toString();
        ingredient.carbs = Math.round(parseFloat(serving.carbohydrate || 0)).toString();
        ingredient.fat = Math.round(parseFloat(serving.fat || 0)).toString();
        
        // Set amount and unit if not already set
        if (!ingredient.amount && serving.metric_serving_amount) {
          ingredient.amount = serving.metric_serving_amount;
        }
        if (!ingredient.unit && serving.metric_serving_unit) {
          ingredient.unit = serving.metric_serving_unit;
        }
        
        setIngredients(updatedIngredients);
        setIsNutritionSearchOpen(false);
        
        toast({
          title: "Nutrition data added",
          description: `Macros for ${food.food_name} have been populated`
        });
      }
    } catch (error) {
      console.error("Error fetching food details:", error);
      toast({
        title: "Error",
        description: "Failed to fetch nutrition data",
        variant: "destructive"
      });
    }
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
              <DialogTitle>{editingRecipeId ? "Edit Recipe" : "Create New Recipe"}</DialogTitle>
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
                <ScrollArea className="h-64">
                  {ingredients.map((ing, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <div className="grid grid-cols-8 gap-2 flex-1">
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
                        <Input
                          data-testid={`input-ingredient-carbs-${idx}`}
                          placeholder="Carbs"
                          type="number"
                          value={ing.carbs}
                          onChange={(e) => {
                            const newIngs = [...ingredients];
                            newIngs[idx].carbs = e.target.value;
                            setIngredients(newIngs);
                          }}
                        />
                        <Input
                          data-testid={`input-ingredient-fat-${idx}`}
                          placeholder="Fat"
                          type="number"
                          value={ing.fat}
                          onChange={(e) => {
                            const newIngs = [...ingredients];
                            newIngs[idx].fat = e.target.value;
                            setIngredients(newIngs);
                          }}
                        />
                      </div>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => openNutritionSearch(idx)}
                        data-testid={`button-search-nutrition-${idx}`}
                        type="button"
                      >
                        <Search className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          const newIngs = ingredients.filter((_, i) => i !== idx);
                          setIngredients(newIngs);
                        }}
                        data-testid={`button-remove-ingredient-${idx}`}
                        type="button"
                      >
                        <X className="w-4 h-4" />
                      </Button>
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

              {/* Macro Validation Summary */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Macro Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>Total Calories: <strong>{macroValidation.totalCalories}</strong></div>
                    <div>Expected: <strong>{macroValidation.expectedCalories}</strong></div>
                    <div>Protein: <strong>{macroValidation.totalProtein}g</strong></div>
                    <div>Carbs: <strong>{macroValidation.totalCarbs}g</strong></div>
                    <div>Fat: <strong>{macroValidation.totalFat}g</strong></div>
                  </div>
                  
                  {macroValidation.warnings.length > 0 && (
                    <div className="space-y-2 mt-3">
                      {macroValidation.warnings.map((warning, idx) => (
                        <Alert key={idx} variant={warning.type === 'error' ? 'destructive' : 'default'}>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>{warning.message}</AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Button 
                onClick={handleCreateRecipe} 
                disabled={createRecipeMutation.isPending || updateRecipeMutation.isPending || !macroValidation.isValid}
                className="w-full"
                data-testid="button-submit-recipe"
              >
                {editingRecipeId 
                  ? (updateRecipeMutation.isPending ? "Updating..." : "Update Recipe")
                  : (createRecipeMutation.isPending ? "Creating..." : "Create Recipe")
                }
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
          {rejectionReason && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>AI Rejection Reason:</strong> {rejectionReason}
              </AlertDescription>
            </Alert>
          )}
          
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
                    
                    {recipe.verificationStatus === 'rejected' && recipe.verificationNotes && (
                      <Alert variant="destructive" className="text-xs">
                        <AlertTriangle className="h-3 w-3" />
                        <AlertDescription className="text-xs">
                          {recipe.verificationNotes}
                        </AlertDescription>
                      </Alert>
                    )}
                    
                    <div className="flex gap-2 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      {recipe.servings} servings
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Calories: {recipe.totalCalories || 0}</div>
                      <div>Protein: {recipe.totalProtein || 0}g</div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewRecipe(recipe)}
                        data-testid={`button-view-${recipe.id}`}
                      >
                        View
                      </Button>
                      {recipe.verificationStatus === 'rejected' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => loadRecipeForEdit(recipe)}
                          data-testid={`button-edit-${recipe.id}`}
                        >
                          Edit
                        </Button>
                      )}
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
                      {recipe.verificationStatus === 'rejected' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => verifyRecipeMutation.mutate({
                            recipeId: recipe.id,
                            status: 'verified',
                            totalCalories: recipe.totalCalories,
                            totalProtein: recipe.totalProtein,
                            totalCarbs: recipe.totalCarbs,
                            totalFat: recipe.totalFat
                          })}
                          data-testid={`button-retry-verify-${recipe.id}`}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Retry Verify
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

      {/* View Recipe Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedRecipe?.title}</span>
              {selectedRecipe && getStatusBadge(selectedRecipe.verificationStatus || 'pending')}
            </DialogTitle>
          </DialogHeader>
          {selectedRecipe && (
            <div className="space-y-4">
              <div>
                <p className="text-muted-foreground">{selectedRecipe.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Servings:</span>
                  <p className="font-semibold">{selectedRecipe.servings}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Prep Time:</span>
                  <p className="font-semibold">{selectedRecipe.prepTime} min</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Cook Time:</span>
                  <p className="font-semibold">{selectedRecipe.cookTime} min</p>
                </div>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Nutrition Facts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between">
                      <span>Calories:</span>
                      <span className="font-semibold">{selectedRecipe.totalCalories || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Protein:</span>
                      <span className="font-semibold">{selectedRecipe.totalProtein || 0}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Carbs:</span>
                      <span className="font-semibold">{selectedRecipe.totalCarbs || 0}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fat:</span>
                      <span className="font-semibold">{selectedRecipe.totalFat || 0}g</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Ingredients</h3>
                  <ul className="space-y-1 text-sm">
                    {selectedRecipe.ingredients.map((ing: any, idx: number) => (
                      <li key={idx} className="flex justify-between">
                        <span>• {ing.amount} {ing.unit} {ing.name}</span>
                        <span className="text-muted-foreground text-xs">
                          {ing.calories}cal | P:{ing.protein}g C:{ing.carbs}g F:{ing.fat}g
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedRecipe.instructions && selectedRecipe.instructions.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Instructions</h3>
                  <ol className="space-y-2 text-sm">
                    {selectedRecipe.instructions.map((inst: any, idx: number) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-semibold text-primary">{idx + 1}.</span>
                        <span>{inst.instruction}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {selectedRecipe.verificationStatus === 'rejected' && selectedRecipe.verificationNotes && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Rejection Reason:</strong> {selectedRecipe.verificationNotes}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Nutrition Search Dialog */}
      <Dialog open={isNutritionSearchOpen} onOpenChange={(open) => {
        setIsNutritionSearchOpen(open);
        if (!open) {
          setNutritionSearchQuery("");
          setSearchingIngredientIndex(null);
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Search Nutrition Database</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Input
                placeholder="Search for ingredient..."
                value={nutritionSearchQuery}
                onChange={(e) => setNutritionSearchQuery(e.target.value)}
                data-testid="input-nutrition-search"
                autoFocus
              />
              <p className="text-xs text-muted-foreground mt-1">
                Search for foods to automatically populate nutrition data
              </p>
            </div>

            {isSearchingNutrition ? (
              <div className="text-center py-8 text-muted-foreground">
                Searching nutrition database...
              </div>
            ) : nutritionSearchError ? (
              <div className="text-center py-8 space-y-2">
                <p className="text-muted-foreground">
                  Nutrition database is currently unavailable
                </p>
                <p className="text-xs text-muted-foreground">
                  Please enter nutrition data manually for each ingredient
                </p>
              </div>
            ) : nutritionSearchResults && nutritionSearchResults.length > 0 ? (
              <ScrollArea className="h-96">
                <div className="space-y-2">
                  {nutritionSearchResults.map((food: any) => (
                    <Card 
                      key={food.food_id} 
                      className="hover-elevate cursor-pointer"
                      onClick={() => selectNutritionData(food)}
                      data-testid={`nutrition-result-${food.food_id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-semibold">{food.food_name}</p>
                            {food.brand_name && (
                              <p className="text-xs text-muted-foreground">{food.brand_name}</p>
                            )}
                            {food.food_description && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {food.food_description.substring(0, 100)}...
                              </p>
                            )}
                          </div>
                          <Button size="sm" variant="outline">
                            Select
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            ) : nutritionSearchQuery.length > 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No foods found. Try a different search term.
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Type an ingredient name to search
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
