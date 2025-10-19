import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Droplets, AlertTriangle, CheckCircle, XCircle, Info,
  Activity, Zap, Thermometer, Heart, Sun, Timer,
  TrendingUp, TrendingDown, Coffee, Apple, Wind
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HydrationFactor {
  id: string;
  name: string;
  description: string;
  baselineAdjustment: string;
  examples: string[];
  category: 'activity' | 'environment' | 'health' | 'diet';
  icon: any;
}

interface ElectrolyteBenefit {
  id: string;
  name: string;
  function: string;
  deficiencySymptoms: string[];
  sources: string[];
  dailyNeeds: string;
  bestAbsorption: string;
  icon: any;
  color: string;
}

interface HydrationSign {
  id: string;
  condition: 'dehydration' | 'optimal' | 'overhydration';
  severity: 'mild' | 'moderate' | 'severe';
  signs: string[];
  urineColor: string;
  actionRequired: string;
  physicalSymptoms: string[];
  cognitiveSymptoms?: string[];
}

interface HydrationMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const hydrationFactors: HydrationFactor[] = [
  {
    id: 'exercise',
    name: 'Physical Activity & Exercise',
    description: 'Activity level dramatically increases fluid needs',
    baselineAdjustment: 'Add 12-16 oz per 30 minutes of exercise',
    examples: [
      'Light activity (walking): +8-12 oz per hour',
      'Moderate exercise (jogging, cycling): +16-24 oz per hour',
      'Intense training (running, HIIT): +24-32 oz per hour',
      'Endurance events (marathon): +32-48 oz per hour',
      'Hot weather exercise: Additional +8-16 oz per hour',
      'Replace 150% of weight lost during exercise'
    ],
    category: 'activity',
    icon: Activity
  },
  {
    id: 'climate',
    name: 'Climate & Temperature',
    description: 'Heat and humidity increase sweat loss',
    baselineAdjustment: 'Add 16-32 oz in hot or humid conditions',
    examples: [
      'Hot weather (85°F+): +24-48 oz daily',
      'High humidity (70%+): +16-32 oz daily',
      'Cold, dry air: +8-16 oz daily (often overlooked)',
      'High altitude (8000+ ft): +32-48 oz daily',
      'Air-conditioned environments: Baseline needs',
      'Heated indoor spaces in winter: +8-16 oz daily'
    ],
    category: 'environment',
    icon: Sun
  },
  {
    id: 'health',
    name: 'Health Status & Illness',
    description: 'Medical conditions affect hydration needs',
    baselineAdjustment: 'Varies by condition - consult healthcare provider',
    examples: [
      'Fever: +16-24 oz per degree above 98.6°F',
      'Diarrhea/vomiting: +8-16 oz per episode',
      'Pregnancy: +24-32 oz daily',
      'Breastfeeding: +24-32 oz daily',
      'Kidney stones history: Increase to produce 2.5L urine',
      'Diabetes (uncontrolled): May need significant increase',
      'Heart/kidney disease: May need restriction - consult doctor'
    ],
    category: 'health',
    icon: Heart
  },
  {
    id: 'diet',
    name: 'Diet & Nutrition',
    description: 'What you eat affects hydration',
    baselineAdjustment: 'Varies by dietary choices',
    examples: [
      'High protein diet (2g/kg+): +16-32 oz daily',
      'High sodium intake: +8-16 oz per 1000mg excess sodium',
      'Caffeine (300mg+): Mild diuretic, +4-8 oz per cup',
      'Alcohol: +8-12 oz per alcoholic drink',
      'High fiber diet: +16-24 oz daily',
      'Fruits/vegetables rich diet: Can reduce needs by 16-24 oz',
      'Ketogenic diet: +24-32 oz daily (increased water loss)'
    ],
    category: 'diet',
    icon: Apple
  }
];

