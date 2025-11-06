import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Apple, Beef, Wheat, Droplet, Info, CheckCircle,
  Activity, Zap, Heart, Brain, Shield, TrendingUp,
  Clock, Sun, Moon, Utensils, AlertTriangle, XCircle,
  Flame, Dumbbell, Scale
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SpeakButton } from "@/components/SpeakButton";

interface Macronutrient {
  id: string;
  name: string;
  caloriesPerGram: number;
  primaryFunction: string;
  dailyNeeds: string;
  athleteNeeds: string;
  benefits: string[];
  deficiencySymptoms: string[];
  sources: {
    category: string;
    foods: string[];
  }[];
  timingTips: string[];
  icon: any;
  color: string;
}

interface Micronutrient {
  id: string;
  name: string;
  type: 'vitamin' | 'mineral';
  function: string;
  dailyNeeds: string;
  deficiencySymptoms: string[];
  toxicityRisk: string;
  bestSources: string[];
  absorptionTips: string[];
}

interface MealTimingStrategy {
  id: string;
  goal: string;
  strategy: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
  preworkout?: string;
  postworkout?: string;
  reasoning: string;
  icon: any;
}

interface NutritionMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const macronutrients: Macronutrient[] = [
  {
    id: 'protein',
    name: 'Protein',
    caloriesPerGram: 4,
    primaryFunction: 'Building and repairing tissues, enzymes, hormones, immune function',
    dailyNeeds: '0.8-1.0g per kg body weight (sedentary adults)',
    athleteNeeds: '1.6-2.2g per kg body weight (active individuals and athletes)',
    benefits: [
      'Builds and repairs muscle tissue',
      'Supports immune system function',
      'Creates enzymes and hormones',
      'Provides satiety (keeps you full longer)',
      'Preserves lean mass during weight loss',
      'Supports bone health',
      'Aids in recovery from exercise and injury'
    ],
    deficiencySymptoms: [
      'Muscle loss and weakness',
      'Slow wound healing',
      'Frequent infections',
      'Hair thinning or loss',
      'Brittle nails',
      'Fatigue and weakness',
      'Edema (fluid retention)'
    ],
    sources: [
      {
        category: 'Animal Sources (Complete Proteins)',
        foods: ['Chicken breast', 'Turkey', 'Lean beef', 'Fish (salmon, tuna)', 'Eggs', 'Greek yogurt', 'Cottage cheese', 'Whey protein']
      },
      {
        category: 'Plant Sources (Often Incomplete)',
        foods: ['Lentils', 'Chickpeas', 'Black beans', 'Quinoa', 'Tofu and tempeh', 'Edamame', 'Hemp seeds', 'Pea protein']
      },
      {
        category: 'High-Protein Snacks',
        foods: ['Hard-boiled eggs', 'Protein bars', 'Jerky', 'Nuts and seeds', 'Protein shakes', 'Cottage cheese']
      }
    ],
    timingTips: [
      'Distribute evenly: 20-40g per meal (3-4 meals)',
      'Post-workout: 20-40g within 2 hours for recovery',
      'Before bed: 20-30g slow-digesting (casein, cottage cheese)',
      'Breakfast: 25-35g to break overnight fast',
      'Combine plant proteins for complete amino acid profile'
    ],
    icon: Beef,
    color: 'text-red-400'
  },
  {
    id: 'carbohydrates',
    name: 'Carbohydrates',
    caloriesPerGram: 4,
    primaryFunction: 'Primary energy source for body and brain, fuel for high-intensity activity',
    dailyNeeds: '45-65% of total calories (225-325g for 2000 cal diet)',
    athleteNeeds: '3-7g per kg body weight (endurance: 7-12g per kg)',
    benefits: [
      'Primary fuel for brain and nervous system',
      'Energy for high-intensity exercise',
      'Spares protein for muscle building',
      'Supports gut health (fiber)',
      'Enhances athletic performance',
      'Improves mood and cognitive function',
      'Supports thyroid and hormone function'
    ],
    deficiencySymptoms: [
      'Fatigue and weakness',
      'Brain fog and poor concentration',
      'Headaches',
      'Irritability and mood swings',
      'Reduced athletic performance',
      'Constipation (low fiber)',
      'Muscle cramps'
    ],
    sources: [
      {
        category: 'Complex Carbs (Preferred)',
        foods: ['Oats and oatmeal', 'Brown rice', 'Quinoa', 'Sweet potatoes', 'Whole grain bread', 'Whole wheat pasta', 'Barley', 'Buckwheat']
      },
      {
        category: 'Fruits (Natural Sugars + Fiber)',
        foods: ['Bananas', 'Apples', 'Berries', 'Oranges', 'Grapes', 'Mangoes', 'Dates']
      },
      {
        category: 'Vegetables (Fiber + Micronutrients)',
        foods: ['Broccoli', 'Spinach', 'Carrots', 'Bell peppers', 'Butternut squash', 'Peas', 'Corn']
      },
      {
        category: 'Simple Carbs (Strategic Use Only)',
        foods: ['White rice', 'White bread', 'Sports drinks', 'Honey', 'Fruit juice', 'Gels (for endurance)']
      }
    ],
    timingTips: [
      'Pre-workout: 1-4g per kg, 1-4 hours before (complex carbs)',
      'During exercise: 30-60g per hour for endurance (simple carbs)',
      'Post-workout: 1-1.2g per kg within 30 min (fast-digesting)',
      'Evening: Complex carbs can improve sleep quality',
      'Morning: Carbs for energy and cortisol management'
    ],
    icon: Wheat,
    color: 'text-yellow-400'
  },
  {
    id: 'fats',
    name: 'Dietary Fats',
    caloriesPerGram: 9,
    primaryFunction: 'Hormone production, nutrient absorption, cell structure, long-term energy',
    dailyNeeds: '20-35% of total calories (44-78g for 2000 cal diet)',
    athleteNeeds: '0.5-1.5g per kg body weight (minimum 0.5g/kg for hormone health)',
    benefits: [
      'Essential for hormone production (testosterone, estrogen)',
      'Absorbs fat-soluble vitamins (A, D, E, K)',
      'Supports brain health and cognition',
      'Reduces inflammation (omega-3s)',
      'Provides sustained energy',
      'Supports cell membrane structure',
      'Improves satiety and meal satisfaction'
    ],
    deficiencySymptoms: [
      'Hormone imbalances',
      'Dry skin and hair',
      'Poor wound healing',
      'Difficulty absorbing vitamins',
      'Constant hunger',
      'Depression and mood issues',
      'Impaired immune function'
    ],
    sources: [
      {
        category: 'Healthy Fats (Prioritize These)',
        foods: ['Avocados', 'Olive oil', 'Nuts (almonds, walnuts)', 'Seeds (chia, flax)', 'Fatty fish (salmon, mackerel)', 'Nut butters', 'Olives']
      },
      {
        category: 'Omega-3 Rich (Anti-inflammatory)',
        foods: ['Salmon', 'Sardines', 'Mackerel', 'Walnuts', 'Flaxseeds', 'Chia seeds', 'Fish oil supplements']
      },
      {
        category: 'Saturated Fats (Moderate Intake)',
        foods: ['Coconut oil', 'Grass-fed butter', 'Whole eggs', 'Full-fat dairy', 'Red meat (lean cuts)']
      },
      {
        category: 'Avoid Trans Fats',
        foods: ['Partially hydrogenated oils', 'Many processed baked goods', 'Fried fast foods', 'Margarine (some types)']
      }
    ],
    timingTips: [
      'Spread throughout day for hormone stability',
      'Avoid large amounts pre-workout (slow digestion)',
      'Include in breakfast for sustained energy',
      'Evening: Supports overnight hormone production',
      'Omega-3s: Daily for inflammation management'
    ],
    icon: Droplet,
    color: 'text-blue-400'
  }
];

