import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";
import { Search, Users, TrendingUp, Activity, Calendar, Plus } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import CoachProfileEditor from "@/components/CoachProfileEditor";

interface Client {
  relationship: any;
  user: {
    id: string;
    username: string;
    email: string;
  };
  healthMetrics: any;
  clientProfile: any;
  currentWorkoutPlan: any;
  latestBodyMetrics: any;
}

const coachProfileSchema = z.object({
  specialization: z.string().min(1, "Specialization is required"),
  certifications: z.string().optional(),
  bio: z.string().optional(),
  yearsExperience: z.number().min(0, "Years of experience must be positive").optional()
});

type CoachProfileForm = z.infer<typeof coachProfileSchema>;

const addClientSchema = z.object({
  clientEmail: z.string().email("Please enter a valid email address"),
  startDate: z.string().min(1, "Start date is required"),
  notes: z.string().optional(),
  
  // Client Profile Fields
  primaryGoal: z.enum(['weight_loss', 'muscle_gain', 'endurance', 'rehabilitation', 'general_fitness']).optional(),
  trainingExperience: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  workoutFrequency: z.number().min(1).max(7).optional(),
  sessionDuration: z.number().min(15).max(180).optional(),
  
  // Health Information
  medicalConditions: z.string().optional(),
  currentInjuries: z.string().optional(),
  medications: z.string().optional(),
  
  // Lifestyle
  dietType: z.enum(['omnivore', 'vegetarian', 'vegan', 'pescatarian', 'keto', 'paleo']).optional(),
  activityLevel: z.enum(['sedentary', 'lightly_active', 'moderately_active', 'very_active']).optional(),
  
  // Emergency Contact
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  emergencyContactRelation: z.string().optional()
});

type AddClientForm = z.infer<typeof addClientSchema>;

