import { StatCard } from "@/components/StatCard";
import { ChallengeCard } from "@/components/ChallengeCard";
import { Flame, Droplets, Zap, TrendingUp, Snowflake, Apple } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Welcome Back</h1>
        <p className="text-muted-foreground mt-1">Here's your wellness journey today</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Calories Today"
          value="1,847"
          subtitle="Goal: 2,000"
          icon={Flame}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Water Intake"
          value="6/8"
          subtitle="cups"
          icon={Droplets}
        />
        <StatCard
          title="Current Streak"
          value="12"
          subtitle="days"
          icon={Zap}
          trend={{ value: 3, isPositive: true }}
        />
        <StatCard
          title="Weekly Progress"
          value="85%"
          subtitle="on track"
          icon={TrendingUp}
          trend={{ value: 8, isPositive: true }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Today's Challenge</h2>
          <ChallengeCard
            title="Take a Cold Shower"
            description="Challenge yourself with 2 minutes of cold water to boost energy and immunity"
            category="Wellness"
            icon={Snowflake}
            difficulty="medium"
          />
        </div>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Daily Goals</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Nutrition</span>
                <span className="text-sm font-mono font-medium">85%</span>
              </div>
              <Progress value={85} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Supplements</span>
                <span className="text-sm font-mono font-medium">100%</span>
              </div>
              <Progress value={100} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Tasks</span>
                <span className="text-sm font-mono font-medium">60%</span>
              </div>
              <Progress value={60} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Challenges</span>
                <span className="text-sm font-mono font-medium">50%</span>
              </div>
              <Progress value={50} />
            </div>
          </div>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Quick Actions</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-log-meal">
            <Apple className="h-5 w-5" />
            <span>Log Meal</span>
          </Button>
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-log-water">
            <Droplets className="h-5 w-5" />
            <span>Log Water</span>
          </Button>
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-complete-challenge">
            <Zap className="h-5 w-5" />
            <span>Complete Challenge</span>
          </Button>
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-view-tips">
            <TrendingUp className="h-5 w-5" />
            <span>View Tips</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