const keyMicronutrients: Micronutrient[] = [
  {
    id: 'vitamin-d',
    name: 'Vitamin D',
    type: 'vitamin',
    function: 'Bone health, immune function, mood regulation, testosterone production',
    dailyNeeds: '600-2000 IU (athletes often need 2000-5000 IU)',
    deficiencySymptoms: ['Fatigue', 'Bone pain', 'Frequent illness', 'Depression', 'Muscle weakness', 'Poor recovery'],
    toxicityRisk: 'Rare but possible above 10,000 IU daily long-term',
    bestSources: ['Sunlight (15-30 min daily)', 'Fatty fish', 'Egg yolks', 'Fortified milk', 'Supplements (D3 preferred)'],
    absorptionTips: ['Take with fats for absorption', 'Morning sunlight is best', 'D3 form is superior to D2', 'Test levels annually']
  },
  {
    id: 'iron',
    name: 'Iron',
    type: 'mineral',
    function: 'Oxygen transport in blood, energy production, immune function',
    dailyNeeds: 'Men: 8mg, Women: 18mg, Athletes: may need 30-70% more',
    deficiencySymptoms: ['Fatigue', 'Weakness', 'Pale skin', 'Shortness of breath', 'Cold hands and feet', 'Poor performance'],
    toxicityRisk: 'Moderate - do not supplement unless deficient (test first)',
    bestSources: ['Red meat', 'Liver', 'Spinach', 'Lentils', 'Fortified cereals', 'Pumpkin seeds'],
    absorptionTips: ['Pair with vitamin C', 'Avoid tea/coffee with iron-rich meals', 'Heme iron (meat) absorbs better', 'Cook in cast iron']
  },
  {
    id: 'vitamin-b12',
    name: 'Vitamin B12',
    type: 'vitamin',
    function: 'Nerve function, red blood cell formation, DNA synthesis, energy',
    dailyNeeds: '2.4 mcg (vegans need supplementation)',
    deficiencySymptoms: ['Extreme fatigue', 'Numbness and tingling', 'Memory problems', 'Depression', 'Weakness', 'Anemia'],
    toxicityRisk: 'Very low - excess is excreted',
    bestSources: ['Meat', 'Fish', 'Eggs', 'Dairy', 'Nutritional yeast (fortified)', 'Supplements (for vegans)'],
    absorptionTips: ['Animal sources only (vegans must supplement)', 'Take with food', 'Sublingual form absorbs well', 'Some need injections']
  },
  {
    id: 'omega-3',
    name: 'Omega-3 Fatty Acids',
    type: 'vitamin',
    function: 'Reduces inflammation, brain health, heart health, joint support',
    dailyNeeds: '250-500mg EPA+DHA (athletes: 1000-2000mg)',
    deficiencySymptoms: ['Joint pain', 'Poor recovery', 'Brain fog', 'Dry skin', 'Depression', 'Inflammation'],
    toxicityRisk: 'Low - high doses may thin blood (>3000mg)',
    bestSources: ['Fatty fish (salmon, sardines)', 'Fish oil supplements', 'Algae supplements (vegan)', 'Flaxseeds (ALA form)'],
    absorptionTips: ['Take with meals', 'EPA/DHA superior to ALA', 'Keep fish oil refrigerated', 'Choose quality brands (tested for mercury)']
  },
  {
    id: 'magnesium',
    name: 'Magnesium',
    type: 'mineral',
    function: 'Muscle function, sleep quality, energy production, 300+ enzyme reactions',
    dailyNeeds: 'Men: 400-420mg, Women: 310-320mg, Athletes: 500-600mg',
    deficiencySymptoms: ['Muscle cramps', 'Poor sleep', 'Anxiety', 'Fatigue', 'Irregular heartbeat', 'Weakness'],
    toxicityRisk: 'Low from food, moderate from supplements (diarrhea)',
    bestSources: ['Dark leafy greens', 'Nuts and seeds', 'Dark chocolate', 'Avocados', 'Whole grains', 'Supplements'],
    absorptionTips: ['Take evening for sleep', 'Magnesium glycinate best form', 'Avoid with calcium supplements', 'Topical (spray) also works']
  },
  {
    id: 'zinc',
    name: 'Zinc',
    type: 'mineral',
    function: 'Immune function, testosterone production, wound healing, protein synthesis',
    dailyNeeds: 'Men: 11mg, Women: 8mg, Athletes: 15-25mg',
    deficiencySymptoms: ['Frequent illness', 'Hair loss', 'Poor wound healing', 'Low testosterone', 'Loss of taste/smell', 'Reduced immunity'],
    toxicityRisk: 'Moderate - excess impairs copper absorption (>40mg daily)',
    bestSources: ['Oysters', 'Red meat', 'Poultry', 'Beans', 'Nuts', 'Whole grains', 'Fortified cereals'],
    absorptionTips: ['Take with food', 'Animal sources absorb better', 'Do not exceed 40mg daily', 'Balance with copper (10:1 zinc:copper)']
  }
];

