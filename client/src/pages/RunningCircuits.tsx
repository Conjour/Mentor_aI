import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Activity, 
  Plus, 
  MapPin, 
  TrendingUp, 
  Clock, 
  X, 
  Navigation,
  Star,
  Zap,
  Mountain,
  Cloud,
  Thermometer,
  Tag
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import type { RunningCircuit, RunningCircuitLog } from "@shared/schema";
import { format } from "date-fns";
import { GPSCircuitTracker } from "@/components/GPSCircuitTracker";

const TERRAIN_OPTIONS = [
  { value: "flat", label: "Flat" },
  { value: "hills", label: "Hills" },
  { value: "mountains", label: "Mountains" },
  { value: "stairs", label: "Stairs" },
  { value: "gravel", label: "Gravel" },
  { value: "paved", label: "Paved" },
  { value: "trail", label: "Trail" },
  { value: "forest", label: "Forest" },
];

const WEATHER_OPTIONS = [
  { value: "sunny", label: "Sunny", icon: "☀️" },
  { value: "cloudy", label: "Cloudy", icon: "☁️" },
  { value: "rainy", label: "Rainy", icon: "🌧️" },
  { value: "windy", label: "Windy", icon: "💨" },
  { value: "snowy", label: "Snowy", icon: "❄️" },
];

