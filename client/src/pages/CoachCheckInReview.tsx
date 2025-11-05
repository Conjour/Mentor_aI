import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { type ClientCheckIn } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CheckCircle2, Clock, TrendingUp, User, Calendar, Heart, Activity, Target, MessageSquare } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { PhotoComparison } from "@/components/PhotoComparison";

export default function CoachCheckInReview() {
  const { toast } = useToast();
  const [selectedCheckIn, setSelectedCheckIn] = useState<ClientCheckIn | null>(null);
  const [coachFeedback, setCoachFeedback] = useState("");
  const [privateNotes, setPrivateNotes] = useState("");

  const { data: pendingCheckIns, isLoading } = useQuery<ClientCheckIn[]>({
    queryKey: ['/api/check-ins/pending'],
  });

  // Fetch all check-ins for the selected client to show progress journey
  const { data: clientCheckIns } = useQuery<ClientCheckIn[]>({
    queryKey: ['/api/check-ins/client', selectedCheckIn?.clientId],
    enabled: !!selectedCheckIn,
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ checkInId, feedback, notes }: { checkInId: string; feedback: string; notes: string }) => {
      return apiRequest(`/api/check-ins/${checkInId}/review`, {
        method: 'PUT',
        body: JSON.stringify({ coachFeedback: feedback, coachNotesPrivate: notes }),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/check-ins/pending'] });
      toast({
        title: "Review submitted!",
        description: "Your feedback has been sent to the client.",
      });
      setSelectedCheckIn(null);
      setCoachFeedback("");
      setPrivateNotes("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit review",
        variant: "destructive",
      });
    },
  });

  const handleSubmitReview = () => {
    if (!selectedCheckIn) return;
    if (!coachFeedback.trim()) {
      toast({
        title: "Feedback required",
        description: "Please provide feedback for the client",
        variant: "destructive",
      });
      return;
    }
    reviewMutation.mutate({
      checkInId: selectedCheckIn.id,
      feedback: coachFeedback,
      notes: privateNotes,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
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
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Review Check-In</h1>
              <p className="text-muted-foreground">Week {selectedCheckIn.weekNumber} - Client ID: {selectedCheckIn.clientId.slice(0, 8)}</p>
            </div>
            <Button variant="outline" onClick={() => setSelectedCheckIn(null)} data-testid="button-back">
              Back to Queue
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Client Data - Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Progress Photos */}
              {clientCheckIns && clientCheckIns.length > 0 && (
                <PhotoComparison 
                  checkIns={clientCheckIns} 
                  title="Client Progress Journey"
                  description="View transformation over time"
                />
              )}

              {/* Body Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Body Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {selectedCheckIn.weight && (
                      <div>
                        <p className="text-sm text-muted-foreground">Weight</p>
                        <p className="text-2xl font-bold" data-testid="text-weight">{selectedCheckIn.weight} lbs</p>
                      </div>
                    )}
                    {selectedCheckIn.chest && (
                      <div>
                        <p className="text-sm text-muted-foreground">Chest</p>
                        <p className="text-2xl font-bold" data-testid="text-chest">{selectedCheckIn.chest}"</p>
                      </div>
                    )}
                    {selectedCheckIn.waist && (
                      <div>
                        <p className="text-sm text-muted-foreground">Waist</p>
                        <p className="text-2xl font-bold" data-testid="text-waist">{selectedCheckIn.waist}"</p>
                      </div>
                    )}
                    {selectedCheckIn.hips && (
                      <div>
                        <p className="text-sm text-muted-foreground">Hips</p>
                        <p className="text-2xl font-bold" data-testid="text-hips">{selectedCheckIn.hips}"</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Wellness Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Wellness Scores (1-10)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedCheckIn.feelingScore && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Overall Feeling</Label>
                        <span className="text-sm font-medium">{selectedCheckIn.feelingScore}/10</span>
                      </div>
                      <Progress value={selectedCheckIn.feelingScore * 10} data-testid="progress-feeling" />
                    </div>
                  )}
                  {selectedCheckIn.energyLevel && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Energy Level</Label>
                        <span className="text-sm font-medium">{selectedCheckIn.energyLevel}/10</span>
                      </div>
                      <Progress value={selectedCheckIn.energyLevel * 10} data-testid="progress-energy" />
                    </div>
                  )}
                  {selectedCheckIn.sleepQuality && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Sleep Quality</Label>
                        <span className="text-sm font-medium">{selectedCheckIn.sleepQuality}/10</span>
                      </div>
                      <Progress value={selectedCheckIn.sleepQuality * 10} data-testid="progress-sleep" />
                    </div>
                  )}
                  {selectedCheckIn.stressLevel && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Stress Level</Label>
                        <span className="text-sm font-medium">{selectedCheckIn.stressLevel}/10</span>
                      </div>
                      <Progress value={selectedCheckIn.stressLevel * 10} className="[&>div]:bg-orange-500" data-testid="progress-stress" />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Adherence */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Program Adherence
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedCheckIn.trainingAdherence !== null && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Training Adherence</Label>
                        <span className="text-sm font-medium">{selectedCheckIn.trainingAdherence}%</span>
                      </div>
                      <Progress value={selectedCheckIn.trainingAdherence} data-testid="progress-training" />
                    </div>
                  )}
                  {selectedCheckIn.nutritionAdherence !== null && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Nutrition Adherence</Label>
                        <span className="text-sm font-medium">{selectedCheckIn.nutritionAdherence}%</span>
                      </div>
                      <Progress value={selectedCheckIn.nutritionAdherence} data-testid="progress-nutrition" />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Client Feedback */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Client Feedback
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedCheckIn.wins && (
                    <div>
                      <Label className="text-green-600">Wins & Successes</Label>
                      <p className="mt-2 text-sm whitespace-pre-wrap" data-testid="text-wins">{selectedCheckIn.wins}</p>
                    </div>
                  )}
                  {selectedCheckIn.challenges && (
                    <div>
                      <Label className="text-orange-600">Challenges & Struggles</Label>
                      <p className="mt-2 text-sm whitespace-pre-wrap" data-testid="text-challenges">{selectedCheckIn.challenges}</p>
                    </div>
                  )}
                  {selectedCheckIn.questionsForCoach && (
                    <div>
                      <Label className="text-blue-600">Questions for Coach</Label>
                      <p className="mt-2 text-sm whitespace-pre-wrap" data-testid="text-questions">{selectedCheckIn.questionsForCoach}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Coach Response - Right Column */}
            <div className="space-y-6">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle>Your Response</CardTitle>
                  <CardDescription>Provide feedback and notes for this check-in</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="coach-feedback">Coach Feedback (Visible to Client)</Label>
                    <Textarea
                      id="coach-feedback"
                      placeholder="Provide feedback, encouragement, and guidance..."
                      className="mt-2 resize-none"
                      rows={8}
                      value={coachFeedback}
                      onChange={(e) => setCoachFeedback(e.target.value)}
                      data-testid="textarea-coach-feedback"
                    />
                  </div>

                  <div>
                    <Label htmlFor="private-notes">Private Notes (Coach Only)</Label>
                    <Textarea
                      id="private-notes"
                      placeholder="Internal notes, observations, next steps..."
                      className="mt-2 resize-none"
                      rows={5}
                      value={privateNotes}
                      onChange={(e) => setPrivateNotes(e.target.value)}
                      data-testid="textarea-private-notes"
                    />
                  </div>

                  <Separator />

                  <Button 
                    className="w-full" 
                    onClick={handleSubmitReview}
                    disabled={reviewMutation.isPending}
                    data-testid="button-submit-review"
                  >
                    {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Check-In Review Queue</h1>
          <p className="text-muted-foreground">Review and respond to client check-ins</p>
        </div>

        {pendingCheckIns && pendingCheckIns.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
              <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
              <p className="text-muted-foreground text-center">
                No pending check-ins to review at this time
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingCheckIns?.map((checkIn) => (
              <Card 
                key={checkIn.id} 
                className="hover-elevate cursor-pointer" 
                onClick={() => setSelectedCheckIn(checkIn)}
                data-testid={`card-checkin-${checkIn.id}`}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>Week {checkIn.weekNumber}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <User className="w-3 h-3" />
                        Client: {checkIn.clientId.slice(0, 8)}
                      </CardDescription>
                    </div>
                    <Badge variant="default" data-testid={`badge-submitted-${checkIn.id}`}>
                      <Clock className="w-3 h-3 mr-1" />
                      Submitted
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {checkIn.submittedAt ? new Date(checkIn.submittedAt).toLocaleDateString() : 'N/A'}
                  </div>
                  
                  {checkIn.weight && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Weight:</span> <span className="font-medium">{checkIn.weight} lbs</span>
                    </div>
                  )}

                  <Button className="w-full mt-4" data-testid={`button-review-${checkIn.id}`}>
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Review Check-In
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