export default function CoachesDashboard() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addClientDialogOpen, setAddClientDialogOpen] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<CoachProfileForm>({
    resolver: zodResolver(coachProfileSchema),
    defaultValues: {
      specialization: "",
      certifications: "",
      bio: "",
      yearsExperience: 0
    }
  });

  const addClientForm = useForm<AddClientForm>({
    resolver: zodResolver(addClientSchema),
    defaultValues: {
      clientEmail: "",
      startDate: new Date().toISOString().split('T')[0],
      notes: "",
      primaryGoal: undefined,
      trainingExperience: undefined,
      workoutFrequency: 3,
      sessionDuration: 60,
      medicalConditions: "",
      currentInjuries: "",
      medications: "",
      dietType: undefined,
      activityLevel: undefined,
      emergencyContactName: "",
      emergencyContactPhone: "",
      emergencyContactRelation: ""
    }
  });

  const { data: coach, isLoading: coachLoading, error: coachError } = useQuery({
    queryKey: ['/api/coaches/me'],
    enabled: !!user,
    retry: false
  });

  const { data: clients = [], isLoading } = useQuery<Client[]>({
    queryKey: ['/api/coaches/clients'],
    enabled: !!coach,
    retry: false
  });

  const { data: unreviewedLogs = [] } = useQuery<any[]>({
    queryKey: ['/api/coaches/experience-logs/unreviewed'],
    enabled: !!coach,
    retry: false
  });

  const createCoachMutation = useMutation({
    mutationFn: async (data: CoachProfileForm) => {
      const payload = {
        specialization: data.specialization.split(',').map(s => s.trim()).filter(s => s),
        certifications: data.certifications ? data.certifications.split(',').map(c => c.trim()).filter(c => c) : [],
        bio: data.bio || undefined,
        yearsExperience: data.yearsExperience || undefined
      };
      
      const response = await fetch('/api/coaches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        credentials: 'include'
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create coach profile');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/coaches/me'] });
      setDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Coach profile created successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create coach profile",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: CoachProfileForm) => {
    createCoachMutation.mutate(data);
  };

  const addClientMutation = useMutation({
    mutationFn: async (data: AddClientForm) => {
      const payload = {
        clientEmail: data.clientEmail,
        startDate: data.startDate,
        notes: data.notes || undefined,
        clientProfile: {
          primaryGoal: data.primaryGoal,
          trainingExperience: data.trainingExperience,
          workoutFrequency: data.workoutFrequency,
          sessionDuration: data.sessionDuration,
          medicalConditions: data.medicalConditions ? data.medicalConditions.split(',').map(m => m.trim()).filter(m => m) : [],
          currentInjuries: data.currentInjuries ? data.currentInjuries.split(',').map(i => i.trim()).filter(i => i) : [],
          medications: data.medications ? data.medications.split(',').map(m => m.trim()).filter(m => m) : [],
          dietType: data.dietType,
          activityLevel: data.activityLevel,
          emergencyContactName: data.emergencyContactName || undefined,
          emergencyContactPhone: data.emergencyContactPhone || undefined,
          emergencyContactRelation: data.emergencyContactRelation || undefined,
          onboardingCompleted: true
        }
      };
      
      const response = await fetch('/api/coaches/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        credentials: 'include'
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add client');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/coaches/clients'] });
      setAddClientDialogOpen(false);
      addClientForm.reset();
      toast({
        title: "Success",
        description: "Client added successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add client",
        variant: "destructive"
      });
    }
  });

  const onAddClient = (data: AddClientForm) => {
    addClientMutation.mutate(data);
  };

  const filteredClients = clients.filter(client =>
    client.user?.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getProgressColor = (weight?: number, goalWeight?: number) => {
    if (!weight || !goalWeight) return "default";
    const diff = Math.abs(weight - goalWeight);
    if (diff < 5) return "success";
    if (diff < 10) return "warning";
    return "default";
  };

  // Check if user is logged in
  if (!user) {
    return (
      <div className="container max-w-4xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Please Log In</CardTitle>
            <CardDescription>
              You need to be logged in to access the coach dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/auth">
              <Button data-testid="button-login">Go to Login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show loading state while checking for coach profile
  if (coachLoading) {
    return (
      <div className="container max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading coach dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!coach) {
    return (
      <div className="container max-w-4xl mx-auto p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Create Your Coach Profile</CardTitle>
            <CardDescription>
              Set up your coach profile to start managing clients and tracking their progress.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-coach">Create Coach Profile</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]" data-testid="dialog-create-coach">
                <DialogHeader>
                  <DialogTitle>Create Coach Profile</DialogTitle>
                  <DialogDescription>
                    Set up your coach profile to start managing clients
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="specialization"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Specialization</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Strength Training, Weight Loss, Sports Performance" 
                              data-testid="input-specialization"
                              {...field} 
                            />
                          </FormControl>
                          <p className="text-xs text-muted-foreground">Separate multiple areas with commas</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="certifications"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Certifications (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., NASM-CPT, ACE, CSCS" 
                              data-testid="input-certifications"
                              {...field} 
                            />
                          </FormControl>
                          <p className="text-xs text-muted-foreground">Separate multiple certifications with commas</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="yearsExperience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Years of Experience (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              min="0"
                              placeholder="0" 
                              data-testid="input-years-experience"
                              {...field}
                              onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bio (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Tell clients about your coaching philosophy and experience..." 
                              rows={4}
                              data-testid="textarea-bio"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-end gap-3">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setDialogOpen(false)}
                        data-testid="button-cancel"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createCoachMutation.isPending}
                        data-testid="button-submit-coach"
                      >
                        {createCoachMutation.isPending ? "Creating..." : "Create Profile"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            
            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-3">What you'll get with your Coach Dashboard:</h3>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Users className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Client Management</p>
                    <p className="text-xs text-muted-foreground">Add and track multiple clients</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Activity className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Progress Tracking</p>
                    <p className="text-xs text-muted-foreground">Monitor body metrics and goals</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Workout Plans</p>
                    <p className="text-xs text-muted-foreground">Create and assign custom plans</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Performance Analytics</p>
                    <p className="text-xs text-muted-foreground">Review exercise logs with feedback</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">Coach Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your clients and track their progress
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setProfileEditorOpen(true)}
            data-testid="button-edit-profile"
          >
            Edit Profile
          </Button>
          <Dialog open={addClientDialogOpen} onOpenChange={setAddClientDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-client">
                <Plus className="h-4 w-4 mr-2" />
                Add Client
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto" data-testid="dialog-add-client">
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
              <DialogDescription>
                Complete client information to create a comprehensive profile
              </DialogDescription>
            </DialogHeader>
            <Form {...addClientForm}>
              <form onSubmit={addClientForm.handleSubmit(onAddClient)} className="space-y-4">
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="basic">Basic</TabsTrigger>
                    <TabsTrigger value="goals">Goals</TabsTrigger>
                    <TabsTrigger value="health">Health</TabsTrigger>
                    <TabsTrigger value="emergency">Emergency</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="basic" className="space-y-4">
                    <FormField
                      control={addClientForm.control}
                      name="clientEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Client Email *</FormLabel>
                          <FormControl>
                            <Input 
                              type="email"
                              placeholder="client@example.com" 
                              data-testid="input-client-email"
                              {...field} 
                            />
                          </FormControl>
                          <p className="text-xs text-muted-foreground">
                            User must have an existing account
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addClientForm.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date *</FormLabel>
                          <FormControl>
                            <Input 
                              type="date"
                              data-testid="input-start-date"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addClientForm.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Initial assessment notes..." 
                              rows={3}
                              data-testid="textarea-client-notes"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                  
                  <TabsContent value="goals" className="space-y-4">
                    <FormField
                      control={addClientForm.control}
                      name="primaryGoal"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Primary Goal</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-primary-goal">
                                <SelectValue placeholder="Select primary goal" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="weight_loss">Weight Loss</SelectItem>
                              <SelectItem value="muscle_gain">Muscle Gain</SelectItem>
                              <SelectItem value="endurance">Endurance</SelectItem>
                              <SelectItem value="rehabilitation">Rehabilitation</SelectItem>
                              <SelectItem value="general_fitness">General Fitness</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addClientForm.control}
                      name="trainingExperience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Training Experience</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-training-experience">
                                <SelectValue placeholder="Select experience level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={addClientForm.control}
                        name="workoutFrequency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Workouts/Week</FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                min="1"
                                max="7"
                                data-testid="input-workout-frequency"
                                {...field}
                                onChange={e => field.onChange(parseInt(e.target.value) || 3)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={addClientForm.control}
                        name="sessionDuration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Session Duration (min)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                min="15"
                                max="180"
                                data-testid="input-session-duration"
                                {...field}
                                onChange={e => field.onChange(parseInt(e.target.value) || 60)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={addClientForm.control}
                      name="dietType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Diet Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-diet-type">
                                <SelectValue placeholder="Select diet preference" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="omnivore">Omnivore</SelectItem>
                              <SelectItem value="vegetarian">Vegetarian</SelectItem>
                              <SelectItem value="vegan">Vegan</SelectItem>
                              <SelectItem value="pescatarian">Pescatarian</SelectItem>
                              <SelectItem value="keto">Keto</SelectItem>
                              <SelectItem value="paleo">Paleo</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addClientForm.control}
                      name="activityLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Activity Level</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-activity-level">
                                <SelectValue placeholder="Select activity level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="sedentary">Sedentary</SelectItem>
                              <SelectItem value="lightly_active">Lightly Active</SelectItem>
                              <SelectItem value="moderately_active">Moderately Active</SelectItem>
                              <SelectItem value="very_active">Very Active</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                  
                  <TabsContent value="health" className="space-y-4">
                    <FormField
                      control={addClientForm.control}
                      name="medicalConditions"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Medical Conditions</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Diabetes, Hypertension, etc. (comma-separated)" 
                              data-testid="input-medical-conditions"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addClientForm.control}
                      name="currentInjuries"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Injuries</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Knee pain, Shoulder injury, etc. (comma-separated)" 
                              data-testid="input-current-injuries"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addClientForm.control}
                      name="medications"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Medications</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Medication names (comma-separated)" 
                              data-testid="input-medications"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                  
                  <TabsContent value="emergency" className="space-y-4">
                    <FormField
                      control={addClientForm.control}
                      name="emergencyContactName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Emergency Contact Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Full name" 
                              data-testid="input-emergency-name"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addClientForm.control}
                      name="emergencyContactPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Emergency Contact Phone</FormLabel>
                          <FormControl>
                            <Input 
                              type="tel"
                              placeholder="+1 (555) 123-4567" 
                              data-testid="input-emergency-phone"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addClientForm.control}
                      name="emergencyContactRelation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Relationship</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Spouse, Parent, Sibling, etc." 
                              data-testid="input-emergency-relation"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                </Tabs>
                
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setAddClientDialogOpen(false)}
                    data-testid="button-cancel-add-client"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={addClientMutation.isPending}
                    data-testid="button-submit-add-client"
                  >
                    {addClientMutation.isPending ? "Adding..." : "Add Client"}
                  </Button>
                </div>
              </form>
            </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="card-stat-total-clients">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.length}</div>
            <p className="text-xs text-muted-foreground">Active relationships</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-unreviewed-logs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreviewedLogs.length}</div>
            <p className="text-xs text-muted-foreground">Experience logs to review</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-active-plans">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {clients.filter(c => c.currentWorkoutPlan).length}
            </div>
            <p className="text-xs text-muted-foreground">Clients with workout plans</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-progress">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progress Tracking</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {clients.filter(c => c.latestBodyMetrics).length}
            </div>
            <p className="text-xs text-muted-foreground">With recent measurements</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Clients</CardTitle>
              <CardDescription>View and manage your client list</CardDescription>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search clients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
                data-testid="input-search-clients"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No clients found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? "Try adjusting your search" : "Add your first client to get started"}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredClients.map((client) => (
                <Link
                  key={client.user?.id}
                  href={`/coach/clients/${client.user?.id}`}
                  data-testid={`link-client-${client.user?.id}`}
                >
                  <Card className="cursor-pointer hover-elevate active-elevate-2 transition-all">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarFallback>
                              {getInitials(client.user?.username || 'U')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="text-base" data-testid={`text-client-name-${client.user?.id}`}>
                              {client.user?.username}
                            </CardTitle>
                            <CardDescription className="text-sm">
                              {client.user?.email}
                            </CardDescription>
                          </div>
                        </div>
                        {client.clientProfile?.primaryGoal && (
                          <Badge variant="outline" data-testid={`badge-goal-${client.user?.id}`}>
                            {client.clientProfile.primaryGoal.replace('_', ' ')}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {client.latestBodyMetrics?.weight && (
                          <div>
                            <p className="text-muted-foreground">Current Weight</p>
                            <p className="font-medium" data-testid={`text-weight-${client.user?.id}`}>
                              {client.latestBodyMetrics.weight} lbs
                            </p>
                          </div>
                        )}
                        {client.healthMetrics?.goalWeight && (
                          <div>
                            <p className="text-muted-foreground">Goal Weight</p>
                            <p className="font-medium">
                              {client.healthMetrics.goalWeight} lbs
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {client.currentWorkoutPlan && (
                          <Badge variant="secondary" data-testid={`badge-has-plan-${client.user?.id}`}>
                            <Activity className="h-3 w-3 mr-1" />
                            Active Plan
                          </Badge>
                        )}
                        {client.clientProfile?.trainingExperience && (
                          <Badge variant="outline">
                            {client.clientProfile.trainingExperience}
                          </Badge>
                        )}
                        {client.latestBodyMetrics && (
                          <Badge
                            variant={getProgressColor(
                              client.latestBodyMetrics.weight,
                              client.healthMetrics?.goalWeight
                            ) as any}
                          >
                            <TrendingUp className="h-3 w-3 mr-1" />
                            Tracking
                          </Badge>
                        )}
                      </div>

                      {client.clientProfile?.currentInjuries?.length > 0 && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-destructive">
                            ⚠️ Current injuries: {client.clientProfile.currentInjuries.join(', ')}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Coach Profile Editor */}
      <CoachProfileEditor 
        open={profileEditorOpen} 
        onClose={() => setProfileEditorOpen(false)} 
      />
    </div>
  );
}