const mealTimingStrategies: MealTimingStrategy[] = [
  {
    id: 'muscle-gain',
    goal: 'Muscle Gain & Strength',
    strategy: 'High protein, calorie surplus, strategic carb timing around workouts',
    breakfast: 'High protein (30-40g) + complex carbs. Example: 3-4 eggs, oatmeal, berries',
    lunch: 'Balanced: protein, carbs, veggies. Example: Chicken, rice, broccoli, olive oil',
    dinner: 'High protein + moderate carbs. Example: Salmon, sweet potato, asparagus',
    snacks: '2-3 snacks: Greek yogurt, protein shake, nuts, fruit',
    preworkout: '30-60 min before: 20-40g carbs + 10-20g protein (banana, protein shake)',
    postworkout: 'Within 1-2 hours: 30-40g protein + 40-80g carbs (chicken, rice, or shake)',
    reasoning: 'Protein synthesis elevated 24-48 hours post-workout. Frequent protein intake (every 3-4 hours) maximizes muscle growth. Carbs fuel workouts and replenish glycogen.',
    icon: Dumbbell
  },
  {
    id: 'fat-loss',
    goal: 'Fat Loss & Body Recomposition',
    strategy: 'Calorie deficit, high protein (preserve muscle), strategic carb timing',
    breakfast: 'High protein + low carb. Example: Eggs, avocado, spinach, berries',
    lunch: 'Protein + veggies + healthy fats. Example: Grilled chicken salad, olive oil dressing',
    dinner: 'Protein + veggies. Example: Fish, roasted vegetables, small portion complex carbs',
    snacks: '1-2 snacks if needed: Protein shake, veggies with hummus, apple with almond butter',
    preworkout: 'Optional: Small protein + carb (if training hard)',
    postworkout: 'Protein-focused: 30-40g protein, moderate carbs (if evening workout)',
    reasoning: 'High protein (1.6-2.2g/kg) preserves muscle in deficit. Lower carbs except around training. Protein is most satiating macronutrient, reducing hunger.',
    icon: Scale
  },
  {
    id: 'endurance',
    goal: 'Endurance Performance',
    strategy: 'High carbohydrate, strategic fueling before/during/after long sessions',
    breakfast: 'Carb-focused: Oatmeal, banana, honey, small protein',
    lunch: 'Balanced: Pasta or rice, lean protein, vegetables',
    dinner: 'High carbs + protein. Example: Chicken, quinoa, sweet potato, vegetables',
    snacks: 'Carb-rich: Fruit, energy bars, rice cakes, trail mix',
    preworkout: '2-3 hours before: Large carb meal (100-200g carbs, low fat)',
    postworkout: 'Immediate: 1-1.2g carbs per kg + 20-30g protein within 30 min',
    reasoning: 'Endurance athletes need 5-12g carbs per kg daily to maintain glycogen. Carb loading before long sessions improves performance. Fast post-workout refueling critical for recovery.',
    icon: Activity
  },
  {
    id: 'general-health',
    goal: 'General Health & Maintenance',
    strategy: 'Balanced macros, whole foods, consistent meal timing',
    breakfast: 'Balanced: Protein, complex carbs, healthy fats. Example: Greek yogurt, granola, berries, nuts',
    lunch: 'Mediterranean style: Lean protein, whole grains, vegetables, olive oil',
    dinner: 'Balanced plate: 1/4 protein, 1/4 carbs, 1/2 vegetables',
    snacks: 'Nutrient-dense: Fresh fruit, nuts, vegetables with hummus',
    preworkout: 'Small balanced snack 1-2 hours before if needed',
    postworkout: 'Balanced meal within 2 hours of training',
    reasoning: 'Balanced approach supports overall health, stable energy, good digestion. No extreme restrictions. Focus on whole, minimally processed foods.',
    icon: Heart
  }
];

