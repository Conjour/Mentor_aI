import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Pill, Info, CheckCircle, XCircle, AlertTriangle,
  Shield, Zap, Heart, Brain, Dumbbell, Moon,
  Clock, Sun, Flame, Activity, TrendingUp, Scale
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Supplement {
  id: string;
  name: string;
  category: 'essential' | 'performance' | 'recovery' | 'health';
  efficacy: 'strong' | 'moderate' | 'limited';
  purpose: string;
  benefits: string[];
  dosage: string;
  timing: string;
  foodRequirement: string;
  sideEffects: string[];
  interactions: string[];
  evidenceLevel: string;
  whoNeedsIt: string[];
  icon: any;
  color: string;
}

interface SupplementTiming {
  id: string;
  timeOfDay: string;
  supplements: {
    name: string;
    dose: string;
    reason: string;
  }[];
  withFood: boolean;
  icon: any;
}

interface QualityIndicator {
  id: string;
  indicator: string;
  what: string;
  whyMatters: string;
  howToCheck: string;
  redFlags: string[];
}

interface SupplementMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const supplements: Supplement[] = [
  {
    id: 'creatine',
    name: 'Creatine Monohydrate',
    category: 'performance',
    efficacy: 'strong',
    purpose: 'Increases muscle strength, power output, and muscle mass',
    benefits: [
      'Increases strength by 5-15% in most users',
      'Enhances power output for explosive movements',
      'Supports muscle growth and recovery',
      'Improves high-intensity exercise performance',
      'May improve cognitive function',
      'Neuroprotective properties',
      'Safe and extensively researched (30+ years)'
    ],
    dosage: '3-5g daily (maintenance). Optional: 20g/day for 5-7 days (loading phase)',
    timing: 'Any time of day (consistency matters more than timing). Post-workout slightly better.',
    foodRequirement: 'Not required, but absorption may be slightly better with carbs',
    sideEffects: [
      'Water retention (2-4 lbs) - intracellular, not bloating',
      'Mild digestive issues if taken on empty stomach',
      'No significant side effects in healthy individuals'
    ],
    interactions: [
      'Safe with all supplements',
      'Caffeine may reduce effectiveness slightly (minor)',
      'Maintain hydration (drink adequate water)'
    ],
    evidenceLevel: 'Grade A - Strongest evidence. 1000+ studies.',
    whoNeedsIt: [
      'Anyone doing resistance training',
      'Athletes in power/strength sports',
      'Those wanting to increase muscle mass',
      'Vegans/vegetarians (naturally lower creatine)',
      'Older adults (muscle preservation)'
    ],
    icon: Dumbbell,
    color: 'text-red-400'
  },
  {
    id: 'protein-powder',
    name: 'Protein Powder (Whey/Plant)',
    category: 'essential',
    efficacy: 'strong',
    purpose: 'Convenient way to meet daily protein needs for muscle growth and recovery',
    benefits: [
      'Convenient protein source (20-30g per serving)',
      'Supports muscle protein synthesis',
      'Aids recovery after training',
      'Helps meet daily protein targets',
      'Fast-digesting (whey) or slower (casein)',
      'Plant options available (pea, rice, hemp blend)'
    ],
    dosage: '20-40g per serving, 1-3 servings daily based on needs',
    timing: 'Post-workout (within 2 hours), between meals, or before bed',
    foodRequirement: 'Not required',
    sideEffects: [
      'Digestive issues if lactose intolerant (choose isolate or plant)',
      'Bloating or gas in some individuals',
      'Rare: allergic reactions to ingredients'
    ],
    interactions: [
      'Safe with all supplements',
      'No significant drug interactions'
    ],
    evidenceLevel: 'Grade A - Protein supplementation well-established',
    whoNeedsIt: [
      'Anyone struggling to meet protein needs from food',
      'Athletes and active individuals',
      'Those trying to build muscle',
      'People in calorie deficit trying to preserve muscle',
      'Vegans/vegetarians (plant-based options)'
    ],
    icon: Flame,
    color: 'text-orange-400'
  },
  {
    id: 'omega-3',
    name: 'Omega-3 Fish Oil (EPA/DHA)',
    category: 'essential',
    efficacy: 'strong',
    purpose: 'Reduces inflammation, supports heart and brain health, aids recovery',
    benefits: [
      'Reduces systemic inflammation',
      'Supports cardiovascular health',
      'Improves brain function and mood',
      'May reduce joint pain and stiffness',
      'Aids exercise recovery',
      'Supports eye health',
      'May reduce depression and anxiety'
    ],
    dosage: '1-3g combined EPA+DHA daily. Athletes: 2-3g for inflammation.',
    timing: 'With meals (improves absorption and reduces fishy burps)',
    foodRequirement: 'Take with fat-containing meals for best absorption',
    sideEffects: [
      'Fishy aftertaste or burps (reduce with quality brand or freeze capsules)',
      'Mild blood thinning at very high doses (>3g)',
      'Digestive upset if taken on empty stomach'
    ],
    interactions: [
      'May enhance blood-thinning medications (consult doctor)',
      'Safe with most supplements',
      'Choose quality brands (tested for mercury and PCBs)'
    ],
    evidenceLevel: 'Grade A - Extensive research supporting benefits',
    whoNeedsIt: [
      'Anyone not eating fatty fish 2-3x weekly',
      'Athletes with joint pain or inflammation',
      'Those with cardiovascular concerns',
      'People with depression or cognitive issues',
      'Individuals with dry eyes or skin'
    ],
    icon: Heart,
    color: 'text-blue-400'
  },
  {
    id: 'vitamin-d',
    name: 'Vitamin D3',
    category: 'essential',
    efficacy: 'strong',
    purpose: 'Bone health, immune function, mood, testosterone production',
    benefits: [
      'Essential for bone health and calcium absorption',
      'Supports immune system function',
      'May improve mood and reduce depression',
      'Supports testosterone production in men',
      'Reduces inflammation',
      'May improve muscle strength',
      'Deficiency extremely common (40-60% of population)'
    ],
    dosage: '1000-5000 IU daily. Test levels to determine needs (aim for 40-60 ng/mL).',
    timing: 'Morning with breakfast (can affect sleep if taken at night)',
    foodRequirement: 'Take with fat-containing meal (fat-soluble vitamin)',
    sideEffects: [
      'Virtually none at recommended doses',
      'Toxicity rare (requires 10,000+ IU daily long-term)',
      'Possible nausea at very high doses'
    ],
    interactions: [
      'Take with vitamin K2 for optimal calcium metabolism',
      'Safe with all supplements',
      'May affect calcium absorption medications'
    ],
    evidenceLevel: 'Grade A - Critical nutrient, deficiency very common',
    whoNeedsIt: [
      'Almost everyone, especially in winter or low-sun climates',
      'Those with limited sun exposure',
      'Darker skin individuals (reduced vitamin D synthesis)',
      'Athletes and active individuals',
      'Anyone with low mood or frequent illness'
    ],
    icon: Sun,
    color: 'text-yellow-400'
  },
  {
    id: 'magnesium',
    name: 'Magnesium Glycinate',
    category: 'essential',
    efficacy: 'strong',
    purpose: 'Sleep quality, muscle recovery, stress reduction, 300+ enzyme reactions',
    benefits: [
      'Improves sleep quality and duration',
      'Reduces muscle cramps and soreness',
      'Supports stress management and calm',
      'Essential for 300+ enzymatic reactions',
      'May reduce anxiety',
      'Supports heart health',
      'Deficiency common (50% of population)'
    ],
    dosage: '200-400mg elemental magnesium. Athletes: 400-600mg.',
    timing: 'Evening, 30-60 minutes before bed (aids sleep)',
    foodRequirement: 'Can be taken with or without food. With food if digestive upset.',
    sideEffects: [
      'Diarrhea at high doses (reduce dose)',
      'Mild digestive upset',
      'Very safe overall'
    ],
    interactions: [
      'Do not take with calcium supplements (compete for absorption)',
      'May affect absorption of some antibiotics (space by 2 hours)',
      'Safe with most supplements'
    ],
    evidenceLevel: 'Grade A - Well-established benefits, common deficiency',
    whoNeedsIt: [
      'Anyone with poor sleep quality',
      'Athletes with muscle cramps',
      'Those under chronic stress or anxiety',
      'People on high-intensity training programs',
      'Individuals with irregular heartbeat'
    ],
    icon: Moon,
    color: 'text-purple-400'
  },
  {
    id: 'caffeine',
    name: 'Caffeine',
    category: 'performance',
    efficacy: 'strong',
    purpose: 'Increases alertness, focus, and exercise performance',
    benefits: [
      'Enhances mental alertness and focus',
      'Improves endurance performance (3-5%)',
      'Increases strength and power output',
      'Reduces perceived exertion',
      'Speeds reaction time',
      'May increase fat oxidation',
      'Well-researched and safe'
    ],
    dosage: '3-6mg per kg body weight. Example: 200-400mg for 70kg person (pre-workout).',
    timing: '30-60 minutes before training or mental task. Avoid within 6 hours of sleep.',
    foodRequirement: 'Not required',
    sideEffects: [
      'Jitters or anxiety at high doses',
      'Sleep disruption if taken too late',
      'Tolerance builds with daily use',
      'Withdrawal headaches if dependent',
      'May increase heart rate and blood pressure'
    ],
    interactions: [
      'May slightly reduce creatine effectiveness (minor)',
      'Avoid with stimulant medications',
      'Can increase anxiety in sensitive individuals'
    ],
    evidenceLevel: 'Grade A - One of most effective performance supplements',
    whoNeedsIt: [
      'Athletes seeking performance enhancement',
      'Those needing mental focus',
      'Endurance athletes',
      'Anyone doing early morning training',
      'Not essential - use strategically, not daily'
    ],
    icon: Zap,
    color: 'text-yellow-500'
  },
  {
    id: 'beta-alanine',
    name: 'Beta-Alanine',
    category: 'performance',
    efficacy: 'moderate',
    purpose: 'Buffers muscle acid, delays fatigue in high-intensity exercise (60s-4min)',
    benefits: [
      'Delays muscle fatigue in 60-240 second efforts',
      'Increases muscular endurance',
      'May improve lean mass gains',
      'Effective for repeated high-intensity intervals',
      'Works by increasing muscle carnosine'
    ],
    dosage: '3-6g daily (split doses to reduce tingling). Takes 2-4 weeks to saturate muscles.',
    timing: 'Any time (cumulative effect). Split into 2-3 doses of 1.5-2g.',
    foodRequirement: 'Not required. With food reduces tingling sensation.',
    sideEffects: [
      'Harmless tingling sensation (paresthesia) in face, neck, hands',
      'Reduced by splitting doses or taking with food',
      'No other significant side effects'
    ],
    interactions: [
      'Safe with all supplements',
      'Works synergistically with creatine'
    ],
    evidenceLevel: 'Grade B - Good evidence for specific exercise durations',
    whoNeedsIt: [
      'Athletes doing high-intensity intervals',
      'Rowers, swimmers, middle-distance runners',
      'CrossFit or HIIT athletes',
      'Not necessary for low-intensity or very short efforts'
    ],
    icon: Activity,
    color: 'text-green-400'
  },
  {
    id: 'citrulline',
    name: 'L-Citrulline',
    category: 'performance',
    efficacy: 'moderate',
    purpose: 'Increases nitric oxide, improves blood flow, reduces fatigue',
    benefits: [
      'Increases nitric oxide production (better than arginine)',
      'Improves blood flow and muscle pump',
      'May reduce muscle soreness',
      'Can increase training volume (more reps)',
      'Reduces fatigue during exercise',
      'May lower blood pressure'
    ],
    dosage: '6-8g L-Citrulline OR 8-10g Citrulline Malate (2:1)',
    timing: '30-60 minutes before training',
    foodRequirement: 'Not required',
    sideEffects: [
      'Minimal side effects',
      'Possible mild digestive upset at high doses',
      'Very safe overall'
    ],
    interactions: [
      'May enhance effects of blood pressure medications',
      'Safe with most supplements',
      'Works well with other pre-workout ingredients'
    ],
    evidenceLevel: 'Grade B - Moderate evidence for performance and pump',
    whoNeedsIt: [
      'Athletes wanting increased training volume',
      'Those seeking muscle pump',
      'Individuals with poor blood flow',
      'Not essential but useful for some'
    ],
    icon: TrendingUp,
    color: 'text-pink-400'
  }
];

