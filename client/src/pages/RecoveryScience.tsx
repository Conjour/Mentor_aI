import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, Info, CheckCircle, XCircle, AlertTriangle,
  Activity, Zap, Moon, Droplet, Utensils, Dumbbell,
  Thermometer, Snowflake, Flame, Brain, Timer, TrendingUp,
  Clock, Shield, Scale, Target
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

interface RecoveryModality {
  id: string;
  name: string;
  category: 'active' | 'passive' | 'nutritional' | 'thermal' | 'mental';
  effectiveness: 'high' | 'moderate' | 'low';
  purpose: string;
  benefits: string[];
  protocol: string;
  timing: string;
  duration: string;
  frequency: string;
  evidenceLevel: string;
  contraindications: string[];
  icon: any;
  color: string;
}

interface RecoveryIndicator {
  id: string;
  indicator: string;
  optimal: string;
  suboptimal: string;
  warning: string;
  howToMeasure: string;
  whatToDo: string;
}

interface RecoveryNutrition {
  id: string;
  nutrient: string;
  role: string;
  sources: string[];
  timing: string;
  dosage: string;
  importance: 'critical' | 'important' | 'beneficial';
}

interface RecoveryMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const recoveryModalities: RecoveryModality[] = [
  {
    id: 'sleep',
    name: 'Quality Sleep (7-9 hours)',
    category: 'passive',
    effectiveness: 'high',
    purpose: 'The single most important recovery tool - repairs tissue, consolidates learning, regulates hormones',
    benefits: [
      'Muscle protein synthesis and tissue repair',
      'Growth hormone release (peaks during deep sleep)',
      'Glycogen replenishment',
      'Immune system strengthening',
      'Memory consolidation and learning',
      'Testosterone production (men)',
      'Reduces cortisol and inflammation'
    ],
    protocol: '7-9 hours per night, consistent schedule. Prioritize deep sleep and REM cycles.',
    timing: 'Every night, consistent bedtime and wake time (even weekends)',
    duration: '7-9 hours for most adults, athletes may need 9-10 hours',
    frequency: 'Daily - non-negotiable foundation of recovery',
    evidenceLevel: 'Grade A - Strongest evidence. Sleep is THE primary recovery tool.',
    contraindications: ['None - everyone needs quality sleep'],
    icon: Moon,
    color: 'text-purple-400'
  },
  {
    id: 'active-recovery',
    name: 'Active Recovery (Low-Intensity Movement)',
    category: 'active',
    effectiveness: 'high',
    purpose: 'Light activity that promotes blood flow without adding training stress',
    benefits: [
      'Increases blood flow to muscles (nutrient delivery)',
      'Removes metabolic waste products',
      'Reduces muscle soreness (DOMS)',
      'Maintains movement patterns without fatigue',
      'Mental refresh from hard training',
      'Keeps routine consistent'
    ],
    protocol: 'Very low intensity (40-60% max heart rate). Should feel easy and refreshing, not tiring.',
    timing: 'Day after hard training session, or between intense workouts',
    duration: '20-45 minutes',
    frequency: '1-3x per week on rest/light days',
    evidenceLevel: 'Grade A - Well-supported for reducing soreness and maintaining blood flow',
    contraindications: [
      'If extremely fatigued, complete rest is better',
      'During illness or injury',
      'Should never feel taxing'
    ],
    icon: Activity,
    color: 'text-green-400'
  },
  {
    id: 'rest-days',
    name: 'Complete Rest Days',
    category: 'passive',
    effectiveness: 'high',
    purpose: 'Full days off from structured training to allow deep recovery and adaptation',
    benefits: [
      'Allows complete muscular repair',
      'Nervous system recovery',
      'Glycogen supercompensation',
      'Mental break from training stress',
      'Reduces injury risk',
      'Allows training adaptations to solidify',
      'Prevents overtraining syndrome'
    ],
    protocol: 'No structured training. Light daily activities (walking, stretching) are fine.',
    timing: 'After 2-6 consecutive training days depending on intensity',
    duration: '1-2 full days per week minimum',
    frequency: 'At least 1 day per week, athletes may need 2',
    evidenceLevel: 'Grade A - Critical for long-term progress and injury prevention',
    contraindications: [
      'None - rest days are essential, not optional'
    ],
    icon: Heart,
    color: 'text-red-400'
  },
  {
    id: 'nutrition-timing',
    name: 'Post-Workout Nutrition',
    category: 'nutritional',
    effectiveness: 'high',
    purpose: 'Strategic nutrient intake to maximize recovery and replenish energy stores',
    benefits: [
      'Maximizes muscle protein synthesis',
      'Replenishes glycogen stores',
      'Reduces muscle breakdown',
      'Decreases recovery time',
      'Supports immune function',
      'Reduces cortisol levels'
    ],
    protocol: 'Within 2 hours post-workout: 20-40g protein + 0.5-1g carbs per kg body weight',
    timing: 'Within 30 min - 2 hours after training (sooner is slightly better)',
    duration: 'Immediate meal or shake',
    frequency: 'After every training session',
    evidenceLevel: 'Grade A - Well-established "anabolic window" (though wider than once thought)',
    contraindications: [
      'Adjust carbs based on session intensity and goals'
    ],
    icon: Utensils,
    color: 'text-orange-400'
  },
  {
    id: 'hydration',
    name: 'Strategic Rehydration',
    category: 'nutritional',
    effectiveness: 'high',
    purpose: 'Replace fluid and electrolytes lost through sweat to restore optimal function',
    benefits: [
      'Restores blood volume and circulation',
      'Supports nutrient delivery to muscles',
      'Regulates body temperature',
      'Reduces fatigue',
      'Supports joint lubrication',
      'Maintains cognitive function'
    ],
    protocol: 'Drink 150% of weight lost during training. Add electrolytes if sweating heavily (>1 hour)',
    timing: 'During and immediately after training, continue for 2-4 hours post',
    duration: 'Ongoing throughout recovery period',
    frequency: 'After every training session, all day maintenance',
    evidenceLevel: 'Grade A - Critical for performance and recovery',
    contraindications: [
      'Do not overhydrate (hyponatremia risk)',
      'Include electrolytes for sessions >1 hour'
    ],
    icon: Droplet,
    color: 'text-blue-400'
  },
  {
    id: 'stretching-mobility',
    name: 'Stretching & Mobility Work',
    category: 'active',
    effectiveness: 'moderate',
    purpose: 'Maintains range of motion, reduces muscle tension, promotes relaxation',
    benefits: [
      'Maintains flexibility and range of motion',
      'Reduces muscle tension and tightness',
      'May reduce injury risk',
      'Promotes relaxation (parasympathetic activation)',
      'Improves movement quality',
      'Mental stress relief'
    ],
    protocol: 'Dynamic stretching pre-workout, static stretching post-workout or before bed',
    timing: 'Post-workout (10-15 min) or evening (15-30 min)',
    duration: '10-30 minutes',
    frequency: 'Daily or 4-6x per week',
    evidenceLevel: 'Grade B - Moderate evidence for flexibility and relaxation benefits',
    contraindications: [
      'Avoid aggressive stretching when injured',
      'Static stretching before workout may reduce power output'
    ],
    icon: Target,
    color: 'text-teal-400'
  },
  {
    id: 'massage-foam-rolling',
    name: 'Massage & Foam Rolling (SMR)',
    category: 'active',
    effectiveness: 'moderate',
    purpose: 'Self-myofascial release to reduce muscle tension and improve tissue quality',
    benefits: [
      'Reduces muscle soreness and tightness',
      'Increases blood flow to tissues',
      'May improve range of motion short-term',
      'Feels good (relaxation response)',
      'Identifies tender spots and trigger points',
      'Cost-effective recovery tool'
    ],
    protocol: 'Slow passes over muscle groups, pause on tender spots (30-60 sec)',
    timing: 'Pre-workout (light, 5 min) or post-workout/evening (thorough, 15-20 min)',
    duration: '5-20 minutes',
    frequency: '3-7x per week as needed',
    evidenceLevel: 'Grade B - Moderate evidence for soreness reduction, primarily feels good',
    contraindications: [
      'Avoid acute injuries or inflamed areas',
      'Do not roll directly on bones or joints',
      'More pressure is not always better'
    ],
    icon: Dumbbell,
    color: 'text-pink-400'
  },
  {
    id: 'cold-therapy',
    name: 'Cold Therapy (Ice Baths, Cold Showers)',
    category: 'thermal',
    effectiveness: 'moderate',
    purpose: 'Reduces inflammation and perceived soreness, may aid recovery',
    benefits: [
      'Reduces inflammation and swelling',
      'Decreases perceived muscle soreness',
      'May speed return to performance',
      'Mental toughness training',
      'Activates brown fat (metabolic benefits)',
      'Improves mood and alertness'
    ],
    protocol: '10-15 min ice bath (10-15°C / 50-59°F) or 2-5 min cold shower post-training',
    timing: 'Within 1 hour post-training for soreness reduction',
    duration: '2-15 minutes depending on method',
    frequency: '2-4x per week after hard sessions (not every day)',
    evidenceLevel: 'Grade B - Reduces soreness but may blunt adaptation if overused',
    contraindications: [
      'May reduce muscle growth if used immediately after strength training',
      'Use strategically (competition prep, not during muscle-building phases)',
      'Cardiovascular concerns (consult doctor)',
      'Do not use during illness'
    ],
    icon: Snowflake,
    color: 'text-cyan-400'
  },
  {
    id: 'heat-therapy',
    name: 'Heat Therapy (Sauna, Hot Bath)',
    category: 'thermal',
    effectiveness: 'moderate',
    purpose: 'Promotes relaxation, increases blood flow, may support cardiovascular health',
    benefits: [
      'Increases blood flow and circulation',
      'Promotes deep relaxation',
      'May improve cardiovascular health',
      'Heat shock proteins (cellular protection)',
      'Reduces muscle tension',
      'Improves sleep quality (if timed right)',
      'Mental stress relief'
    ],
    protocol: 'Sauna: 15-20 min at 80-100°C (176-212°F). Hot bath: 15-30 min at 38-40°C (100-104°F)',
    timing: 'Evening (promotes sleep) or 3+ hours post-training',
    duration: '15-30 minutes',
    frequency: '2-4x per week',
    evidenceLevel: 'Grade B - Good evidence for relaxation and cardiovascular benefits',
    contraindications: [
      'Dehydration risk - hydrate well',
      'Cardiovascular concerns (consult doctor)',
      'Pregnancy (consult doctor)',
      'Not immediately post-workout (may interfere with adaptation)'
    ],
    icon: Flame,
    color: 'text-orange-500'
  },
  {
    id: 'meditation-breathing',
    name: 'Meditation & Breathwork',
    category: 'mental',
    effectiveness: 'moderate',
    purpose: 'Reduces stress, activates parasympathetic nervous system, improves sleep',
    benefits: [
      'Activates parasympathetic (rest and digest) nervous system',
      'Reduces cortisol and stress',
      'Improves sleep quality',
      'Enhances focus and mental clarity',
      'Reduces anxiety and racing thoughts',
      'Lowers heart rate and blood pressure',
      'Complements physical recovery'
    ],
    protocol: '5-20 min daily. Box breathing, 4-7-8 breathing, or guided meditation.',
    timing: 'Evening (before bed) or any time for stress reduction',
    duration: '5-20 minutes',
    frequency: 'Daily for best results',
    evidenceLevel: 'Grade B - Strong evidence for stress reduction and sleep improvement',
    contraindications: [
      'None - safe for everyone',
      'Start with short sessions (5 min) if new'
    ],
    icon: Brain,
    color: 'text-indigo-400'
  }
];

