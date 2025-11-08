import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { RewardBadge } from "@/components/RewardBadge";
import { ProgressChart } from "@/components/ProgressChart";
import { PrivateData } from "@/components/PrivateData";
import { Flame, Trophy, Target, Star, LogOut, Edit, X, Download, Trash2, AlertTriangle, Fingerprint, Settings, Volume2, Play, Pause, Loader2 } from "lucide-react";
import BMIScanner from "@/components/BMIScanner";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertHealthMetricsSchema, insertUserPreferencesSchema, type HealthMetrics, type UserStats, type Achievement, type UserPreferences } from "@shared/schema";
import { z } from "zod";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const healthMetricsFormSchema = insertHealthMetricsSchema.extend({
  age: z.coerce.number().min(13).max(120),
  weight: z.coerce.number().min(50).max(500),
  height: z.coerce.number().min(36).max(96),
  goalWeight: z.coerce.number().min(50).max(500).optional(),
  dailyCalorieGoal: z.coerce.number().min(1000).max(5000).optional(),
  proteinTarget: z.coerce.number().min(20).max(500).optional(),
  budget: z.coerce.number().min(1).max(1000).optional(),
});

type HealthMetricsForm = z.infer<typeof healthMetricsFormSchema>;

export default function Profile() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isBiometricDialogOpen, setIsBiometricDialogOpen] = useState(false);
  const [deviceName, setDeviceName] = useState("");
  const [selectedVoice, setSelectedVoice] = useState(localStorage.getItem('tts-voice') || 'nova');
  const [previewingVoice, setPreviewingVoice] = useState<string | null>(null);
  const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null);
  const [loadingPreview, setLoadingPreview] = useState<string | null>(null);

  const { data: healthMetrics, isLoading: metricsLoading } = useQuery<HealthMetrics | null>({
    queryKey: ['/api/users', user?.id, 'health-metrics'],
    enabled: !!user?.id,
  });

  const { data: stats } = useQuery<UserStats>({
    queryKey: ['/api/users', user?.id, 'stats'],
    enabled: !!user?.id,
  });

  const { data: achievements = [] } = useQuery<Achievement[]>({
    queryKey: ['/api/users', user?.id, 'achievements'],
    enabled: !!user?.id,
  });

  const { data: userPreferences } = useQuery<UserPreferences | null>({
    queryKey: ['/api/users', user?.id, 'preferences'],
    enabled: !!user?.id,
  });

  const { data: bodyScans = [], isLoading: scansLoading, isError: scansError } = useQuery<any[]>({
    queryKey: ['/api/users', user?.id, 'body-composition-scans'],
    enabled: !!user?.id,
  });

  const latestScan = bodyScans.length > 0 ? bodyScans[0] : null;

  const form = useForm<HealthMetricsForm>({
    resolver: zodResolver(healthMetricsFormSchema),
    defaultValues: {
      userId: user?.id || '',
      age: healthMetrics?.age ?? 25,
      weight: healthMetrics?.weight ?? 150,
      height: healthMetrics?.height ?? 68,
      goalWeight: healthMetrics?.goalWeight ?? 145,
      dailyCalorieGoal: healthMetrics?.dailyCalorieGoal ?? 2000,
      proteinTarget: healthMetrics?.proteinTarget ?? 150,
      goal: healthMetrics?.goal ?? 'general wellness',
      dietaryRestrictions: healthMetrics?.dietaryRestrictions ?? [],
      allergens: healthMetrics?.allergens ?? [],
      dietaryPreferences: healthMetrics?.dietaryPreferences ?? [],
      healthConditions: healthMetrics?.healthConditions ?? [],
      budget: healthMetrics?.budget ?? 50,
      location: healthMetrics?.location ?? 'United States',
      educationLevel: healthMetrics?.educationLevel ?? 'college',
    },
  });

  useEffect(() => {
    if (healthMetrics) {
      form.reset({
        userId: user?.id || '',
        age: healthMetrics.age ?? 25,
        weight: healthMetrics.weight ?? 150,
        height: healthMetrics.height ?? 68,
        goalWeight: healthMetrics.goalWeight ?? 145,
        dailyCalorieGoal: healthMetrics.dailyCalorieGoal ?? 2000,
        proteinTarget: healthMetrics.proteinTarget ?? 150,
        goal: healthMetrics.goal ?? 'general wellness',
        dietaryRestrictions: healthMetrics.dietaryRestrictions ?? [],
        allergens: healthMetrics.allergens ?? [],
        dietaryPreferences: healthMetrics.dietaryPreferences ?? [],
        healthConditions: healthMetrics.healthConditions ?? [],
        budget: healthMetrics.budget ?? 50,
        location: healthMetrics.location ?? 'United States',
        educationLevel: healthMetrics.educationLevel ?? 'college',
      });
    }
  }, [healthMetrics, user?.id, form]);

  const updateMetricsMutation = useMutation({
    mutationFn: async (data: HealthMetricsForm) => {
      return apiRequest('PUT', `/api/users/${user?.id}/health-metrics`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'health-metrics'] });
      toast({
        title: "Success",
        description: "Health metrics updated successfully",
      });
      setIsDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update health metrics",
        variant: "destructive",
      });
    },
  });

  const handleLogout = async () => {
    await logout();
  };

  const handleExportData = async () => {
    try {
      const response = await fetch(`/api/users/${user?.id}/export?format=json`, {
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mentorai-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Your data has been exported successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export data",
        variant: "destructive",
      });
    }
  };

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('DELETE', `/api/users/${user?.id}/account`, { confirmation: 'DELETE' });
    },
    onSuccess: () => {
      toast({
        title: "Account Deleted",
        description: "Your account has been permanently deleted",
      });
      logout();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete account",
        variant: "destructive",
      });
    },
  });

  const handleDeleteAccount = () => {
    if (deleteConfirmation === 'DELETE') {
      deleteAccountMutation.mutate();
    } else {
      toast({
        title: "Invalid confirmation",
        description: "Please type 'DELETE' to confirm",
        variant: "destructive",
      });
    }
  };

  const { data: webAuthnCredentials } = useQuery<Array<{ id: string; deviceName: string; createdAt: string }>>({
    queryKey: ['/api/users', user?.id, 'webauthn-credentials'],
    enabled: !!user?.id,
  });

  const setupBiometricMutation = useMutation({
    mutationFn: async () => {
      const { startRegistration } = await import('@simplewebauthn/browser');
      
      const optionsRes = await fetch('/api/webauthn/register-options', {
        method: 'POST',
        credentials: 'include',
      });
      
      if (!optionsRes.ok) throw new Error('Failed to get registration options');
      const options = await optionsRes.json();
      
      const credential = await startRegistration(options);
      
      const verifyRes = await fetch('/api/webauthn/register-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ credential, deviceName }),
      });
      
      if (!verifyRes.ok) throw new Error('Failed to verify registration');
      return verifyRes.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'webauthn-credentials'] });
      setIsBiometricDialogOpen(false);
      setDeviceName("");
      toast({
        title: "Success",
        description: "Biometric login has been set up successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set up biometric login",
        variant: "destructive",
      });
    },
  });

  const removeBiometricMutation = useMutation({
    mutationFn: async (credentialId: string) => {
      return apiRequest('DELETE', `/api/users/${user?.id}/webauthn-credentials/${credentialId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'webauthn-credentials'] });
      toast({
        title: "Success",
        description: "Biometric credential removed",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove credential",
        variant: "destructive",
      });
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: Partial<UserPreferences>) => {
      return apiRequest('PATCH', `/api/users/${user?.id}/preferences`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'preferences'] });
      toast({
        title: "Success",
        description: "Unit preferences updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update unit preferences",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: HealthMetricsForm) => {
    updateMetricsMutation.mutate(data);
  };

  // Helper to convert base64 to Blob (same as useSpeech hook)
  const base64ToBlob = (base64: string, mimeType: string): Blob => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  const getVoicePreviewText = (voiceName: string) => {
    const capitalizedName = voiceName.charAt(0).toUpperCase() + voiceName.slice(1);
    return `Hi, I'm ${capitalizedName}, and I'll be your narrator for Mentor!`;
  };

  const handleVoicePreview = async (voice: string) => {
    // Stop current preview if same voice clicked
    if (previewingVoice === voice && previewAudio) {
      previewAudio.pause();
      previewAudio.src = '';
      setPreviewingVoice(null);
      setPreviewAudio(null);
      return;
    }

    // Stop any other preview
    if (previewAudio) {
      previewAudio.pause();
      previewAudio.src = '';
      setPreviewAudio(null);
    }

    setLoadingPreview(voice);
    setPreviewingVoice(null);
    
    try {
      const sampleText = getVoicePreviewText(voice);
      
      // Use apiRequest like useSpeech does
      const response = await apiRequest('POST', '/api/text-to-speech', { text: sampleText, voice });

      if (!response.ok) {
        throw new Error('Failed to generate preview');
      }

      const data = await response.json();
      if (!data.audio) {
        throw new Error('No audio data received');
      }

      // Convert base64 to blob URL (same as useSpeech)
      const audioBlob = base64ToBlob(data.audio, 'audio/mpeg');
      const audioUrl = URL.createObjectURL(audioBlob);

      // Create audio element
      const audio = new Audio(audioUrl);

      audio.onended = () => {
        setPreviewingVoice(null);
        setPreviewAudio(null);
        setLoadingPreview(null);
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = () => {
        console.error('Audio playback error');
        setPreviewingVoice(null);
        setPreviewAudio(null);
        setLoadingPreview(null);
        URL.revokeObjectURL(audioUrl);
        toast({
          title: "Audio Error",
          description: "Failed to play audio. Please try again.",
          variant: "destructive",
        });
      };

      audio.onplay = () => {
        setLoadingPreview(null);
        setPreviewingVoice(voice);
      };

      setPreviewAudio(audio);
      await audio.play();
      
    } catch (error) {
      console.error('Voice preview error:', error);
      setLoadingPreview(null);
      setPreviewingVoice(null);
      setPreviewAudio(null);
      toast({
        title: "Preview Error",
        description: error instanceof Error ? error.message : "Failed to generate voice preview",
        variant: "destructive",
      });
    }
  };

  const handleVoiceSelect = (voice: string) => {
    setSelectedVoice(voice);
    localStorage.setItem('tts-voice', voice);
    toast({
      title: "Voice Updated",
      description: `Voice changed to ${voice}. Try it out on any educational page!`,
    });
  };

  const progressData = [
    { day: 'Mon', effort: 60, outcome: 45 },
    { day: 'Tue', effort: 70, outcome: 55 },
    { day: 'Wed', effort: 75, outcome: 65 },
    { day: 'Thu', effort: 85, outcome: 75 },
    { day: 'Fri', effort: 90, outcome: 85 },
    { day: 'Sat', effort: 95, outcome: 90 },
    { day: 'Sun', effort: 100, outcome: 95 },
  ];

  const userInitials = user?.username?.substring(0, 2).toUpperCase() || 'U';
  const memberSince = 'Recently';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Profile</h1>
        <p className="text-muted-foreground mt-1">Your wellness progress and achievements</p>
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-6 flex-wrap">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-chart-2 text-white">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-semibold">{user?.username}</h2>
            <p className="text-muted-foreground">Member since {memberSince}</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <Badge className="bg-chart-1 text-white">Level {stats?.level || 1}</Badge>
              <Badge variant="outline">{stats?.currentStreak || 0}-day streak</Badge>
              <Badge variant="outline">{stats?.totalChallenges || 0} challenges completed</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Achievements</h3>
          <div className="grid grid-cols-2 gap-4">
            {achievements.length > 0 ? (
              achievements.map((achievement) => (
                <RewardBadge
                  key={achievement.id}
                  icon={achievement.icon === 'flame' ? Flame : achievement.icon === 'trophy' ? Trophy : achievement.icon === 'target' ? Target : Star}
                  name={achievement.name}
                  description={achievement.description}
                  unlocked={achievement.unlocked || false}
                />
              ))
            ) : (
              <>
                <RewardBadge icon={Flame} name="Week Warrior" description="7-day streak" unlocked={false} />
                <RewardBadge icon={Trophy} name="Challenge Master" description="10 challenges" unlocked={false} />
                <RewardBadge icon={Target} name="Goal Crusher" description="Hit all goals" unlocked={false} />
                <RewardBadge icon={Star} name="Consistency King" description="30-day streak" unlocked={false} />
              </>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Stats Overview</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Challenges</span>
              <span className="font-mono font-semibold text-lg">{stats?.totalChallenges || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Current Streak</span>
              <span className="font-mono font-semibold text-lg">{stats?.currentStreak || 0} days</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Meals Logged</span>
              <span className="font-mono font-semibold text-lg">{stats?.totalMeals || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Reflections Completed</span>
              <span className="font-mono font-semibold text-lg">{stats?.totalReflections || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">MentoraI Currency</span>
              <span className="font-mono font-semibold text-lg text-primary">{stats?.currency || 0}</span>
            </div>
          </div>
        </Card>
      </div>

      <ProgressChart title="Dedication Survey: Effort vs Outcome" data={progressData} />

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Health Metrics</h3>
          <div className="flex gap-2">
            <BMIScanner 
              userId={user?.id || ''} 
              onComplete={() => {
                queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'health-metrics'] });
              }}
            />
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-update-metrics">
                  <Edit className="h-4 w-4 mr-2" />
                  {healthMetrics ? 'Update' : 'Set Up'} Metrics
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Health Metrics</DialogTitle>
                <DialogDescription>
                  Update your health information to get personalized nutrition plans
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Age</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-age" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="weight"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Weight (kg or lbs)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-weight" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="height"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Height (inches or feet)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-height" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="goalWeight"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Goal Weight (kg or lbs)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-goal-weight" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dailyCalorieGoal"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Daily Calorie Goal</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-calorie-goal" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="proteinTarget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Protein Target (g)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-protein-target" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="goal"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Wellness Goal</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value || 'general wellness'}>
                            <FormControl>
                              <SelectTrigger data-testid="select-goal">
                                <SelectValue placeholder="Select a goal" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="weight loss">Weight Loss</SelectItem>
                              <SelectItem value="muscle gain">Muscle Gain</SelectItem>
                              <SelectItem value="general wellness">General Wellness</SelectItem>
                              <SelectItem value="athletic performance">Athletic Performance</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="budget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Daily Food Budget ($)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-budget" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value || ''} placeholder="City, Country" data-testid="input-location" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="educationLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Education Level</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value || 'college'}>
                            <FormControl>
                              <SelectTrigger data-testid="select-education">
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="high school">High School</SelectItem>
                              <SelectItem value="college">College</SelectItem>
                              <SelectItem value="graduate">Graduate</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="allergens"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Allergens (Must Avoid)</FormLabel>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {field.value?.map((allergen) => (
                              <Badge key={allergen} variant="destructive" className="gap-1">
                                {allergen}
                                <X
                                  className="h-3 w-3 cursor-pointer"
                                  onClick={() => {
                                    field.onChange(field.value?.filter((a) => a !== allergen));
                                  }}
                                  data-testid={`remove-allergen-${allergen}`}
                                />
                              </Badge>
                            ))}
                          </div>
                          <Select
                            onValueChange={(value) => {
                              if (!field.value?.includes(value)) {
                                field.onChange([...(field.value || []), value]);
                              }
                            }}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-allergens">
                                <SelectValue placeholder="Add allergen" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="peanuts">Peanuts</SelectItem>
                              <SelectItem value="tree nuts">Tree Nuts</SelectItem>
                              <SelectItem value="milk">Milk/Dairy</SelectItem>
                              <SelectItem value="eggs">Eggs</SelectItem>
                              <SelectItem value="wheat">Wheat/Gluten</SelectItem>
                              <SelectItem value="soy">Soy</SelectItem>
                              <SelectItem value="fish">Fish</SelectItem>
                              <SelectItem value="shellfish">Shellfish</SelectItem>
                              <SelectItem value="sesame">Sesame</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dietaryPreferences"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dietary Preferences</FormLabel>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {field.value?.map((pref) => (
                              <Badge key={pref} variant="secondary" className="gap-1">
                                {pref}
                                <X
                                  className="h-3 w-3 cursor-pointer"
                                  onClick={() => {
                                    field.onChange(field.value?.filter((p) => p !== pref));
                                  }}
                                  data-testid={`remove-preference-${pref}`}
                                />
                              </Badge>
                            ))}
                          </div>
                          <Select
                            onValueChange={(value) => {
                              if (!field.value?.includes(value)) {
                                field.onChange([...(field.value || []), value]);
                              }
                            }}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-dietary-preferences">
                                <SelectValue placeholder="Add dietary preference" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="vegan">Vegan</SelectItem>
                              <SelectItem value="vegetarian">Vegetarian</SelectItem>
                              <SelectItem value="halal">Halal</SelectItem>
                              <SelectItem value="kosher">Kosher</SelectItem>
                              <SelectItem value="low-fodmap">Low FODMAP</SelectItem>
                              <SelectItem value="paleo">Paleo</SelectItem>
                              <SelectItem value="keto">Keto</SelectItem>
                              <SelectItem value="dairy-free">Dairy-Free</SelectItem>
                              <SelectItem value="gluten-free">Gluten-Free</SelectItem>
                              <SelectItem value="low-carb">Low-Carb</SelectItem>
                              <SelectItem value="pescatarian">Pescatarian</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={updateMetricsMutation.isPending} data-testid="button-save-metrics">
                      {updateMetricsMutation.isPending ? 'Saving...' : 'Save Metrics'}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
        {metricsLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : healthMetrics ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Current Weight</p>
              <p className="font-mono font-semibold text-xl">
                <PrivateData>{healthMetrics.weight} {userPreferences?.weightUnit || 'lbs'}</PrivateData>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Goal Weight</p>
              <p className="font-mono font-semibold text-xl">
                <PrivateData>{healthMetrics.goalWeight || 'Not set'} {healthMetrics.goalWeight ? (userPreferences?.weightUnit || 'lbs') : ''}</PrivateData>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">BMI</p>
              <p className="font-mono font-semibold text-xl" data-testid="text-profile-bmi">
                <PrivateData>
                  {scansLoading ? (
                    <span className="text-muted-foreground">Loading...</span>
                  ) : scansError ? (
                    <span className="text-destructive text-sm">Error</span>
                  ) : latestScan?.bmi ? (
                    <span className={
                      latestScan.bmi < 18.5 ? 'text-blue-600 dark:text-blue-400' :
                      latestScan.bmi < 25 ? 'text-green-600 dark:text-green-400' :
                      latestScan.bmi < 30 ? 'text-yellow-600 dark:text-yellow-400' :
                      'text-red-600 dark:text-red-400'
                    }>
                      {latestScan.bmi.toFixed(1)}
                    </span>
                  ) : 'Not set'}
                </PrivateData>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Daily Calorie Goal</p>
              <p className="font-mono font-semibold text-xl">
                <PrivateData>{healthMetrics.dailyCalorieGoal || 2000}</PrivateData>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Protein Target</p>
              <p className="font-mono font-semibold text-xl">
                <PrivateData>{healthMetrics.proteinTarget || 150}g</PrivateData>
              </p>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground">No health metrics set. Click 'Set Up Metrics' to get started.</p>
        )}
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Unit Preferences
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Choose your preferred units for weight, height, distance, and temperature
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium mb-2 block">Weight Unit</label>
            <Select
              value={userPreferences?.weightUnit || 'lbs'}
              onValueChange={(value) => updatePreferencesMutation.mutate({ weightUnit: value as 'lbs' | 'kg' })}
            >
              <SelectTrigger data-testid="select-weight-unit">
                <SelectValue placeholder="Select weight unit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lbs">Pounds (lbs)</SelectItem>
                <SelectItem value="kg">Kilograms (kg)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Height Unit</label>
            <Select
              value={userPreferences?.heightUnit || 'inches'}
              onValueChange={(value) => updatePreferencesMutation.mutate({ heightUnit: value as 'inches' | 'cm' | 'feet' })}
            >
              <SelectTrigger data-testid="select-height-unit">
                <SelectValue placeholder="Select height unit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="inches">Inches</SelectItem>
                <SelectItem value="feet">Feet</SelectItem>
                <SelectItem value="cm">Centimeters (cm)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Distance Unit</label>
            <Select
              value={userPreferences?.distanceUnit || 'miles'}
              onValueChange={(value) => updatePreferencesMutation.mutate({ distanceUnit: value as 'miles' | 'km' })}
            >
              <SelectTrigger data-testid="select-distance-unit">
                <SelectValue placeholder="Select distance unit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="miles">Miles</SelectItem>
                <SelectItem value="km">Kilometers (km)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Temperature Unit</label>
            <Select
              value={userPreferences?.temperatureUnit || 'fahrenheit'}
              onValueChange={(value) => updatePreferencesMutation.mutate({ temperatureUnit: value as 'fahrenheit' | 'celsius' })}
            >
              <SelectTrigger data-testid="select-temperature-unit">
                <SelectValue placeholder="Select temperature unit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
                <SelectItem value="celsius">Celsius (°C)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold flex items-center gap-2">
              <Volume2 className="h-5 w-5" />
              Text-to-Speech Voice
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Choose your preferred AI voice and preview each option
            </p>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { value: 'alloy', name: 'Alloy', description: 'Neutral, balanced tone' },
            { value: 'echo', name: 'Echo', description: 'Male, clear and professional' },
            { value: 'fable', name: 'Fable', description: 'British accent, expressive' },
            { value: 'onyx', name: 'Onyx', description: 'Deep male, authoritative' },
            { value: 'nova', name: 'Nova', description: 'Female, warm and friendly', recommended: true },
            { value: 'shimmer', name: 'Shimmer', description: 'Female, bright and engaging' },
          ].map((voice) => (
            <div
              key={voice.value}
              className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer hover-elevate transition-all ${
                selectedVoice === voice.value ? 'border-primary bg-primary/5' : 'border-border'
              }`}
              onClick={() => handleVoiceSelect(voice.value)}
              data-testid={`voice-option-${voice.value}`}
            >
              <div className="flex items-center gap-3 flex-1">
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  selectedVoice === voice.value ? 'border-primary' : 'border-muted-foreground'
                }`}>
                  {selectedVoice === voice.value && (
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{voice.name}</span>
                    {voice.recommended && (
                      <Badge variant="secondary" className="text-xs">Recommended</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{voice.description}</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleVoicePreview(voice.value);
                }}
                disabled={loadingPreview === voice.value}
                data-testid={`button-preview-${voice.value}`}
              >
                {loadingPreview === voice.value ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : previewingVoice === voice.value ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </Button>
            </div>
          ))}
          <p className="text-xs text-muted-foreground mt-3">
            Natural-sounding AI voices powered by OpenAI. Click play to preview each voice, then select your favorite.
          </p>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Privacy & Data</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b">
            <div>
              <h4 className="font-medium">Biometric Login</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Use fingerprint or face recognition to log in
              </p>
              {webAuthnCredentials && webAuthnCredentials.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {webAuthnCredentials.map((cred) => (
                    <Badge key={cred.id} variant="secondary" className="gap-1">
                      {cred.deviceName}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeBiometricMutation.mutate(cred.id)}
                        data-testid={`remove-biometric-${cred.id}`}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <Dialog open={isBiometricDialogOpen} onOpenChange={setIsBiometricDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-setup-biometric">
                  <Fingerprint className="h-4 w-4 mr-2" />
                  {webAuthnCredentials && webAuthnCredentials.length > 0 ? 'Add Device' : 'Set Up'}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Set Up Biometric Login</DialogTitle>
                  <DialogDescription>
                    Use your fingerprint or face recognition to quickly and securely log in to your account.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <label className="text-sm font-medium">Device Name (optional)</label>
                    <Input
                      value={deviceName}
                      onChange={(e) => setDeviceName(e.target.value)}
                      placeholder="e.g., My Phone, My Laptop"
                      className="mt-2"
                      data-testid="input-device-name"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setIsBiometricDialogOpen(false);
                        setDeviceName("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => setupBiometricMutation.mutate()}
                      disabled={setupBiometricMutation.isPending}
                      data-testid="button-confirm-biometric"
                    >
                      {setupBiometricMutation.isPending ? 'Setting up...' : 'Set Up Biometric'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex items-center justify-between pb-3 border-b">
            <div>
              <h4 className="font-medium">Export Your Data</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Download all your data in JSON format
              </p>
            </div>
            <Button variant="outline" onClick={handleExportData} data-testid="button-export-data">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </div>
          
          <div className="flex items-center justify-between pt-2">
            <div>
              <h4 className="font-medium text-destructive">Delete Account</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Permanently delete your account and all data
              </p>
            </div>
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive" data-testid="button-delete-account">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Account
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    Delete Account
                  </DialogTitle>
                  <DialogDescription>
                    This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <label className="text-sm font-medium">
                      Type <span className="font-mono bg-muted px-1">DELETE</span> to confirm
                    </label>
                    <Input
                      value={deleteConfirmation}
                      onChange={(e) => setDeleteConfirmation(e.target.value)}
                      placeholder="Type DELETE"
                      className="mt-2"
                      data-testid="input-delete-confirmation"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setIsDeleteDialogOpen(false);
                        setDeleteConfirmation("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={handleDeleteAccount}
                      disabled={deleteAccountMutation.isPending || deleteConfirmation !== 'DELETE'}
                      data-testid="button-confirm-delete"
                    >
                      {deleteAccountMutation.isPending ? 'Deleting...' : 'Delete My Account'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </Card>
    </div>
  );
}