const supplementTiming: SupplementTiming[] = [
  {
    id: 'morning',
    timeOfDay: 'Morning (Upon Waking)',
    supplements: [
      { name: 'Vitamin D3', dose: '2000-5000 IU', reason: 'Fat-soluble, take with breakfast. May affect sleep if taken at night.' },
      { name: 'Omega-3 Fish Oil', dose: '1-3g EPA+DHA', reason: 'With breakfast to reduce fishy burps and improve absorption.' },
      { name: 'Multivitamin (if using)', dose: '1 serving', reason: 'With food for better absorption of fat-soluble vitamins.' }
    ],
    withFood: true,
    icon: Sun
  },
  {
    id: 'preworkout',
    timeOfDay: 'Pre-Workout (30-60 min before)',
    supplements: [
      { name: 'Caffeine', dose: '200-400mg', reason: 'Peaks in 30-60 min. Enhances performance and focus.' },
      { name: 'Citrulline', dose: '6-8g', reason: 'Increases blood flow and reduces fatigue.' },
      { name: 'Beta-Alanine', dose: '2-3g', reason: 'Can take anytime, but often in pre-workout formulas.' },
      { name: 'Creatine', dose: '5g', reason: 'Can take anytime, but post-workout slightly better.' }
    ],
    withFood: false,
    icon: Zap
  },
  {
    id: 'postworkout',
    timeOfDay: 'Post-Workout (Within 2 hours)',
    supplements: [
      { name: 'Protein Powder', dose: '20-40g', reason: 'Supports muscle protein synthesis and recovery.' },
      { name: 'Creatine', dose: '5g', reason: 'Slightly better post-workout, but timing flexible.' },
      { name: 'Carbs (if needed)', dose: '30-60g', reason: 'Replenish glycogen if training was intense or endurance-focused.' }
    ],
    withFood: false,
    icon: Dumbbell
  },
  {
    id: 'evening',
    timeOfDay: 'Evening (30-60 min before bed)',
    supplements: [
      { name: 'Magnesium Glycinate', dose: '200-400mg', reason: 'Improves sleep quality, reduces muscle cramps, promotes relaxation.' },
      { name: 'Casein Protein (optional)', dose: '20-30g', reason: 'Slow-digesting protein for overnight muscle recovery.' },
      { name: 'ZMA (optional)', dose: '1 serving', reason: 'Zinc, Magnesium, B6 for sleep and recovery (if not taking separate Mg).' }
    ],
    withFood: false,
    icon: Moon
  }
];