const recoveryIndicators: RecoveryIndicator[] = [
  {
    id: 'hrv',
    indicator: 'Heart Rate Variability (HRV)',
    optimal: 'HRV at or above personal baseline (varies individually)',
    suboptimal: 'HRV 10-20% below baseline',
    warning: 'HRV >20% below baseline for multiple days',
    howToMeasure: 'Use HRV tracking app (WHOOP, Oura, HRV4Training) first thing in morning',
    whatToDo: 'Low HRV = reduce training intensity, prioritize sleep and stress management. High HRV = ready for hard training.'
  },
  {
    id: 'rhr',
    indicator: 'Resting Heart Rate (RHR)',
    optimal: 'RHR at personal baseline (typically 40-70 bpm)',
    suboptimal: 'RHR 5-10 bpm above baseline',
    warning: 'RHR >10 bpm above baseline consistently',
    howToMeasure: 'Measure upon waking before getting out of bed (fitness tracker or manually)',
    whatToDo: 'Elevated RHR = inadequate recovery, illness, or overtraining. Take rest day or reduce intensity.'
  },
  {
    id: 'sleep-quality',
    indicator: 'Sleep Quality & Duration',
    optimal: '7-9 hours, waking refreshed, minimal interruptions',
    suboptimal: '6-7 hours or frequent waking, feeling somewhat tired',
    warning: '<6 hours, severe insomnia, chronic exhaustion',
    howToMeasure: 'Sleep tracker (WHOOP, Oura) or subjective assessment',
    whatToDo: 'Poor sleep = prioritize sleep hygiene, reduce evening stimulants, consider rest day. Chronic issues = consult doctor.'
  },
  {
    id: 'soreness',
    indicator: 'Muscle Soreness (DOMS)',
    optimal: 'Mild soreness 24-48h post-workout, resolves by day 3',
    suboptimal: 'Moderate soreness limiting movement, lasting 3-4 days',
    warning: 'Severe soreness preventing normal movement, lasting 5+ days',
    howToMeasure: 'Subjective: rate soreness 0-10 scale',
    whatToDo: 'Mild = normal. Moderate = active recovery, reduce volume. Severe = complete rest, may indicate injury or excessive volume.'
  },
  {
    id: 'performance',
    indicator: 'Training Performance',
    optimal: 'Hitting prescribed reps/sets, maintaining or increasing loads',
    suboptimal: 'Struggling with usual weights, barely completing sets',
    warning: 'Significant strength/endurance drop, unable to complete workouts',
    howToMeasure: 'Track weights, reps, times - compare to recent sessions',
    whatToDo: 'Performance drop = inadequate recovery. Deload week or rest days needed. May indicate overtraining.'
  },
  {
    id: 'mood-motivation',
    indicator: 'Mood & Motivation',
    optimal: 'Eager to train, positive mood, good energy',
    suboptimal: 'Less enthusiastic, need to push through, mild irritability',
    warning: 'Dreading workouts, persistent fatigue, depression, anxiety',
    howToMeasure: 'Subjective daily check-in (1-10 scale)',
    whatToDo: 'Low mood/motivation = nervous system fatigue. Rest, reduce stress, prioritize fun activities. Persistent = consult professional.'
  }
];

