import { ChallengeCard } from "@/components/ChallengeCard";
import { Snowflake, Apple, Dumbbell, Users, BookOpen, Mountain, Plus, Trophy, Target, Check } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { TagInput } from "@/components/ui/tag-input";
import { TagFilter } from "@/components/ui/tag-filter";
import { Badge } from "@/components/ui/badge";
import type { Challenge } from "@shared/schema";
import { useTemplateNavigation } from "@/lib/template-service";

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
  const { getPendingTemplate, clearPendingTemplate } = useTemplateNavigation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newChallenge, setNewChallenge] = useState({
    title: "",
    description: "",
    category: "Wellness",
    difficulty: "medium",
  });
  const [newChallengeTags, setNewChallengeTags] = useState<string[]>([]);
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(null);
  const today = new Date().toISOString().split('T')[0];

  // Load pending template if navigating from template library
  useEffect(() => {
    const pendingTemplate = getPendingTemplate();
    if (pendingTemplate && pendingTemplate.category === 'goal_setting') {
      try {
        // Try to parse as JSON first (structured template)
        const content = typeof pendingTemplate.content === 'string' 
          ? JSON.parse(pendingTemplate.content)
          : pendingTemplate.content;
        
        if (content.title) setNewChallenge(prev => ({ ...prev, title: content.title }));
        if (content.description) setNewChallenge(prev => ({ ...prev, description: content.description }));
        if (content.category) setNewChallenge(prev => ({ ...prev, category: content.category }));
        if (content.difficulty) setNewChallenge(prev => ({ ...prev, difficulty: content.difficulty }));
        if (content.tags && Array.isArray(content.tags)) setNewChallengeTags(content.tags);
        
        setAppliedTemplateId(pendingTemplate.id);
        setIsDialogOpen(true); // Open the creation dialog
        clearPendingTemplate();
        
        toast({
          title: "Template Applied",
          description: `Loaded "${pendingTemplate.name}" template`,
        });
      } catch (e) {
        // If not valid JSON, treat as plain text for title/description
        const textContent = typeof pendingTemplate.content === 'string' 
          ? pendingTemplate.content 
          : JSON.stringify(pendingTemplate.content);
        
        setNewChallenge(prev => ({ 
          ...prev, 
          title: pendingTemplate.name,
          description: textContent 
        }));
        setAppliedTemplateId(pendingTemplate.id);
        setIsDialogOpen(true);
        clearPendingTemplate();
        
        toast({
          title: "Template Applied",
          description: `Loaded "${pendingTemplate.name}" template`,
        });
      }
    }
  }, []); // Run only on mount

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
    mutationFn: async (data: typeof newChallenge & { tags?: string[] }) => {
      return apiRequest('POST', `/api/users/${user?.id}/challenges`, {
        ...data,
        date: today,
        challengeType: 'custom',
        tags: newChallengeTags.length > 0 ? newChallengeTags : null,
      });
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'challenges'] });
      
      // If a template was applied, increment its usage count AFTER successful save
      if (appliedTemplateId) {
        try {
          await apiRequest('POST', `/api/templates/${appliedTemplateId}/use`, {});
          queryClient.invalidateQueries({ queryKey: [`/api/templates`] });
        } catch (error) {
          console.error('Failed to update template usage:', error);
        }
        setAppliedTemplateId(null); // Clear after successful save
      }
      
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
      setNewChallengeTags([]);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create challenge",
        variant: "destructive",
      });
    },
  });

  // Get all unique tags from challenges
  const allTags = Array.from(new Set(challenges.flatMap(c => c.tags || [])));

  // Filter challenges by selected tags
  const filterByTags = (challengeList: Challenge[]) => {
    if (filterTags.length === 0) return challengeList;
    return challengeList.filter(c => 
      c.tags && filterTags.every(tag => c.tags!.includes(tag))
    );
  };

  const predefinedChallenges = filterByTags(challenges.filter(c => c.challengeType === 'daily'));
  const customChallenges = filterByTags(challenges.filter(c => c.challengeType === 'custom' && !c.completed));
  const completedChallenges = filterByTags(challenges.filter(c => c.completed));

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

  const getProgressPercentage = (challenge: Challenge) => {
    if (!challenge.targetValue || challenge.targetValue === 0) return 0;
    return Math.min(100, Math.round(((challenge.currentProgress || 0) / challenge.targetValue) * 100));
  };

  const renderPredefinedChallenge = (challenge: Challenge) => {
    const progress = getProgressPercentage(challenge);
    const isCompleted = challenge.completed || progress >= 100;

    return (
      <Card key={challenge.id} className={isCompleted ? "border-primary/50" : ""} data-testid={`challenge-card-${challenge.id}`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isCompleted ? 'bg-primary/10' : 'bg-secondary'}`}>
                  <Target className={`h-5 w-5 ${isCompleted ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    {challenge.title}
                    {isCompleted && <Check className="h-5 w-5 text-primary" data-testid={`icon-completed-${challenge.id}`} />}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{challenge.description}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium" data-testid={`progress-text-${challenge.id}`}>
                    {challenge.currentProgress || 0} / {challenge.targetValue}
                  </span>
                </div>
                <Progress value={progress} className="h-2" data-testid={`progress-bar-${challenge.id}`} />
                <p className="text-xs text-muted-foreground text-right">
                  {progress}% complete
                </p>
              </div>

              {challenge.tags && challenge.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  {challenge.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs" data-testid={`tag-${tag}-${challenge.id}`}>
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {isCompleted && (
                <div className="flex items-center gap-2 text-sm text-primary">
                  <Trophy className="h-4 w-4" />
                  <span className="font-medium">Challenge completed!</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif font-bold">Daily Challenges</h1>
          <p className="text-muted-foreground mt-1">Track your progress and earn rewards</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-challenge">
          <Plus className="h-4 w-4 mr-2" />
          New Challenge
        </Button>
      </div>

      {allTags.length > 0 && (
        <TagFilter
          availableTags={allTags}
          selectedTags={filterTags}
          onChange={setFilterTags}
        />
      )}

      <Tabs defaultValue="today" className="space-y-4">
        <TabsList>
          <TabsTrigger value="today" data-testid="tab-today">Today's Challenges</TabsTrigger>
          <TabsTrigger value="custom" data-testid="tab-custom">My Challenges</TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4">
          {isLoading ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">Loading challenges...</p>
            </Card>
          ) : predefinedChallenges.length === 0 ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">
                No daily challenges available. Check back tomorrow!
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-primary" />
                    Auto-Tracking Enabled
                  </CardTitle>
                  <CardDescription>
                    These challenges track your progress automatically as you log activities.
                    Complete them to earn N+ICE tokens!
                  </CardDescription>
                </CardHeader>
              </Card>
              
              {predefinedChallenges.map(renderPredefinedChallenge)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          {customChallenges.length === 0 ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">
                No custom challenges yet. Create one to get started!
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {customChallenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  title={challenge.title}
                  description={challenge.description}
                  category={challenge.category}
                  icon={getCategoryIcon(challenge.category)}
                  difficulty={challenge.difficulty as 'easy' | 'medium' | 'hard'}
                  completed={false}
                  onComplete={() => completeMutation.mutate(challenge.id)}
                  tags={challenge.tags}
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
              {completedChallenges.map((challenge) => {
                if (challenge.challengeType === 'daily') {
                  return renderPredefinedChallenge(challenge);
                }
                return (
                  <ChallengeCard
                    key={challenge.id}
                    title={challenge.title}
                    description={challenge.description}
                    category={challenge.category}
                    icon={getCategoryIcon(challenge.category)}
                    difficulty={challenge.difficulty as 'easy' | 'medium' | 'hard'}
                    completed={true}
                    tags={challenge.tags}
                  />
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Challenge</DialogTitle>
            <DialogDescription>
              Add a new custom challenge to push yourself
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
            <div className="space-y-2">
              <Label htmlFor="tags">Tags (optional)</Label>
              <TagInput
                tags={newChallengeTags}
                onChange={setNewChallengeTags}
                placeholder="Add tags like 'workout', 'health'..."
              />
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
