import { TipCard } from "@/components/TipCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Tips() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Tips & Research</h1>
        <p className="text-muted-foreground mt-1">Science-backed insights for your wellness journey</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search tips and research..." 
          className="pl-9"
          data-testid="input-search-tips"
        />
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
          <TabsTrigger value="nutrition" data-testid="tab-nutrition">Nutrition</TabsTrigger>
          <TabsTrigger value="productivity" data-testid="tab-productivity">Productivity</TabsTrigger>
          <TabsTrigger value="sleep" data-testid="tab-sleep">Sleep</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <TipCard
            title="Best Time to Study"
            content="Research shows peak cognitive performance occurs 2-3 hours after waking. Schedule complex learning tasks during this window for maximum retention."
            category="Productivity"
            source="Journal of Cognitive Neuroscience"
          />
          <TipCard
            title="Natural Fat Burning Drink"
            content="Mix 1/2 sliced lemon, 1/2 lime juice, mint leaves, 1 sliced cucumber, 6 cups water, and 1 tablespoon ginger. Drink throughout the day to support metabolism."
            category="Nutrition"
            source="Nutrition Research Journal"
          />
          <TipCard
            title="Recovery After Oversleeping"
            content="If you've slept the whole day, resist the urge to sleep more. Get sunlight exposure, hydrate well, and engage in light physical activity to reset your circadian rhythm."
            category="Sleep"
          />
          <TipCard
            title="Protein Timing for Muscle Growth"
            content="Consuming 20-40g of protein within 2 hours post-workout maximizes muscle protein synthesis. Distribute protein evenly across meals for optimal results."
            category="Nutrition"
            source="Sports Medicine Journal"
          />
          <TipCard
            title="Cold Exposure Benefits"
            content="Regular cold showers (2-3 minutes) can boost immune function, improve mood, and increase metabolic rate by up to 16%. Start warm and gradually decrease temperature."
            category="Wellness"
            source="European Journal of Applied Physiology"
          />
        </TabsContent>

        <TabsContent value="nutrition" className="space-y-4">
          <TipCard
            title="Natural Fat Burning Drink"
            content="Mix 1/2 sliced lemon, 1/2 lime juice, mint leaves, 1 sliced cucumber, 6 cups water, and 1 tablespoon ginger. Drink throughout the day to support metabolism."
            category="Nutrition"
            source="Nutrition Research Journal"
          />
          <TipCard
            title="Protein Timing for Muscle Growth"
            content="Consuming 20-40g of protein within 2 hours post-workout maximizes muscle protein synthesis. Distribute protein evenly across meals for optimal results."
            category="Nutrition"
            source="Sports Medicine Journal"
          />
        </TabsContent>

        <TabsContent value="productivity" className="space-y-4">
          <TipCard
            title="Best Time to Study"
            content="Research shows peak cognitive performance occurs 2-3 hours after waking. Schedule complex learning tasks during this window for maximum retention."
            category="Productivity"
            source="Journal of Cognitive Neuroscience"
          />
        </TabsContent>

        <TabsContent value="sleep" className="space-y-4">
          <TipCard
            title="Recovery After Oversleeping"
            content="If you've slept the whole day, resist the urge to sleep more. Get sunlight exposure, hydrate well, and engage in light physical activity to reset your circadian rhythm."
            category="Sleep"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
