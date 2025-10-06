import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { RewardBadge } from "@/components/RewardBadge";
import { ProgressChart } from "@/components/ProgressChart";
import { Flame, Trophy, Target, Star, Settings, LogOut } from "lucide-react";

export default function Profile() {
  const progressData = [
    { day: 'Mon', effort: 60, outcome: 45 },
    { day: 'Tue', effort: 70, outcome: 55 },
    { day: 'Wed', effort: 75, outcome: 65 },
    { day: 'Thu', effort: 85, outcome: 75 },
    { day: 'Fri', effort: 90, outcome: 85 },
    { day: 'Sat', effort: 95, outcome: 90 },
    { day: 'Sun', effort: 100, outcome: 95 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Profile</h1>
        <p className="text-muted-foreground mt-1">Your wellness journey and achievements</p>
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-6 flex-wrap">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-chart-2 text-white">
              JD
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-semibold">John Doe</h2>
            <p className="text-muted-foreground">Member since January 2025</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <Badge className="bg-chart-1 text-white">Level 12</Badge>
              <Badge variant="outline">12-day streak</Badge>
              <Badge variant="outline">42 challenges completed</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" data-testid="button-settings">
              <Settings className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" data-testid="button-logout">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Achievements</h3>
          <div className="grid grid-cols-2 gap-4">
            <RewardBadge
              icon={Flame}
              name="Week Warrior"
              description="7-day streak"
              unlocked={true}
            />
            <RewardBadge
              icon={Trophy}
              name="Challenge Master"
              description="10 challenges"
              unlocked={true}
            />
            <RewardBadge
              icon={Target}
              name="Goal Crusher"
              description="Hit all goals"
              unlocked={false}
            />
            <RewardBadge
              icon={Star}
              name="Consistency King"
              description="30-day streak"
              unlocked={false}
            />
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Stats Overview</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Challenges</span>
              <span className="font-mono font-semibold text-lg">42</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Current Streak</span>
              <span className="font-mono font-semibold text-lg">12 days</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Meals Logged</span>
              <span className="font-mono font-semibold text-lg">156</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Nutrition Plans Generated</span>
              <span className="font-mono font-semibold text-lg">8</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Reflections Completed</span>
              <span className="font-mono font-semibold text-lg">12</span>
            </div>
          </div>
        </Card>
      </div>

      <ProgressChart title="Dedication Survey: Effort vs Outcome" data={progressData} />

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Health Metrics</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Current Weight</p>
            <p className="font-mono font-semibold text-xl">175 lbs</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Goal Weight</p>
            <p className="font-mono font-semibold text-xl">165 lbs</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Daily Calorie Goal</p>
            <p className="font-mono font-semibold text-xl">2,000</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Protein Target</p>
            <p className="font-mono font-semibold text-xl">150g</p>
          </div>
        </div>
        <Button variant="outline" className="mt-6" data-testid="button-update-metrics">
          Update Metrics
        </Button>
      </Card>
    </div>
  );
}
