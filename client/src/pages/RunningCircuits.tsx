import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, Plus, MapPin, TrendingUp, Clock, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import type { RunningCircuit, RunningCircuitLog } from "@shared/schema";
import { format } from "date-fns";

export default function RunningCircuits() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const [selectedCircuit, setSelectedCircuit] = useState<any>(null);
  
  const [newCircuit, setNewCircuit] = useState({
    name: "",
    description: "",
    distance: "",
    elevationGain: 0,
    difficulty: "easy",
    surfaceType: "road",
    startLocation: "",
    endLocation: "",
    isLoop: false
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
      const payload = {
        ...data,
        elevationGain: Number(data.elevationGain) || 0,
        isLoop: Boolean(data.isLoop)
      };
      return apiRequest("POST", `/api/users/${user?.id}/running-circuits`, payload);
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

  const resetCircuitForm = () => {
    setNewCircuit({
      name: "",
      description: "",
      distance: "",
      elevationGain: 0,
      difficulty: "easy",
      surfaceType: "road",
      startLocation: "",
      endLocation: "",
      isLoop: false
    });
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

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: "bg-green-500/20 text-green-700 dark:text-green-400",
      moderate: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",
      hard: "bg-orange-500/20 text-orange-700 dark:text-orange-400",
      expert: "bg-red-500/20 text-red-700 dark:text-red-400"
    };
    return colors[difficulty] || colors.easy;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="w-8 h-8" />
            Running Circuits
          </h1>
          <p className="text-muted-foreground mt-1">Track your favorite running routes and performance</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-circuit">
              <Plus className="w-4 h-4 mr-2" />
              New Circuit
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Running Circuit</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Circuit Name</Label>
                <Input
                  data-testid="input-circuit-name"
                  value={newCircuit.name}
                  onChange={(e) => setNewCircuit({ ...newCircuit, name: e.target.value })}
                  placeholder="Morning Park Loop"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  data-testid="input-circuit-description"
                  value={newCircuit.description}
                  onChange={(e) => setNewCircuit({ ...newCircuit, description: e.target.value })}
                  placeholder="Scenic route through the park..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Distance</Label>
                  <Input
                    data-testid="input-distance"
                    value={newCircuit.distance}
                    onChange={(e) => setNewCircuit({ ...newCircuit, distance: e.target.value })}
                    placeholder="5.2 km"
                  />
                </div>
                <div>
                  <Label>Elevation Gain (m)</Label>
                  <Input
                    data-testid="input-elevation"
                    type="number"
                    value={newCircuit.elevationGain}
                    onChange={(e) => setNewCircuit({ ...newCircuit, elevationGain: parseInt(e.target.value) || 0 })}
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
              </div>
              <div className="grid grid-cols-2 gap-4">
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
              </div>
              <Button
                onClick={() => createCircuitMutation.mutate(newCircuit)}
                disabled={createCircuitMutation.isPending}
                className="w-full"
                data-testid="button-submit-circuit"
              >
                {createCircuitMutation.isPending ? "Creating..." : "Create Circuit"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">Loading circuits...</div>
      ) : circuits.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No circuits yet. Create your first running circuit!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {circuits.map((circuit) => (
            <Card key={circuit.id} className="hover-elevate" data-testid={`card-circuit-${circuit.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{circuit.name}</CardTitle>
                  <Badge className={getDifficultyColor(circuit.difficulty || 'easy')}>
                    {circuit.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">{circuit.description}</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {circuit.distance}
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    {circuit.elevationGain}m elevation
                  </div>
                </div>
                <div className="flex gap-2">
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