const electrolytes: ElectrolyteBenefit[] = [
  {
    id: 'sodium',
    name: 'Sodium (Na+)',
    function: 'Primary regulator of fluid balance, nerve signals, muscle contractions',
    deficiencySymptoms: [
      'Muscle cramps and weakness',
      'Headaches and confusion',
      'Nausea and fatigue',
      'Low blood pressure',
      'Hyponatremia (dangerous if severe)'
    ],
    sources: [
      'Table salt (sodium chloride)',
      'Electrolyte drinks',
      'Pickles and olives',
      'Broths and soups',
      'Processed foods (limit these)',
      'Sea vegetables'
    ],
    dailyNeeds: '1,500-2,300mg (general); 3,000-7,000mg (athletes in hot weather)',
    bestAbsorption: 'With glucose (sugar) - enhances intestinal absorption',
    icon: Droplets,
    color: 'text-blue-400'
  },
  {
    id: 'potassium',
    name: 'Potassium (K+)',
    function: 'Counterbalances sodium, supports heart function, muscle contractions',
    deficiencySymptoms: [
      'Muscle weakness and cramps',
      'Abnormal heart rhythms',
      'Constipation',
      'Fatigue and weakness',
      'Numbness or tingling'
    ],
    sources: [
      'Bananas and oranges',
      'Potatoes and sweet potatoes',
      'Spinach and leafy greens',
      'Avocados',
      'Coconut water',
      'Beans and lentils',
      'Salmon and chicken'
    ],
    dailyNeeds: '2,600-3,400mg (general); 4,000-5,000mg (athletes)',
    bestAbsorption: 'Throughout the day with meals',
    icon: Zap,
    color: 'text-yellow-400'
  },
  {
    id: 'magnesium',
    name: 'Magnesium (Mg2+)',
    function: 'Muscle relaxation, energy production, bone health, 300+ enzyme reactions',
    deficiencySymptoms: [
      'Muscle cramps and spasms',
      'Poor sleep quality',
      'Anxiety and irritability',
      'Irregular heartbeat',
      'Weakness and fatigue'
    ],
    sources: [
      'Dark leafy greens',
      'Nuts (almonds, cashews)',
      'Seeds (pumpkin, chia)',
      'Dark chocolate',
      'Whole grains',
      'Avocados',
      'Legumes'
    ],
    dailyNeeds: '310-420mg (general); 500-600mg (athletes)',
    bestAbsorption: 'Evening with food (aids sleep); avoid with calcium supplements',
    icon: Heart,
    color: 'text-green-400'
  },
  {
    id: 'calcium',
    name: 'Calcium (Ca2+)',
    function: 'Bone health, muscle contractions, nerve transmission, blood clotting',
    deficiencySymptoms: [
      'Muscle cramps and spasms',
      'Numbness in fingers and toes',
      'Abnormal heart rhythms',
      'Brittle bones over time',
      'Dental problems'
    ],
    sources: [
      'Dairy products',
      'Fortified plant milks',
      'Leafy greens (kale, collards)',
      'Sardines with bones',
      'Tofu (calcium-set)',
      'Almonds',
      'Fortified orange juice'
    ],
    dailyNeeds: '1,000-1,200mg (general); 1,200-1,500mg (athletes, elderly)',
    bestAbsorption: 'Split doses, max 500mg at once; take with vitamin D',
    icon: Activity,
    color: 'text-purple-400'
  }
];

