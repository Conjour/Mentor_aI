import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, TrendingDown, Footprints, MapPin, Beer, Wine, 
  DollarSign, Target, Brain, Lightbulb, AlertTriangle, Trophy,
  BookOpen, Sparkles, Dumbbell, Cigarette
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface LifetimeStatistics {
  totalSteps: number;
  totalDistanceKm: number;
  totalGymMinutes: number;
  totalBeers: number;
  totalSpirits: number;
  totalCiders: number;
  totalWineGlasses: number;
  totalAlcoholSpent: number;
  totalGamblingLoss: number;
  totalGamblingWin: number;
  netGambling: number;
  totalCigarettesPacks: number;
  allSkills: string[];
  allWeaknesses: string[];
  allPracticeAreas: string[];
  journalEntryCount: number;
}

interface AIRecommendation {
  weakness: string;
  recommendation: string;
  practiceIdeas: string[];
  estimatedTimeToImprove: string;
}

export default function LifetimeCredits() {
  const { user } = useAuth();
  const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([]);

  const { data: stats, isLoading } = useQuery<LifetimeStatistics>({
    queryKey: [`/api/users/${user?.id}/lifetime-statistics`],
    enabled: !!user?.id,
  });

  const generateRecommendationsMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', `/api/users/${user?.id}/ai-weakness-recommendations`, {
        weaknesses: stats?.allWeaknesses || []
      });
    },
    onSuccess: (data: any) => {
      setAiRecommendations(data.recommendations || []);
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-96" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const totalAlcoholDrinks = (stats?.totalBeers || 0) + (stats?.totalSpirits || 0) + 
                             (stats?.totalCiders || 0) + (stats?.totalWineGlasses || 0);

  const totalAlcoholSpentDollars = (stats?.totalAlcoholSpent || 0) / 100;
  const gamblingLossDollars = (stats?.totalGamblingLoss || 0) / 100;
  const gamblingWinDollars = (stats?.totalGamblingWin || 0) / 100;
  const netGamblingDollars = (stats?.netGambling || 0) / 100;

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Trophy className="h-10 w-10 text-primary" />
            <div>
              <h1 className="text-4xl font-bold" data-testid="text-page-title">Life bill</h1>
              <p className="text-muted-foreground">Your lifetime statistics from {stats?.journalEntryCount || 0} journal entries</p>
            </div>
          </div>
        </div>

        {stats?.journalEntryCount === 0 && (
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Start Your Journey
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Begin tracking your life by creating journal entries. Log your daily activities, 
                skills learned, challenges faced, and personal growth. Over time, you'll build 
                a comprehensive picture of your life's journey!
              </p>
              <Button data-testid="button-journal">
                Start Journaling
              </Button>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="physical" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="physical" data-testid="tab-physical">Physical</TabsTrigger>
            <TabsTrigger value="consumption" data-testid="tab-consumption">Consumption</TabsTrigger>
            <TabsTrigger value="financial" data-testid="tab-financial">Financial</TabsTrigger>
            <TabsTrigger value="growth" data-testid="tab-growth">Growth</TabsTrigger>
          </TabsList>

          {/* Physical Stats */}
          <TabsContent value="physical" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Steps</CardTitle>
                  <Footprints className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-steps">
                    {(stats?.totalSteps || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {((stats?.totalSteps || 0) / 2000).toFixed(1)} marathons worth
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Distance Traveled</CardTitle>
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-distance">
                    {(stats?.totalDistanceKm || 0).toLocaleString()} km
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {((stats?.totalDistanceKm || 0) / 40075).toFixed(4)}x around Earth
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Gym Time</CardTitle>
                  <Dumbbell className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-gym-minutes">
                    {(stats?.totalGymMinutes || 0).toLocaleString()} min
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {((stats?.totalGymMinutes || 0) / 60).toFixed(1)} hours total
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Consumption Stats */}
          <TabsContent value="consumption" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Beers</CardTitle>
                  <Beer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-beers">
                    {stats?.totalBeers || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Spirits</CardTitle>
                  <Wine className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-spirits">
                    {stats?.totalSpirits || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Ciders</CardTitle>
                  <Beer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-ciders">
                    {stats?.totalCiders || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Wine</CardTitle>
                  <Wine className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-wine">
                    {stats?.totalWineGlasses || 0}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cigarette Packs</CardTitle>
                <Cigarette className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-cigarettes">
                  {stats?.totalCigarettesPacks || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  {((stats?.totalCigarettesPacks || 0) * 20).toLocaleString()} cigarettes total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Alcohol Spending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2" data-testid="text-alcohol-spent">
                  ${totalAlcoholSpentDollars.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-sm text-muted-foreground">
                  Total drinks consumed: {totalAlcoholDrinks.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Financial Stats */}
          <TabsContent value="financial" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Gambling Losses</CardTitle>
                  <TrendingDown className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-destructive" data-testid="text-gambling-loss">
                    ${gamblingLossDollars.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Gambling Wins</CardTitle>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary" data-testid="text-gambling-win">
                    ${gamblingWinDollars.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className={netGamblingDollars >= 0 ? "border-primary/20 bg-primary/5" : "border-destructive/20 bg-destructive/5"}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Net Gambling Result
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold mb-2 ${netGamblingDollars >= 0 ? 'text-primary' : 'text-destructive'}`} data-testid="text-net-gambling">
                  {netGamblingDollars >= 0 ? '+' : ''}${netGamblingDollars.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-sm text-muted-foreground">
                  {netGamblingDollars >= 0 ? "You're ahead!" : "The house always wins"}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Growth & Development */}
          <TabsContent value="growth" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Trophy className="h-4 w-4" />
                    Skills & Talents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-3" data-testid="text-skills-count">
                    {stats?.allSkills.length || 0}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {stats?.allSkills.map((skill, index) => (
                      <Badge key={index} variant="default" data-testid={`badge-skill-${index}`}>
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <AlertTriangle className="h-4 w-4" />
                    Weaknesses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-3" data-testid="text-weaknesses-count">
                    {stats?.allWeaknesses.length || 0}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {stats?.allWeaknesses.map((weakness, index) => (
                      <Badge key={index} variant="destructive" data-testid={`badge-weakness-${index}`}>
                        {weakness}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Brain className="h-4 w-4" />
                    Practice Areas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-3" data-testid="text-practice-count">
                    {stats?.allPracticeAreas.length || 0}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {stats?.allPracticeAreas.map((area, index) => (
                      <Badge key={index} variant="secondary" data-testid={`badge-practice-${index}`}>
                        {area}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* AI Recommendations */}
            {stats?.allWeaknesses && stats.allWeaknesses.length > 0 && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    AI-Powered Training Recommendations
                  </CardTitle>
                  <CardDescription>
                    Get personalized recommendations to strengthen your weak areas
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {aiRecommendations.length === 0 ? (
                    <Button
                      onClick={() => generateRecommendationsMutation.mutate()}
                      disabled={generateRecommendationsMutation.isPending}
                      data-testid="button-generate-recommendations"
                    >
                      <Lightbulb className="mr-2 h-4 w-4" />
                      {generateRecommendationsMutation.isPending ? "Generating..." : "Generate AI Recommendations"}
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      {aiRecommendations.map((rec, index) => (
                        <Card key={index} className="bg-card/50">
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <Target className="h-4 w-4" />
                              {rec.weakness}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <p className="text-sm">{rec.recommendation}</p>
                            <div>
                              <p className="text-sm font-medium mb-2">Practice Ideas:</p>
                              <ul className="list-disc list-inside space-y-1">
                                {rec.practiceIdeas.map((idea, i) => (
                                  <li key={i} className="text-sm text-muted-foreground">{idea}</li>
                                ))}
                              </ul>
                            </div>
                            <Badge variant="outline">
                              {rec.estimatedTimeToImprove}
                            </Badge>
                          </CardContent>
                        </Card>
                      ))}
                      <Button
                        variant="outline"
                        onClick={() => generateRecommendationsMutation.mutate()}
                        disabled={generateRecommendationsMutation.isPending}
                        data-testid="button-regenerate-recommendations"
                      >
                        Regenerate Recommendations
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