const qualityIndicators: QualityIndicator[] = [
  {
    id: 'third-party',
    indicator: 'Third-Party Testing',
    what: 'Independent lab verification of ingredients and purity',
    whyMatters: 'Supplements are not FDA-regulated. Third-party testing ensures what is on the label is in the bottle and free from contaminants.',
    howToCheck: 'Look for seals: NSF Certified for Sport, Informed Choice, USP Verified, ConsumerLab Approved, or BSCG Certified.',
    redFlags: [
      'No third-party certification mentioned',
      'Proprietary blends (hiding ingredient amounts)',
      'Claims that sound too good to be true',
      'No manufacturer contact information'
    ]
  },
  {
    id: 'transparency',
    indicator: 'Transparent Labeling',
    what: 'All ingredients and exact amounts clearly listed',
    whyMatters: 'Proprietary blends hide ingredient amounts, making it impossible to know if you are getting effective doses.',
    howToCheck: 'Every ingredient should have an exact amount listed in mg or g. Avoid "proprietary blend" products.',
    redFlags: [
      'Proprietary blends',
      'Ingredient amounts not listed',
      'Vague terms like "herbal blend"',
      'Underdosing effective ingredients'
    ]
  },
  {
    id: 'dosage',
    indicator: 'Clinically Effective Doses',
    what: 'Ingredients at amounts shown effective in research',
    whyMatters: 'Many supplements include ingredients at doses far below what research shows is effective (pixie dusting).',
    howToCheck: 'Research effective doses on Examine.com. Compare supplement amounts to research-backed doses.',
    redFlags: [
      'Long ingredient lists with tiny amounts',
      'Underdosed active ingredients',
      'Excessive filler ingredients',
      'Marketing hype over actual dosing'
    ]
  },
  {
    id: 'form',
    indicator: 'High-Quality Forms',
    what: 'Using superior, more bioavailable forms of ingredients',
    whyMatters: 'Some forms absorb better or have fewer side effects. Example: Magnesium glycinate vs magnesium oxide.',
    howToCheck: 'Look for: Creatine monohydrate (not other forms), Magnesium glycinate/citrate (not oxide), Vitamin D3 (not D2), Chelated minerals.',
    redFlags: [
      'Cheapest forms used (magnesium oxide)',
      'Inferior vitamin forms (D2 instead of D3)',
      'Cheap creatine alternatives',
      'Non-chelated minerals (poor absorption)'
    ]
  },
  {
    id: 'manufacturing',
    indicator: 'GMP Certification',
    what: 'Good Manufacturing Practices - quality control standards',
    whyMatters: 'Ensures supplements are produced in clean facilities with quality control measures.',
    howToCheck: 'Look for "GMP Certified" or "cGMP Compliant" on label or website.',
    redFlags: [
      'No GMP certification',
      'Manufactured in unverified facilities',
      'No quality control information',
      'Suspiciously low prices'
    ]
  },
  {
    id: 'additives',
    indicator: 'Minimal Additives',
    what: 'Few unnecessary fillers, artificial colors, or sweeteners',
    whyMatters: 'Some people are sensitive to additives. Clean formulas reduce potential for side effects.',
    howToCheck: 'Check ingredient list. Look for short lists with recognizable ingredients. Avoid excessive artificial colors and sweeteners.',
    redFlags: [
      'Long lists of artificial ingredients',
      'Multiple artificial colors and flavors',
      'Excessive fillers',
      'Banned substances or unsafe additives'
    ]
  }
];

