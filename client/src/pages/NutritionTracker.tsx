import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Loader2, Search, Plus, X, Utensils, ScanBarcode, Apple, Flame, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Html5Qrcode } from "html5-qrcode";
import type { FoodLog } from "@shared/schema";
import { useTemplateNavigation } from "@/lib/template-service";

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
  servings: {
    serving: Array<{
      serving_id: string;
      serving_description: string;
      calories: string;
      carbohydrate?: string;
      protein?: string;
      fat?: string;
      saturated_fat?: string;
      fiber?: string;
      sugar?: string;
      sodium?: string;
    }>;
  };
}

export default function NutritionTracker() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { getPendingTemplate, clearPendingTemplate } = useTemplateNavigation();
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(null);
  const [templateFoodData, setTemplateFoodData] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<FoodSearchResult[]>([]);
  const [selectedFood, setSelectedFood] = useState<FoodDetail | null>(null);
  const [selectedServing, setSelectedServing] = useState<any>(null);
  const [numberOfServings, setNumberOfServings] = useState(1);
  const [mealType, setMealType] = useState<string>("breakfast");
  const [isSearching, setIsSearching] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const videoRef = useRef<HTMLDivElement>(null);

  const { data: foodLogs = [], isLoading } = useQuery<FoodLog[]>({
    queryKey: ['/api/users', user?.id, 'food-logs', selectedDate],
    queryFn: () => fetch(`/api/users/${user?.id}/food-logs?date=${selectedDate}`).then(r => r.json()),
    enabled: !!user,
  });

  const { data: healthMetrics } = useQuery({
    queryKey: ['/api/users', user?.id, 'health-metrics'],
    enabled: !!user,
  });

  const searchMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await fetch(`/api/fatsecret/search?q=${encodeURIComponent(query)}&limit=20`);
      if (!response.ok) throw new Error('Search failed');
      return response.json();
    },
    onSuccess: (data) => {
      setSearchResults(data);
    },
    onError: () => {
      toast({
        title: "Search failed",
        description: "Could not search foods. Please try again.",
        variant: "destructive",
      });
    },
  });

  const foodDetailMutation = useMutation({
    mutationFn: async (foodId: string) => {
      const response = await fetch(`/api/fatsecret/food/${foodId}`);
      if (!response.ok) throw new Error('Failed to get food details');
      return response.json();
    },
    onSuccess: (data: FoodDetail) => {
      setSelectedFood(data);
      if (data.servings?.serving && data.servings.serving.length > 0) {
        setSelectedServing(data.servings.serving[0]);
      }
    },
  });

  const addFoodMutation = useMutation({
    mutationFn: async (foodData: any) => {
      return apiRequest('POST', `/api/users/${user?.id}/food-logs`, foodData);
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'food-logs'] });
      
      // If a template was applied, increment its usage count AFTER successful save
      if (appliedTemplateId) {
        try {
          await apiRequest('POST', `/api/templates/${appliedTemplateId}/use`, {});
          queryClient.invalidateQueries({ queryKey: [`/api/templates`] });
        } catch (error) {
          console.error('Failed to update template usage:', error);
        }
        setAppliedTemplateId(null); // Clear after successful save
        setTemplateFoodData(null); // Clear template food data
      }
      
      setShowAddDialog(false);
      setSelectedFood(null);
      setSearchResults([]);
      setSearchQuery("");
      toast({
        title: "Food logged",
        description: "Successfully added to your food diary",
      });
    },
  });

  const deleteFoodMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/users/${user?.id}/food-logs/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'food-logs'] });
      toast({
        title: "Food removed",
        description: "Successfully removed from your food diary",
      });
    },
  });

  const barcodeMutation = useMutation({
    mutationFn: async (barcode: string) => {
      const response = await fetch(`/api/fatsecret/barcode/${barcode}`);
      if (!response.ok) throw new Error('Barcode not found');
      return response.json();
    },
    onSuccess: (data: FoodDetail) => {
      stopScanner();
      setShowBarcodeScanner(false);
      setSelectedFood(data);
      if (data.servings?.serving && data.servings.serving.length > 0) {
        setSelectedServing(data.servings.serving[0]);
      }
      toast({
        title: "Food found!",
        description: `Found ${data.food_name}`,
      });
    },
    onError: () => {
      toast({
        title: "Not found",
        description: "No food found for this barcode",
        variant: "destructive",
      });
    },
  });

  const startScanner = async () => {
    if (!videoRef.current) return;
    
    try {
      setIsScanning(true);
      const scanner = new Html5Qrcode("barcode-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 300, height: 150 },
          formatsToSupport: [
            0,  // QR_CODE
            8,  // EAN_13 (most common grocery barcode)
            9,  // EAN_8
            13, // UPC_A
            14, // UPC_E
            7,  // CODE_128
            6,  // CODE_39
          ],
          aspectRatio: 2.0,
        },
        (decodedText) => {
          console.log("Barcode scanned:", decodedText);
          toast({
            title: "Barcode detected!",
            description: `Scanning: ${decodedText}`,
          });
          barcodeMutation.mutate(decodedText);
        },
        (errorMessage) => {
          // Silently ignore continuous scanning errors
        }
      );
    } catch (error) {
      console.error("Scanner error:", error);
      setIsScanning(false);
      toast({
        title: "Camera error",
        description: "Could not access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
        setIsScanning(false);
      } catch (error) {
        console.error("Error stopping scanner:", error);
      }
    }
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  // Check for pending template on mount
  useEffect(() => {
    const pendingTemplate = getPendingTemplate();
    if (pendingTemplate && pendingTemplate.category === 'meal_plan') {
      // Template content should be meal/food data
      const content = pendingTemplate.content;
      
      // Open the add dialog
      setShowAddDialog(true);
      
      // Parse template content (can be JSON object or plain text)
      if (content && typeof content === 'object') {
        // Structured meal data
        setTemplateFoodData({
          name: content.name || '',
          calories: content.calories || 0,
          protein: content.protein || 0,
          carbs: content.carbs || 0,
          fat: content.fat || 0,
          mealType: content.mealType || 'breakfast',
          servingSize: content.servingSize || '1 serving',
        });
        
        if (content.mealType) {
          setMealType(content.mealType);
        }
        
        setAppliedTemplateId(pendingTemplate.id);
        clearPendingTemplate();
        
        toast({
          title: "Template Applied",
          description: `Loaded "${pendingTemplate.name}" meal template`,
        });
      } else if (typeof content === 'string') {
        // Plain text template - just use as food name
        setTemplateFoodData({
          name: content,
        });
        
        setAppliedTemplateId(pendingTemplate.id);
        clearPendingTemplate();
        
        toast({
          title: "Template Applied",
          description: `Loaded "${pendingTemplate.name}" template`,
        });
      }
    }
  }, []); // Run only on mount

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    await searchMutation.mutateAsync(searchQuery);
    setIsSearching(false);
  };

  const handleFoodSelect = async (foodId: string) => {
    await foodDetailMutation.mutateAsync(foodId);
  };

  const handleAddFood = () => {
    // If we have template food data, use that instead of selected food
    if (templateFoodData) {
      const foodData = {
        userId: user?.id,
        name: templateFoodData.name,
        brandName: null,
        servingSize: templateFoodData.servingSize || '1 serving',
        servingDescription: templateFoodData.servingSize || '1 serving',
        calories: templateFoodData.calories || 0,
        protein: templateFoodData.protein || null,
        carbs: templateFoodData.carbs || null,
        fat: templateFoodData.fat || null,
        saturatedFat: null,
        fiber: null,
        sugar: null,
        sodium: null,
        fatSecretId: null,
        mealType: templateFoodData.mealType || mealType,
        numberOfServings: 1,
        date: selectedDate,
      };
      
      addFoodMutation.mutate(foodData);
      return;
    }
    
    // Otherwise use normal food search flow
    if (!selectedServing || !selectedFood) return;

    const multiplier = numberOfServings;
    const foodData = {
      userId: user?.id,
      name: selectedFood.food_name,
      brandName: selectedFood.brand_name || null,
      servingSize: selectedServing.serving_description,
      servingDescription: selectedServing.serving_description,
      calories: Math.round(parseFloat(selectedServing.calories) * multiplier),
      protein: selectedServing.protein ? parseFloat(selectedServing.protein) * multiplier : null,
      carbs: selectedServing.carbohydrate ? parseFloat(selectedServing.carbohydrate) * multiplier : null,
      fat: selectedServing.fat ? parseFloat(selectedServing.fat) * multiplier : null,
      saturatedFat: selectedServing.saturated_fat ? parseFloat(selectedServing.saturated_fat) * multiplier : null,
      fiber: selectedServing.fiber ? parseFloat(selectedServing.fiber) * multiplier : null,
      sugar: selectedServing.sugar ? parseFloat(selectedServing.sugar) * multiplier : null,
      sodium: selectedServing.sodium ? parseFloat(selectedServing.sodium) * multiplier : null,
      fatSecretId: selectedFood.food_id,
      mealType,
      numberOfServings: multiplier,
      date: selectedDate,
    };

    addFoodMutation.mutate(foodData);
  };

  const totalCalories = foodLogs.reduce((sum, log) => sum + log.calories, 0);
  const totalProtein = foodLogs.reduce((sum, log) => sum + (log.protein || 0), 0);
  const totalCarbs = foodLogs.reduce((sum, log) => sum + (log.carbs || 0), 0);
  const totalFat = foodLogs.reduce((sum, log) => sum + (log.fat || 0), 0);

  const calorieGoal = healthMetrics?.dailyCalorieGoal || 2000;
  const proteinGoal = healthMetrics?.proteinTarget || 150;
  const calorieProgress = (totalCalories / calorieGoal) * 100;
  const proteinProgress = (totalProtein / proteinGoal) * 100;

  const mealTypeLogs = {
    breakfast: foodLogs.filter(log => log.mealType === 'breakfast'),
    lunch: foodLogs.filter(log => log.mealType === 'lunch'),
    dinner: foodLogs.filter(log => log.mealType === 'dinner'),
    snack: foodLogs.filter(log => log.mealType === 'snack' || !log.mealType),
  };

  if (!user) {
    return <div className="flex items-center justify-center h-screen">Please log in to track nutrition</div>;
  }

  return (
    <div className="h-screen flex flex-col">
      <div className="border-b">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-2xl font-bold">Nutrition Tracker</h1>
            <p className="text-sm text-muted-foreground">Track your meals and macros with FatSecret</p>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-40"
              data-testid="input-date-picker"
            />
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-food">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Food
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Food to Diary</DialogTitle>
                  <DialogDescription>Search FatSecret's database of 1.9M+ foods</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Search for food..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      data-testid="input-food-search"
                    />
                    <Button onClick={handleSearch} disabled={isSearching} data-testid="button-search-food">
                      {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowBarcodeScanner(true)}
                      data-testid="button-scan-barcode"
                    >
                      <ScanBarcode className="w-4 h-4 mr-2" />
                      Scan
                    </Button>
                  </div>

                  {showBarcodeScanner && (
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <Label>Barcode Scanner</Label>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              stopScanner();
                              setShowBarcodeScanner(false);
                            }}
                            data-testid="button-close-scanner"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        <div id="barcode-reader" ref={videoRef} className="w-full rounded-lg overflow-hidden"></div>
                        {!isScanning && (
                          <Button
                            onClick={startScanner}
                            className="w-full mt-2"
                            data-testid="button-start-scanner"
                          >
                            <ScanBarcode className="w-4 h-4 mr-2" />
                            Start Camera
                          </Button>
                        )}
                        {barcodeMutation.isPending && (
                          <div className="flex items-center justify-center mt-2">
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            <span className="text-sm">Looking up barcode...</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {!selectedFood && searchResults.length > 0 && (
                    <div className="space-y-2">
                      <Label>Search Results</Label>
                      <div className="max-h-60 overflow-y-auto space-y-2">
                        {searchResults.map((food) => (
                          <Card
                            key={food.food_id}
                            className="cursor-pointer hover-elevate"
                            onClick={() => handleFoodSelect(food.food_id)}
                            data-testid={`card-food-result-${food.food_id}`}
                          >
                            <CardContent className="p-3">
                              <div className="font-medium">{food.food_name}</div>
                              {food.brand_name && (
                                <div className="text-xs text-muted-foreground">{food.brand_name}</div>
                              )}
                              <div className="text-xs text-muted-foreground mt-1">
                                {food.food_description.substring(0, 100)}...
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedFood && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{selectedFood.food_name}</h3>
                          {selectedFood.brand_name && (
                            <p className="text-sm text-muted-foreground">{selectedFood.brand_name}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedFood(null);
                            setSelectedServing(null);
                          }}
                          data-testid="button-clear-selection"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid gap-4">
                        <div>
                          <Label>Serving Size</Label>
                          <Select
                            value={selectedServing?.serving_id}
                            onValueChange={(value) => {
                              const serving = selectedFood.servings.serving.find(s => s.serving_id === value);
                              setSelectedServing(serving);
                            }}
                          >
                            <SelectTrigger data-testid="select-serving-size">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {selectedFood.servings.serving.map((serving) => (
                                <SelectItem key={serving.serving_id} value={serving.serving_id}>
                                  {serving.serving_description}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Number of Servings</Label>
                          <Input
                            type="number"
                            min="0.25"
                            step="0.25"
                            value={numberOfServings}
                            onChange={(e) => setNumberOfServings(parseFloat(e.target.value) || 1)}
                            data-testid="input-serving-count"
                          />
                        </div>

                        <div>
                          <Label>Meal Type</Label>
                          <Select value={mealType} onValueChange={setMealType}>
                            <SelectTrigger data-testid="select-meal-type">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="breakfast">Breakfast</SelectItem>
                              <SelectItem value="lunch">Lunch</SelectItem>
                              <SelectItem value="dinner">Dinner</SelectItem>
                              <SelectItem value="snack">Snack</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {selectedServing && (
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-sm">Nutrition Facts ({numberOfServings} serving{numberOfServings !== 1 ? 's' : ''})</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-2 text-sm">
                              <div>Calories: <strong>{Math.round(parseFloat(selectedServing.calories) * numberOfServings)}</strong></div>
                              {selectedServing.protein && <div>Protein: <strong>{(parseFloat(selectedServing.protein) * numberOfServings).toFixed(1)}g</strong></div>}
                              {selectedServing.carbohydrate && <div>Carbs: <strong>{(parseFloat(selectedServing.carbohydrate) * numberOfServings).toFixed(1)}g</strong></div>}
                              {selectedServing.fat && <div>Fat: <strong>{(parseFloat(selectedServing.fat) * numberOfServings).toFixed(1)}g</strong></div>}
                              {selectedServing.fiber && <div>Fiber: <strong>{(parseFloat(selectedServing.fiber) * numberOfServings).toFixed(1)}g</strong></div>}
                              {selectedServing.sugar && <div>Sugar: <strong>{(parseFloat(selectedServing.sugar) * numberOfServings).toFixed(1)}g</strong></div>}
                            </CardContent>
                          </Card>
                        )}

                        <Button
                          onClick={handleAddFood}
                          disabled={!selectedServing || addFoodMutation.isPending}
                          className="w-full"
                          data-testid="button-confirm-add-food"
                        >
                          {addFoodMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <Plus className="w-4 h-4 mr-2" />
                          )}
                          Add to Diary
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Calories</CardTitle>
              <Flame className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-calories">{totalCalories}</div>
              <Progress value={calorieProgress} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {totalCalories} / {calorieGoal} kcal
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Protein</CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-protein">{totalProtein.toFixed(1)}g</div>
              <Progress value={proteinProgress} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {totalProtein.toFixed(0)} / {proteinGoal}g
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Carbs</CardTitle>
              <Apple className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-carbs">{totalCarbs.toFixed(1)}g</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fat</CardTitle>
              <Utensils className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-fat">{totalFat.toFixed(1)}g</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="all" className="flex-1" data-testid="tab-all-meals">All</TabsTrigger>
            <TabsTrigger value="breakfast" className="flex-1" data-testid="tab-breakfast">Breakfast</TabsTrigger>
            <TabsTrigger value="lunch" className="flex-1" data-testid="tab-lunch">Lunch</TabsTrigger>
            <TabsTrigger value="dinner" className="flex-1" data-testid="tab-dinner">Dinner</TabsTrigger>
            <TabsTrigger value="snack" className="flex-1" data-testid="tab-snack">Snacks</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-2">
            {isLoading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : foodLogs.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center p-8">
                  <Utensils className="w-12 h-12 text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No foods logged today</p>
                </CardContent>
              </Card>
            ) : (
              foodLogs.map((log) => (
                <Card key={log.id} data-testid={`card-food-log-${log.id}`}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex-1">
                      <div className="font-medium">{log.name}</div>
                      {log.brandName && <div className="text-sm text-muted-foreground">{log.brandName}</div>}
                      <div className="text-xs text-muted-foreground">
                        {log.servingDescription} • {log.numberOfServings}x
                      </div>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline">{log.calories} cal</Badge>
                        {log.protein && <Badge variant="outline">P: {log.protein.toFixed(1)}g</Badge>}
                        {log.carbs && <Badge variant="outline">C: {log.carbs.toFixed(1)}g</Badge>}
                        {log.fat && <Badge variant="outline">F: {log.fat.toFixed(1)}g</Badge>}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteFoodMutation.mutate(log.id)}
                      data-testid={`button-delete-food-${log.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((meal) => (
            <TabsContent key={meal} value={meal} className="space-y-2">
              {mealTypeLogs[meal].length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-8">
                    <Utensils className="w-12 h-12 text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">No {meal} logged</p>
                  </CardContent>
                </Card>
              ) : (
                mealTypeLogs[meal].map((log) => (
                  <Card key={log.id} data-testid={`card-food-log-${meal}-${log.id}`}>
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex-1">
                        <div className="font-medium">{log.name}</div>
                        {log.brandName && <div className="text-sm text-muted-foreground">{log.brandName}</div>}
                        <div className="text-xs text-muted-foreground">
                          {log.servingDescription} • {log.numberOfServings}x
                        </div>
                        <div className="flex gap-2 mt-1">
                          <Badge variant="outline">{log.calories} cal</Badge>
                          {log.protein && <Badge variant="outline">P: {log.protein.toFixed(1)}g</Badge>}
                          {log.carbs && <Badge variant="outline">C: {log.carbs.toFixed(1)}g</Badge>}
                          {log.fat && <Badge variant="outline">F: {log.fat.toFixed(1)}g</Badge>}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteFoodMutation.mutate(log.id)}
                        data-testid={`button-delete-food-${meal}-${log.id}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
