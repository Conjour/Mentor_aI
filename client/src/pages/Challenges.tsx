import { ChallengeCard } from "@/components/ChallengeCard";
import { Snowflake, Apple, Dumbbell, Users, BookOpen, Mountain } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Challenges() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Daily Challenges</h1>
        <p className="text-muted-foreground mt-1">Push your comfort zone and grow</p>
      </div>

      <Tabs defaultValue="today" className="space-y-4">
        <TabsList>
          <TabsTrigger value="today" data-testid="tab-today">Today</TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">Completed</TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all">All Challenges</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4">
          <ChallengeCard
            title="Take a Cold Shower"
            description="Challenge yourself with 2 minutes of cold water to boost energy and immunity"
            category="Wellness"
            icon={Snowflake}
            difficulty="medium"
          />
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <ChallengeCard
            title="30-Min Intense Workout"
            description="Push your limits with high-intensity interval training"
            category="Fitness"
            icon={Dumbbell}
            difficulty="hard"
            completed={true}
          />
          <ChallengeCard
            title="Try Meditation"
            description="Start your day with 10 minutes of mindfulness meditation"
            category="Mental Health"
            icon={BookOpen}
            difficulty="easy"
            completed={true}
          />
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <ChallengeCard
              title="Take a Cold Shower"
              description="Challenge yourself with 2 minutes of cold water to boost energy and immunity"
              category="Wellness"
              icon={Snowflake}
              difficulty="medium"
            />
            <ChallengeCard
              title="Try a New Cuisine"
              description="Expand your palate by trying food from a culture you've never experienced"
              category="Food"
              icon={Apple}
              difficulty="easy"
            />
            <ChallengeCard
              title="30-Min Intense Workout"
              description="Push your limits with high-intensity interval training"
              category="Fitness"
              icon={Dumbbell}
              difficulty="hard"
            />
            <ChallengeCard
              title="Start a Conversation"
              description="Talk to someone new today and make a genuine connection"
              category="Social"
              icon={Users}
              difficulty="medium"
            />
            <ChallengeCard
              title="Try Meditation"
              description="Start your day with 10 minutes of mindfulness meditation"
              category="Mental Health"
              icon={BookOpen}
              difficulty="easy"
            />
            <ChallengeCard
              title="Hike a New Trail"
              description="Explore nature on a trail you've never been to before"
              category="Adventure"
              icon={Mountain}
              difficulty="medium"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
