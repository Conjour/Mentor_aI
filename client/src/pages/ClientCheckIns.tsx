import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertClientCheckInSchema, type ClientCheckIn } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Calendar, CheckCircle2, Clock, Upload, TrendingUp, Heart, Activity } from "lucide-react";
import { z } from "zod";
import { PhotoComparison } from "@/components/PhotoComparison";

const submitCheckInSchema = insertClientCheckInSchema.partial().extend({
  weight: z.number().optional(),
  chest: z.number().optional(),
  waist: z.number().optional(),
  hips: z.number().optional(),
  feelingScore: z.number().min(1).max(10).optional(),
  energyLevel: z.number().min(1).max(10).optional(),
  sleepQuality: z.number().min(1).max(10).optional(),
  stressLevel: z.number().min(1).max(10).optional(),
  trainingAdherence: z.number().min(0).max(100).optional(),
  nutritionAdherence: z.number().min(0).max(100).optional(),
});

export default function ClientCheckIns() {
  const { toast } = useToast();
  const [selectedCheckIn, setSelectedCheckIn] = useState<ClientCheckIn | null>(null);

  const { data: checkIns, isLoading } = useQuery<ClientCheckIn[]>({
    queryKey: ['/api/check-ins'],
  });

  const form = useForm<z.infer<typeof submitCheckInSchema>>({
    resolver: zodResolver(submitCheckInSchema),
    defaultValues: {
      weight: undefined,
      chest: undefined,
      waist: undefined,
      hips: undefined,
      feelingScore: 5,
      energyLevel: 5,
      sleepQuality: 5,
      stressLevel: 5,
      trainingAdherence: 80,
      nutritionAdherence: 80,
      wins: "",
      challenges: "",
      questionsForCoach: "",
      notes: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: z.infer<typeof submitCheckInSchema>) => {
      if (!selectedCheckIn) throw new Error("No check-in selected");
      return apiRequest('PUT', `/api/check-ins/${selectedCheckIn.id}/submit`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/check-ins'] });
      toast({
        title: "Check-in submitted!",
        description: "Your coach will review it soon.",
      });
      setSelectedCheckIn(null);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit check-in",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof submitCheckInSchema>) => {
    submitMutation.mutate(data);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" data-testid={`badge-status-pending`}><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'submitted':
        return <Badge variant="default" data-testid={`badge-status-submitted`}><CheckCircle2 className="w-3 h-3 mr-1" />Submitted</Badge>;
      case 'reviewed':
        return <Badge className="bg-green-600" data-testid={`badge-status-reviewed`}><TrendingUp className="w-3 h-3 mr-1" />Reviewed</Badge>;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedCheckIn) {
    return (
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Week {selectedCheckIn.weekNumber} Check-In</h1>
              <p className="text-muted-foreground">Due: {new Date(selectedCheckIn.dueDate).toLocaleDateString()}</p>
            </div>
            <Button variant="outline" onClick={() => setSelectedCheckIn(null)} data-testid="button-back">
              Back to List
            </Button>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Body Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Body Metrics
                  </CardTitle>
                  <CardDescription>Record your current measurements</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (lbs)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1" 
                            placeholder="165.5" 
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            value={field.value || ''}
                            data-testid="input-weight"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="chest"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chest (inches)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1" 
                            placeholder="38.5" 
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            value={field.value || ''}
                            data-testid="input-chest"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="waist"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Waist (inches)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1" 
                            placeholder="32.0" 
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            value={field.value || ''}
                            data-testid="input-waist"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="hips"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hips (inches)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1" 
                            placeholder="36.0" 
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            value={field.value || ''}
                            data-testid="input-hips"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Wellness Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Wellness Metrics
                  </CardTitle>
                  <CardDescription>Rate your well-being this week (1-10)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="feelingScore"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between">
                          <FormLabel>Overall Feeling</FormLabel>
                          <span className="text-sm font-medium">{field.value}/10</span>
                        </div>
                        <FormControl>
                          <Slider
                            min={1}
                            max={10}
                            step={1}
                            value={[field.value || 5]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            data-testid="slider-feeling"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="energyLevel"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between">
                          <FormLabel>Energy Level</FormLabel>
                          <span className="text-sm font-medium">{field.value}/10</span>
                        </div>
                        <FormControl>
                          <Slider
                            min={1}
                            max={10}
                            step={1}
                            value={[field.value || 5]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            data-testid="slider-energy"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sleepQuality"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between">
                          <FormLabel>Sleep Quality</FormLabel>
                          <span className="text-sm font-medium">{field.value}/10</span>
                        </div>
                        <FormControl>
                          <Slider
                            min={1}
                            max={10}
                            step={1}
                            value={[field.value || 5]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            data-testid="slider-sleep"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="stressLevel"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between">
                          <FormLabel>Stress Level</FormLabel>
                          <span className="text-sm font-medium">{field.value}/10</span>
                        </div>
                        <FormControl>
                          <Slider
                            min={1}
                            max={10}
                            step={1}
                            value={[field.value || 5]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            data-testid="slider-stress"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Adherence */}
              <Card>
                <CardHeader>
                  <CardTitle>Program Adherence</CardTitle>
                  <CardDescription>How well did you follow your program this week?</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="trainingAdherence"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between">
                          <FormLabel>Training Adherence</FormLabel>
                          <span className="text-sm font-medium">{field.value}%</span>
                        </div>
                        <FormControl>
                          <Slider
                            min={0}
                            max={100}
                            step={5}
                            value={[field.value || 80]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            data-testid="slider-training-adherence"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="nutritionAdherence"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between">
                          <FormLabel>Nutrition Adherence</FormLabel>
                          <span className="text-sm font-medium">{field.value}%</span>
                        </div>
                        <FormControl>
                          <Slider
                            min={0}
                            max={100}
                            step={5}
                            value={[field.value || 80]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            data-testid="slider-nutrition-adherence"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Subjective Feedback */}
              <Card>
                <CardHeader>
                  <CardTitle>Your Feedback</CardTitle>
                  <CardDescription>Share your experience this week</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="wins"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Wins & Successes</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="What went well this week?"
                            className="resize-none"
                            rows={3}
                            {...field}
                            value={field.value || ""}
                            data-testid="textarea-wins"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="challenges"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Challenges & Struggles</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="What was difficult this week?"
                            className="resize-none"
                            rows={3}
                            {...field}
                            value={field.value || ""}
                            data-testid="textarea-challenges"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="questionsForCoach"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Questions for Coach</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Any questions or concerns?"
                            className="resize-none"
                            rows={3}
                            {...field}
                            value={field.value || ""}
                            data-testid="textarea-questions"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedCheckIn(null)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitMutation.isPending}
                  data-testid="button-submit-checkin"
                >
                  {submitMutation.isPending ? "Submitting..." : "Submit Check-In"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">My Check-Ins</h1>
          <p className="text-muted-foreground">Track your weekly progress with your coach</p>
        </div>

        {/* Progress Photo Comparison */}
        {checkIns && checkIns.length > 0 && (
          <PhotoComparison 
            checkIns={checkIns} 
            title="Your Progress Journey"
            description="Compare your transformation across different weeks"
          />
        )}

        {checkIns && checkIns.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No check-ins yet</h3>
              <p className="text-muted-foreground text-center">
                Your coach will create check-ins for you to complete weekly
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {checkIns?.map((checkIn) => (
              <Card key={checkIn.id} className="hover-elevate cursor-pointer" onClick={() => setSelectedCheckIn(checkIn)}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>Week {checkIn.weekNumber}</CardTitle>
                      <CardDescription>
                        Due: {new Date(checkIn.dueDate).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    {getStatusBadge(checkIn.status || 'pending')}
                  </div>
                </CardHeader>
                <CardContent>
                  {checkIn.status === 'pending' && (
                    <Button className="w-full" data-testid={`button-fill-checkin-${checkIn.id}`}>
                      <Upload className="w-4 h-4 mr-2" />
                      Fill Out Check-In
                    </Button>
                  )}
                  {checkIn.status === 'submitted' && (
                    <p className="text-sm text-muted-foreground">
                      Submitted {checkIn.submittedAt ? new Date(checkIn.submittedAt).toLocaleDateString() : ''}
                    </p>
                  )}
                  {checkIn.status === 'reviewed' && checkIn.coachFeedback && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Coach Feedback:</p>
                      <p className="text-sm text-muted-foreground line-clamp-3">{checkIn.coachFeedback}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
