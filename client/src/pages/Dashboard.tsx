import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useRecentTools, type Tool } from "@/hooks/useRecentTools";
import { useEffect, useState } from "react";
import { WelcomeModal } from "@/components/WelcomeModal";
import { NonNegotiables } from "@/components/NonNegotiables";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Home, UtensilsCrossed, ListTodo, Zap, User, Activity, 
  Lightbulb, Calendar, TrendingUp, MessageSquare, Dumbbell, 
  Footprints, StickyNote, Repeat, Bell, SmilePlus, Heart,
  Pin, PinOff, Sparkles, Clock, Star, ArrowRight, Award,
  CalendarDays, ChefHat, Pill, AlertTriangle, Users, Users2, Beaker, Watch, Moon
} from "lucide-react";
import type { UserStats } from "@shared/schema";

const allTools: Tool[] = [
  { title: "Dashboard", url: "/", icon: "Home", category: "main" },
  { title: "Nutrition", url: "/nutrition", icon: "UtensilsCrossed", category: "main" },
  { title: "AI Nutritionist", url: "/nutritionist", icon: "MessageSquare", category: "main" },
  { title: "Workout Plans", url: "/workout", icon: "Dumbbell", category: "main" },
  { title: "Women's Health", url: "/cycle-tracking", icon: "Heart", category: "main" },
  { title: "Track", url: "/track", icon: "Activity", category: "main" },
  { title: "Challenges", url: "/challenges", icon: "Zap", category: "main" },
  { title: "Daily Planner", url: "/planner", icon: "ListTodo", category: "tools" },
  { title: "Monthly Calendar", url: "/calendar", icon: "CalendarDays", category: "tools" },
  { title: "Weekly Reflection", url: "/reflection", icon: "Calendar", category: "tools" },
  { title: "Smart Reminders", url: "/reminders", icon: "Bell", category: "tools" },
  { title: "Pantry & Fridge", url: "/pantry-fridge", icon: "ChefHat", category: "tools" },
  { title: "Notes", url: "/notes", icon: "StickyNote", category: "tools" },
  { title: "Tips & Research", url: "/tips", icon: "Lightbulb", category: "tools" },
  { title: "Drug Library", url: "/drug-library", icon: "Pill", category: "tools" },
  { title: "Steroids & PEDs Info", url: "/steroids-info", icon: "AlertTriangle", category: "tools" },
  { title: "Habit Tracker", url: "/habits", icon: "Repeat", category: "tools" },
  { title: "Step Counter", url: "/steps", icon: "Footprints", category: "tools" },
  { title: "Mood Insights", url: "/mood-insights", icon: "SmilePlus", category: "tools" },
  { title: "N-of-1 Experiments", url: "/experiments", icon: "Beaker", category: "tools" },
  { title: "Crypto Markets", url: "/markets", icon: "TrendingUp", category: "tools" },
  { title: "Leaderboards", url: "/leaderboards", icon: "TrendingUp", category: "tools" },
  { title: "Accountability Partners", url: "/accountability", icon: "Users", category: "tools" },
  { title: "Teams", url: "/teams", icon: "Users2", category: "tools" },
];