const supplementMyths: SupplementMyth[] = [
  {
    id: 'need-all',
    myth: 'You need dozens of supplements to see results',
    truth: 'Most people need 3-5 quality supplements max; focus on essentials first',
    explanation: 'The supplement industry profits from convincing you to buy everything. In reality, 90% of benefits come from diet, training, and sleep. The only truly beneficial supplements for most people are: Creatine (if training), Protein powder (if struggling to hit protein targets), Vitamin D (if deficient), Omega-3s (if not eating fish), and Magnesium (if sleep issues). Everything else is optional or has limited evidence.',
    evidence: 'Research consistently shows biggest gains come from training and nutrition fundamentals. Most supplements have small or no effects. Focus on basics before adding exotic supplements.',
    icon: Pill
  },
  {
    id: 'preworkout-necessary',
    myth: 'Pre-workout supplements are necessary for good workouts',
    truth: 'Most pre-workouts are just expensive caffeine with underdosed ingredients',
    explanation: 'Most pre-workout formulas contain 200-300mg caffeine (the active ingredient that works) plus a proprietary blend of underdosed ingredients. You get the same benefit from coffee or caffeine pills at a fraction of the cost. If you want effective pre-workout, buy individual ingredients (caffeine, citrulline, beta-alanine) and dose properly.',
    evidence: 'Studies show caffeine alone provides 90% of pre-workout benefits. Other ingredients are often underdosed in commercial products. Making your own or buying caffeine separately is more cost-effective.',
    icon: Zap
  },
  {
    id: 'natural-better',
    myth: 'Natural or herbal supplements are always safer than synthetic',
    truth: 'Natural does not mean safe; many harmful substances are natural',
    explanation: 'Natural supplements can be contaminated, have inconsistent dosing, and cause serious side effects. Arsenic is natural. Poison ivy is natural. Natural does not equal safe. Synthetic versions often have better quality control, consistent dosing, and purity. Example: Synthetic creatine monohydrate is safer and more effective than "natural" creatine sources.',
    evidence: 'Numerous cases of natural supplements causing liver damage, contamination with heavy metals, or containing unlisted ingredients. Synthetic supplements often have better safety profiles due to manufacturing standards.',
    icon: AlertTriangle
  },
  {
    id: 'more-better',
    myth: 'If some is good, more is better (megadosing)',
    truth: 'Most supplements have optimal doses; more is not better and can be harmful',
    explanation: 'Your body can only absorb and use a certain amount of nutrients. Excess is either excreted (waste of money) or stored to potentially toxic levels. Examples: Excess vitamin A can cause liver damage. Excess iron can be toxic. Megadosing vitamin C just gives you expensive urine. More creatine does not mean more muscle. Stick to research-backed doses.',
    evidence: 'Studies show optimal doses for supplements. Going beyond provides no additional benefit and increases side effect risk. Fat-soluble vitamins (A, D, E, K) can accumulate to toxic levels.',
    icon: Scale
  },
  {
    id: 'immediate-results',
    myth: 'Supplements provide immediate, dramatic results',
    truth: 'Most supplements have modest effects that build over time',
    explanation: 'Supplement marketing promises dramatic transformations. Reality: most supplements provide 3-10% improvement at best. Creatine might increase strength by 5-10% over months. Protein powder helps you hit protein targets. Vitamin D fixes deficiency. These are useful but modest. If you see dramatic results immediately, it is likely placebo effect or the product contains banned substances.',
    evidence: 'Meta-analyses show most supplements have small effect sizes (5-15% improvements). Dramatic claims are marketing hype. Real results come from consistent training and nutrition.',
    icon: TrendingUp
  },
  {
    id: 'expensive-better',
    myth: 'More expensive supplements are always higher quality',
    truth: 'Price does not guarantee quality; look for third-party testing instead',
    explanation: 'Many expensive supplements pay for marketing and fancy packaging, not quality ingredients. Cheap supplements can be high quality if third-party tested. Price has little correlation with efficacy. What matters: third-party testing (NSF, Informed Choice), transparent labeling, effective doses. A $15 creatine monohydrate is identical to a $50 fancy creatine if both are third-party tested.',
    evidence: 'Independent testing shows expensive and cheap supplements often contain identical ingredients. Third-party certification is the only reliable quality indicator, not price.',
    icon: Shield
  }
];