const recoveryNutrition: RecoveryNutrition[] = [
  {
    id: 'protein',
    nutrient: 'Protein',
    role: 'Provides amino acids for muscle repair and synthesis. Critical for recovery.',
    sources: ['Chicken', 'Fish', 'Eggs', 'Greek yogurt', 'Whey/casein protein', 'Tofu', 'Lentils'],
    timing: 'Post-workout (20-40g), spread evenly throughout day (every 3-4 hours)',
    dosage: '1.6-2.2g per kg body weight daily for athletes',
    importance: 'critical'
  },
  {
    id: 'carbohydrates',
    nutrient: 'Carbohydrates',
    role: 'Replenishes glycogen stores depleted during training. Supports energy.',
    sources: ['Rice', 'Oats', 'Sweet potatoes', 'Bananas', 'Pasta', 'Quinoa', 'Bread'],
    timing: 'Post-workout (0.5-1g per kg), throughout day based on activity level',
    dosage: '3-7g per kg daily (athletes: up to 12g/kg for endurance)',
    importance: 'critical'
  },
  {
    id: 'omega-3',
    nutrient: 'Omega-3 Fatty Acids',
    role: 'Reduces inflammation, supports recovery, joint health, and cardiovascular function.',
    sources: ['Salmon', 'Sardines', 'Mackerel', 'Walnuts', 'Flaxseeds', 'Fish oil supplements'],
    timing: 'With meals throughout day for absorption',
    dosage: '1-3g EPA+DHA daily (athletes may need 2-3g)',
    importance: 'important'
  },
  {
    id: 'antioxidants',
    nutrient: 'Antioxidants (Vitamins C, E, Polyphenols)',
    role: 'Combat oxidative stress from training, support immune function.',
    sources: ['Berries', 'Dark leafy greens', 'Citrus fruits', 'Nuts', 'Dark chocolate', 'Green tea'],
    timing: 'Throughout day with meals',
    dosage: 'From whole foods - no need to supplement in most cases',
    importance: 'beneficial'
  },
  {
    id: 'electrolytes',
    nutrient: 'Electrolytes (Sodium, Potassium, Magnesium)',
    role: 'Maintains fluid balance, muscle contractions, nerve function. Lost in sweat.',
    sources: ['Salt', 'Bananas', 'Spinach', 'Avocados', 'Coconut water', 'Sports drinks'],
    timing: 'During/post training if sweating heavily (>1 hour)',
    dosage: 'Replace based on sweat losses. Add salt to post-workout meal.',
    importance: 'important'
  },
  {
    id: 'tart-cherry',
    nutrient: 'Tart Cherry Juice',
    role: 'Natural anti-inflammatory, may reduce muscle soreness and improve sleep.',
    sources: ['Tart cherry juice concentrate', 'Whole tart cherries (less practical)'],
    timing: 'Post-workout and before bed',
    dosage: '8-12 oz tart cherry juice or 480mg powder daily',
    importance: 'beneficial'
  }
];