const nutritionMyths: NutritionMyth[] = [
  {
    id: 'carbs-bad',
    myth: 'Carbs make you fat and should be avoided',
    truth: 'Carbs are essential for energy and performance; excess calories (from any source) cause fat gain',
    explanation: 'Carbohydrates are the body\'s preferred energy source, especially for brain and high-intensity activity. Weight gain occurs when total calories exceed expenditure, regardless of macronutrient source. Low-carb diets work through calorie restriction, not carb avoidance magic. Athletes need 3-7g carbs per kg body weight daily for optimal performance.',
    evidence: 'Meta-analyses show low-carb and low-fat diets produce similar weight loss when calories and protein are matched. Populations eating high-carb whole foods (Okinawa, Mediterranean) have excellent health outcomes.',
    icon: Wheat
  },
  {
    id: 'eating-late',
    myth: 'Eating after 6 PM or before bed causes weight gain',
    truth: 'Total daily calories matter, not meal timing (with minor exceptions)',
    explanation: 'Your body does not have a magical cutoff time. A calorie eaten at 9 PM is the same as one at 9 AM. What matters is total daily intake vs expenditure. In fact, pre-bed protein (casein) can support overnight muscle recovery. Late-night eating correlates with weight gain because people often make poor food choices and exceed daily calories at night.',
    evidence: 'Studies show when calories are controlled, meal timing does not affect fat loss. Some research suggests pre-bed protein improves muscle protein synthesis overnight.',
    icon: Clock
  },
  {
    id: 'fat-free',
    myth: 'Fat-free and low-fat foods are always healthier',
    truth: 'Low-fat products often have added sugar; dietary fat is essential for health',
    explanation: 'When fat is removed from food, manufacturers often add sugar to maintain taste. Result: similar or higher calories with less satiety. Healthy fats are essential for hormone production, vitamin absorption, and brain health. Very low-fat diets (<15% of calories) can harm hormone levels, especially testosterone.',
    evidence: 'Research shows low-fat diets do not outperform moderate-fat diets for weight loss. Mediterranean diet (30-40% fat) shows superior health outcomes versus low-fat approaches.',
    icon: Droplet
  },
  {
    id: 'protein-kidney',
    myth: 'High protein diets damage your kidneys',
    truth: 'High protein is safe for healthy individuals; only risky for existing kidney disease',
    explanation: 'Decades of research show high protein intake (up to 2.2g/kg) is safe for healthy adults. Athletes and active individuals benefit from higher protein for muscle maintenance and recovery. Only people with pre-existing kidney disease need to limit protein. High protein may slightly increase kidney workload, but healthy kidneys adapt without issue.',
    evidence: 'Studies on athletes consuming 2-3g protein per kg show no kidney damage. International Society of Sports Nutrition states high protein is safe for healthy individuals.',
    icon: Beef
  },
  {
    id: 'detox-juice',
    myth: 'Juice cleanses and detoxes remove toxins from your body',
    truth: 'Your liver and kidneys naturally detoxify; cleanses often cause nutrient deficiency',
    explanation: 'Your body has sophisticated detoxification systems (liver, kidneys, lymphatic system) that work 24/7. Juice cleanses provide no additional benefit and often lead to muscle loss, nutrient deficiencies, and metabolic slowdown. They are very low in protein and calories. Any weight lost is primarily water and muscle, not fat.',
    evidence: 'No scientific evidence supports juice cleanses for detoxification. Studies show they cause rapid weight loss through calorie restriction and dehydration, with rapid regain afterward.',
    icon: Apple
  },
  {
    id: 'meal-frequency',
    myth: 'You must eat 6 small meals daily to boost metabolism',
    truth: 'Meal frequency does not significantly affect metabolism; total daily intake matters',
    explanation: 'The thermic effect of food (calories burned digesting) is proportional to total calories eaten, not meal frequency. Eating 2000 calories in 3 meals or 6 meals produces the same metabolic effect. Meal frequency is personal preference. Some people feel better with frequent small meals, others prefer fewer larger meals. Both approaches work.',
    evidence: 'Multiple studies comparing different meal frequencies (2-6 meals) show no difference in weight loss or metabolic rate when calories are matched.',
    icon: Utensils
  }
];

