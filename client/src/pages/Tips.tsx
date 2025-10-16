import { TipCard } from "@/components/TipCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useMemo } from "react";

interface Tip {
  title: string;
  content: string;
  category: string;
  source?: string;
}

const allTips: Tip[] = [
  {
    title: "Best Time to Study",
    content: "Research shows peak cognitive performance occurs 2-3 hours after waking. Schedule complex learning tasks during this window for maximum retention.",
    category: "Productivity",
    source: "Journal of Cognitive Neuroscience"
  },
  {
    title: "Natural Fat Burning Drink",
    content: "Mix 1/2 sliced lemon, 1/2 lime juice, mint leaves, 1 sliced cucumber, 6 cups water, and 1 tablespoon ginger. Drink throughout the day to support metabolism.",
    category: "Nutrition",
    source: "Nutrition Research Journal"
  },
  {
    title: "Recovery After Oversleeping",
    content: "If you've slept the whole day, resist the urge to sleep more. Get sunlight exposure, hydrate well, and engage in light physical activity to reset your circadian rhythm.",
    category: "Sleep"
  },
  {
    title: "Protein Timing for Muscle Growth",
    content: "Consuming 20-40g of protein within 2 hours post-workout maximizes muscle protein synthesis. Distribute protein evenly across meals for optimal results.",
    category: "Nutrition",
    source: "Sports Medicine Journal"
  },
  {
    title: "Cold Exposure Benefits",
    content: "Regular cold showers (2-3 minutes) can boost immune function, improve mood, and increase metabolic rate by up to 16%. Start warm and gradually decrease temperature.",
    category: "Wellness",
    source: "European Journal of Applied Physiology"
  },
  {
    title: "Optimal Sleep Schedule",
    content: "Maintain consistent sleep and wake times, even on weekends. This strengthens your circadian rhythm and improves sleep quality. Aim for 7-9 hours per night.",
    category: "Sleep",
    source: "Sleep Medicine Reviews"
  },
  {
    title: "Focus Enhancement Through Breaks",
    content: "Use the Pomodoro Technique: work for 25 minutes, then take a 5-minute break. After 4 cycles, take a longer 15-30 minute break. This maintains peak focus and prevents burnout.",
    category: "Productivity",
    source: "Applied Cognitive Psychology"
  },
  {
    title: "Hydration for Performance",
    content: "Drink water throughout the day, not just when thirsty. Aim for half your body weight in ounces daily. Even mild dehydration (2%) can impair cognitive and physical performance.",
    category: "Wellness",
    source: "Journal of Sports Sciences"
  },
  {
    title: "Mindful Eating Practice",
    content: "Eat slowly and without distractions. It takes 20 minutes for your brain to register fullness. Mindful eating reduces overeating and improves digestion.",
    category: "Nutrition",
    source: "American Journal of Clinical Nutrition"
  },
  {
    title: "Blue Light and Sleep Quality",
    content: "Avoid screens 1-2 hours before bed. Blue light suppresses melatonin production. Use night mode on devices or wear blue light blocking glasses in the evening.",
    category: "Sleep",
    source: "Journal of Clinical Sleep Medicine"
  },
  {
    title: "The Water Mind",
    content: "Like water adapting to any container, cultivate a mind that flows with circumstances rather than resisting them. Flexibility in approach while maintaining core principles leads to mastery.",
    category: "Philosophy",
    source: "The Book of Five Rings"
  },
  {
    title: "Control the Controllable",
    content: "Focus only on what lies within your power: your thoughts, actions, and responses. External events are beyond your control. Peace comes from accepting this distinction.",
    category: "Philosophy",
    source: "Epictetus - The Enchiridion"
  },
  {
    title: "Perceive That Which Cannot Be Seen",
    content: "Train yourself to notice subtle patterns and anticipate outcomes before they manifest. True awareness comes from understanding the rhythm of all things.",
    category: "Philosophy",
    source: "The Book of Five Rings"
  },
  {
    title: "Memento Mori",
    content: "Remember that you will die. This awareness brings clarity to what truly matters and urgency to meaningful action. Live each day as if it were your last.",
    category: "Philosophy",
    source: "Marcus Aurelius - Meditations"
  },
  {
    title: "The Way of Strategy",
    content: "Study strategy in all things. Whether in work, relationships, or personal growth, understanding principles of positioning, timing, and adaptation gives you advantage.",
    category: "Philosophy",
    source: "The Book of Five Rings"
  },
  {
    title: "Negative Visualization",
    content: "Regularly imagine losing what you have. This practice, called premeditatio malorum, builds resilience and deepens appreciation for what you possess now.",
    category: "Philosophy",
    source: "Seneca - Letters from a Stoic"
  },
  {
    title: "Do Not Fear Death of the Body",
    content: "When you must act, do so without hesitation. Second-guessing and fear of failure create more suffering than the outcome itself. Commit fully or not at all.",
    category: "Philosophy",
    source: "The Book of Five Rings"
  },
  {
    title: "The Obstacle is the Way",
    content: "What blocks your path becomes your path. Every difficulty contains opportunity for growth. Transform obstacles into fuel for progress through perspective shift.",
    category: "Philosophy",
    source: "Marcus Aurelius - Meditations"
  },
  {
    title: "Practice Voluntary Discomfort",
    content: "Regularly expose yourself to minor hardships: cold showers, fasting, physical challenge. This builds mental toughness and reduces fear of losing comfort.",
    category: "Philosophy",
    source: "Seneca - Letters from a Stoic"
  },
  {
    title: "Empty Your Mind of Questions",
    content: "In critical moments, overthinking paralyzes. Train until action becomes natural, then trust your preparation. The mind must be calm like still water to reflect truth.",
    category: "Philosophy",
    source: "The Book of Five Rings"
  },
  {
    title: "The 1% Better Rule",
    content: "Small improvements compound over time. If you get 1% better each day for a year, you'll end up 37 times better. Focus on tiny, consistent improvements rather than dramatic transformations.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Identity-Based Habits",
    content: "Focus on who you wish to become, not what you want to achieve. Ask 'What would a healthy person do?' rather than 'How do I lose weight?' True behavior change is identity change.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Habit Stacking",
    content: "Link a new habit to an existing one using this formula: 'After [CURRENT HABIT], I will [NEW HABIT].' Example: After I pour my morning coffee, I will meditate for one minute.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "The Two-Minute Rule",
    content: "When starting a new habit, it should take less than two minutes to do. 'Read before bed' becomes 'Read one page.' Once started, it's easier to continue. Make it easy to start.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Make It Obvious",
    content: "Design your environment to make good habits obvious. Place your workout clothes next to your bed. Fill your home with visual cues that trigger the behaviors you want.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "The Plateau of Latent Potential",
    content: "Habits appear to make no difference until you cross a critical threshold. Results accumulate and compound beneath the surface before breaking through. Be patient with delayed gratification.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Never Miss Twice",
    content: "Missing once is an accident. Missing twice is the start of a new habit. If you miss a day, make it your top priority to get back on track immediately. Don't let one slip become a spiral.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Make It Attractive",
    content: "Pair an action you want to do with an action you need to do. Example: Only watch your favorite show while exercising. This is called temptation bundling and makes habits more appealing.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Make It Satisfying",
    content: "What is immediately rewarded is repeated. Track your habits with a simple checkmark on a calendar. The visual progress is satisfying and builds momentum. Never break the chain.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "The Goldilocks Rule",
    content: "Humans experience peak motivation when working on tasks that are right on the edge of their current abilities. Not too hard. Not too easy. Just right. This keeps you engaged and improving.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Environment is the Invisible Hand",
    content: "People with high self-control tend to spend less time in tempting situations. It's easier to avoid temptation than resist it. Design your environment to make bad habits difficult.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "The Aggregation of Marginal Gains",
    content: "Success is the product of daily habits, not once-in-a-lifetime transformations. A 1% decline leads to near zero over time. Small choices compound into remarkable results over months and years.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Implementation Intentions",
    content: "People who make a specific plan for when and where they will perform a new habit are more likely to follow through. Use the formula: 'I will [BEHAVIOR] at [TIME] in [LOCATION].'",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "The Four Laws of Behavior Change",
    content: "To build good habits: (1) Make it obvious, (2) Make it attractive, (3) Make it easy, (4) Make it satisfying. To break bad habits, invert these laws. This is the framework for lasting change.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Focus on Systems, Not Goals",
    content: "Goals are about the results you want to achieve. Systems are about the processes that lead to those results. Fall in love with the process and the results will come. Winners and losers have the same goals.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "The Secret to Results",
    content: "Your outcomes are a lagging measure of your habits. Your net worth is a lagging measure of your financial habits. Your weight is a lagging measure of your eating habits. You get what you repeat.",
    category: "Habits",
    source: "James Clear - Atomic Habits"
  },
  {
    title: "Definiteness of Purpose",
    content: "Knowing what one wants is the first step toward getting it. Define your major definite purpose and write it down. A goal without a clear vision is merely a wish.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "The Power of Desire",
    content: "Desire is the starting point of all achievement. Weak desires bring weak results. A burning desire backed by faith knows no such word as impossible.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Faith Through Auto-Suggestion",
    content: "Faith is the head chemist of the mind. When faith is blended with thought, the subconscious mind instantly picks up the vibration and translates it into its spiritual equivalent.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Specialized Knowledge",
    content: "General knowledge is of little use in the accumulation of wealth. Knowledge must be organized and intelligently directed through practical plans of action toward a definite end.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "The Workshop of Imagination",
    content: "Imagination is the workshop where all plans are created. The impulse, the desire, is given shape, form, and action through the faculty of imagination.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Organized Planning",
    content: "Everything you create begins with thought. Thought impulses are organized into plans. Plans must be put into action to achieve any aim. Reduce your desire to its practical equivalent through definite plans.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "The Mastery of Procrastination",
    content: "The world makes way for the person who knows where they are going. Procrastination is the opposite of decision. Analyze yourself and you will discover that indecision is the enemy of achievement.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Persistence Wins",
    content: "Persistence is to character what carbon is to steel. Lack of persistence is one of the major causes of failure. The basis of persistence is the power of will combined with desire.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "The Master Mind Principle",
    content: "No two minds ever come together without creating a third, invisible, intangible force which may be likened to a third mind. Surround yourself with a group whose cooperation you need to achieve your goals.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Transmute Your Energy",
    content: "The emotion of desire is transformed into a state of mind that enables one to be lifted above ordinary circumstances. Channel your strongest emotions toward achievement of your purpose.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "The Subconscious Mind",
    content: "The subconscious mind works day and night. Through autosuggestion, you may voluntarily plant in your subconscious any plan, thought, or purpose you wish to translate into its physical equivalent.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Thoughts Are Things",
    content: "Every human being has the ability to completely control their own mind. With this control comes the power to shape your own destiny. Your thoughts materialize into reality.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Defeat Temporary Setback",
    content: "Every adversity carries with it the seed of an equivalent or greater benefit. When defeat comes, accept it as a signal that your plans are not sound, rebuild those plans, and set sail once more.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Sixth Sense Wisdom",
    content: "The sixth sense is that portion of the subconscious mind referred to as creative imagination. It is the point at which the finite mind of man contacts infinite intelligence.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "Remove Negative Influences",
    content: "Your mind is your spiritual estate. Protect and use it with care. Negative influences include people who discourage you, doubt your abilities, or drain your energy. Guard your mind against them.",
    category: "Philosophy",
    source: "Napoleon Hill - Think and Grow Rich"
  },
  {
    title: "The 80/20 Rule of Life",
    content: "Health is 80% eating, 20% exercising. Wealth is 80% habits, 20% math. Happiness is 80% purpose, 20% fun. We often chase the 20% details while neglecting the 80% foundation that truly matters. Focus on what really counts: your mindset, your purpose, your consistency. When you prioritize the things that actually matter, the rest falls into place naturally. Stop trying to do it all. Start doing what really counts.",
    category: "Philosophy"
  },
  {
    title: "Onion + Garlic + Honey Hair Treatment",
    content: "Helps reduce hair loss, strengthen follicles & promote growth. Blend 1 small onion & 2 garlic cloves. Mix with 1 tbsp raw honey until it becomes a smooth paste. Apply to scalp for 30 mins, then rinse. Use 2–3× weekly. Note: Not intended as medical advice. Always check with a health care professional before making dietary changes.",
    category: "Wellness"
  },
  {
    title: "Turmeric + Ginger + Black Pepper Tonic",
    content: "Helps reduce inflammation, boost energy & support immunity. Simmer 1 cup of water with ½ tsp turmeric powder & ½ tsp grated ginger. Add a pinch of black pepper. Drink warm once daily. Note: Not intended as medical advice. Always check with a health care professional before making dietary changes.",
    category: "Wellness"
  },
  {
    title: "Lemon + Cucumber + Mint Detox Water",
    content: "Helps improve digestion, flush toxins & clear skin. Slice ½ cucumber & ½ lemon. Add to 1 litre of water with a few mint leaves. Let sit for 30 mins before drinking throughout the day. Note: Not intended as medical advice. Always check with a health care professional before making dietary changes.",
    category: "Wellness"
  },
  {
    title: "Chamomile + Lavender + Honey Sleep Tea",
    content: "Helps reduce stress, calm nerves & improve sleep. Steep 1 tsp dried chamomile & ½ tsp dried lavender in hot water for 5–7 mins. Stir in 1 tsp raw honey. Drink 1 hour before bed. Note: Not intended as medical advice. Always check with a health care professional before making dietary changes.",
    category: "Wellness"
  },
  {
    title: "Cinnamon + Clove + Honey Immunity Syrup",
    content: "Helps fight infections, soothe sore throats & boost immunity. Simmer 1 cup water with 1 cinnamon stick & 3 cloves for 10 mins. Cool slightly, then mix in 1 tbsp raw honey. Take 1 spoon daily. Note: Not intended as medical advice. Always check with a health care professional before making dietary changes.",
    category: "Wellness"
  },
  {
    title: "Your Spice Cabinet is More Powerful Than You Think",
    content: "Forget expensive supplements and miracle pills – nature has already given us powerful healing tools hidden in everyday spices. Ginger eases nausea and boosts digestion. Garlic strengthens immunity and protects your heart. Turmeric is a natural pain reliever and anti-inflammatory. Cinnamon helps regulate blood sugar. Cayenne pepper speeds up metabolism. Cardamom supports digestion. Cloves fight bacteria and strengthen oral health. Just a pinch a day can make a massive difference. These spices have been used for centuries in traditional medicine, and modern science is finally catching up. By adding them to your diet, you're enhancing flavor while giving your body natural support for immunity, energy, weight management, and long-term health.",
    category: "Nutrition"
  },
  {
    title: "Protect Your Circle",
    content: "Surround yourself with those who see the fire in you, not the flaws around you. The right people will remind you of your potential when you forget it yourself. Protect your circle, because the ones who see your limits will keep you small, but the ones who see your greatness will help you rise.",
    category: "Philosophy"
  },
  {
    title: "Rising After the Fall",
    content: "Rising after the fall is what makes you unstoppable and how quickly you get back up builds confidence in a way that can't be explained. Resilience isn't about never falling—it's about always rising.",
    category: "Philosophy"
  },
  {
    title: "Walk By Faith",
    content: "Sometimes you won't have a support system. No helping hands. Just silence. But silence doesn't mean you're alone. It means that higher powers trusted you with a vision others weren't meant to see yet. When the world doesn't understand, walk by faith. The vision is yours because He gave it to you, and that's all the confirmation you need.",
    category: "Philosophy"
  },
  {
    title: "One Bad Chapter",
    content: "One bad chapter doesn't mean the book is finished. Your story is still being written, and the best pages are yet to come. Keep turning the page, your breakthrough might be the very next one.",
    category: "Philosophy"
  },
  {
    title: "Your Energy Is Unrepeatable",
    content: "They can copy your moves. They can steal your style. They can imitate your work. But they can never replicate your aura. Your energy is one of one. Your presence is unrepeatable.",
    category: "Philosophy"
  },
  {
    title: "Grateful for Second Chances",
    content: "Don't be scared to start over again, be grateful that you still have a chance to. Every restart is an opportunity to build something better with the wisdom you've gained.",
    category: "Philosophy"
  },
  {
    title: "Do It Alone If You Must",
    content: "If nobody helps you, do it alone. Your success doesn't require permission or support from others. Sometimes the strongest paths are walked solo.",
    category: "Philosophy"
  },
  {
    title: "The Journey Shapes You",
    content: "Don't forget it's the journey not the destination. Just think about the person you got to be—the confident, wise, charismatic, strong, guru of knowledge and understanding. The transformation is the real achievement.",
    category: "Philosophy"
  },
  {
    title: "Patient Persistence",
    content: "It might take two years or five, but I'm definitely getting what I promised myself. Time is just a measure—commitment is what counts. Stay patient, stay persistent.",
    category: "Philosophy"
  },
  {
    title: "Built for Survival",
    content: "You're built for destruction, the survival and trials that come after war. Your strength isn't just in avoiding battles—it's in enduring them and emerging stronger on the other side.",
    category: "Philosophy"
  }
];