const hydrationSigns: HydrationSign[] = [
  {
    id: 'severe-dehydration',
    condition: 'dehydration',
    severity: 'severe',
    signs: [
      'Dark amber or brown urine',
      'Very little or no urination',
      'Rapid heartbeat and breathing',
      'Sunken eyes',
      'Dry, shriveled skin that doesn\'t bounce back',
      'Low blood pressure',
      'Confusion or delirium'
    ],
    urineColor: 'Dark amber to brown (like apple juice or darker)',
    actionRequired: 'SEEK IMMEDIATE MEDICAL ATTENTION',
    physicalSymptoms: [
      'Extreme thirst',
      'Very dry mouth and skin',
      'Little to no urination',
      'Rapid heartbeat',
      'Sunken eyes',
      'Fever',
      'Dizziness or lightheadedness'
    ],
    cognitiveSymptoms: [
      'Severe confusion',
      'Irritability',
      'Delirium',
      'Unconsciousness (extreme cases)'
    ]
  },
  {
    id: 'moderate-dehydration',
    condition: 'dehydration',
    severity: 'moderate',
    signs: [
      'Dark yellow urine',
      'Headache',
      'Fatigue and weakness',
      'Dizziness',
      'Decreased performance',
      'Dry mouth and lips',
      'Reduced urine output'
    ],
    urineColor: 'Dark yellow (like lemonade)',
    actionRequired: 'Increase fluid intake immediately; drink 16-24 oz over next hour',
    physicalSymptoms: [
      'Increased thirst',
      'Dry mouth and throat',
      'Headache',
      'Fatigue',
      'Reduced exercise performance',
      'Less frequent urination'
    ],
    cognitiveSymptoms: [
      'Difficulty concentrating',
      'Mood changes',
      'Reduced alertness'
    ]
  },
  {
    id: 'mild-dehydration',
    condition: 'dehydration',
    severity: 'mild',
    signs: [
      'Pale yellow urine (darker than optimal)',
      'Mild thirst',
      'Slightly dry lips',
      'Reduced energy',
      'Mild headache possible',
      'Slightly decreased urine frequency'
    ],
    urineColor: 'Pale yellow to yellow (like pale lemonade)',
    actionRequired: 'Increase water intake; drink 8-16 oz',
    physicalSymptoms: [
      'Thirst',
      'Slightly dry mouth',
      'Mildly decreased urine output'
    ]
  },
  {
    id: 'optimal',
    condition: 'optimal',
    severity: 'mild',
    signs: [
      'Pale straw or light yellow urine',
      'No thirst',
      'Moist lips and mouth',
      'Good energy levels',
      'Clear thinking',
      'Regular urination (4-7 times daily)'
    ],
    urineColor: 'Pale straw to light yellow (like light lemonade)',
    actionRequired: 'Maintain current hydration habits',
    physicalSymptoms: [
      'Moist mouth',
      'No unusual thirst',
      'Good skin elasticity',
      'Normal energy levels',
      'Regular urination'
    ],
    cognitiveSymptoms: [
      'Clear thinking',
      'Good concentration',
      'Stable mood'
    ]
  },
  {
    id: 'overhydration',
    condition: 'overhydration',
    severity: 'moderate',
    signs: [
      'Clear or colorless urine',
      'Frequent urination (10+ times daily)',
      'Nausea',
      'Headache',
      'Confusion',
      'Swelling in hands, feet, or lips',
      'Muscle weakness or cramps'
    ],
    urineColor: 'Completely clear (like water)',
    actionRequired: 'Reduce fluid intake; add electrolytes; consult doctor if symptoms persist',
    physicalSymptoms: [
      'Bloating',
      'Nausea and vomiting',
      'Swelling (edema)',
      'Muscle weakness',
      'Frequent urination',
      'Low sodium symptoms'
    ],
    cognitiveSymptoms: [
      'Headache',
      'Confusion',
      'Drowsiness',
      'Irritability',
      'Seizures (severe hyponatremia)'
    ]
  }
];