const recoveryMyths: RecoveryMyth[] = [
  {
    id: 'no-pain-no-gain',
    myth: 'No pain, no gain - you should be sore after every workout',
    truth: 'Soreness is not required for progress; it indicates novel stimulus, not effectiveness',
    explanation: 'Delayed Onset Muscle Soreness (DOMS) occurs when muscles are exposed to new or significantly increased stress. Once adapted, you can make great progress without soreness. Soreness does not equal muscle growth or effectiveness. Chronic severe soreness indicates inadequate recovery or too much volume. Progress comes from progressive overload applied consistently over time, not from destroying yourself every session.',
    evidence: 'Research shows muscle growth and strength gains occur without significant soreness. Elite athletes rarely experience severe DOMS because they train consistently and recover properly.',
    icon: Dumbbell
  },
  {
    id: 'more-is-better',
    myth: 'More training is always better - rest days are for the weak',
    truth: 'Recovery is when adaptation happens; overtraining destroys progress',
    explanation: 'Training is the stimulus, recovery is where the adaptation (muscle growth, strength gains, fitness improvements) actually occurs. Without adequate recovery, you accumulate fatigue faster than you adapt, leading to overtraining syndrome, injury, burnout, and regression. Elite athletes take rest days strategically. More volume only helps if you can recover from it. Smart training includes planned recovery.',
    evidence: 'Studies show athletes who incorporate rest days and deload weeks make better long-term progress than those who train maximally year-round. Overtraining syndrome can take months to recover from.',
    icon: Heart
  },
  {
    id: 'ice-baths-always',
    myth: 'Ice baths after every workout maximize recovery',
    truth: 'Cold therapy reduces soreness but may blunt muscle growth if overused',
    explanation: 'Cold exposure reduces inflammation and perceived soreness, which feels good. However, inflammation is part of the adaptation signal for muscle growth. Using ice baths immediately after every strength training session may reduce long-term muscle growth by blunting the inflammatory response needed for adaptation. Use cold therapy strategically: during competition prep, after very intense sessions, or when soreness is limiting performance. Not after every workout if building muscle is the goal.',
    evidence: 'Multiple studies show regular ice bath use post-strength training reduces muscle hypertrophy compared to control groups. Use strategically, not habitually.',
    icon: Snowflake
  },
  {
    id: 'stretching-prevents-soreness',
    myth: 'Stretching after workouts prevents muscle soreness',
    truth: 'Stretching has minimal effect on DOMS; it is beneficial for flexibility and relaxation',
    explanation: 'Research consistently shows that stretching before or after exercise does not significantly reduce muscle soreness (DOMS). Soreness comes from microscopic muscle damage and inflammation, which stretching does not prevent. However, stretching is still valuable for maintaining flexibility, range of motion, and promoting relaxation (parasympathetic activation). Do it for those benefits, not to prevent soreness.',
    evidence: 'Meta-analyses show stretching has little to no effect on post-exercise muscle soreness. Benefits are primarily flexibility and relaxation.',
    icon: Activity
  },
  {
    id: 'dehydration-only',
    myth: 'As long as you are not thirsty, hydration is fine',
    truth: 'Thirst lags behind dehydration; proactive hydration is essential for recovery',
    explanation: 'By the time you feel thirsty, you are already mildly dehydrated (1-2% body weight loss). Even mild dehydration impairs performance, recovery, cognitive function, and thermoregulation. Athletes lose significant fluid through sweat and need to proactively replace it. Urine color is a better indicator than thirst. Pale straw = good. Dark yellow = dehydrated. Post-exercise, drink 150% of weight lost during training.',
    evidence: 'Studies show even 2% dehydration significantly impairs performance and recovery. Thirst is a late indicator of dehydration.',
    icon: Droplet
  },
  {
    id: 'supplements-replace-basics',
    myth: 'Recovery supplements can make up for poor sleep and nutrition',
    truth: 'No supplement compensates for inadequate sleep, nutrition, or stress management',
    explanation: 'The supplement industry wants you to believe magic pills can replace fundamentals. Reality: sleep, nutrition, and stress management account for 90% of recovery. Supplements like protein powder, creatine, and omega-3s provide a 5-10% boost on top of a solid foundation. If you are sleeping 5 hours, eating poorly, and chronically stressed, no supplement will save you. Fix the basics first, then add supplements if needed.',
    evidence: 'Research consistently shows sleep deprivation, poor nutrition, and high stress dramatically impair recovery. Supplements have small effect sizes and only work with proper fundamentals in place.',
    icon: Zap
  }
];

