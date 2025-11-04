import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, TrendingUp, TrendingDown, Minus, Plus, Heart, Settings2, AlertCircle, CheckCircle2, ArrowUp, ArrowDown, RefreshCw, Watch } from "lucide-react";
import { format, parseISO, subDays } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useToast } from "@/hooks/use-toast";

const BIOMARKER_TYPES = [
  { value: "glucose", label: "Blood Glucose", unit: "mg/dL", icon: Activity, color: "text-red-500" },
  { value: "ketones", label: "Blood Ketones", unit: "mmol/L", icon: Activity, color: "text-purple-500" },
  { value: "hrv", label: "Heart Rate Variability (HRV)", unit: "ms", icon: Heart, color: "text-blue-500", whoopSync: true },
  { value: "rhr", label: "Resting Heart Rate", unit: "bpm", icon: Heart, color: "text-pink-500", whoopSync: true },
  { value: "respiratory_rate", label: "Respiratory Rate", unit: "bpm", icon: Activity, color: "text-cyan-500", whoopSync: true },
  { value: "recovery_score", label: "Recovery Score", unit: "%", icon: TrendingUp, color: "text-green-500", whoopSync: true },
  { value: "testosterone", label: "Testosterone", unit: "ng/dL", icon: Activity, color: "text-orange-500" },
  { value: "cortisol", label: "Cortisol", unit: "μg/dL", icon: Activity, color: "text-yellow-500" },
];

const CONTEXT_OPTIONS = ["fasted", "post-meal", "morning", "evening", "pre-workout", "post-workout"];