export default function NutritionFundamentals() {
  const [selectedMacro, setSelectedMacro] = useState<Macronutrient | null>(null);
  const [selectedMicro, setSelectedMicro] = useState<Micronutrient | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<MealTimingStrategy | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<NutritionMyth | null>(null);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
          <h1 className="text-3xl font-bold">Nutrition Fundamentals</h1>
          <SpeakButton 
            text="Nutrition Fundamentals. Master the building blocks of nutrition for optimal health, performance, and body composition."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Master the building blocks of nutrition for optimal health, performance, and body composition
        </p>
      </div>

      <Alert className="mb-6" data-testid="alert-nutrition-info">
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Nutrition Foundation:</strong> Food is fuel and building material for your body. 
          Understanding macros, micros, and timing empowers you to make informed choices aligned with your goals.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="macros" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="macros" data-testid="tab-macros">
            Macronutrients
          </TabsTrigger>
          <TabsTrigger value="micros" data-testid="tab-micros">
            Micronutrients
          </TabsTrigger>
          <TabsTrigger value="labels" data-testid="tab-labels">
            Reading Labels
          </TabsTrigger>
          <TabsTrigger value="timing" data-testid="tab-timing">
            Meal Timing
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="macros" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">The Big 3: Protein, Carbs, and Fats</h3>
            <div className="space-y-2 text-sm">
              <p>Macronutrients are nutrients needed in large amounts. They provide energy (calories) and serve specific functions.</p>
              <div className="grid grid-cols-3 gap-4 mt-3">
                <div>
                  <strong className="text-red-400">Protein:</strong> 4 cal/g
                </div>
                <div>
                  <strong className="text-yellow-400">Carbs:</strong> 4 cal/g
                </div>
                <div>
                  <strong className="text-blue-400">Fats:</strong> 9 cal/g
                </div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {macronutrients.map((macro) => {
              const Icon = macro.icon;
              return (
                <Card 
                  key={macro.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedMacro(macro)}
                  data-testid={`card-macro-${macro.id}`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-6 w-6 ${macro.color}`} />
                      <h3 className="font-semibold text-lg">{macro.name}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">{macro.primaryFunction}</p>
                    <div className="space-y-1 text-xs">
                      <div><strong>Energy:</strong> {macro.caloriesPerGram} cal/gram</div>
                      <div><strong>Daily:</strong> {macro.dailyNeeds}</div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="micros" className="space-y-4">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Micronutrients (vitamins and minerals) are needed in small amounts but are essential for health. 
              Deficiencies can severely impact performance, recovery, and well-being.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {keyMicronutrients.map((micro) => (
              <Card 
                key={micro.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedMicro(micro)}
                data-testid={`card-micro-${micro.id}`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{micro.name}</h3>
                    <Badge variant="outline" className="text-xs mb-2">
                      {micro.type}
                    </Badge>
                    <p className="text-sm text-muted-foreground">{micro.function}</p>
                  </div>
                </div>
                <div className="text-xs">
                  <strong>Daily Needs:</strong> {micro.dailyNeeds}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="labels" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                How to Read Nutrition Labels
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Step 1: Check Serving Size</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>All nutrition info is per serving, not per package</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Example: If serving is 1 cup but you eat 2 cups, multiply all values by 2</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Check servings per container to know package total</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Step 2: Calories Matter</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Calories from fat, protein, and carbs determine total calories</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Low calorie: 40 cal per serving | Moderate: 100 cal | High: 400+ cal</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Step 3: Limit These Nutrients</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                      <span><strong>Saturated Fat:</strong> Keep under 10% of daily calories (20g for 2000 cal)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                      <span><strong>Trans Fat:</strong> Avoid completely (0g is best)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                      <span><strong>Sodium:</strong> Under 2300mg daily (under 140mg per serving is low)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                      <span><strong>Added Sugars:</strong> Under 50g daily (under 5g per serving is low)</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Step 4: Get Enough of These</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span><strong>Fiber:</strong> 25-38g daily (5g+ per serving is excellent)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span><strong>Protein:</strong> Varies by goals (20g+ per serving is high-protein)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span><strong>Vitamins & Minerals:</strong> Look for 10-20% DV per serving</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Step 5: Check the Ingredient List</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Ingredients listed by weight (most to least)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Fewer ingredients generally better (whole foods)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Avoid if sugar (or synonyms) is first 3 ingredients</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Watch for hidden sugars: corn syrup, dextrose, maltose, cane juice</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Step 6: Understand Percent Daily Value</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-primary mt-0.5" />
                      <span>5% DV or less = Low in that nutrient</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-primary mt-0.5" />
                      <span>20% DV or more = High in that nutrient</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-primary mt-0.5" />
                      <span>DV based on 2000 calorie diet (adjust for your needs)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-orange-500/5 border-orange-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-orange-700 dark:text-orange-400">
                <AlertTriangle className="h-5 w-5" />
                Red Flags on Labels
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Long ingredient lists with unpronounceable chemicals</strong></span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Trans fats (partially hydrogenated oils)</strong></span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Added sugars in top 3 ingredients</strong></span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>High sodium (over 20% DV per serving)</strong></span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Multiple types of sugar to hide total amount</strong></span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Misleading serving sizes (unrealistically small)</strong></span>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="timing" className="space-y-4">
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              Meal timing strategies depend on your goals. Choose the approach that matches your objectives and lifestyle.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mealTimingStrategies.map((strategy) => {
              const Icon = strategy.icon;
              return (
                <Card 
                  key={strategy.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedStrategy(strategy)}
                  data-testid={`card-timing-${strategy.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">{strategy.goal}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{strategy.strategy}</p>
                      <div className="text-xs text-muted-foreground">
                        Click for detailed meal timing protocol
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Nutrition is full of myths and misinformation. Here is what science actually says.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {nutritionMyths.map((myth) => {
              const Icon = myth.icon;
              return (
                <Card 
                  key={myth.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedMyth(myth)}
                  data-testid={`card-myth-${myth.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="h-5 w-5 text-red-500" />
                    <div className="flex-1">
                      <div className="mb-2">
                        <Badge variant="outline" className="bg-red-500/10 text-xs mb-2">MYTH</Badge>
                        <h3 className="font-semibold">{myth.myth}</h3>
                      </div>
                      <div className="mb-2">
                        <Badge variant="outline" className="bg-green-500/10 text-xs mb-1">TRUTH</Badge>
                        <p className="text-sm">{myth.truth}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">Click to read scientific explanation</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Macro Detail Dialog */}
      <Dialog open={!!selectedMacro} onOpenChange={() => setSelectedMacro(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedMacro && <selectedMacro.icon className={`h-5 w-5 ${selectedMacro.color}`} />}
              {selectedMacro?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedMacro?.primaryFunction}
            </DialogDescription>
          </DialogHeader>

          {selectedMacro && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Energy Density</div>
                    <div className="text-lg font-bold">{selectedMacro.caloriesPerGram} cal/gram</div>
                  </Card>
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Daily Needs</div>
                    <div className="text-sm">{selectedMacro.dailyNeeds}</div>
                  </Card>
                </div>

                <Card className="p-4">
                  <div className="text-sm font-semibold mb-1">Athlete Needs</div>
                  <p className="text-sm">{selectedMacro.athleteNeeds}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedMacro.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Deficiency Symptoms</h3>
                  <ul className="space-y-2">
                    {selectedMacro.deficiencySymptoms.map((symptom, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Food Sources</h3>
                  <div className="space-y-3">
                    {selectedMacro.sources.map((source, idx) => (
                      <div key={idx}>
                        <div className="font-semibold text-sm mb-2">{source.category}</div>
                        <div className="grid grid-cols-2 gap-2">
                          {source.foods.map((food, foodIdx) => (
                            <div key={foodIdx} className="text-sm flex items-start gap-2">
                              <CheckCircle className="h-3 w-3 text-primary mt-0.5" />
                              <span>{food}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">Timing Tips</h3>
                  <ul className="space-y-2">
                    {selectedMacro.timingTips.map((tip, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Clock className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Micro Detail Dialog */}
      <Dialog open={!!selectedMicro} onOpenChange={() => setSelectedMicro(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedMicro?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedMicro?.function}
            </DialogDescription>
          </DialogHeader>

          {selectedMicro && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Daily Needs</h3>
                  <p className="text-sm">{selectedMicro.dailyNeeds}</p>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Deficiency Symptoms</h3>
                  <ul className="space-y-2">
                    {selectedMicro.deficiencySymptoms.map((symptom, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-orange-500/5 border-orange-500">
                  <h3 className="font-semibold mb-2 text-orange-700 dark:text-orange-400">Toxicity Risk</h3>
                  <p className="text-sm">{selectedMicro.toxicityRisk}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Best Sources</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedMicro.bestSources.map((source, idx) => (
                      <div key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{source}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">Absorption Tips</h3>
                  <ul className="space-y-2">
                    {selectedMicro.absorptionTips.map((tip, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Strategy Detail Dialog */}
      <Dialog open={!!selectedStrategy} onOpenChange={() => setSelectedStrategy(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedStrategy && <selectedStrategy.icon className="h-5 w-5 text-primary" />}
              {selectedStrategy?.goal}
            </DialogTitle>
            <DialogDescription>
              {selectedStrategy?.strategy}
            </DialogDescription>
          </DialogHeader>

          {selectedStrategy && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Sun className="h-5 w-5 text-yellow-500" />
                    Breakfast
                  </h3>
                  <p className="text-sm">{selectedStrategy.breakfast}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Utensils className="h-5 w-5 text-primary" />
                    Lunch
                  </h3>
                  <p className="text-sm">{selectedStrategy.lunch}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Moon className="h-5 w-5 text-blue-500" />
                    Dinner
                  </h3>
                  <p className="text-sm">{selectedStrategy.dinner}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Snacks</h3>
                  <p className="text-sm">{selectedStrategy.snacks}</p>
                </Card>

                {selectedStrategy.preworkout && (
                  <Card className="p-4 bg-orange-500/5 border-orange-500">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Zap className="h-5 w-5 text-orange-500" />
                      Pre-Workout
                    </h3>
                    <p className="text-sm">{selectedStrategy.preworkout}</p>
                  </Card>
                )}

                {selectedStrategy.postworkout && (
                  <Card className="p-4 bg-green-500/5 border-green-500">
                    <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-700 dark:text-green-400">
                      <TrendingUp className="h-5 w-5" />
                      Post-Workout
                    </h3>
                    <p className="text-sm">{selectedStrategy.postworkout}</p>
                  </Card>
                )}

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">Why This Works</h3>
                  <p className="text-sm">{selectedStrategy.reasoning}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Myth Detail Dialog */}
      <Dialog open={!!selectedMyth} onOpenChange={() => setSelectedMyth(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedMyth && <selectedMyth.icon className="h-5 w-5 text-red-500" />}
              Myth vs Truth
            </DialogTitle>
          </DialogHeader>

          {selectedMyth && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 border-red-500 bg-red-500/5">
                  <Badge variant="outline" className="bg-red-500/20 mb-2">MYTH</Badge>
                  <p className="text-sm font-semibold">{selectedMyth.myth}</p>
                </Card>

                <Card className="p-4 border-green-500 bg-green-500/5">
                  <Badge variant="outline" className="bg-green-500/20 mb-2">TRUTH</Badge>
                  <p className="text-sm font-semibold">{selectedMyth.truth}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Info className="h-5 w-5 text-primary" />
                    Explanation
                  </h3>
                  <p className="text-sm">{selectedMyth.explanation}</p>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                    <Activity className="h-5 w-5" />
                    Scientific Evidence
                  </h3>
                  <p className="text-sm">{selectedMyth.evidence}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
