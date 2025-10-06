import { ChallengeCard } from "@/components/ChallengeCard";
import { Snowflake, Apple, Dumbbell, Users, BookOpen, Mountain, Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Challenge } from "@shared/schema";

const categoryIcons = {
  "Wellness": Snowflake,
  "Food": Apple,
  "Fitness": Dumbbell,
  "Social": Users,
  "Mental Health": BookOpen,
  "Adventure": Mountain,
};

export default function Challenges() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newChallenge, setNewChallenge] = useState({
    title: "",
    description: "",
    category: "Wellness",
    difficulty: "medium",
  });
  const today = new Date().toISOString().split('T')[0];

  const { data: challenges = [], isLoading } = useQuery<Challenge[]>({
    queryKey: ['/api/users', user?.id, 'challenges'],
    enabled: !!user?.id,
  });

  const completeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      return apiRequest('PATCH', `/api/users/${user?.id}/challenges/${challengeId}/complete`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'challenges'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'stats'] });
      toast({
        title: "Challenge completed!",
        description: "Great job! Keep building your streak.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to complete challenge",
        variant: "destructive",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newChallenge) => {
      return apiRequest('POST', `/api/users/${user?.id}/challenges`, {
        ...data,
        date: today,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'challenges'] });
      toast({
        title: "Challenge created!",
        description: "Your new challenge has been added.",
      });
      setIsDialogOpen(false);
      setNewChallenge({
        title: "",
        description: "",
        category: "Wellness",
        difficulty: "medium",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create challenge",
        variant: "destructive",
      });
    },
  });

  const activeChallenges = challenges.filter(c => !c.completed);
  const completedChallenges = challenges.filter(c => c.completed);

  const getCategoryIcon = (category: string) => {
    return categoryIcons[category as keyof typeof categoryIcons] || Snowflake;
  };

  const handleCreateChallenge = () => {
    if (!newChallenge.title || !newChallenge.description) {
      toast({
        title: "Missing information",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(newChallenge);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif font-bold">Daily Challenges</h1>
          <p className="text-muted-foreground mt-1">Push your comfort zone and grow</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-challenge">
          <Plus className="h-4 w-4 mr-2" />
          New Challenge
        </Button>
      </div>

      <Tabs defaultValue="today" className="space-y-4">
        <TabsList>
          <TabsTrigger value="today" data-testid="tab-today">Today</TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">Completed</TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all">All Challenges</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4">
          {isLoading ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">Loading challenges...</p>
            </Card>
          ) : activeChallenges.length === 0 ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">
                No active challenges today. Create one to get started!
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeChallenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  title={challenge.title}
                  description={challenge.description}
                  category={challenge.category}
                  icon={getCategoryIcon(challenge.category)}
                  difficulty={challenge.difficulty as 'easy' | 'medium' | 'hard'}
                  completed={false}
                  onComplete={() => completeMutation.mutate(challenge.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedChallenges.length === 0 ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">
                No completed challenges yet. Complete your first one today!
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {completedChallenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  title={challenge.title}
                  description={challenge.description}
                  category={challenge.category}
                  icon={getCategoryIcon(challenge.category)}
                  difficulty={challenge.difficulty as 'easy' | 'medium' | 'hard'}
                  completed={true}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {challenges.length === 0 ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">
                No challenges yet. Create your first challenge!
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {challenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  title={challenge.title}
                  description={challenge.description}
                  category={challenge.category}
                  icon={getCategoryIcon(challenge.category)}
                  difficulty={challenge.difficulty as 'easy' | 'medium' | 'hard'}
                  completed={challenge.completed ?? false}
                  onComplete={() => completeMutation.mutate(challenge.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Challenge</DialogTitle>
            <DialogDescription>
              Add a new challenge to push yourself today
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Challenge Title</Label>
              <Input
                id="title"
                placeholder="e.g., Run 5km"
                value={newChallenge.title}
                onChange={(e) => setNewChallenge({ ...newChallenge, title: e.target.value })}
                data-testid="input-challenge-title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe what this challenge involves..."
                value={newChallenge.description}
                onChange={(e) => setNewChallenge({ ...newChallenge, description: e.target.value })}
                data-testid="input-challenge-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newChallenge.category}
                  onValueChange={(value) => setNewChallenge({ ...newChallenge, category: value })}
                >
                  <SelectTrigger id="category" data-testid="select-challenge-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Wellness">Wellness</SelectItem>
                    <SelectItem value="Food">Food</SelectItem>
                    <SelectItem value="Fitness">Fitness</SelectItem>
                    <SelectItem value="Social">Social</SelectItem>
                    <SelectItem value="Mental Health">Mental Health</SelectItem>
                    <SelectItem value="Adventure">Adventure</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select
                  value={newChallenge.difficulty}
                  onValueChange={(value) => setNewChallenge({ ...newChallenge, difficulty: value })}
                >
                  <SelectTrigger id="difficulty" data-testid="select-challenge-difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateChallenge}
                disabled={createMutation.isPending}
                data-testid="button-save-challenge"
              >
                {createMutation.isPending ? 'Creating...' : 'Create Challenge'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
