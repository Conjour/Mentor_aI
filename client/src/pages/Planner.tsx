import { TaskItem } from "@/components/TaskItem";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Cloud, CloudRain, CloudSnow, Sun, CloudDrizzle, CloudFog, Dumbbell, MapPin, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { WeatherBackground } from "@/components/WeatherBackground";
import type { Task, WorkoutPlan } from "@shared/schema";

interface WeatherData {
  temperature: number;
  weatherCode: number;
  windSpeed: number;
  location?: string;
}

const getWeatherIcon = (code: number) => {
  if (code === 0) return Sun;
  if (code <= 3) return Cloud;
  if (code <= 67) return CloudRain;
  if (code <= 77) return CloudSnow;
  if (code <= 86) return CloudDrizzle;
  return CloudFog;
};

const getWeatherDescription = (code: number) => {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 86) return "Showers";
  return "Foggy";
};

export default function Planner() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [taskType, setTaskType] = useState<'manual' | 'workout'>('manual');
  const [selectedWorkout, setSelectedWorkout] = useState<string>('');
  const [newTask, setNewTask] = useState({
    title: "",
    priority: "medium",
    timeBlock: "",
    nonNegotiable: false,
  });
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const today = new Date().toISOString().split('T')[0];

  // Fetch user's workout plans
  const { data: workoutPlans = [] } = useQuery<WorkoutPlan[]>({
    queryKey: ['/api/users', user?.id, 'workout-plans'],
    enabled: !!user?.id,
  });

  // Fetch weather data with geolocation
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Get user's location
        if ('geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;
              
              try {
                // Fetch weather from Open-Meteo with mph wind speed
                const weatherRes = await fetch(
                  `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=fahrenheit&windspeed_unit=mph`
                );
                const weatherData = await weatherRes.json();
                
                // Try to fetch location name (optional - won't break if it fails)
                let location = 'Your Location';
                try {
                  const geoRes = await fetch(
                    `https://geocoding-api.open-meteo.com/v1/search?name=${latitude.toFixed(2)},${longitude.toFixed(2)}&count=1&format=json`
                  );
                  const geoData = await geoRes.json();
                  if (geoData.results && geoData.results.length > 0) {
                    location = geoData.results[0].name || 'Your Location';
                  }
                } catch (geoError) {
                  console.log('Location name lookup failed, using default');
                }
                
                setWeather({
                  temperature: Math.round(weatherData.current_weather.temperature),
                  weatherCode: weatherData.current_weather.weathercode,
                  windSpeed: Math.round(weatherData.current_weather.windspeed),
                  location,
                });
                setWeatherLoading(false);
              } catch (error) {
                console.error('Weather fetch error:', error);
                setWeatherLoading(false);
              }
            },
            (error) => {
              console.error('Geolocation error:', error);
              setWeatherLoading(false);
            }
          );
        } else {
          setWeatherLoading(false);
        }
      } catch (error) {
        console.error('Weather fetch error:', error);
        setWeatherLoading(false);
      }
    };

    fetchWeather();
  }, []);

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['/api/users', user?.id, 'tasks'],
    enabled: !!user?.id,
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: typeof newTask & { workoutPlanId?: string }) => {
      return apiRequest('POST', `/api/users/${user?.id}/tasks`, {
        ...data,
        date: today,
        workoutPlanId: taskType === 'workout' ? selectedWorkout : undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'tasks'] });
      toast({
        title: "Task created!",
        description: "Your new task has been added to the planner.",
      });
      setIsDialogOpen(false);
      setTaskType('manual');
      setSelectedWorkout('');
      setNewTask({
        title: "",
        priority: "medium",
        timeBlock: "",
        nonNegotiable: false,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create task",
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      return apiRequest('PATCH', `/api/users/${user?.id}/tasks/${id}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'stats'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update task",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      return apiRequest('DELETE', `/api/users/${user?.id}/tasks/${taskId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'tasks'] });
      toast({
        title: "Task deleted",
        description: "Your task has been removed from the planner.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete task",
        variant: "destructive",
      });
    },
  });

  const handleCreateTask = () => {
    if (taskType === 'manual' && !newTask.title) {
      toast({
        title: "Missing information",
        description: "Please enter a task title",
        variant: "destructive",
      });
      return;
    }
    if (taskType === 'workout' && !selectedWorkout) {
      toast({
        title: "Missing information",
        description: "Please select a workout plan",
        variant: "destructive",
      });
      return;
    }
    
    // Set title based on workout if workout type
    const taskData = taskType === 'workout' 
      ? { 
          ...newTask, 
          title: workoutPlans.find(w => w.id === selectedWorkout)?.focus 
            ? `Workout: ${workoutPlans.find(w => w.id === selectedWorkout)?.focus}` 
            : 'Workout Session'
        }
      : newTask;
    
    createTaskMutation.mutate(taskData);
  };

  const getWeatherRecommendation = () => {
    if (!weather) return null;
    
    const temp = weather.temperature;
    const code = weather.weatherCode;
    
    if (code >= 61 && code <= 67) {
      return "Rainy weather - consider indoor workouts today";
    }
    if (code >= 71 && code <= 77) {
      return "Snowy conditions - indoor training recommended";
    }
    if (temp < 32) {
      return "Very cold - bundle up or workout indoors";
    }
    if (temp > 90) {
      return "Hot weather - stay hydrated and consider early morning or evening workouts";
    }
    if (weather.windSpeed > 20) {
      return "Windy conditions - outdoor activities may be challenging";
    }
    if (code === 0 && temp >= 60 && temp <= 80) {
      return "Perfect weather for outdoor activities";
    }
    return "Check weather conditions before outdoor activities";
  };

  const handleToggleTask = (taskId: string, completed: boolean) => {
    updateTaskMutation.mutate({ id: taskId, completed });
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTaskMutation.mutate(taskId);
  };

  const highPriorityTasks = tasks.filter(t => t.priority === "high" && !t.completed);
  const mediumPriorityTasks = tasks.filter(t => t.priority === "medium" && !t.completed);
  const lowPriorityTasks = tasks.filter(t => t.priority === "low" && !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  const WeatherIcon = weather ? getWeatherIcon(weather.weatherCode) : Cloud;
  const weatherRecommendation = getWeatherRecommendation();

  return (
    <>
      {/* Weather Background */}
      {weather && (
        <WeatherBackground 
          weatherCode={weather.weatherCode} 
          temperature={weather.temperature}
        />
      )}
      
      <div className="space-y-6 relative">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className={`text-3xl font-serif font-bold ${weather ? 'text-white drop-shadow-lg' : ''}`}>Daily Planner</h1>
            <p className={`mt-1 ${weather ? 'text-white/90 drop-shadow' : 'text-muted-foreground'}`}>Organize your priorities and time blocks</p>
          </div>
          <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-task" className={weather ? 'shadow-lg' : ''}>
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>

        {/* Weather Card */}
        {!weatherLoading && weather && (
          <Card className="p-4 !bg-white/20 !backdrop-blur-md !border-white/30" data-testid="card-weather">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <WeatherIcon className="h-8 w-8 text-white drop-shadow" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-2xl font-bold text-white drop-shadow">{weather.temperature}°F</p>
                      <Badge variant="outline" className="bg-white/30 text-white border-white/50" data-testid="badge-weather-condition">
                        {getWeatherDescription(weather.weatherCode)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-white/90 mt-1 drop-shadow">
                      <MapPin className="h-3 w-3" />
                      <span data-testid="text-location">{weather.location}</span>
                      <span className="mx-2">•</span>
                      <span>Wind: {weather.windSpeed} mph</span>
                    </div>
                  </div>
                </div>
              </div>
              {weatherRecommendation && (
                <Alert className="flex-1 min-w-[250px] bg-white/30 backdrop-blur-sm border-white/40 text-white">
                  <AlertCircle className="h-4 w-4 text-white" />
                  <AlertDescription className="text-white" data-testid="text-weather-recommendation">
                    {weatherRecommendation}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </Card>
        )}

      {isLoading ? (
        <Card className={`p-6 ${weather ? '!bg-white/20 !backdrop-blur-md !border-white/30' : ''}`}>
          <p className={`text-center ${weather ? 'text-white/90' : 'text-muted-foreground'}`}>Loading tasks...</p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className={`p-6 ${weather ? '!bg-white/20 !backdrop-blur-md !border-white/30' : ''}`}>
            <h2 className={`text-xl font-semibold mb-4 ${weather ? 'text-white drop-shadow' : ''}`}>High Priority</h2>
            {highPriorityTasks.length === 0 ? (
              <p className={`text-sm text-center py-4 ${weather ? 'text-white/70' : 'text-muted-foreground'}`}>
                No high priority tasks
              </p>
            ) : (
              <div className="space-y-2">
                {highPriorityTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    title={task.title}
                    priority="high"
                    timeBlock={task.timeBlock || undefined}
                    completed={false}
                    onToggle={(completed) => handleToggleTask(task.id, completed)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card className={`p-6 ${weather ? '!bg-white/20 !backdrop-blur-md !border-white/30' : ''}`}>
            <h2 className={`text-xl font-semibold mb-4 ${weather ? 'text-white drop-shadow' : ''}`}>Medium Priority</h2>
            {mediumPriorityTasks.length === 0 ? (
              <p className={`text-sm text-center py-4 ${weather ? 'text-white/70' : 'text-muted-foreground'}`}>
                No medium priority tasks
              </p>
            ) : (
              <div className="space-y-2">
                {mediumPriorityTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    title={task.title}
                    priority="medium"
                    timeBlock={task.timeBlock || undefined}
                    completed={false}
                    onToggle={(completed) => handleToggleTask(task.id, completed)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card className={`p-6 ${weather ? '!bg-white/20 !backdrop-blur-md !border-white/30' : ''}`}>
            <h2 className={`text-xl font-semibold mb-4 ${weather ? 'text-white drop-shadow' : ''}`}>Low Priority</h2>
            {lowPriorityTasks.length === 0 ? (
              <p className={`text-sm text-center py-4 ${weather ? 'text-white/70' : 'text-muted-foreground'}`}>
                No low priority tasks
              </p>
            ) : (
              <div className="space-y-2">
                {lowPriorityTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    title={task.title}
                    priority="low"
                    timeBlock={task.timeBlock || undefined}
                    completed={false}
                    onToggle={(completed) => handleToggleTask(task.id, completed)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card className={`p-6 ${weather ? '!bg-white/20 !backdrop-blur-md !border-white/30' : ''}`}>
            <h2 className={`text-xl font-semibold mb-4 ${weather ? 'text-white drop-shadow' : ''}`}>Completed Today</h2>
            {completedTasks.length === 0 ? (
              <p className={`text-sm text-center py-4 ${weather ? 'text-white/70' : 'text-muted-foreground'}`}>
                No completed tasks yet
              </p>
            ) : (
              <div className="space-y-2">
                {completedTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    title={task.title}
                    priority={task.priority as 'high' | 'medium' | 'low' | undefined}
                    timeBlock={task.timeBlock || undefined}
                    completed={true}
                    onToggle={(completed) => handleToggleTask(task.id, completed)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Add a new task or workout to your daily planner
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Tabs value={taskType} onValueChange={(v) => setTaskType(v as 'manual' | 'workout')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manual" data-testid="tab-manual-task">
                  Manual Task
                </TabsTrigger>
                <TabsTrigger value="workout" data-testid="tab-workout-task">
                  <Dumbbell className="h-4 w-4 mr-2" />
                  Select Workout
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="manual" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="task-title">Task Title</Label>
                  <Input
                    id="task-title"
                    placeholder="e.g., Morning meditation, Grocery shopping"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    data-testid="input-task-title"
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="workout" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="workout-select">Select Workout Plan</Label>
                  {workoutPlans.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No workout plans available. Create one in the Workout Plans page first.
                    </p>
                  ) : (
                    <Select value={selectedWorkout} onValueChange={setSelectedWorkout}>
                      <SelectTrigger id="workout-select" data-testid="select-workout">
                        <SelectValue placeholder="Choose a workout..." />
                      </SelectTrigger>
                      <SelectContent>
                        {workoutPlans.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{plan.focus || 'Workout'}</span>
                              <span className="text-xs text-muted-foreground">
                                {plan.difficulty} • {plan.totalDuration} min
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </TabsContent>
            </Tabs>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-priority">Priority</Label>
                <Select
                  value={newTask.priority}
                  onValueChange={(value) => setNewTask({ ...newTask, priority: value })}
                >
                  <SelectTrigger id="task-priority" data-testid="select-task-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-time">Time Block (optional)</Label>
                <Input
                  id="task-time"
                  placeholder="e.g., 9:00 AM - 10:00 AM"
                  value={newTask.timeBlock}
                  onChange={(e) => setNewTask({ ...newTask, timeBlock: e.target.value })}
                  data-testid="input-task-time"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="task-non-negotiable"
                checked={newTask.nonNegotiable}
                onChange={(e) => setNewTask({ ...newTask, nonNegotiable: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                data-testid="checkbox-non-negotiable"
              />
              <Label htmlFor="task-non-negotiable" className="text-sm font-normal cursor-pointer">
                Mark as non-negotiable (must be completed today)
              </Label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateTask}
                disabled={createTaskMutation.isPending}
                data-testid="button-save-task"
              >
                {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </>
  );
}