const iconMap: Record<string, any> = {
  Home, UtensilsCrossed, ListTodo, Zap, User, Activity,
  Lightbulb, Calendar, TrendingUp, MessageSquare, Dumbbell,
  Footprints, StickyNote, Repeat, Bell, SmilePlus, Heart,
  CalendarDays, ChefHat, Pill, AlertTriangle, Users, Users2, Beaker
};

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { recentTools, pinnedTools, addRecentTool, togglePinTool, isPinned } = useRecentTools();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  const { data: stats } = useQuery<UserStats>({
    queryKey: ['/api/users', user?.id, 'stats'],
    enabled: !!user?.id,
  });

  const { data: preferences } = useQuery<{ hasCompletedTutorial: boolean }>({
    queryKey: ['/api/users', user?.id, 'preferences'],
    enabled: !!user?.id,
  });

  const { data: whoopStatus } = useQuery<{ connected: boolean }>({
    queryKey: ['/api/whoop/status'],
    enabled: !!user?.id,
  });

  const completeTutorialMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('PATCH', `/api/users/${user?.id}/preferences`, { hasCompletedTutorial: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'preferences'] });
    },
  });

  // Show welcome modal on first visit
  useEffect(() => {
    // Show modal if preferences is null (no row yet) or hasCompletedTutorial is false
    if (preferences !== undefined && (preferences === null || !preferences.hasCompletedTutorial)) {
      setShowWelcomeModal(true);
    }
  }, [preferences]);

  const handleCloseTutorial = () => {
    setShowWelcomeModal(false);
  };

  const handleTakeTutorial = () => {
    completeTutorialMutation.mutate();
    setShowWelcomeModal(false);
  };

  const handleSkipTutorial = () => {
    completeTutorialMutation.mutate();
    setShowWelcomeModal(false);
    toast({
      title: "Tutorial Skipped",
      description: "You can access the tutorial anytime from the sidebar.",
    });
  };

  type WhoopData = {
    recovery: Array<{
      id: string;
      score: number | null;
      hrv: number | null;
      restingHeartRate: number | null;
      createdAt: string;
    }>;
    sleep: Array<{
      id: string;
      start: string;
      duration: number | null;
      sleepPerformance: number | null;
    }>;
    workouts: Array<{
      id: string;
      start: string;
      sportId: number | null;
      sportName: string | null;
      strain: number | null;
    }>;
  };

  const { data: whoopData } = useQuery<WhoopData>({
    queryKey: ['/api/whoop/data'],
    enabled: whoopStatus?.connected,
  });

  const getIcon = (iconName: string) => {
    const Icon = iconMap[iconName] || Home;
    return <Icon className="h-5 w-5" />;
  };

  const handleToolClick = (tool: Tool) => {
    addRecentTool(tool);
    setLocation(tool.url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 dark:from-slate-950 dark:to-slate-900">
      <WelcomeModal 
        isOpen={showWelcomeModal}
        onClose={handleCloseTutorial}
        onTakeTutorial={handleTakeTutorial}
        onSkip={handleSkipTutorial}
      />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-white via-blue-50/30 to-purple-50/20 dark:from-slate-950 dark:via-blue-950/30 dark:to-purple-950/20 border-b">
        {/* Cloud-like decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-100/40 dark:bg-blue-900/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-purple-100/40 dark:bg-purple-900/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-100/30 dark:bg-teal-900/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative px-6 py-16">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center shadow-lg">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold font-serif bg-clip-text text-transparent bg-gradient-to-r from-primary to-chart-2">
                  Welcome back, {user?.username}
                </h1>
                <p className="text-muted-foreground mt-1">Your holistic wellness continues</p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border-white/40 dark:border-slate-800/40">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Streak</p>
                      <p className="text-2xl font-bold text-primary">{stats?.currentStreak ?? 0}</p>
                    </div>
                    <Zap className="h-8 w-8 text-primary/60" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border-white/40 dark:border-slate-800/40">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Currency</p>
                      <p className="text-2xl font-bold text-chart-2">{stats?.currency ?? 0}</p>
                    </div>
                    <Star className="h-8 w-8 text-chart-2/60" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border-white/40 dark:border-slate-800/40">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Level</p>
                      <p className="text-2xl font-bold text-primary">{stats?.level ?? 1}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-primary/60" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border-white/40 dark:border-slate-800/40">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Challenges</p>
                      <p className="text-2xl font-bold text-chart-2">{stats?.totalChallenges ?? 0}</p>
                    </div>
                    <Award className="h-8 w-8 text-chart-2/60" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Daily Non-Negotiables */}
            <div className="mt-6">
              <NonNegotiables />
            </div>

            {/* WHOOP Integration Card */}
            {whoopStatus?.connected && whoopData ? (
              <Card className="mt-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-900">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                        <Watch className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold">WHOOP Metrics</h3>
                        <p className="text-xs text-muted-foreground">Latest health data</p>
                      </div>
                    </div>
                    <Button 
                      onClick={() => setLocation('/whoop')}
                      variant="outline"
                      size="sm"
                      data-testid="button-whoop-dashboard"
                    >
                      View Full Dashboard
                      <ArrowRight className="ml-2 h-3 w-3" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    {whoopData.recovery?.[0] && (
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                          <Heart className="h-4 w-4 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Recovery</p>
                          <p className="text-lg font-bold" data-testid="text-whoop-recovery">{whoopData.recovery[0].score ?? 'N/A'}%</p>
                        </div>
                      </div>
                    )}
                    
                    {whoopData.sleep?.[0] && (
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                          <Moon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Sleep</p>
                          <p className="text-lg font-bold" data-testid="text-whoop-sleep">
                            {whoopData.sleep[0].duration 
                              ? `${(whoopData.sleep[0].duration / (1000 * 60 * 60)).toFixed(1)}h` 
                              : 'N/A'}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {whoopData.workouts?.[0] && (
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                          <Dumbbell className="h-4 w-4 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Last Workout</p>
                          <p className="text-sm font-semibold truncate" data-testid="text-whoop-workout">
                            {whoopData.workouts[0].sportName || 'Activity'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : whoopStatus?.connected ? (
              <Card className="mt-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-900">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                        <Watch className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">WHOOP Connected</h3>
                        <p className="text-sm text-muted-foreground">Syncing your health data...</p>
                      </div>
                    </div>
                    <Button 
                      onClick={() => setLocation('/whoop')}
                      variant="outline"
                      data-testid="button-whoop-integration"
                    >
                      View Dashboard
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="mt-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-900">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                        <Watch className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">WHOOP Integration</h3>
                        <p className="text-sm text-muted-foreground">Connect your WHOOP to track recovery, sleep & more</p>
                      </div>
                    </div>
                    <Button 
                      onClick={() => setLocation('/whoop')}
                      variant="default"
                      data-testid="button-whoop-connect"
                    >
                      Connect Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Tools Section */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <Tabs defaultValue="recent" className="w-full">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold font-serif">Your Tools</h2>
              <p className="text-muted-foreground mt-1">Quick access to your favorite features</p>
            </div>
            <TabsList className="bg-white dark:bg-slate-900">
              <TabsTrigger value="recent" className="gap-2" data-testid="tab-recent">
                <Clock className="h-4 w-4" />
                Recent
              </TabsTrigger>
              <TabsTrigger value="pinned" className="gap-2" data-testid="tab-pinned">
                <Pin className="h-4 w-4" />
                Pinned
              </TabsTrigger>
              <TabsTrigger value="all" className="gap-2" data-testid="tab-all">
                <Sparkles className="h-4 w-4" />
                All Tools
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="recent" className="mt-0">
            {recentTools.length === 0 ? (
              <Card className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
                <CardContent className="pt-12 pb-12 text-center">
                  <Clock className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                  <p className="text-muted-foreground">No recent tools yet</p>
                  <p className="text-sm text-muted-foreground mt-2">Start exploring to see your recent activity here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentTools.map((tool) => (
                  <Card 
                    key={tool.url} 
                    className="group hover-elevate active-elevate-2 cursor-pointer bg-white dark:bg-slate-900 transition-all"
                    onClick={() => handleToolClick(tool)}
                    data-testid={`card-recent-tool-${tool.url}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center">
                            {getIcon(tool.icon)}
                          </div>
                          <div>
                            <CardTitle className="text-base">{tool.title}</CardTitle>
                            <Badge variant="outline" className="mt-1">{tool.category}</Badge>
                          </div>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePinTool(tool);
                          }}
                          data-testid={`button-pin-${tool.url}`}
                        >
                          {isPinned(tool.url) ? (
                            <PinOff className="h-4 w-4" />
                          ) : (
                            <Pin className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pinned" className="mt-0">
            {pinnedTools.length === 0 ? (
              <Card className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
                <CardContent className="pt-12 pb-12 text-center">
                  <Pin className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                  <p className="text-muted-foreground">No pinned tools yet</p>
                  <p className="text-sm text-muted-foreground mt-2">Pin your favorite tools for quick access</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pinnedTools.map((tool) => (
                  <Card 
                    key={tool.url} 
                    className="group hover-elevate active-elevate-2 cursor-pointer bg-white dark:bg-slate-900 transition-all border-2 border-primary/30"
                    onClick={() => handleToolClick(tool)}
                    data-testid={`card-pinned-tool-${tool.url}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
                            {getIcon(tool.icon)}
                          </div>
                          <div>
                            <CardTitle className="text-base">{tool.title}</CardTitle>
                            <Badge className="mt-1">{tool.category}</Badge>
                          </div>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePinTool(tool);
                          }}
                          data-testid={`button-unpin-${tool.url}`}
                        >
                          <PinOff className="h-4 w-4 text-primary" />
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="mt-0">
            <div className="space-y-8">
              {/* Main Tools */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Main Features
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allTools.filter(t => t.category === 'main').map((tool) => (
                    <Card 
                      key={tool.url} 
                      className="group hover-elevate active-elevate-2 cursor-pointer bg-white dark:bg-slate-900 transition-all"
                      onClick={() => handleToolClick(tool)}
                      data-testid={`card-all-tool-${tool.url}`}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center">
                              {getIcon(tool.icon)}
                            </div>
                            <CardTitle className="text-base">{tool.title}</CardTitle>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinTool(tool);
                            }}
                            data-testid={`button-pin-all-${tool.url}`}
                          >
                            {isPinned(tool.url) ? (
                              <PinOff className="h-4 w-4" />
                            ) : (
                              <Pin className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Utility Tools */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-chart-2" />
                  Utility Tools
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allTools.filter(t => t.category === 'tools').map((tool) => (
                    <Card 
                      key={tool.url} 
                      className="group hover-elevate active-elevate-2 cursor-pointer bg-white dark:bg-slate-900 transition-all"
                      onClick={() => handleToolClick(tool)}
                      data-testid={`card-all-tool-${tool.url}`}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-chart-2/20 to-primary/20 flex items-center justify-center">
                              {getIcon(tool.icon)}
                            </div>
                            <CardTitle className="text-base">{tool.title}</CardTitle>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinTool(tool);
                            }}
                            data-testid={`button-pin-all-${tool.url}`}
                          >
                            {isPinned(tool.url) ? (
                              <PinOff className="h-4 w-4" />
                            ) : (
                              <Pin className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Call to Action */}
        <Card className="mt-12 bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Ready to transform your wellness today?</CardTitle>
                <CardDescription className="mt-2">Track your nutrition, complete challenges, and achieve your goals</CardDescription>
              </div>
              <Button onClick={() => setLocation('/challenges')} className="gap-2" data-testid="button-view-challenges">
                View Challenges
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