export default function RecoveryScience() {
  const [selectedModality, setSelectedModality] = useState<RecoveryModality | null>(null);
  const [selectedIndicator, setSelectedIndicator] = useState<RecoveryIndicator | null>(null);
  const [selectedNutrition, setSelectedNutrition] = useState<RecoveryNutrition | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<RecoveryMyth | null>(null);

  const getEffectivenessColor = (effectiveness: string) => {
    switch (effectiveness) {
      case 'high': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'low': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'active': return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'passive': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'nutritional': return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      case 'thermal': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'mental': return 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400';
      default: return '';
    }
  };

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'critical': return 'bg-red-500';
      case 'important': return 'bg-yellow-500';
      case 'beneficial': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Recovery Science & Optimization</h1>
        <p className="text-muted-foreground">
          Evidence-based recovery strategies: sleep, nutrition, modalities, and monitoring for optimal adaptation
        </p>
      </div>

      <Alert className="mb-6 border-blue-500 bg-blue-500/5" data-testid="alert-recovery-foundation">
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Recovery Truth:</strong> Training breaks you down, recovery builds you up. 
          Adaptation happens during rest, not during workouts. Prioritize sleep, nutrition, and stress management first.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="modalities" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="modalities" data-testid="tab-modalities">
            Recovery Tools
          </TabsTrigger>
          <TabsTrigger value="indicators" data-testid="tab-indicators">
            Monitor Recovery
          </TabsTrigger>
          <TabsTrigger value="nutrition" data-testid="tab-nutrition">
            Recovery Nutrition
          </TabsTrigger>
          <TabsTrigger value="protocol" data-testid="tab-protocol">
            Weekly Protocol
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="modalities" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3 text-sm sm:text-base">Recovery Modality Effectiveness</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex items-start gap-2">
                <Badge className="bg-green-500 text-xs flex-shrink-0">High Effectiveness</Badge>
                <span className="break-words flex-1 min-w-0">Proven highly effective in research, use regularly</span>
              </div>
              <div className="flex items-start gap-2">
                <Badge className="bg-yellow-500 text-xs flex-shrink-0">Moderate Effectiveness</Badge>
                <span className="break-words flex-1 min-w-0">Some evidence, useful in specific contexts</span>
              </div>
              <div className="flex items-start gap-2">
                <Badge className="bg-orange-500 text-xs flex-shrink-0">Low Effectiveness</Badge>
                <span className="break-words flex-1 min-w-0">Limited evidence, primarily subjective benefits</span>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recoveryModalities.map((modality) => {
              const Icon = modality.icon;
              return (
                <Card 
                  key={modality.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedModality(modality)}
                  data-testid={`card-modality-${modality.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 ${modality.color} flex-shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-sm sm:text-base break-words flex-1 min-w-0">{modality.name}</h3>
                        <Badge className={`${getEffectivenessColor(modality.effectiveness)} text-xs flex-shrink-0`}>
                          {modality.effectiveness}
                        </Badge>
                      </div>
                      <Badge variant="outline" className={`text-xs mb-2 ${getCategoryBadgeColor(modality.category)}`}>
                        {modality.category}
                      </Badge>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-2 break-words">{modality.purpose}</p>
                      <div className="text-xs space-y-1">
                        <div className="break-words"><strong>Frequency:</strong> {modality.frequency}</div>
                        <div className="break-words"><strong>Duration:</strong> {modality.duration}</div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="indicators" className="space-y-4">
          <Alert>
            <Activity className="h-4 w-4" />
            <AlertDescription>
              Track these indicators to know when you are recovered and ready to train hard versus when you need more rest.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {recoveryIndicators.map((indicator) => (
              <Card 
                key={indicator.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedIndicator(indicator)}
                data-testid={`card-indicator-${indicator.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold mb-3 text-sm sm:text-base break-words">{indicator.indicator}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                      <div className="text-sm">
                        <Badge className="bg-green-500 mb-1 text-xs">Optimal</Badge>
                        <p className="text-xs break-words">{indicator.optimal}</p>
                      </div>
                      <div className="text-sm">
                        <Badge className="bg-yellow-500 mb-1 text-xs">Suboptimal</Badge>
                        <p className="text-xs break-words">{indicator.suboptimal}</p>
                      </div>
                      <div className="text-sm">
                        <Badge className="bg-red-500 mb-1 text-xs">Warning</Badge>
                        <p className="text-xs break-words">{indicator.warning}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Click for measurement and action guidance</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="nutrition" className="space-y-4">
          <Alert className="border-orange-500 bg-orange-500/5">
            <Utensils className="h-4 w-4" />
            <AlertDescription>
              Nutrition is the foundation of recovery. Strategic nutrient timing and adequate intake are critical for adaptation.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recoveryNutrition.map((nutrient) => (
              <Card 
                key={nutrient.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedNutrition(nutrient)}
                data-testid={`card-nutrition-${nutrient.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{nutrient.nutrient}</h3>
                      <Badge className={getImportanceColor(nutrient.importance)}>
                        {nutrient.importance}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{nutrient.role}</p>
                    <div className="text-xs">
                      <strong>Dosage:</strong> {nutrient.dosage}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="protocol" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle className="h-5 w-5" />
                Sample Weekly Recovery Protocol
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Daily Non-Negotiables</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span><strong>Sleep:</strong> 7-9 hours every night, consistent schedule</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span><strong>Protein:</strong> 1.6-2.2g per kg body weight, spread throughout day</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span><strong>Hydration:</strong> Body weight (kg) × 35ml minimum, more if training</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span><strong>Post-workout nutrition:</strong> Within 2 hours of training</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Monday (Post-Hard Training Day)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Active recovery: 30 min easy walk or swim</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Mobility work: 15 min stretching or yoga</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Evening: 10 min meditation or breathwork</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Wednesday (Mid-Week Recovery Boost)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Post-training: 15 min foam rolling session</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Evening: 20 min sauna or hot bath (3+ hours post-workout)</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Friday (Pre-Weekend Hard Session)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Post-hard session: 10 min ice bath or cold shower (if needed for soreness)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Extra sleep: aim for 8-9 hours</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Sunday (Complete Rest Day)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>No structured training - full recovery day</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Optional: light walk, stretching, or leisurely activity</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>Focus on sleep, nutrition, and stress reduction</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-blue-500/5 border-blue-500">
              <h3 className="font-semibold text-lg mb-4 text-blue-700 dark:text-blue-400">Recovery Prioritization</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong className="text-base">Tier 1 (Essential - 90% of results):</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>1. Sleep: 7-9 hours nightly</li>
                    <li>2. Nutrition: Adequate protein, carbs, hydration</li>
                    <li>3. Rest days: At least 1-2 per week</li>
                    <li>4. Stress management: Keep life stress manageable</li>
                  </ul>
                </div>
                <div>
                  <strong className="text-base">Tier 2 (Beneficial - 5-10% boost):</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>5. Active recovery: Light movement on rest days</li>
                    <li>6. Stretching/mobility: Daily or 4-6x week</li>
                    <li>7. Post-workout nutrition timing: Within 2 hours</li>
                  </ul>
                </div>
                <div>
                  <strong className="text-base">Tier 3 (Optional - Small/subjective benefits):</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>8. Massage/foam rolling: As needed for soreness</li>
                    <li>9. Cold/heat therapy: Strategic use, not daily</li>
                    <li>10. Meditation/breathwork: Mental recovery</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Recovery is full of myths that can actually harm your progress. Here is what science says.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {recoveryMyths.map((myth) => {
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
                      <p className="text-xs text-muted-foreground">Click to read full explanation</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Modality Detail Dialog */}
      <Dialog open={!!selectedModality} onOpenChange={() => setSelectedModality(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedModality && <selectedModality.icon className={`h-5 w-5 ${selectedModality.color}`} />}
              {selectedModality?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedModality?.purpose}
            </DialogDescription>
          </DialogHeader>

          {selectedModality && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getEffectivenessColor(selectedModality.effectiveness)}>
                    {selectedModality.effectiveness} Effectiveness
                  </Badge>
                  <Badge variant="outline" className={getCategoryBadgeColor(selectedModality.category)}>
                    {selectedModality.category}
                  </Badge>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <div className="text-sm font-semibold mb-1">Evidence Level</div>
                  <p className="text-sm">{selectedModality.evidenceLevel}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Protocol</h3>
                  <p className="text-sm">{selectedModality.protocol}</p>
                </Card>

                <div className="grid grid-cols-3 gap-3">
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Timing</div>
                    <p className="text-sm">{selectedModality.timing}</p>
                  </Card>
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Duration</div>
                    <p className="text-sm">{selectedModality.duration}</p>
                  </Card>
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Frequency</div>
                    <p className="text-sm">{selectedModality.frequency}</p>
                  </Card>
                </div>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedModality.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Contraindications & Warnings</h3>
                  <ul className="space-y-2">
                    {selectedModality.contraindications.map((contra, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{contra}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Indicator Detail Dialog */}
      <Dialog open={!!selectedIndicator} onOpenChange={() => setSelectedIndicator(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Activity className="h-5 w-5 text-primary" />
              {selectedIndicator?.indicator}
            </DialogTitle>
          </DialogHeader>

          {selectedIndicator && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 bg-green-500/5 border-green-500">
                  <Badge className="bg-green-500 mb-2">Optimal</Badge>
                  <p className="text-sm">{selectedIndicator.optimal}</p>
                </Card>

                <Card className="p-4 bg-yellow-500/5 border-yellow-500">
                  <Badge className="bg-yellow-500 mb-2">Suboptimal</Badge>
                  <p className="text-sm">{selectedIndicator.suboptimal}</p>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <Badge className="bg-red-500 mb-2">Warning</Badge>
                  <p className="text-sm">{selectedIndicator.warning}</p>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">How to Measure</h3>
                  <p className="text-sm">{selectedIndicator.howToMeasure}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Info className="h-5 w-5 text-primary" />
                    What to Do
                  </h3>
                  <p className="text-sm">{selectedIndicator.whatToDo}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Nutrition Detail Dialog */}
      <Dialog open={!!selectedNutrition} onOpenChange={() => setSelectedNutrition(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Utensils className="h-5 w-5 text-primary" />
              {selectedNutrition?.nutrient}
            </DialogTitle>
            <DialogDescription>
              {selectedNutrition?.role}
            </DialogDescription>
          </DialogHeader>

          {selectedNutrition && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Badge className={getImportanceColor(selectedNutrition.importance)}>
                  {selectedNutrition.importance}
                </Badge>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Recommended Dosage</h3>
                  <p className="text-sm">{selectedNutrition.dosage}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Optimal Timing</h3>
                  <p className="text-sm">{selectedNutrition.timing}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Best Sources</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedNutrition.sources.map((source, idx) => (
                      <div key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{source}</span>
                      </div>
                    ))}
                  </div>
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
                    <Brain className="h-5 w-5" />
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