export default function RunningCircuits() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isGPSTrackingOpen, setIsGPSTrackingOpen] = useState(false);
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const [selectedCircuit, setSelectedCircuit] = useState<any>(null);
  const [selectedTerrains, setSelectedTerrains] = useState<string[]>([]);
  
  const [newCircuit, setNewCircuit] = useState({
    name: "",
    description: "",
    distance: 0,
    distanceUnit: "km",
    elevationGain: 0,
    elevationLoss: 0,
    difficulty: "easy",
    surfaceType: "road",
    terrainTags: [] as string[],
    routeType: "loop",
    routeData: null as any,
    startLocation: "",
    endLocation: "",
    startLatitude: null as number | null,
    startLongitude: null as number | null,
    isLoop: false,
    estimatedTime: 0,
    averageSpeed: 0,
    bestTime: null as number | null,
    weatherConditions: "",
    temperature: null as number | null,
    isFavorite: false,
  });

  const [newLog, setNewLog] = useState({
    date: new Date().toISOString().split('T')[0],
    duration: 0,
    pace: "",
    averageHeartRate: 0,
    maxHeartRate: 0,
    caloriesBurned: 0,
    notes: ""
  });

  const { data: circuits = [], isLoading } = useQuery<RunningCircuit[]>({
    queryKey: ["/api/users", user?.id, "running-circuits"],
    enabled: !!user?.id,
  });

  const { data: circuitWithLogs } = useQuery<any>({
    queryKey: ["/api/users", user?.id, "running-circuits", selectedCircuit?.id],
    enabled: !!selectedCircuit,
  });

  const createCircuitMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", `/api/users/${user?.id}/running-circuits`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "running-circuits"] });
      toast({ title: "Circuit created successfully!" });
      setIsCreateDialogOpen(false);
      resetCircuitForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to create circuit", 
        description: error.message || "Please check your inputs",
        variant: "destructive" 
      });
    },
  });

  const updateCircuitMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) =>
      apiRequest("PATCH", `/api/users/${user?.id}/running-circuits/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "running-circuits"] });
      toast({ title: "Circuit updated" });
    },
  });

  const deleteCircuitMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest("DELETE", `/api/users/${user?.id}/running-circuits/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "running-circuits"] });
      toast({ title: "Circuit deleted" });
    },
  });

  const createLogMutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        ...data,
        duration: Number(data.duration) || 0,
        averageHeartRate: Number(data.averageHeartRate) || 0,
        maxHeartRate: Number(data.maxHeartRate) || 0,
        caloriesBurned: Number(data.caloriesBurned) || 0
      };
      return apiRequest("POST", `/api/running-circuits/${selectedCircuit?.id}/logs`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "running-circuits", selectedCircuit?.id] });
      toast({ title: "Run logged successfully!" });
      setIsLogDialogOpen(false);
      resetLogForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to log run", 
        description: error.message || "Please check your inputs",
        variant: "destructive" 
      });
    },
  });

  const handleGPSComplete = (gpsData: any) => {
    setNewCircuit({
      ...newCircuit,
      distance: gpsData.distance,
      elevationGain: gpsData.elevationGain,
      elevationLoss: gpsData.elevationLoss,
      estimatedTime: gpsData.duration,
      averageSpeed: gpsData.averageSpeed,
      routeData: gpsData.routeData,
      startLatitude: gpsData.startLatitude,
      startLongitude: gpsData.startLongitude,
    });
    setIsGPSTrackingOpen(false);
    setIsCreateDialogOpen(true);
    
    toast({
      title: "GPS tracking complete!",
      description: `${gpsData.distance.toFixed(2)} km tracked. Fill in the details to save.`,
    });
  };

  const resetCircuitForm = () => {
    setNewCircuit({
      name: "",
      description: "",
      distance: 0,
      distanceUnit: "km",
      elevationGain: 0,
      elevationLoss: 0,
      difficulty: "easy",
      surfaceType: "road",
      terrainTags: [],
      routeType: "loop",
      routeData: null,
      startLocation: "",
      endLocation: "",
      startLatitude: null,
      startLongitude: null,
      isLoop: false,
      estimatedTime: 0,
      averageSpeed: 0,
      bestTime: null,
      weatherConditions: "",
      temperature: null,
      isFavorite: false,
    });
    setSelectedTerrains([]);
  };

  const resetLogForm = () => {
    setNewLog({
      date: new Date().toISOString().split('T')[0],
      duration: 0,
      pace: "",
      averageHeartRate: 0,
      maxHeartRate: 0,
      caloriesBurned: 0,
      notes: ""
    });
  };

  const toggleTerrain = (terrain: string) => {
    setSelectedTerrains(prev => {
      const newTerrains = prev.includes(terrain)
        ? prev.filter(t => t !== terrain)
        : [...prev, terrain];
      setNewCircuit({ ...newCircuit, terrainTags: newTerrains });
      return newTerrains;
    });
  };

  const toggleFavorite = (circuit: RunningCircuit) => {
    updateCircuitMutation.mutate({
      id: circuit.id,
      data: { isFavorite: !circuit.isFavorite }
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: "bg-green-500/20 text-green-700 dark:text-green-400",
      moderate: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",
      hard: "bg-orange-500/20 text-orange-700 dark:text-orange-400",
      expert: "bg-red-500/20 text-red-700 dark:text-red-400"
    };
    return colors[difficulty] || colors.easy;
  };

  const getRouteTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      loop: "Loop",
      out_and_back: "Out & Back",
      point_to_point: "Point to Point"
    };
    return labels[type] || type;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="w-8 h-8" />
            Running Circuits
          </h1>
          <p className="text-muted-foreground mt-1">Track your favorite running routes with GPS precision</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsGPSTrackingOpen(true)}
            variant="outline"
            data-testid="button-start-gps"
          >
            <Navigation className="w-4 h-4 mr-2" />
            Start Now
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-circuit">
                <Plus className="w-4 h-4 mr-2" />
                New Circuit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Running Circuit</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Circuit Name *</Label>
                    <Input
                      data-testid="input-circuit-name"
                      value={newCircuit.name}
                      onChange={(e) => setNewCircuit({ ...newCircuit, name: e.target.value })}
                      placeholder="Morning Park Loop"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>Description</Label>
                    <Textarea
                      data-testid="input-circuit-description"
                      value={newCircuit.description}
                      onChange={(e) => setNewCircuit({ ...newCircuit, description: e.target.value })}
                      placeholder="Scenic route through the park..."
                    />
                  </div>
                  
                  <div>
                    <Label>Distance (km) *</Label>
                    <Input
                      data-testid="input-distance"
                      type="number"
                      step="0.1"
                      value={newCircuit.distance || ""}
                      onChange={(e) => setNewCircuit({ ...newCircuit, distance: parseFloat(e.target.value) || 0 })}
                      placeholder="5.2"
                    />
                  </div>
                  <div>
                    <Label>Estimated Time (min)</Label>
                    <Input
                      data-testid="input-estimated-time"
                      type="number"
                      value={newCircuit.estimatedTime || ""}
                      onChange={(e) => setNewCircuit({ ...newCircuit, estimatedTime: parseInt(e.target.value) || 0 })}
                      placeholder="30"
                    />
                  </div>

                  <div>
                    <Label>Elevation Gain (m)</Label>
                    <Input
                      data-testid="input-elevation-gain"
                      type="number"
                      value={newCircuit.elevationGain || ""}
                      onChange={(e) => setNewCircuit({ ...newCircuit, elevationGain: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <Label>Elevation Loss (m)</Label>
                    <Input
                      data-testid="input-elevation-loss"
                      type="number"
                      value={newCircuit.elevationLoss || ""}
                      onChange={(e) => setNewCircuit({ ...newCircuit, elevationLoss: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div>
                    <Label>Difficulty</Label>
                    <Select value={newCircuit.difficulty} onValueChange={(v) => setNewCircuit({ ...newCircuit, difficulty: v })}>
                      <SelectTrigger data-testid="select-difficulty">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                        <SelectItem value="expert">Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Surface Type</Label>
                    <Select value={newCircuit.surfaceType} onValueChange={(v) => setNewCircuit({ ...newCircuit, surfaceType: v })}>
                      <SelectTrigger data-testid="select-surface">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="road">Road</SelectItem>
                        <SelectItem value="trail">Trail</SelectItem>
                        <SelectItem value="track">Track</SelectItem>
                        <SelectItem value="mixed">Mixed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Route Type</Label>
                    <Select value={newCircuit.routeType} onValueChange={(v) => setNewCircuit({ ...newCircuit, routeType: v, isLoop: v === 'loop' })}>
                      <SelectTrigger data-testid="select-route-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="loop">Loop</SelectItem>
                        <SelectItem value="out_and_back">Out & Back</SelectItem>
                        <SelectItem value="point_to_point">Point to Point</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Weather</Label>
                    <Select value={newCircuit.weatherConditions} onValueChange={(v) => setNewCircuit({ ...newCircuit, weatherConditions: v })}>
                      <SelectTrigger data-testid="select-weather">
                        <SelectValue placeholder="Select weather" />
                      </SelectTrigger>
                      <SelectContent>
                        {WEATHER_OPTIONS.map(w => (
                          <SelectItem key={w.value} value={w.value}>
                            {w.icon} {w.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Start Location</Label>
                    <Input
                      data-testid="input-start-location"
                      value={newCircuit.startLocation}
                      onChange={(e) => setNewCircuit({ ...newCircuit, startLocation: e.target.value })}
                      placeholder="Central Park Entrance"
                    />
                  </div>
                  <div>
                    <Label>End Location</Label>
                    <Input
                      data-testid="input-end-location"
                      value={newCircuit.endLocation}
                      onChange={(e) => setNewCircuit({ ...newCircuit, endLocation: e.target.value })}
                      placeholder="Same as start (if loop)"
                    />
                  </div>

                  <div className="col-span-2">
                    <Label>Terrain Tags</Label>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {TERRAIN_OPTIONS.map(terrain => (
                        <div key={terrain.value} className="flex items-center space-x-2">
                          <Checkbox
                            id={`terrain-${terrain.value}`}
                            checked={selectedTerrains.includes(terrain.value)}
                            onCheckedChange={() => toggleTerrain(terrain.value)}
                            data-testid={`checkbox-terrain-${terrain.value}`}
                          />
                          <label
                            htmlFor={`terrain-${terrain.value}`}
                            className="text-sm cursor-pointer"
                          >
                            {terrain.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {newCircuit.routeData && (
                  <Badge variant="secondary">
                    <Navigation className="w-3 h-3 mr-1" />
                    GPS Route Data Captured
                  </Badge>
                )}

                <Button
                  onClick={() => createCircuitMutation.mutate(newCircuit)}
                  disabled={createCircuitMutation.isPending || !newCircuit.name}
                  className="w-full"
                  data-testid="button-submit-circuit"
                >
                  {createCircuitMutation.isPending ? "Creating..." : "Create Circuit"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">Loading circuits...</div>
      ) : circuits.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Activity className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">No circuits yet</p>
            <p className="text-sm">Create your first running circuit manually or use GPS tracking!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {circuits.map((circuit) => (
            <Card key={circuit.id} className="hover-elevate" data-testid={`card-circuit-${circuit.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start gap-2">
                  <CardTitle className="text-lg flex-1">{circuit.name}</CardTitle>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => toggleFavorite(circuit)}
                      data-testid={`button-favorite-${circuit.id}`}
                    >
                      <Star className={`w-4 h-4 ${circuit.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                    </Button>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge className={getDifficultyColor(circuit.difficulty || 'easy')}>
                    {circuit.difficulty}
                  </Badge>
                  {circuit.routeType && (
                    <Badge variant="outline">
                      {getRouteTypeLabel(circuit.routeType)}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">{circuit.description}</p>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span className="font-medium">{circuit.distance} {circuit.distanceUnit || 'km'}</span>
                    {circuit.estimatedTime && (
                      <span className="text-muted-foreground">({circuit.estimatedTime} min)</span>
                    )}
                  </div>
                  
                  {(circuit.elevationGain || circuit.elevationLoss) ? (
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      <span>
                        {circuit.elevationGain ? `+${circuit.elevationGain}m` : ''}
                        {circuit.elevationGain && circuit.elevationLoss ? ' / ' : ''}
                        {circuit.elevationLoss ? `-${circuit.elevationLoss}m` : ''}
                      </span>
                    </div>
                  ) : null}

                  {circuit.averageSpeed ? (
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      <span>{circuit.averageSpeed} km/h avg</span>
                    </div>
                  ) : null}

                  {circuit.totalRuns && circuit.totalRuns > 0 && (
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      <span>{circuit.totalRuns} {circuit.totalRuns === 1 ? 'run' : 'runs'}</span>
                      {circuit.bestTime && (
                        <span className="text-muted-foreground">Best: {circuit.bestTime} min</span>
                      )}
                    </div>
                  )}
                </div>

                {circuit.terrainTags && circuit.terrainTags.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {circuit.terrainTags.map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        <Tag className="w-3 h-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedCircuit(circuit)}
                    data-testid={`button-view-${circuit.id}`}
                  >
                    View Logs
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedCircuit(circuit);
                      setIsLogDialogOpen(true);
                    }}
                    data-testid={`button-log-${circuit.id}`}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Log Run
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteCircuitMutation.mutate(circuit.id)}
                    data-testid={`button-delete-${circuit.id}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* GPS Tracking Dialog */}
      <Dialog open={isGPSTrackingOpen} onOpenChange={setIsGPSTrackingOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>GPS Circuit Tracking</DialogTitle>
          </DialogHeader>
          <GPSCircuitTracker
            onComplete={handleGPSComplete}
            onCancel={() => setIsGPSTrackingOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Circuit Logs Dialog */}
      <Dialog open={!!selectedCircuit && !isLogDialogOpen} onOpenChange={(open) => !open && setSelectedCircuit(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedCircuit?.name} - Run Logs</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-96">
            {circuitWithLogs?.logs?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No runs logged yet. Start tracking!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {circuitWithLogs?.logs?.map((log: RunningCircuitLog) => (
                  <Card key={log.id} data-testid={`log-${log.id}`}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{format(new Date(log.date), 'PPP')}</p>
                          <div className="text-sm text-muted-foreground space-y-1 mt-2">
                            <div>Duration: {log.duration} min</div>
                            <div>Pace: {log.pace}</div>
                            {log.averageHeartRate && <div>Avg HR: {log.averageHeartRate} bpm</div>}
                            {log.caloriesBurned && <div>Calories: {log.caloriesBurned}</div>}
                          </div>
                        </div>
                      </div>
                      {log.notes && <p className="text-sm mt-2">{log.notes}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Log Run Dialog */}
      <Dialog open={isLogDialogOpen} onOpenChange={setIsLogDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Run - {selectedCircuit?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Date</Label>
              <Input
                data-testid="input-log-date"
                type="date"
                value={newLog.date}
                onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Duration (min)</Label>
                <Input
                  data-testid="input-duration"
                  type="number"
                  value={newLog.duration}
                  onChange={(e) => setNewLog({ ...newLog, duration: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label>Pace (min/km)</Label>
                <Input
                  data-testid="input-pace"
                  value={newLog.pace}
                  onChange={(e) => setNewLog({ ...newLog, pace: e.target.value })}
                  placeholder="5:30"
                />
              </div>
              <div>
                <Label>Avg Heart Rate</Label>
                <Input
                  data-testid="input-avg-hr"
                  type="number"
                  value={newLog.averageHeartRate}
                  onChange={(e) => setNewLog({ ...newLog, averageHeartRate: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label>Calories Burned</Label>
                <Input
                  data-testid="input-calories"
                  type="number"
                  value={newLog.caloriesBurned}
                  onChange={(e) => setNewLog({ ...newLog, caloriesBurned: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea
                data-testid="input-log-notes"
                value={newLog.notes}
                onChange={(e) => setNewLog({ ...newLog, notes: e.target.value })}
                placeholder="How did the run feel?"
              />
            </div>
            <Button
              onClick={() => createLogMutation.mutate(newLog)}
              disabled={createLogMutation.isPending}
              className="w-full"
              data-testid="button-submit-log"
            >
              {createLogMutation.isPending ? "Logging..." : "Log Run"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
