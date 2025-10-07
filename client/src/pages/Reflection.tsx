import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Reflection } from "@shared/schema";
import { format, startOfWeek } from "date-fns";
import { VoiceInput } from "@/components/VoiceInput";

export default function Reflection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [wentWell, setWentWell] = useState("");
  const [challenges, setChallenges] = useState("");
  const [learnings, setLearnings] = useState("");
  const [goals, setGoals] = useState("");
  const [viewingReflection, setViewingReflection] = useState<Reflection | null>(null);
  
  const today = new Date();
  const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekOfDate = format(currentWeekStart, 'yyyy-MM-dd');

  const { data: reflections = [], isLoading: reflectionsLoading } = useQuery<Reflection[]>({
    queryKey: ['/api/users', user?.id, 'reflections'],
    enabled: !!user?.id,
  });

  const { data: currentReflection } = useQuery<Reflection | null>({
    queryKey: ['/api/users', user?.id, 'reflections', weekOfDate],
    enabled: !!user?.id && !viewingReflection,
  });

  useEffect(() => {
    if (currentReflection && !viewingReflection) {
      setWentWell(currentReflection.wentWell || "");
      setChallenges(currentReflection.challenges || "");
      setLearnings(currentReflection.learnings || "");
      setGoals(currentReflection.goals || "");
    }
  }, [currentReflection, viewingReflection]);

  const createReflectionMutation = useMutation({
    mutationFn: async (data: { weekOf: string; wentWell?: string; challenges?: string; learnings?: string; goals?: string }) => {
      return apiRequest('POST', `/api/users/${user?.id}/reflections`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'reflections'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'reflections', weekOfDate] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'stats'] });
      toast({
        title: "Reflection saved!",
        description: "You earned 100 WellPath points!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save reflection",
        variant: "destructive",
      });
    },
  });

  const updateReflectionMutation = useMutation({
    mutationFn: async (data: { id: string; wentWell?: string; challenges?: string; learnings?: string; goals?: string }) => {
      const { id, ...updates } = data;
      return apiRequest('PATCH', `/api/users/${user?.id}/reflections/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'reflections'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'reflections', weekOfDate] });
      toast({
        title: "Reflection updated!",
        description: "Your changes have been saved.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update reflection",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    const data = {
      weekOf: weekOfDate,
      wentWell: wentWell || undefined,
      challenges: challenges || undefined,
      learnings: learnings || undefined,
      goals: goals || undefined,
    };

    if (currentReflection) {
      updateReflectionMutation.mutate({ id: currentReflection.id, ...data });
    } else {
      createReflectionMutation.mutate(data);
    }
  };

  const handleViewReflection = (reflection: Reflection) => {
    setViewingReflection(reflection);
    setWentWell(reflection.wentWell || "");
    setChallenges(reflection.challenges || "");
    setLearnings(reflection.learnings || "");
    setGoals(reflection.goals || "");
  };

  const handleBackToCurrent = () => {
    setViewingReflection(null);
    if (currentReflection) {
      setWentWell(currentReflection.wentWell || "");
      setChallenges(currentReflection.challenges || "");
      setLearnings(currentReflection.learnings || "");
      setGoals(currentReflection.goals || "");
    } else {
      setWentWell("");
      setChallenges("");
      setLearnings("");
      setGoals("");
    }
  };

  const isSaving = createReflectionMutation.isPending || updateReflectionMutation.isPending;
  const displayWeek = viewingReflection 
    ? format(new Date(viewingReflection.weekOf), 'MMMM d, yyyy')
    : format(currentWeekStart, 'MMMM d, yyyy');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Weekly Reflection</h1>
        <p className="text-muted-foreground mt-1">Take time to review your progress and insights</p>
      </div>

      <Card className="p-6">
        {viewingReflection && (
          <Button
            variant="ghost"
            size="sm"
            className="mb-4"
            onClick={handleBackToCurrent}
            data-testid="button-back-to-current"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to current week
          </Button>
        )}

        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-muted-foreground" />
          <span className="font-semibold">Week of {displayWeek}</span>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">What went well this week?</h3>
              {!viewingReflection && (
                <VoiceInput
                  onTranscript={(text) => setWentWell(prev => prev + (prev ? ' ' : '') + text)}
                  testId="button-voice-went-well"
                />
              )}
            </div>
            <Textarea 
              placeholder="Reflect on your achievements and positive moments..."
              className="min-h-[100px]"
              value={wentWell}
              onChange={(e) => setWentWell(e.target.value)}
              disabled={!!viewingReflection}
              data-testid="textarea-went-well"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">What challenges did you face?</h3>
              {!viewingReflection && (
                <VoiceInput
                  onTranscript={(text) => setChallenges(prev => prev + (prev ? ' ' : '') + text)}
                  testId="button-voice-challenges"
                />
              )}
            </div>
            <Textarea 
              placeholder="Consider obstacles and areas for improvement..."
              className="min-h-[100px]"
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              disabled={!!viewingReflection}
              data-testid="textarea-challenges"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">What did you learn about yourself?</h3>
              {!viewingReflection && (
                <VoiceInput
                  onTranscript={(text) => setLearnings(prev => prev + (prev ? ' ' : '') + text)}
                  testId="button-voice-learnings"
                />
              )}
            </div>
            <Textarea 
              placeholder="Insights about your habits, preferences, and growth..."
              className="min-h-[100px]"
              value={learnings}
              onChange={(e) => setLearnings(e.target.value)}
              disabled={!!viewingReflection}
              data-testid="textarea-learnings"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Goals for next week</h3>
              {!viewingReflection && (
                <VoiceInput
                  onTranscript={(text) => setGoals(prev => prev + (prev ? ' ' : '') + text)}
                  testId="button-voice-goals"
                />
              )}
            </div>
            <Textarea 
              placeholder="Set intentions and specific goals..."
              className="min-h-[100px]"
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              disabled={!!viewingReflection}
              data-testid="textarea-goals"
            />
          </div>

          {!viewingReflection && (
            <div className="flex justify-end gap-2">
              <Button 
                onClick={handleSave}
                disabled={isSaving}
                data-testid="button-complete-reflection"
              >
                {isSaving ? 'Saving...' : currentReflection ? 'Update Reflection' : 'Complete Reflection'}
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Previous Reflections</h3>
        {reflectionsLoading ? (
          <p className="text-muted-foreground text-center py-4">Loading reflections...</p>
        ) : reflections.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">No previous reflections yet</p>
        ) : (
          <div className="space-y-3">
            {reflections.map((reflection) => (
              <div
                key={reflection.id}
                className="p-4 rounded-lg border hover-elevate cursor-pointer"
                onClick={() => handleViewReflection(reflection)}
                data-testid={`reflection-${format(new Date(reflection.weekOf), 'yyyy-MM-dd')}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    Week of {format(new Date(reflection.weekOf), 'MMMM d, yyyy')}
                  </span>
                  <Button variant="ghost" size="sm">View</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
