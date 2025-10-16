import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Trophy, Medal, Award, Crown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Period = 'weekly' | 'monthly' | 'all-time';
type Category = 'steps' | 'workouts' | 'habits' | 'challenges';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  score: number;
  period: string;
}

export default function Leaderboards() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<Period>('weekly');
  const [category, setCategory] = useState<Category>('steps');

  const { data: leaderboard, isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: [`/api/leaderboards/${category}?period=${period}`],
  });

  const categories: { value: Category; label: string; unit: string }[] = [
    { value: 'steps', label: 'Steps', unit: 'steps' },
    { value: 'workouts', label: 'Workouts', unit: 'completed' },
    { value: 'habits', label: 'Habits', unit: 'logged' },
    { value: 'challenges', label: 'Challenges', unit: 'completed' },
  ];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-slate-400" />;
    if (rank === 3) return <Award className="h-5 w-5 text-amber-600" />;
    return null;
  };

  const currentCategoryLabel = categories.find(c => c.value === category);
  const userEntry = leaderboard?.find(entry => entry.userId === user?.id);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-serif">Leaderboards</h1>
            <p className="text-muted-foreground">Compete with the community</p>
          </div>
        </div>
      </div>

      <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3" data-testid="tabs-period">
          <TabsTrigger value="weekly" data-testid="tab-weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly" data-testid="tab-monthly">Monthly</TabsTrigger>
          <TabsTrigger value="all-time" data-testid="tab-all-time">All Time</TabsTrigger>
        </TabsList>

        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <Button
              key={cat.value}
              variant={category === cat.value ? 'default' : 'outline'}
              onClick={() => setCategory(cat.value)}
              data-testid={`button-category-${cat.value}`}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        <TabsContent value={period} className="space-y-4">
          {userEntry && (
            <Card className="border-primary/50 bg-primary/5">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold text-primary">#{userEntry.rank}</div>
                    <Avatar>
                      <AvatarFallback>{user?.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{user?.username} (You)</p>
                      <p className="text-sm text-muted-foreground">
                        {userEntry.score} {currentCategoryLabel?.unit}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-background">Your Position</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                {period.charAt(0).toUpperCase() + period.slice(1).replace('-', ' ')} {currentCategoryLabel?.label} Leaderboard
              </CardTitle>
              <CardDescription>
                Top performers in {currentCategoryLabel?.label.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" data-testid={`skeleton-entry-${i}`} />
                  ))}
                </div>
              ) : leaderboard && leaderboard.length > 0 ? (
                <div className="space-y-2">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.userId}
                      className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                        entry.userId === user?.id
                          ? 'bg-primary/10 border border-primary/20'
                          : 'hover-elevate'
                      }`}
                      data-testid={`entry-${entry.rank}`}
                    >
                      <div className="w-12 text-center">
                        {getRankIcon(entry.rank) || (
                          <span className="text-lg font-bold text-muted-foreground">
                            #{entry.rank}
                          </span>
                        )}
                      </div>
                      <Avatar>
                        <AvatarFallback>{entry.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold" data-testid={`username-${entry.rank}`}>
                          {entry.username}
                          {entry.userId === user?.id && (
                            <Badge variant="outline" className="ml-2">You</Badge>
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold" data-testid={`score-${entry.rank}`}>
                          {entry.score.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">{currentCategoryLabel?.unit}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No data available for this period</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