const hydrationMyths: HydrationMyth[] = [
  {
    id: 'eight-glasses',
    myth: 'Everyone needs exactly 8 glasses (64 oz) of water daily',
    truth: 'Hydration needs vary greatly by individual, activity, and environment',
    explanation: 'The 8x8 rule is oversimplified. Actual needs range from 91-125 oz daily for adults, varying by body weight (0.5-1 oz per pound), activity level, climate, and diet. A 200-lb active person in hot weather may need 150+ oz, while a 120-lb sedentary person in cool climate may need 60 oz.',
    evidence: 'National Academies recommends 125 oz for men, 91 oz for women from ALL sources (including food). About 20% comes from food.',
    icon: Droplets
  },
  {
    id: 'thirst-reliable',
    myth: 'Thirst is a reliable indicator to start drinking',
    truth: 'By the time you feel thirsty, you are already mildly dehydrated',
    explanation: 'Thirst mechanism activates when you have lost 1-2% of body weight in fluids - this is already mild dehydration. At this point, physical and cognitive performance are already declining. Athletes can lose 2% before feeling thirsty, impacting performance significantly.',
    evidence: 'Research shows 2% dehydration reduces physical performance by 10-20% and cognitive performance by 10%. Thirst lags behind actual needs.',
    icon: AlertTriangle
  },
  {
    id: 'clear-urine',
    myth: 'Perfectly clear urine means optimal hydration',
    truth: 'Completely clear urine may indicate overhydration',
    explanation: 'Optimal hydration produces pale yellow urine (like light lemonade). Completely clear urine suggests you are drinking more than needed, potentially flushing out electrolytes. This can lead to hyponatremia (low sodium) especially during endurance activities.',
    evidence: 'Urine color charts used by medical professionals show pale yellow as optimal, not clear. Clear urine = possible overhydration.',
    icon: XCircle
  },
  {
    id: 'coffee-dehydrating',
    myth: 'Coffee and tea cause significant dehydration',
    truth: 'Moderate caffeine intake (300mg) has minimal diuretic effect; beverages still hydrate',
    explanation: 'While caffeine is a mild diuretic, the water in caffeinated beverages more than compensates for fluid loss. Regular consumers develop tolerance to diuretic effects. Coffee and tea count toward daily fluid intake.',
    evidence: 'Studies show coffee drinkers maintain normal hydration status. Only excessive caffeine (500mg+) shows noticeable diuretic effect.',
    icon: Coffee
  },
  {
    id: 'sports-drinks-always',
    myth: 'Sports drinks are necessary for all exercise',
    truth: 'Sports drinks only needed for intense exercise >60-90 minutes',
    explanation: 'For workouts under 60 minutes, water is sufficient. Sports drinks provide necessary carbs and electrolytes only during prolonged, intense activity (90+ min) or in extreme heat. Otherwise, they add unnecessary calories and sugar.',
    evidence: 'Exercise physiology research: electrolyte replacement needed after 90+ minutes intense activity or when sweating heavily. Short workouts: water is best.',
    icon: Activity
  },
  {
    id: 'drink-before-thirsty',
    myth: 'Drink as much as possible before feeling thirsty',
    truth: 'Overhydration (hyponatremia) can be dangerous; drink to thirst with electrolytes during long activities',
    explanation: 'Drinking excessive water, especially during endurance events, dilutes blood sodium causing hyponatremia - a potentially fatal condition. Multiple marathon deaths have occurred from overhydration. Drink when thirsty and use electrolytes for activities >2 hours.',
    evidence: 'Medical literature documents hyponatremia in marathoners who drank excessively. American College of Sports Medicine: "drink to thirst" during exercise.',
    icon: AlertTriangle
  }
];

