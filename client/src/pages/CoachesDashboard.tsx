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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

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
  notes: z.string().optional()
});

type AddClientForm = z.infer<typeof addClientSchema>;

export default function CoachesDashboard() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addClientDialogOpen, setAddClientDialogOpen] = useState(false);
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
      notes: ""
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
      const response = await fetch('/api/coaches/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          clientEmail: data.clientEmail,
          startDate: data.startDate,
          notes: data.notes || undefined
        }),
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
        <Dialog open={addClientDialogOpen} onOpenChange={setAddClientDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-client">
              <Plus className="h-4 w-4 mr-2" />
              Add Client
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]" data-testid="dialog-add-client">
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
              <DialogDescription>
                Add a new client to your coaching roster by entering their email address
              </DialogDescription>
            </DialogHeader>
            <Form {...addClientForm}>
              <form onSubmit={addClientForm.handleSubmit(onAddClient)} className="space-y-4">
                <FormField
                  control={addClientForm.control}
                  name="clientEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client Email</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="client@example.com" 
                          data-testid="input-client-email"
                          {...field} 
                        />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">
                        Enter the email address of your client (they must have an account)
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
                      <FormLabel>Start Date</FormLabel>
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
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Add any initial notes about this client..." 
                          rows={3}
                          data-testid="textarea-client-notes"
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
    </div>
  );
}