export default function SupplementationGuide() {
  const [selectedSupplement, setSelectedSupplement] = useState<Supplement | null>(null);
  const [selectedQuality, setSelectedQuality] = useState<QualityIndicator | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<SupplementMyth | null>(null);

  const getEfficacyColor = (efficacy: string) => {
    switch (efficacy) {
      case 'strong': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'limited': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'essential': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'performance': return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'recovery': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'health': return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      default: return '';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Supplementation Guide</h1>
        <p className="text-muted-foreground">
          Evidence-based guide to supplements: what works, what doesn't, and how to choose quality products
        </p>
      </div>

      <Alert className="mb-6 border-orange-500 bg-orange-500/5" data-testid="alert-supplement-warning">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Critical Foundation:</strong> Supplements enhance an already solid foundation of training, nutrition, and sleep. 
          They provide 5-15% improvement at best. Fix your diet and training first before adding supplements.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="essentials" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="essentials" data-testid="tab-essentials">
            Core Supplements
          </TabsTrigger>
          <TabsTrigger value="timing" data-testid="tab-timing">
            Daily Schedule
          </TabsTrigger>
          <TabsTrigger value="quality" data-testid="tab-quality">
            Quality Guide
          </TabsTrigger>
          <TabsTrigger value="safety" data-testid="tab-safety">
            Safety & Stacking
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="essentials" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">Evidence-Based Supplement Hierarchy</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Badge className="bg-green-500">Strong Evidence</Badge>
                <span>Proven effective in multiple high-quality studies</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-yellow-500">Moderate Evidence</Badge>
                <span>Some evidence, benefits in specific contexts</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-orange-500">Limited Evidence</Badge>
                <span>Weak evidence, proceed with caution</span>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {supplements.map((supplement) => {
              const Icon = supplement.icon;
              return (
                <Card 
                  key={supplement.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedSupplement(supplement)}
                  data-testid={`card-supplement-${supplement.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 ${supplement.color}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{supplement.name}</h3>
                        <Badge className={getEfficacyColor(supplement.efficacy)}>
                          {supplement.efficacy}
                        </Badge>
                      </div>
                      <Badge variant="outline" className={`text-xs mb-2 ${getCategoryBadgeColor(supplement.category)}`}>
                        {supplement.category}
                      </Badge>
                      <p className="text-sm text-muted-foreground mb-2">{supplement.purpose}</p>
                      <div className="text-xs">
                        <strong>Dosage:</strong> {supplement.dosage.split('.')[0]}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="timing" className="space-y-4">
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              Timing matters for some supplements but not all. Consistency is more important than perfect timing for most.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {supplementTiming.map((timing) => {
              const Icon = timing.icon;
              return (
                <Card key={timing.id} className="p-6" data-testid={`card-timing-${timing.id}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                    <div>
                      <h3 className="font-semibold text-lg">{timing.timeOfDay}</h3>
                      <p className="text-sm text-muted-foreground">
                        {timing.withFood ? 'Take with food' : 'Can take on empty stomach'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {timing.supplements.map((supp, idx) => (
                      <div key={idx} className="border-l-2 border-primary pl-4">
                        <div className="flex items-baseline justify-between mb-1">
                          <strong className="text-sm">{supp.name}</strong>
                          <Badge variant="outline" className="text-xs">{supp.dose}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{supp.reason}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="quality" className="space-y-4">
          <Alert className="border-green-500 bg-green-500/5">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Supplements are not FDA-regulated. Use these quality indicators to choose safe, effective products.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {qualityIndicators.map((indicator) => (
              <Card 
                key={indicator.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedQuality(indicator)}
                data-testid={`card-quality-${indicator.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      {indicator.indicator}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">{indicator.what}</p>
                    <p className="text-sm mb-3"><strong>Why it matters:</strong> {indicator.whyMatters}</p>
                    <p className="text-xs text-muted-foreground">Click to see how to check and red flags</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="safety" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle className="h-5 w-5" />
                Safe Supplement Stacks
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Beginner Stack (Start Here)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Protein powder (if needed to hit protein targets)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Creatine monohydrate (5g daily)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Vitamin D3 (test levels first, then 2000-5000 IU)</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Intermediate Stack (Add These)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Omega-3 fish oil (1-3g EPA+DHA daily)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Magnesium glycinate (200-400mg before bed)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Caffeine (pre-workout, 200-400mg)</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Advanced Stack (Optional Add-Ons)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Citrulline (6-8g pre-workout for pump and endurance)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Beta-Alanine (3-6g daily for high-intensity performance)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-red-500 bg-red-500/5">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-red-700 dark:text-red-400">
                <XCircle className="h-5 w-5" />
                Dangerous Combinations & Warnings
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Stimulant Stacking:</strong> Avoid combining multiple stimulants (caffeine + ephedrine + synephrine). Risk of heart issues.</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Blood Thinners:</strong> High-dose Omega-3 (3g+) with blood thinning medications can be dangerous. Consult doctor.</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Fat-Soluble Vitamins:</strong> Do not megadose vitamins A, D, E, K. They accumulate and can cause toxicity.</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Unregulated "Fat Burners":</strong> Often contain dangerous stimulants or unlisted ingredients. Avoid.</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Proprietary Blends:</strong> Avoid pre-workouts with undisclosed ingredient amounts. Risk of overdosing stimulants.</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Liver Supplements:</strong> Many "liver support" supplements cause liver damage. Avoid unless prescribed.</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-blue-500/5 border-blue-500">
              <h3 className="font-semibold text-lg mb-4 text-blue-700 dark:text-blue-400">General Safety Guidelines</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                  <span>Start with one supplement at a time to assess tolerance</span>
                </div>
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                  <span>Get blood work if supplementing vitamin D, iron, or other nutrients that can build up</span>
                </div>
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                  <span>Consult doctor before supplementing if on medications</span>
                </div>
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                  <span>Pregnant/breastfeeding women should consult healthcare provider</span>
                </div>
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                  <span>Buy from reputable brands with third-party testing</span>
                </div>
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                  <span>More is not better - stick to research-backed doses</span>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              The supplement industry is filled with marketing hype and misinformation. Here is what science actually says.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {supplementMyths.map((myth) => {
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

      {/* Supplement Detail Dialog */}
      <Dialog open={!!selectedSupplement} onOpenChange={() => setSelectedSupplement(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedSupplement && <selectedSupplement.icon className={`h-5 w-5 ${selectedSupplement.color}`} />}
              {selectedSupplement?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedSupplement?.purpose}
            </DialogDescription>
          </DialogHeader>

          {selectedSupplement && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getEfficacyColor(selectedSupplement.efficacy)}>
                    {selectedSupplement.efficacy} Evidence
                  </Badge>
                  <Badge variant="outline" className={getCategoryBadgeColor(selectedSupplement.category)}>
                    {selectedSupplement.category}
                  </Badge>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <div className="text-sm font-semibold mb-1">Evidence Level</div>
                  <p className="text-sm">{selectedSupplement.evidenceLevel}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Dosage</h3>
                  <p className="text-sm">{selectedSupplement.dosage}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Timing</h3>
                  <p className="text-sm mb-2">{selectedSupplement.timing}</p>
                  <p className="text-xs text-muted-foreground"><strong>Food:</strong> {selectedSupplement.foodRequirement}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedSupplement.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-orange-500/5 border-orange-500">
                  <h3 className="font-semibold mb-3 text-orange-700 dark:text-orange-400">Who Needs It</h3>
                  <ul className="space-y-2">
                    {selectedSupplement.whoNeedsIt.map((who, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Info className="h-4 w-4 text-orange-500 mt-0.5" />
                        <span>{who}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-yellow-500 bg-yellow-500/5">
                  <h3 className="font-semibold mb-3 text-yellow-700 dark:text-yellow-400">Side Effects</h3>
                  <ul className="space-y-2">
                    {selectedSupplement.sideEffects.map((effect, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <span>{effect}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Interactions & Warnings</h3>
                  <ul className="space-y-2">
                    {selectedSupplement.interactions.map((interaction, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{interaction}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Quality Detail Dialog */}
      <Dialog open={!!selectedQuality} onOpenChange={() => setSelectedQuality(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-green-500" />
              {selectedQuality?.indicator}
            </DialogTitle>
            <DialogDescription>
              {selectedQuality?.what}
            </DialogDescription>
          </DialogHeader>

          {selectedQuality && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">Why It Matters</h3>
                  <p className="text-sm">{selectedQuality.whyMatters}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">How to Check</h3>
                  <p className="text-sm">{selectedQuality.howToCheck}</p>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Red Flags to Avoid</h3>
                  <ul className="space-y-2">
                    {selectedQuality.redFlags.map((flag, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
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