export default function BiomarkerTracking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showManageTypesDialog, setShowManageTypesDialog] = useState(false);
  const [editingType, setEditingType] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<string>("glucose");
  const [formData, setFormData] = useState({
    type: "glucose",
    customName: "",
    biomarkerTypeId: "",
    value: "",
    unit: "mg/dL",
    date: format(new Date(), "yyyy-MM-dd"),
    measurementTime: format(new Date(), "HH:mm"),
    context: "",
    notes: "",
  });
  
  const [customTypeForm, setCustomTypeForm] = useState({
    name: "",
    unit: "",
    category: "",
    minGoal: "",
    maxGoal: "",
    targetGoal: "",
    description: "",
  });

  const { data: biomarkers = [], isLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "biomarkers", { type: selectedType !== "all" ? selectedType : undefined }],
    enabled: !!user?.id,
  });

  const { data: customTypes = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "custom-biomarker-types"],
    enabled: !!user?.id,
  });

  const { data: whoopStatus } = useQuery({
    queryKey: ['/api/whoop/status'],
    enabled: !!user?.id,
  });

  const syncWhoopMutation = useMutation({
    mutationFn: async () =>
      apiRequest("POST", `/api/users/${user?.id}/biomarkers/sync-whoop`, {}),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "biomarkers"] });
      toast({
        title: "WHOOP Data Synced",
        description: data.message || `Successfully synced ${data.synced} biomarker entries`,
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Sync Failed",
        description: error.message || "Failed to sync biomarkers from WHOOP",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", `/api/users/${user?.id}/biomarkers`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "biomarkers"] });
      setShowAddDialog(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest("DELETE", `/api/users/${user?.id}/biomarkers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "biomarkers"] });
    },
  });

  const createCustomTypeMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", `/api/users/${user?.id}/custom-biomarker-types`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "custom-biomarker-types"] });
      resetCustomTypeForm();
    },
  });

  const updateCustomTypeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) =>
      apiRequest("PUT", `/api/users/${user?.id}/custom-biomarker-types/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "custom-biomarker-types"] });
      setEditingType(null);
      resetCustomTypeForm();
    },
  });

  const deleteCustomTypeMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest("DELETE", `/api/users/${user?.id}/custom-biomarker-types/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "custom-biomarker-types"] });
    },
  });

  const resetForm = () => {
    setFormData({
      type: "glucose",
      customName: "",
      biomarkerTypeId: "",
      value: "",
      unit: "mg/dL",
      date: format(new Date(), "yyyy-MM-dd"),
      measurementTime: format(new Date(), "HH:mm"),
      context: "",
      notes: "",
    });
  };

  const resetCustomTypeForm = () => {
    setCustomTypeForm({
      name: "",
      unit: "",
      category: "",
      minGoal: "",
      maxGoal: "",
      targetGoal: "",
      description: "",
    });
  };

  const handleTypeChange = (type: string) => {
    if (type.startsWith("custom-")) {
      const customType = customTypes.find((t: any) => t.id === type.substring(7));
      setFormData({
        ...formData,
        type: "custom",
        biomarkerTypeId: customType?.id || "",
        unit: customType?.unit || "custom",
        customName: customType?.name || "",
      });
    } else {
      const biomarkerType = BIOMARKER_TYPES.find(b => b.value === type);
      setFormData({
        ...formData,
        type,
        biomarkerTypeId: "",
        unit: biomarkerType?.unit || "custom",
        customName: "",
      });
    }
  };

  const handleSubmit = () => {
    createMutation.mutate({
      ...formData,
      value: parseFloat(formData.value),
      biomarkerTypeId: formData.biomarkerTypeId || null,
      customName: !formData.biomarkerTypeId && formData.type === "custom" ? formData.customName : null,
    });
  };

  const handleCustomTypeSubmit = () => {
    const data = {
      ...customTypeForm,
      minGoal: customTypeForm.minGoal ? parseFloat(customTypeForm.minGoal) : null,
      maxGoal: customTypeForm.maxGoal ? parseFloat(customTypeForm.maxGoal) : null,
      targetGoal: customTypeForm.targetGoal ? parseFloat(customTypeForm.targetGoal) : null,
    };

    if (editingType) {
      updateCustomTypeMutation.mutate({ id: editingType.id, data });
    } else {
      createCustomTypeMutation.mutate(data);
    }
  };

  const handleEditCustomType = (type: any) => {
    setEditingType(type);
    setCustomTypeForm({
      name: type.name,
      unit: type.unit,
      category: type.category || "",
      minGoal: type.minGoal?.toString() || "",
      maxGoal: type.maxGoal?.toString() || "",
      targetGoal: type.targetGoal?.toString() || "",
      description: type.description || "",
    });
  };

  const getChartData = () => {
    const last30Days = biomarkers
      .filter((b: any) => b.type === selectedType)
      .slice(0, 30)
      .reverse();
    
    return last30Days.map((b: any) => ({
      date: format(parseISO(b.date), "MMM dd"),
      value: b.value,
      time: b.measurementTime,
    }));
  };

  const getStats = (type: string) => {
    const typeData = biomarkers.filter((b: any) => b.type === type);
    if (typeData.length === 0) return { avg: 0, min: 0, max: 0, trend: "stable" };
    
    const values = typeData.map((b: any) => b.value);
    const avg = values.reduce((sum: number, v: number) => sum + v, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    
    const recent = values.slice(0, 5);
    const previous = values.slice(5, 10);
    const recentAvg = recent.reduce((sum: number, v: number) => sum + v, 0) / recent.length;
    const previousAvg = previous.length > 0 
      ? previous.reduce((sum: number, v: number) => sum + v, 0) / previous.length
      : recentAvg;
    
    const trend = recentAvg > previousAvg * 1.05 ? "up" : recentAvg < previousAvg * 0.95 ? "down" : "stable";
    
    return { avg, min, max, trend };
  };

  const getGoalStatus = (value: number, customType: any) => {
    if (!customType || (!customType.minGoal && !customType.maxGoal)) return null;
    
    const min = customType.minGoal;
    const max = customType.maxGoal;
    
    if (min && max) {
      if (value < min) return { status: "below", icon: ArrowDown, color: "text-orange-500", label: "Below Range" };
      if (value > max) return { status: "above", icon: ArrowUp, color: "text-orange-500", label: "Above Range" };
      return { status: "in-range", icon: CheckCircle2, color: "text-green-500", label: "In Range" };
    }
    
    if (min && value < min) return { status: "below", icon: ArrowDown, color: "text-orange-500", label: "Below Goal" };
    if (max && value > max) return { status: "above", icon: ArrowUp, color: "text-orange-500", label: "Above Goal" };
    
    return { status: "good", icon: CheckCircle2, color: "text-green-500", label: "On Track" };
  };

  const filteredBiomarkers = selectedType === "all" ? biomarkers : biomarkers.filter((b: any) => b.type === selectedType);
  const stats = selectedType !== "all" ? getStats(selectedType) : null;
  const chartData = selectedType !== "all" ? getChartData() : [];

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Biomarker Tracking</h1>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Biomarker Tracking</h1>
          <p className="text-muted-foreground">Monitor blood glucose, ketones, HRV, and custom biomarkers</p>
        </div>
        <div className="flex gap-2">
          {whoopStatus?.connected && (
            <Button 
              variant="outline" 
              onClick={() => syncWhoopMutation.mutate()}
              disabled={syncWhoopMutation.isPending}
              data-testid="button-sync-whoop"
            >
              {syncWhoopMutation.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <Watch className="w-4 h-4 mr-2" />
                  Sync from WHOOP
                </>
              )}
            </Button>
          )}
          <Button variant="outline" onClick={() => setShowManageTypesDialog(true)} data-testid="button-manage-types">
            <Settings2 className="w-4 h-4 mr-2" />
            Manage Types
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-biomarker">
                <Plus className="w-4 h-4 mr-2" />
                Log Biomarker
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md" data-testid="dialog-add-biomarker">
              <DialogHeader>
                <DialogTitle>Log Biomarker</DialogTitle>
                <DialogDescription>Record a biomarker measurement</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Biomarker Type</Label>
                  <Select value={formData.biomarkerTypeId ? `custom-${formData.biomarkerTypeId}` : formData.type} onValueChange={handleTypeChange}>
                    <SelectTrigger id="type" data-testid="select-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BIOMARKER_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                      {customTypes.length > 0 && (
                        <>
                          <SelectItem value="divider" disabled>Custom Types</SelectItem>
                          {customTypes.map((type: any) => (
                            <SelectItem key={type.id} value={`custom-${type.id}`}>
                              {type.name} {type.category && `(${type.category})`}
                            </SelectItem>
                          ))}
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {formData.type === "custom" && !formData.biomarkerTypeId && (
                  <div className="space-y-2">
                    <Label htmlFor="custom-name">Custom Biomarker Name</Label>
                    <Input
                      id="custom-name"
                      placeholder="e.g., Vitamin D, Iron"
                      value={formData.customName}
                      onChange={(e) => setFormData({ ...formData, customName: e.target.value })}
                      data-testid="input-custom-name"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="value">Value</Label>
                    <Input
                      id="value"
                      type="number"
                      step="0.1"
                      placeholder="e.g., 95"
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      data-testid="input-value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Input
                      id="unit"
                      placeholder="e.g., mg/dL"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      disabled={formData.type !== "custom" || !!formData.biomarkerTypeId}
                      data-testid="input-unit"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      data-testid="input-date"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.measurementTime}
                      onChange={(e) => setFormData({ ...formData, measurementTime: e.target.value })}
                      data-testid="input-time"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="context">Context</Label>
                  <Select value={formData.context} onValueChange={(value) => setFormData({ ...formData, context: value })}>
                    <SelectTrigger id="context" data-testid="select-context">
                      <SelectValue placeholder="Select context" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONTEXT_OPTIONS.map(context => (
                        <SelectItem key={context} value={context}>{context}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any relevant details about this measurement"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    data-testid="input-notes"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  disabled={!formData.value || (formData.type === "custom" && !formData.biomarkerTypeId && !formData.customName) || createMutation.isPending}
                  data-testid="button-submit"
                >
                  Log Biomarker
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Custom Types Management Dialog */}
      <Dialog open={showManageTypesDialog} onOpenChange={setShowManageTypesDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="dialog-manage-types">
          <DialogHeader>
            <DialogTitle>Manage Custom Biomarker Types</DialogTitle>
            <DialogDescription>Create and manage your custom biomarker types with goal ranges</DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="list" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="list" data-testid="tab-list">My Types</TabsTrigger>
              <TabsTrigger value="create" data-testid="tab-create">{editingType ? "Edit Type" : "Create New"}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="list" className="space-y-4 mt-4">
              {customTypes.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No custom biomarker types yet. Create your first custom type!
                </p>
              ) : (
                <div className="space-y-3">
                  {customTypes.map((type: any) => (
                    <Card key={type.id} data-testid={`custom-type-${type.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{type.name}</h3>
                              {type.category && <Badge variant="outline">{type.category}</Badge>}
                            </div>
                            <p className="text-sm text-muted-foreground">Unit: {type.unit}</p>
                            {(type.minGoal || type.maxGoal || type.targetGoal) && (
                              <div className="flex items-center gap-4 text-sm mt-2">
                                {type.minGoal && <span>Min: {type.minGoal}</span>}
                                {type.targetGoal && <span className="text-primary font-medium">Target: {type.targetGoal}</span>}
                                {type.maxGoal && <span>Max: {type.maxGoal}</span>}
                              </div>
                            )}
                            {type.description && (
                              <p className="text-sm text-muted-foreground mt-2">{type.description}</p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEditCustomType(type)} data-testid={`button-edit-${type.id}`}>
                              Edit
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => deleteCustomTypeMutation.mutate(type.id)}
                              disabled={deleteCustomTypeMutation.isPending}
                              data-testid={`button-delete-type-${type.id}`}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="create" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ct-name">Biomarker Name *</Label>
                  <Input
                    id="ct-name"
                    placeholder="e.g., Vitamin D, Iron, Blood Pressure"
                    value={customTypeForm.name}
                    onChange={(e) => setCustomTypeForm({ ...customTypeForm, name: e.target.value })}
                    data-testid="input-ct-name"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="ct-unit">Unit *</Label>
                    <Input
                      id="ct-unit"
                      placeholder="e.g., ng/mL, mmHg"
                      value={customTypeForm.unit}
                      onChange={(e) => setCustomTypeForm({ ...customTypeForm, unit: e.target.value })}
                      data-testid="input-ct-unit"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ct-category">Category (optional)</Label>
                    <Input
                      id="ct-category"
                      placeholder="e.g., Vitamins, Hormones"
                      value={customTypeForm.category}
                      onChange={(e) => setCustomTypeForm({ ...customTypeForm, category: e.target.value })}
                      data-testid="input-ct-category"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="font-semibold">Goal Ranges (optional)</Label>
                  <p className="text-sm text-muted-foreground">Define healthy ranges for this biomarker</p>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="ct-min">Minimum</Label>
                    <Input
                      id="ct-min"
                      type="number"
                      step="0.1"
                      placeholder="Min value"
                      value={customTypeForm.minGoal}
                      onChange={(e) => setCustomTypeForm({ ...customTypeForm, minGoal: e.target.value })}
                      data-testid="input-ct-min"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ct-target">Target</Label>
                    <Input
                      id="ct-target"
                      type="number"
                      step="0.1"
                      placeholder="Optimal"
                      value={customTypeForm.targetGoal}
                      onChange={(e) => setCustomTypeForm({ ...customTypeForm, targetGoal: e.target.value })}
                      data-testid="input-ct-target"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ct-max">Maximum</Label>
                    <Input
                      id="ct-max"
                      type="number"
                      step="0.1"
                      placeholder="Max value"
                      value={customTypeForm.maxGoal}
                      onChange={(e) => setCustomTypeForm({ ...customTypeForm, maxGoal: e.target.value })}
                      data-testid="input-ct-max"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="ct-description">Description (optional)</Label>
                  <Textarea
                    id="ct-description"
                    placeholder="Add notes about this biomarker, what it measures, or reference ranges"
                    value={customTypeForm.description}
                    onChange={(e) => setCustomTypeForm({ ...customTypeForm, description: e.target.value })}
                    data-testid="input-ct-description"
                  />
                </div>
              </div>
              
              <DialogFooter>
                {editingType && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setEditingType(null);
                      resetCustomTypeForm();
                    }}
                    data-testid="button-cancel-edit"
                  >
                    Cancel
                  </Button>
                )}
                <Button 
                  onClick={handleCustomTypeSubmit}
                  disabled={!customTypeForm.name || !customTypeForm.unit || createCustomTypeMutation.isPending || updateCustomTypeMutation.isPending}
                  data-testid="button-save-type"
                >
                  {editingType ? "Update Type" : "Create Type"}
                </Button>
              </DialogFooter>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Biomarker Type Selection */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <Card 
          className={`hover-elevate cursor-pointer ${selectedType === "all" ? 'border-primary' : ''}`}
          onClick={() => setSelectedType("all")}
          data-testid="card-type-all"
        >
          <CardContent className="p-4 text-center">
            <p className="text-sm font-medium">All</p>
            <p className="text-xs text-muted-foreground">{biomarkers.length}</p>
          </CardContent>
        </Card>
        {BIOMARKER_TYPES.map(type => {
          const count = biomarkers.filter((b: any) => b.type === type.value).length;
          const Icon = type.icon;
          return (
            <Card
              key={type.value}
              className={`hover-elevate cursor-pointer ${selectedType === type.value ? 'border-primary' : ''}`}
              onClick={() => setSelectedType(type.value)}
              data-testid={`card-type-${type.value}`}
            >
              <CardContent className="p-4 text-center space-y-1">
                <Icon className={`w-4 h-4 mx-auto ${type.color}`} />
                <p className="text-xs font-medium truncate">{type.label}</p>
                <p className="text-xs text-muted-foreground">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Stats & Chart */}
      {selectedType !== "all" && stats && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Average</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold" data-testid="text-avg">{stats.avg.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">
                  {BIOMARKER_TYPES.find(t => t.value === selectedType)?.unit}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Minimum</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold" data-testid="text-min">{stats.min.toFixed(1)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Maximum</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold" data-testid="text-max">{stats.max.toFixed(1)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  {stats.trend === "up" && <TrendingUp className="w-5 h-5 text-green-500" />}
                  {stats.trend === "down" && <TrendingDown className="w-5 h-5 text-red-500" />}
                  {stats.trend === "stable" && <Minus className="w-5 h-5 text-gray-500" />}
                  <p className="text-xl font-bold capitalize">{stats.trend}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {chartData.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle>30-Day Trend</CardTitle>
                <CardDescription>
                  {BIOMARKER_TYPES.find(t => t.value === selectedType)?.label} over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Biomarker History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Measurement History
            {selectedType !== "all" && ` - ${BIOMARKER_TYPES.find(t => t.value === selectedType)?.label}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredBiomarkers.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {selectedType === "all" 
                ? "No biomarker measurements yet. Log your first measurement above!" 
                : "No measurements for this biomarker yet."}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredBiomarkers.map((biomarker: any) => {
                const biomarkerType = BIOMARKER_TYPES.find(t => t.value === biomarker.type);
                const customType = biomarker.biomarkerTypeId 
                  ? customTypes.find((t: any) => t.id === biomarker.biomarkerTypeId)
                  : null;
                const goalStatus = customType ? getGoalStatus(biomarker.value, customType) : null;
                const Icon = biomarkerType?.icon || Activity;
                const StatusIcon = goalStatus?.icon;
                
                return (
                  <div 
                    key={biomarker.id} 
                    className="flex items-start justify-between p-4 rounded-md border hover-elevate"
                    data-testid={`card-biomarker-${biomarker.id}`}
                  >
                    <div className="flex gap-3 flex-1">
                      <div className={`mt-1 ${biomarkerType?.color || 'text-gray-500'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">
                            {customType?.name || biomarker.customName || biomarkerType?.label || biomarker.type}
                          </span>
                          {biomarker.context && <Badge variant="outline">{biomarker.context}</Badge>}
                          {goalStatus && (
                            <Badge variant={goalStatus.status === "in-range" ? "default" : "secondary"} className="gap-1">
                              {StatusIcon && <StatusIcon className="w-3 h-3" />}
                              {goalStatus.label}
                            </Badge>
                          )}
                        </div>
                        <p className="text-2xl font-bold">
                          {biomarker.value} <span className="text-sm font-normal text-muted-foreground">{biomarker.unit}</span>
                        </p>
                        {customType && (customType.minGoal || customType.maxGoal) && (
                          <p className="text-sm text-muted-foreground">
                            Goal range: {customType.minGoal || '?'} - {customType.maxGoal || '?'} {customType.unit}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{format(parseISO(biomarker.date), "MMM dd, yyyy")}</span>
                          <span>•</span>
                          <span>{biomarker.measurementTime}</span>
                        </div>
                        {biomarker.notes && (
                          <p className="text-sm mt-2">{biomarker.notes}</p>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMutation.mutate(biomarker.id)}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-${biomarker.id}`}
                    >
                      Delete
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
