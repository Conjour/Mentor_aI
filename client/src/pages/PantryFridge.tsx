import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit, Package, Refrigerator, ShoppingCart, ChefHat, Calendar } from "lucide-react";
import type { PantryItem, FridgeItem, GroceryListItem } from "@shared/schema";
import AIPantryScanner from "@/components/AIPantryScanner";

interface SpoonacularRecipe {
  id: number;
  title: string;
  image: string;
  usedIngredients: Array<{ name: string; amount: number; unit: string }>;
  missedIngredients: Array<{ name: string; amount: number; unit: string }>;
  unusedIngredients: Array<{ name: string }>;
}

export default function PantryFridge() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("pantry");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [newItem, setNewItem] = useState({
    name: "",
    quantity: 1,
    unit: "",
    category: "",
    expiryDate: "",
    notes: "",
  });

  const [searchRecipes, setSearchRecipes] = useState(false);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);

  // Fetch pantry items
  const { data: pantryItems = [], isLoading: pantryLoading } = useQuery<PantryItem[]>({
    queryKey: [`/api/users/${user?.id}/pantry-items`],
    enabled: !!user?.id,
  });

  // Fetch fridge items
  const { data: fridgeItems = [], isLoading: fridgeLoading } = useQuery<FridgeItem[]>({
    queryKey: [`/api/users/${user?.id}/fridge-items`],
    enabled: !!user?.id,
  });

  // Fetch grocery list
  const { data: groceryItems = [], isLoading: groceryLoading } = useQuery<GroceryListItem[]>({
    queryKey: [`/api/users/${user?.id}/grocery-items`],
    enabled: !!user?.id,
  });

  // Search recipes
  const { data: recipes = [], isLoading: recipesLoading } = useQuery<SpoonacularRecipe[]>({
    queryKey: [`/api/users/${user?.id}/recipes/search?ingredients=${selectedIngredients.join(",")}`],
    enabled: searchRecipes && selectedIngredients.length > 0,
  });

  // Create mutations
  const createPantryMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", `/api/users/${user?.id}/pantry-items`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/pantry-items`] });
      toast({ title: "Pantry item added" });
      resetForm();
    },
  });

  const createFridgeMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", `/api/users/${user?.id}/fridge-items`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/fridge-items`] });
      toast({ title: "Fridge item added" });
      resetForm();
    },
  });

  const createGroceryMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", `/api/users/${user?.id}/grocery-items`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/grocery-items`] });
      toast({ title: "Grocery item added" });
      resetForm();
    },
  });

  const updateGroceryMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PUT", `/api/users/${user?.id}/grocery-items/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/grocery-items`] });
    },
  });

  const deletePantryMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/users/${user?.id}/pantry-items/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/pantry-items`] });
      toast({ title: "Pantry item deleted" });
    },
  });

  const deleteFridgeMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/users/${user?.id}/fridge-items/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/fridge-items`] });
      toast({ title: "Fridge item deleted" });
    },
  });

  const deleteGroceryMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/users/${user?.id}/grocery-items/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/grocery-items`] });
      toast({ title: "Grocery item deleted" });
    },
  });

  const handleAddItem = () => {
    if (!newItem.name.trim()) {
      toast({ title: "Please enter an item name", variant: "destructive" });
      return;
    }

    if (activeTab === "pantry") {
      createPantryMutation.mutate(newItem);
    } else if (activeTab === "fridge") {
      createFridgeMutation.mutate(newItem);
    } else if (activeTab === "grocery") {
      createGroceryMutation.mutate({ ...newItem, checked: false });
    }
  };

  const resetForm = () => {
    setNewItem({ name: "", quantity: 1, unit: "", category: "", expiryDate: "", notes: "" });
    setIsDialogOpen(false);
    setEditingItem(null);
  };

  const handleFindRecipes = () => {
    const allIngredients = [
      ...pantryItems.map(i => i.name),
      ...fridgeItems.map(i => i.name),
    ];
    setSelectedIngredients(allIngredients);
    setSearchRecipes(true);
    setActiveTab("recipes");
  };

  const toggleGroceryCheck = (item: GroceryListItem) => {
    updateGroceryMutation.mutate({
      id: item.id,
      data: { checked: !item.checked },
    });
  };

  const addRecipeToPlanner = async (recipe: SpoonacularRecipe) => {
    const today = new Date().toISOString().split('T')[0];
    try {
      await apiRequest("POST", `/api/users/${user?.id}/tasks`, {
        title: `Cook: ${recipe.title}`,
        priority: "medium",
        timeBlock: "",
        date: today,
      });
      toast({ title: "Recipe added to daily planner" });
    } catch (error) {
      toast({ title: "Failed to add to planner", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-serif font-bold">Pantry & Fridge</h1>
        <Button onClick={handleFindRecipes} data-testid="button-find-recipes">
          <ChefHat className="h-4 w-4 mr-2" />
          Find Recipes
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pantry" data-testid="tab-pantry">
            <Package className="h-4 w-4 mr-2" />
            Pantry
          </TabsTrigger>
          <TabsTrigger value="fridge" data-testid="tab-fridge">
            <Refrigerator className="h-4 w-4 mr-2" />
            Fridge
          </TabsTrigger>
          <TabsTrigger value="grocery" data-testid="tab-grocery">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Grocery List
          </TabsTrigger>
          <TabsTrigger value="recipes" data-testid="tab-recipes">
            <ChefHat className="h-4 w-4 mr-2" />
            Recipes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pantry" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-muted-foreground">Manage your pantry staples and dry goods</p>
            <div className="flex gap-2">
              <AIPantryScanner 
                userId={user?.id || ''} 
                targetType="pantry"
                onItemsAdded={() => {
                  queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/pantry-items`] });
                }}
              />
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-pantry">
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
          </div>

          {pantryLoading ? (
            <Card className="p-6"><p className="text-muted-foreground text-center">Loading...</p></Card>
          ) : pantryItems.length === 0 ? (
            <Card className="p-6"><p className="text-muted-foreground text-center">No pantry items yet</p></Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {pantryItems.map((item) => (
                <Card key={item.id} className="p-4" data-testid={`card-pantry-${item.id}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} {item.unit}
                      </p>
                      {item.category && (
                        <Badge variant="outline" className="mt-2">{item.category}</Badge>
                      )}
                      {item.expiryDate && (
                        <p className="text-xs text-muted-foreground mt-1">Expires: {item.expiryDate}</p>
                      )}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deletePantryMutation.mutate(item.id)}
                      data-testid={`button-delete-pantry-${item.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="fridge" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-muted-foreground">Track perishables and refrigerated items</p>
            <div className="flex gap-2">
              <AIPantryScanner 
                userId={user?.id || ''} 
                targetType="fridge"
                onItemsAdded={() => {
                  queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/fridge-items`] });
                }}
              />
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-fridge">
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
          </div>

          {fridgeLoading ? (
            <Card className="p-6"><p className="text-muted-foreground text-center">Loading...</p></Card>
          ) : fridgeItems.length === 0 ? (
            <Card className="p-6"><p className="text-muted-foreground text-center">No fridge items yet</p></Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {fridgeItems.map((item) => (
                <Card key={item.id} className="p-4" data-testid={`card-fridge-${item.id}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} {item.unit}
                      </p>
                      {item.category && (
                        <Badge variant="outline" className="mt-2">{item.category}</Badge>
                      )}
                      {item.expiryDate && (
                        <p className="text-xs text-muted-foreground mt-1">Expires: {item.expiryDate}</p>
                      )}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteFridgeMutation.mutate(item.id)}
                      data-testid={`button-delete-fridge-${item.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="grocery" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-muted-foreground">Shopping list for your next grocery trip</p>
            <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-grocery">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          {groceryLoading ? (
            <Card className="p-6"><p className="text-muted-foreground text-center">Loading...</p></Card>
          ) : groceryItems.length === 0 ? (
            <Card className="p-6"><p className="text-muted-foreground text-center">No grocery items yet</p></Card>
          ) : (
            <div className="space-y-2">
              {groceryItems.map((item) => (
                <Card key={item.id} className="p-4" data-testid={`card-grocery-${item.id}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={item.checked || false}
                      onChange={() => toggleGroceryCheck(item)}
                      className="h-5 w-5 cursor-pointer"
                      data-testid={`checkbox-grocery-${item.id}`}
                    />
                    <div className={`flex-1 ${item.checked ? 'line-through opacity-50' : ''}`}>
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} {item.unit}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteGroceryMutation.mutate(item.id)}
                      data-testid={`button-delete-grocery-${item.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="recipes" className="space-y-4">
          <p className="text-muted-foreground">
            Recipes based on your available ingredients
          </p>

          {!searchRecipes || selectedIngredients.length === 0 ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">
                Click "Find Recipes" to search for recipes based on your pantry and fridge items
              </p>
            </Card>
          ) : recipesLoading ? (
            <Card className="p-6"><p className="text-muted-foreground text-center">Searching recipes...</p></Card>
          ) : recipes.length === 0 ? (
            <Card className="p-6"><p className="text-muted-foreground text-center">No recipes found</p></Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {recipes.map((recipe) => (
                <Card key={recipe.id} className="p-4" data-testid={`card-recipe-${recipe.id}`}>
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="w-full h-48 object-cover rounded-md mb-3"
                  />
                  <h3 className="font-semibold text-lg mb-2">{recipe.title}</h3>
                  
                  <div className="space-y-2 mb-3">
                    <div>
                      <p className="text-sm font-medium text-green-600">
                        Have: {recipe.usedIngredients.length} ingredients
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {recipe.usedIngredients.map(i => i.name).join(", ")}
                      </p>
                    </div>
                    {recipe.missedIngredients.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-orange-600">
                          Need: {recipe.missedIngredients.length} ingredients
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {recipe.missedIngredients.map(i => i.name).join(", ")}
                        </p>
                      </div>
                    )}
                  </div>

                  <Button
                    className="w-full"
                    onClick={() => addRecipeToPlanner(recipe)}
                    data-testid={`button-add-recipe-${recipe.id}`}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Add to Daily Planner
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent data-testid="dialog-add-item">
          <DialogHeader>
            <DialogTitle>
              Add {activeTab === "pantry" ? "Pantry" : activeTab === "fridge" ? "Fridge" : "Grocery"} Item
            </DialogTitle>
            <DialogDescription>
              Add a new item to your {activeTab === "pantry" ? "pantry" : activeTab === "fridge" ? "fridge" : "grocery list"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Item Name</Label>
              <Input
                id="name"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                placeholder="e.g., Rice, Milk, Eggs"
                data-testid="input-item-name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
                  data-testid="input-item-quantity"
                />
              </div>
              <div>
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  value={newItem.unit}
                  onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                  placeholder="lbs, oz, pieces"
                  data-testid="input-item-unit"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="category">Category (optional)</Label>
              <Input
                id="category"
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                placeholder="Grains, Dairy, Produce"
                data-testid="input-item-category"
              />
            </div>

            {activeTab !== "grocery" && (
              <div>
                <Label htmlFor="expiry">Expiry Date (optional)</Label>
                <Input
                  id="expiry"
                  type="date"
                  value={newItem.expiryDate}
                  onChange={(e) => setNewItem({ ...newItem, expiryDate: e.target.value })}
                  data-testid="input-item-expiry"
                />
              </div>
            )}

            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input
                id="notes"
                value={newItem.notes}
                onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                placeholder="Additional details"
                data-testid="input-item-notes"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={resetForm} data-testid="button-cancel">
                Cancel
              </Button>
              <Button onClick={handleAddItem} data-testid="button-save-item">
                Add Item
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