export default function Tips() {
  const [searchTerm, setSearchTerm] = useState("");

  const getFilteredTips = (category: string) => {
    let tips = allTips;

    if (category !== "all") {
      tips = tips.filter(tip => 
        tip.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      tips = tips.filter(tip =>
        tip.title.toLowerCase().includes(search) ||
        tip.content.toLowerCase().includes(search) ||
        tip.category.toLowerCase().includes(search)
      );
    }

    return tips;
  };

  const renderTipsList = (category: string) => {
    const tips = getFilteredTips(category);
    
    if (tips.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No tips found matching your search</p>
        </div>
      );
    }

    return tips.map((tip, index) => (
      <TipCard
        key={`${tip.category}-${index}`}
        title={tip.title}
        content={tip.content}
        category={tip.category}
        source={tip.source}
      />
    ));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Tips & Research</h1>
        <p className="text-muted-foreground mt-1">Science-backed insights for your wellness transformation</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search tips and research..." 
          className="pl-9"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          data-testid="input-search-tips"
        />
      </div>

      <Tabs 
        defaultValue="all" 
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
          <TabsTrigger value="habits" data-testid="tab-habits">Habits</TabsTrigger>
          <TabsTrigger value="nutrition" data-testid="tab-nutrition">Nutrition</TabsTrigger>
          <TabsTrigger value="productivity" data-testid="tab-productivity">Productivity</TabsTrigger>
          <TabsTrigger value="sleep" data-testid="tab-sleep">Sleep</TabsTrigger>
          <TabsTrigger value="wellness" data-testid="tab-wellness">Wellness</TabsTrigger>
          <TabsTrigger value="philosophy" data-testid="tab-philosophy">Philosophy</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {renderTipsList("all")}
        </TabsContent>

        <TabsContent value="habits" className="space-y-4">
          {renderTipsList("habits")}
        </TabsContent>

        <TabsContent value="nutrition" className="space-y-4">
          {renderTipsList("nutrition")}
        </TabsContent>

        <TabsContent value="productivity" className="space-y-4">
          {renderTipsList("productivity")}
        </TabsContent>

        <TabsContent value="sleep" className="space-y-4">
          {renderTipsList("sleep")}
        </TabsContent>

        <TabsContent value="wellness" className="space-y-4">
          {renderTipsList("wellness")}
        </TabsContent>

        <TabsContent value="philosophy" className="space-y-4">
          {renderTipsList("philosophy")}
        </TabsContent>
      </Tabs>
    </div>
  );
}