export default function HydrationScience() {
  const [selectedFactor, setSelectedFactor] = useState<HydrationFactor | null>(null);
  const [selectedElectrolyte, setSelectedElectrolyte] = useState<ElectrolyteBenefit | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<HydrationMyth | null>(null);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'severe': return 'bg-red-500';
      case 'moderate': return 'bg-orange-500';
      case 'mild': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'dehydration': return 'border-red-500 bg-red-500/5';
      case 'optimal': return 'border-green-500 bg-green-500/5';
      case 'overhydration': return 'border-blue-500 bg-blue-500/5';
      default: return '';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Hydration Science & Optimization</h1>
        <p className="text-muted-foreground">
          Master the science of hydration for peak performance, recovery, and health
        </p>
      </div>

      <Alert className="mb-6" data-testid="alert-hydration-info">
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Hydration Foundation:</strong> Water makes up 60% of body weight and is essential for every bodily function. 
          Even 2% dehydration impairs performance and cognition. Needs vary by individual, activity, and environment.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="needs" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="needs" data-testid="tab-needs">
            Daily Needs
          </TabsTrigger>
          <TabsTrigger value="electrolytes" data-testid="tab-electrolytes">
            Electrolytes
          </TabsTrigger>
          <TabsTrigger value="signs" data-testid="tab-signs">
            Hydration Signs
          </TabsTrigger>
          <TabsTrigger value="timing" data-testid="tab-timing">
            Timing Strategies
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="needs" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">Calculate Your Baseline Needs</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                <div>
                  <strong>Simple Method:</strong> Body weight (lbs) × 0.5-1.0 oz = daily ounces
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                <div>
                  <strong>Example:</strong> 150 lb person = 75-150 oz daily (baseline)
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                <div>
                  <strong>Metric:</strong> 30-35 ml per kg body weight
                </div>
              </div>
              <p className="text-muted-foreground mt-3">
                This is your baseline. Add more based on factors below.
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hydrationFactors.map((factor) => {
              const Icon = factor.icon;
              return (
                <Card 
                  key={factor.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedFactor(factor)}
                  data-testid={`card-factor-${factor.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">{factor.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{factor.description}</p>
                      <Badge variant="outline" className="text-xs bg-primary/10">
                        {factor.baselineAdjustment}
                      </Badge>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="electrolytes" className="space-y-4">
          <Alert>
            <Zap className="h-4 w-4" />
            <AlertDescription>
              Electrolytes are minerals that carry electrical charges and regulate fluid balance, muscle function, and nerve signals. 
              Balance is crucial - both deficiency and excess can be harmful.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {electrolytes.map((electrolyte) => {
              const Icon = electrolyte.icon;
              return (
                <Card 
                  key={electrolyte.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedElectrolyte(electrolyte)}
                  data-testid={`card-electrolyte-${electrolyte.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 ${electrolyte.color}`} />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">{electrolyte.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{electrolyte.function}</p>
                      <div className="text-xs">
                        <strong>Daily Needs:</strong> {electrolyte.dailyNeeds}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="signs" className="space-y-4">
          <Alert className="border-orange-500 bg-orange-500/5">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Urine Color Test:</strong> The easiest way to check hydration. 
              Pale yellow = optimal. Dark yellow = dehydrated. Clear = possibly overhydrated.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {hydrationSigns.map((sign) => (
              <Card 
                key={sign.id}
                className={`p-4 ${getConditionColor(sign.condition)}`}
                data-testid={`card-sign-${sign.id}`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-semibold text-lg capitalize">
                      {sign.condition === 'optimal' ? 'Optimal Hydration' : sign.condition}
                      {sign.condition !== 'optimal' && ` - ${sign.severity}`}
                    </h3>
                    <div className="text-sm mt-1">
                      <strong>Urine Color:</strong> {sign.urineColor}
                    </div>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`${getSeverityColor(sign.severity)}`}
                  >
                    {sign.severity}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="text-sm font-semibold mb-2">Signs:</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                      {sign.signs.map((s, idx) => (
                        <div key={idx} className="text-sm flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`p-3 rounded-md ${
                    sign.condition === 'dehydration' && sign.severity === 'severe' 
                      ? 'bg-red-500/20 border border-red-500' 
                      : 'bg-muted'
                  }`}>
                    <div className="text-sm font-semibold mb-1">Action Required:</div>
                    <div className="text-sm">{sign.actionRequired}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timing" className="space-y-4">
          <Card className="p-4 bg-primary/5 border-primary">
            <h3 className="font-semibold mb-3 text-primary flex items-center gap-2">
              <Droplets className="h-5 w-5" />
              Hydration Science Explained
            </h3>
            <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
              <iframe
                className="absolute top-0 left-0 w-full h-full rounded-md"
                src="https://www.youtube.com/embed/9iMGFqMmUFs"
                title="How to Stay Hydrated - Proper Hydration Techniques"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Timer className="h-5 w-5 text-primary" />
                Daily Hydration Protocol
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Upon Waking</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Drink 16-24 oz water immediately (rehydrate from sleep)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Add pinch of sea salt or electrolytes if fasting</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>You lose 16-32 oz overnight through breathing and metabolism</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Throughout Morning (6 AM - 12 PM)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Drink 32-48 oz spread throughout morning</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Front-load hydration (easier to maintain than catching up)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Coffee and tea count, but add extra 8 oz per caffeinated beverage</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Before Exercise</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>2-3 hours before: 16-20 oz</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>15-30 min before: 8-12 oz</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Add electrolytes if training is intense or long (90+ min)</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">During Exercise</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Short workouts (30-60 min): 8-16 oz as needed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Long workouts (60-90+ min): 16-32 oz per hour with electrolytes</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Hot weather: Add 8-16 oz per hour</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Sip frequently (every 15-20 min) rather than chugging</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">After Exercise</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Weigh yourself before and after (1 lb lost = 16 oz water)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Replace 150% of weight lost (lost 2 lbs = drink 48 oz)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Include sodium (salt) for better retention</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Spread rehydration over 2-4 hours post-exercise</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Afternoon & Evening</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Continue steady intake: 32-48 oz</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Stop or reduce fluids 1-2 hours before bed (prevent night waking)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>If thirsty at night, small sips only (4-8 oz max)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <TrendingUp className="h-5 w-5" />
                Pro Tips for Better Hydration
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Track urine color - easiest and most reliable indicator</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Drink a glass of water with each meal (automatic 3 glasses daily)</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Set hourly reminders until habit is formed</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Flavor water with lemon, lime, cucumber, or mint if plain is boring</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Eat water-rich foods: cucumber (96%), watermelon (92%), oranges (87%)</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Use marked water bottle to track progress throughout day</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Cold water absorbs faster but room temp is easier to drink more</span>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Hydration advice is full of myths. Here is what science actually says.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {hydrationMyths.map((myth) => {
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

      {/* Factor Detail Dialog */}
      <Dialog open={!!selectedFactor} onOpenChange={() => setSelectedFactor(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedFactor && <selectedFactor.icon className="h-5 w-5 text-primary" />}
              {selectedFactor?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedFactor?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedFactor && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2">Baseline Adjustment</h3>
                  <p className="text-sm">{selectedFactor.baselineAdjustment}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Specific Guidelines</h3>
                  <ul className="space-y-2">
                    {selectedFactor.examples.map((example, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Electrolyte Detail Dialog */}
      <Dialog open={!!selectedElectrolyte} onOpenChange={() => setSelectedElectrolyte(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedElectrolyte && <selectedElectrolyte.icon className={`h-5 w-5 ${selectedElectrolyte.color}`} />}
              {selectedElectrolyte?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedElectrolyte?.function}
            </DialogDescription>
          </DialogHeader>

          {selectedElectrolyte && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Daily Needs</h3>
                  <p className="text-sm">{selectedElectrolyte.dailyNeeds}</p>
                </Card>

                <Card className="p-4 bg-red-500/5 border-red-500">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Deficiency Symptoms</h3>
                  <ul className="space-y-2">
                    {selectedElectrolyte.deficiencySymptoms.map((symptom, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Food Sources</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedElectrolyte.sources.map((source, idx) => (
                      <div key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{source}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2">Optimal Absorption</h3>
                  <p className="text-sm">{selectedElectrolyte.bestAbsorption}</p>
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
