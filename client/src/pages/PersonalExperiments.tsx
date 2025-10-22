import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPersonalExperimentSchema, type PersonalExperiment } from "@shared/schema";
import { z } from "zod";
import { Plus, Beaker, TrendingUp, Calendar, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { VoiceInput } from "@/components/VoiceInput";

const formSchema = insertPersonalExperimentSchema.omit({ userId: true }).extend({
  endDate: z.string().optional().transform((val) => val && val.trim() !== '' ? val : null),
  outcomeMetrics: z.string().optional().transform((val) => val ? val.split(',').map(m => m.trim()) : []),
});

export default function PersonalExperiments() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedExperiment, setSelectedExperiment] = useState<PersonalExperiment | null>(null);

  const { data: experiments = [], isLoading } = useQuery<PersonalExperiment[]>({
    queryKey: ['/api/users', user?.id, 'experiments'],
    enabled: !!user?.id,
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      hypothesis: "",
      protocol: "",
      startDate: new Date().toISOString().split('T')[0],
      endDate: "",
      status: "active",
      outcomeMetrics: "",
      results: "",
      significance: "",
    },
  });

  const createExperiment = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      return apiRequest('POST', `/api/users/${user?.id}/experiments`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'experiments'] });
      setCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Experiment created",
        description: "Your N-of-1 experiment has been started.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create experiment.",
        variant: "destructive",
      });
    },
  });

  const updateExperiment = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<PersonalExperiment> }) => {
      return apiRequest('PATCH', `/api/users/${user?.id}/experiments/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'experiments'] });
      toast({
        title: "Experiment updated",
        description: "Your experiment has been updated.",
      });
    },
  });

  const deleteExperiment = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/users/${user?.id}/experiments/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'experiments'] });
      setSelectedExperiment(null);
      toast({
        title: "Experiment deleted",
        description: "Your experiment has been deleted.",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createExperiment.mutate(data);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'completed':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'paused':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Beaker className="h-8 w-8 text-primary" />
              N-of-1 Experiments
            </h1>
            <p className="text-muted-foreground mt-1">
              Run personal experiments to discover what works for your unique biology
            </p>
          </div>
          
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-experiment">
                <Plus className="h-4 w-4 mr-2" />
                New Experiment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create N-of-1 Experiment</DialogTitle>
                <DialogDescription>
                  Design a personal experiment to test interventions and track outcomes
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Experiment Title</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g., Effect of Magnesium on Sleep Quality" data-testid="input-title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hypothesis"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>Hypothesis</FormLabel>
                          <VoiceInput
                            onTranscript={(text) => field.onChange(field.value + (field.value ? ' ' : '') + text)}
                            testId="voice-input-hypothesis"
                          />
                        </div>
                        <FormControl>
                          <Textarea {...field} placeholder="What do you expect to happen?" data-testid="textarea-hypothesis" />
                        </FormControl>
                        <FormDescription>
                          State your expected outcome clearly
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="protocol"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>Protocol</FormLabel>
                          <VoiceInput
                            onTranscript={(text) => field.onChange(field.value + (field.value ? ' ' : '') + text)}
                            testId="voice-input-protocol"
                          />
                        </div>
                        <FormControl>
                          <Textarea {...field} placeholder="Describe your experimental design and procedures" data-testid="textarea-protocol" />
                        </FormControl>
                        <FormDescription>
                          Include dosage, timing, control periods, and methodology
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" data-testid="input-start-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date (Optional)</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" data-testid="input-end-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="outcomeMetrics"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Outcome Metrics</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g., Sleep quality, Energy level, Mood" data-testid="input-outcome-metrics" />
                        </FormControl>
                        <FormDescription>
                          Comma-separated list of metrics you'll track
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button type="submit" disabled={createExperiment.isPending} data-testid="button-submit-experiment">
                      {createExperiment.isPending ? "Creating..." : "Create Experiment"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-1/2 mt-2" />
                </CardHeader>
                <CardContent>
                  <div className="h-20 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : experiments.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Beaker className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No experiments yet</h3>
              <p className="text-muted-foreground mb-4">
                Start your first N-of-1 experiment to discover what works for you
              </p>
              <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-first-experiment">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Experiment
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {experiments.map((experiment) => (
              <Card 
                key={experiment.id} 
                className="hover-elevate cursor-pointer" 
                onClick={() => setSelectedExperiment(experiment)}
                data-testid={`card-experiment-${experiment.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{experiment.title}</CardTitle>
                      <CardDescription className="mt-1 line-clamp-2">
                        {experiment.hypothesis}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(experiment.status)} data-testid={`badge-status-${experiment.id}`}>
                      {experiment.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {format(new Date(experiment.startDate), 'MMM d, yyyy')}
                      {experiment.endDate && ` - ${format(new Date(experiment.endDate), 'MMM d, yyyy')}`}
                    </span>
                  </div>
                  {experiment.outcomeMetrics && experiment.outcomeMetrics.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {experiment.outcomeMetrics.map((metric, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          {metric}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {selectedExperiment && (
          <Dialog open={!!selectedExperiment} onOpenChange={() => setSelectedExperiment(null)}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <DialogTitle className="text-2xl">{selectedExperiment.title}</DialogTitle>
                    <Badge className={`${getStatusColor(selectedExperiment.status)} mt-2`}>
                      {selectedExperiment.status}
                    </Badge>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Hypothesis
                  </h3>
                  <p className="text-muted-foreground">{selectedExperiment.hypothesis}</p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Protocol</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{selectedExperiment.protocol}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold mb-2">Start Date</h3>
                    <p className="text-muted-foreground">{format(new Date(selectedExperiment.startDate), 'MMMM d, yyyy')}</p>
                  </div>
                  {selectedExperiment.endDate && (
                    <div>
                      <h3 className="font-semibold mb-2">End Date</h3>
                      <p className="text-muted-foreground">{format(new Date(selectedExperiment.endDate), 'MMMM d, yyyy')}</p>
                    </div>
                  )}
                </div>

                {selectedExperiment.outcomeMetrics && selectedExperiment.outcomeMetrics.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Outcome Metrics</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedExperiment.outcomeMetrics.map((metric, idx) => (
                        <Badge key={idx} variant="outline">
                          {metric}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedExperiment.results && (
                  <div>
                    <h3 className="font-semibold mb-2">Results</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{selectedExperiment.results}</p>
                  </div>
                )}

                {selectedExperiment.significance && (
                  <div>
                    <h3 className="font-semibold mb-2">Statistical Significance</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{selectedExperiment.significance}</p>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-4 border-t">
                  <Select
                    value={selectedExperiment.status}
                    onValueChange={(value) => updateExperiment.mutate({ id: selectedExperiment.id, data: { status: value } })}
                  >
                    <SelectTrigger className="w-40" data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this experiment?')) {
                        deleteExperiment.mutate(selectedExperiment.id);
                      }
                    }}
                    data-testid="button-delete-experiment"
                  >
                    Delete Experiment
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
