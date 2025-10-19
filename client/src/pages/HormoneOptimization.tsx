import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, Info, CheckCircle, XCircle, AlertTriangle,
  Heart, Target, Zap, TrendingUp, Brain, Timer
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Hormone {
  id: string;
  name: string;
  category: 'anabolic' | 'metabolic' | 'stress' | 'reproductive';
  importance: 'critical' | 'important' | 'beneficial';
  description: string;
  functions: string[];
  optimalRange: string;
  symptoms: {
    low: string[];
    high: string[];
  };
  optimization: string[];
  testing: string;
  icon: any;
  color: string;
}

interface LifestyleFactor {
  id: string;
  factor: string;
  impact: 'high' | 'moderate' | 'low';
  type: 'nutrition' | 'exercise' | 'sleep' | 'stress' | 'environmental';
  description: string;
  hormoneEffects: string[];
  implementation: string[];
  evidence: string;
  mistakes: string[];
}

interface Supplement {
  id: string;
  supplement: string;
  efficacy: 'strong' | 'moderate' | 'weak';
  purpose: string;
  mechanism: string;
  dosage: string;
  benefits: string[];
  risks: string[];
  bestFor: string[];
  evidence: string;
}

interface HormoneMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const hormones: Hormone[] = [
  {
    id: 'testosterone',
    name: 'Testosterone',
    category: 'anabolic',
    importance: 'critical',
    description: 'Primary male sex hormone crucial for muscle growth, strength, libido, energy, and overall vitality',
    functions: [
      'Muscle protein synthesis and muscle growth',
      'Bone density maintenance',
      'Libido and sexual function',
      'Mood, confidence, and motivation',
      'Fat distribution and metabolism',
      'Red blood cell production'
    ],
    optimalRange: 'Men: 600-1000 ng/dL (optimal), 300-600 (low-normal), <300 (clinically low). Women: 15-70 ng/dL. Note: Reference ranges vary by lab and age.',
    symptoms: {
      low: [
        'Decreased muscle mass and strength',
        'Increased body fat, especially abdominal',
        'Low libido and erectile dysfunction',
        'Fatigue and low energy',
        'Depression, irritability, brain fog',
        'Reduced bone density'
      ],
      high: [
        'Acne and oily skin',
        'Aggressive behavior and mood swings',
        'Hair loss (if genetically predisposed)',
        'Prostate enlargement (long-term)',
        'Sleep apnea (if excessive)'
      ]
    },
    optimization: [
      'Resistance training 3-5x/week (especially compound lifts)',
      'Adequate sleep: 7-9 hours (crucial)',
      'Maintain healthy body fat: 10-20% for men',
      'Sufficient dietary fat: 0.5g/lb bodyweight',
      'Vitamin D: 2000-4000 IU daily or sun exposure',
      'Zinc: 15-30mg daily (from food or supplement)',
      'Manage stress and cortisol',
      'Limit alcohol consumption',
      'Avoid endocrine disruptors (BPA plastics, etc.)'
    ],
    testing: 'Blood test measuring total and free testosterone. Best tested in morning (8-10am) when levels peak. Test multiple times for accuracy.',
    icon: Zap,
    color: 'text-red-400'
  },
  {
    id: 'cortisol',
    name: 'Cortisol',
    category: 'stress',
    importance: 'critical',
    description: 'Primary stress hormone that regulates metabolism, immune function, and stress response',
    functions: [
      'Mobilizes energy during stress',
      'Regulates blood sugar levels',
      'Controls inflammation and immune response',
      'Influences memory and alertness',
      'Affects blood pressure',
      'Follows circadian rhythm (high morning, low evening)'
    ],
    optimalRange: 'Morning: 10-20 mcg/dL. Evening: 3-10 mcg/dL. Healthy cortisol follows circadian rhythm. Chronic elevation or dysregulated rhythm is problematic.',
    symptoms: {
      low: [
        'Chronic fatigue and weakness',
        'Low blood pressure',
        'Salt cravings',
        'Hypoglycemia',
        'Poor stress tolerance',
        'Depression'
      ],
      high: [
        'Weight gain (especially abdominal)',
        'Muscle loss despite training',
        'Sleep disruption (wired but tired)',
        'Anxiety and irritability',
        'Weakened immune function',
        'Elevated blood sugar',
        'Reduced testosterone'
      ]
    },
    optimization: [
      'Quality sleep with consistent schedule',
      'Stress management: meditation, breathing exercises',
      'Adequate recovery between workouts',
      'Avoid overtraining and excessive cardio',
      'Limit caffeine (especially afternoon/evening)',
      'Adaptogenic herbs: ashwagandha, rhodiola',
      'Time in nature and sunlight exposure',
      'Strong social connections',
      'Limit refined carbs and sugar'
    ],
    testing: 'Salivary cortisol test (4-point throughout day shows rhythm). Blood test for single snapshot. Morning cortisol typically tested.',
    icon: AlertTriangle,
    color: 'text-orange-400'
  },
  {
    id: 'growth-hormone',
    name: 'Growth Hormone (GH) & IGF-1',
    category: 'anabolic',
    importance: 'important',
    description: 'Promotes growth, cell regeneration, muscle building, and fat metabolism',
    functions: [
      'Stimulates muscle growth and repair',
      'Promotes fat oxidation',
      'Strengthens bones and connective tissue',
      'Improves skin elasticity',
      'Enhances cognitive function',
      'Released primarily during deep sleep'
    ],
    optimalRange: 'IGF-1 (easier to test): Men 115-300 ng/mL, Women 80-250 ng/mL. Declines with age. Direct GH testing less useful (pulsatile release).',
    symptoms: {
      low: [
        'Decreased muscle mass',
        'Increased body fat',
        'Reduced bone density',
        'Fatigue and low energy',
        'Poor recovery from training',
        'Thin, dry skin'
      ],
      high: [
        'Acromegaly (excessive growth of extremities)',
        'Joint pain',
        'Insulin resistance',
        'Carpal tunnel syndrome',
        'Rarely occurs naturally (usually exogenous)'
      ]
    },
    optimization: [
      'Deep sleep: 7-9 hours (GH released during deep sleep)',
      'High-intensity training: HIIT, heavy lifting',
      'Adequate protein intake',
      'Intermittent fasting (increases GH 5-fold)',
      'Minimize sugar before bed (insulin blunts GH)',
      'Arginine and ornithine supplementation (modest effect)',
      'Vitamin D and zinc sufficiency',
      'Manage stress and cortisol'
    ],
    testing: 'IGF-1 blood test (reflects GH activity over time). Direct GH testing requires stimulation test (rarely done outside clinical settings).',
    icon: TrendingUp,
    color: 'text-green-400'
  },
  {
    id: 'insulin',
    name: 'Insulin',
    category: 'metabolic',
    importance: 'critical',
    description: 'Regulates blood sugar and nutrient storage - both anabolic and potentially fat-storing',
    functions: [
      'Regulates blood glucose levels',
      'Promotes nutrient uptake into cells',
      'Stimulates protein synthesis',
      'Promotes glycogen storage',
      'Inhibits fat breakdown',
      'Affects other hormone signaling'
    ],
    optimalRange: 'Fasting insulin: <5 µIU/mL (optimal), 5-15 (normal), >15 (insulin resistance concern). Fasting glucose: <100 mg/dL.',
    symptoms: {
      low: [
        'Hypoglycemia (shaking, sweating, confusion)',
        'Weight loss',
        'Fatigue',
        'Rarely occurs except in Type 1 diabetes or medication'
      ],
      high: [
        'Insulin resistance',
        'Weight gain and difficulty losing fat',
        'Increased hunger and cravings',
        'Fatigue after meals',
        'Brain fog',
        'Increased risk of Type 2 diabetes',
        'Reduced testosterone (in men)'
      ]
    },
    optimization: [
      'Maintain healthy body composition (crucial)',
      'Prioritize protein and fiber over refined carbs',
      'Resistance training 3-5x/week',
      'Include cardio (improves insulin sensitivity)',
      'Avoid constant snacking (allow insulin to drop)',
      'Consider intermittent fasting',
      'Adequate sleep (poor sleep impairs insulin sensitivity)',
      'Manage stress',
      'Magnesium, chromium, berberine supplements'
    ],
    testing: 'Fasting insulin and fasting glucose blood test. HbA1c for 3-month glucose average. HOMA-IR score (uses glucose and insulin).',
    icon: Target,
    color: 'text-blue-400'
  },
  {
    id: 'thyroid',
    name: 'Thyroid Hormones (T3, T4)',
    category: 'metabolic',
    importance: 'critical',
    description: 'Regulate metabolism, energy production, and body temperature',
    functions: [
      'Controls metabolic rate',
      'Regulates body temperature',
      'Affects heart rate and cardiovascular function',
      'Influences muscle and nerve function',
      'Impacts mood and cognitive function',
      'Affects protein synthesis and growth'
    ],
    optimalRange: 'TSH: 0.5-2.5 mIU/L (optimal), up to 4.5 (lab range). Free T3: 3.0-4.5 pg/mL. Free T4: 1.0-1.8 ng/dL. Optimal is mid-range.',
    symptoms: {
      low: [
        'Fatigue and weakness',
        'Weight gain despite diet',
        'Cold intolerance',
        'Depression and brain fog',
        'Constipation',
        'Dry skin and hair loss',
        'Slow heart rate'
      ],
      high: [
        'Weight loss despite eating',
        'Heat intolerance and sweating',
        'Anxiety and irritability',
        'Rapid heart rate',
        'Tremors',
        'Difficulty sleeping',
        'Muscle weakness'
      ]
    },
    optimization: [
      'Adequate iodine: 150-300 mcg daily (iodized salt, seafood)',
      'Selenium: 100-200 mcg daily (Brazil nuts, fish)',
      'Sufficient protein and calories (low-calorie diets suppress thyroid)',
      'Avoid excessive stress and overtraining',
      'Limit goitrogens if thyroid-compromised (raw cruciferous vegetables)',
      'Quality sleep',
      'Manage autoimmune triggers if Hashimoto\'s',
      'Avoid excessive fluoride and chlorine exposure'
    ],
    testing: 'Full thyroid panel: TSH, Free T3, Free T4, and thyroid antibodies (TPO, TgAb) for comprehensive assessment.',
    icon: Activity,
    color: 'text-purple-400'
  },
  {
    id: 'estrogen',
    name: 'Estrogen (Estradiol)',
    category: 'reproductive',
    importance: 'important',
    description: 'Primary female sex hormone, also present in men - affects bone health, mood, and body composition',
    functions: [
      'Regulates menstrual cycle and reproduction (women)',
      'Maintains bone density',
      'Affects mood and cognitive function',
      'Influences body fat distribution',
      'Supports cardiovascular health',
      'Affects libido and sexual function'
    ],
    optimalRange: 'Women (varies by cycle phase): Follicular 30-100 pg/mL, Mid-cycle peak 200-400, Luteal 50-200. Men: 10-40 pg/mL. Postmenopausal women: <30.',
    symptoms: {
      low: [
        'Hot flashes and night sweats (women)',
        'Mood swings and irritability',
        'Decreased libido',
        'Vaginal dryness (women)',
        'Bone loss',
        'Joint pain',
        'Fatigue and brain fog'
      ],
      high: [
        'Weight gain (water retention, fat)',
        'Breast tenderness',
        'Mood swings and irritability',
        'Heavy or irregular periods (women)',
        'Gynecomastia (men)',
        'Decreased libido (men)',
        'Increased cancer risk (long-term excess)'
      ]
    },
    optimization: [
      'Maintain healthy body fat (too low or high disrupts estrogen)',
      'Cruciferous vegetables (support estrogen metabolism)',
      'Adequate fiber (binds excess estrogen)',
      'Limit alcohol (impairs estrogen clearance)',
      'Avoid xenoestrogens (BPA plastics, pesticides)',
      'Strength training (supports healthy estrogen balance)',
      'Manage stress and sleep',
      'DIM or calcium D-glucarate supplements (support metabolism)',
      'Men: avoid excess aromatase activity (body fat, alcohol)'
    ],
    testing: 'Blood test for estradiol (E2). Women should test at specific cycle points. Men: check if symptoms of high/low estrogen.',
    icon: Heart,
    color: 'text-pink-400'
  }
];

const lifestyleFactors: LifestyleFactor[] = [
  {
    id: 'strength-training',
    factor: 'Resistance Training',
    impact: 'high',
    type: 'exercise',
    description: 'Heavy compound lifting is the single most effective exercise for optimizing anabolic hormones',
    hormoneEffects: [
      'Increases testosterone acutely and chronically',
      'Stimulates growth hormone and IGF-1 release',
      'Improves insulin sensitivity dramatically',
      'Reduces cortisol sensitivity over time',
      'Helps maintain testosterone with aging'
    ],
    implementation: [
      'Train 3-5 days per week',
      'Focus on compound lifts: squats, deadlifts, presses, rows',
      'Use challenging weights: 6-12 rep range for hypertrophy',
      'Include some heavy work: 3-5 reps for strength',
      'Progressive overload over time',
      'Adequate recovery between sessions',
      'Avoid excessive volume (diminishing returns)'
    ],
    evidence: 'Research shows regular resistance training increases testosterone by 15-30% in previously untrained individuals. Maintains testosterone levels 10-15% higher long-term. Most potent natural anabolic stimulus.',
    mistakes: [
      'Too much volume (overtraining suppresses testosterone)',
      'Not training heavy enough (light weights less hormonal response)',
      'Skipping legs (largest muscle groups = biggest hormonal response)',
      'Training same muscles every day (inadequate recovery)'
    ]
  },
  {
    id: 'sleep-quality',
    factor: 'Sleep Quality & Duration',
    impact: 'high',
    type: 'sleep',
    description: 'Sleep is when most anabolic processes occur - non-negotiable for hormone optimization',
    hormoneEffects: [
      'Growth hormone released primarily during deep sleep',
      'Testosterone production occurs during sleep (peaks morning)',
      'Poor sleep dramatically increases cortisol',
      'Sleep deprivation impairs insulin sensitivity by 30%',
      'Thyroid function disrupted by inadequate sleep'
    ],
    implementation: [
      'Prioritize 7-9 hours nightly',
      'Consistent sleep and wake times (even weekends)',
      'Dark, cool room (65-68°F)',
      'No screens 1 hour before bed',
      'No caffeine after 2pm',
      'Wind-down routine (reading, stretching)',
      'Expose to bright light in morning (sets circadian rhythm)'
    ],
    evidence: 'One week of 5 hours sleep decreases testosterone by 10-15%. Chronic sleep deprivation as harmful as aging 10-15 years for hormone levels. Sleep is most important recovery factor.',
    mistakes: [
      'Sacrificing sleep for early morning workouts',
      'Irregular sleep schedule',
      'Alcohol before bed (impairs deep sleep)',
      'Excessive blue light at night',
      'Caffeine too late in day'
    ]
  },
  {
    id: 'nutrition-quality',
    factor: 'Nutrient-Dense Whole Foods',
    impact: 'high',
    type: 'nutrition',
    description: 'Hormones are made from nutrients - diet quality directly affects hormone production',
    hormoneEffects: [
      'Dietary fat necessary for testosterone and all steroid hormones',
      'Protein provides amino acids for hormone synthesis',
      'Micronutrients (Vitamin D, Zinc, Magnesium) are hormone cofactors',
      'Fiber helps clear excess estrogen',
      'Blood sugar control affects insulin, cortisol, and testosterone'
    ],
    implementation: [
      'Adequate protein: 0.8-1.2g per lb bodyweight',
      'Sufficient fat: 0.4-0.6g per lb bodyweight (don\'t go too low)',
      'Emphasize whole foods: meat, fish, eggs, vegetables, fruits, whole grains',
      'Include healthy fats: olive oil, avocados, nuts, fatty fish',
      'Vitamin D rich foods: fatty fish, egg yolks, fortified dairy',
      'Zinc sources: red meat, shellfish, pumpkin seeds',
      'Magnesium: leafy greens, nuts, seeds, dark chocolate',
      'Avoid excessive processed foods, sugar, alcohol'
    ],
    evidence: 'Low-fat diets (<20% calories from fat) reduce testosterone by 10-15%. Micronutrient deficiencies (Vitamin D, Zinc, Magnesium) directly impair hormone production. Whole food diets improve all hormone markers.',
    mistakes: [
      'Extremely low-fat diets (impairs sex hormone production)',
      'Chronic severe calorie restriction (crashes hormones)',
      'Not enough protein (impairs recovery and muscle)',
      'Excessive sugar and refined carbs (insulin resistance)',
      'Insufficient micronutrient intake'
    ]
  },
  {
    id: 'stress-management',
    factor: 'Stress Management',
    impact: 'high',
    type: 'stress',
    description: 'Chronic stress devastates hormone balance through sustained cortisol elevation',
    hormoneEffects: [
      'Chronic cortisol elevation suppresses testosterone by 30-50%',
      'Impairs thyroid function (low T3 syndrome)',
      'Reduces growth hormone secretion',
      'Causes insulin resistance',
      'Disrupts reproductive hormones'
    ],
    implementation: [
      'Daily stress management: meditation, breathing, nature',
      'Adequate recovery from training',
      'Work-life balance and boundaries',
      'Social connection and support',
      'Enjoyable activities and hobbies',
      'Address underlying stressors when possible',
      'Adaptogenic herbs: ashwagandha, rhodiola'
    ],
    evidence: 'Chronic stress reduces testosterone by 30-50% and increases cortisol 2-3x normal. Meditation and stress management interventions restore testosterone by 15-25% in stressed individuals.',
    mistakes: [
      'Ignoring life stressors',
      'Adding excessive training stress on top of life stress',
      'Not prioritizing recovery',
      'Chronic sleep deprivation',
      'Relying on stimulants to cope'
    ]
  },
  {
    id: 'body-composition',
    factor: 'Healthy Body Composition',
    impact: 'high',
    type: 'nutrition',
    description: 'Excess body fat dramatically impairs hormone balance through multiple mechanisms',
    hormoneEffects: [
      'Body fat aromatizes testosterone to estrogen (lowers T, raises E)',
      'Fat tissue is inflammatory (increases cortisol)',
      'Obesity causes insulin resistance',
      'Excess fat disrupts leptin signaling',
      'High body fat reduces growth hormone secretion'
    ],
    implementation: [
      'Maintain body fat: 10-20% for men, 18-28% for women',
      'Lose excess fat gradually (0.5-1% body weight per week)',
      'Preserve muscle while losing fat (protein, resistance training)',
      'Avoid crash diets (further suppress hormones)',
      'Build muscle (improves insulin sensitivity and testosterone)'
    ],
    evidence: 'Every 10% increase in body fat reduces testosterone by 75-100 ng/dL. Losing excess fat can increase testosterone by 100-200 ng/dL. Most effective natural testosterone optimization for overweight men.',
    mistakes: [
      'Staying at high body fat percentage',
      'Crash dieting (suppresses hormones further)',
      'Not strength training while losing fat (lose muscle)',
      'Yo-yo dieting (worse for hormones)'
    ]
  },
  {
    id: 'environmental-toxins',
    factor: 'Minimize Endocrine Disruptors',
    impact: 'moderate',
    type: 'environmental',
    description: 'Environmental chemicals can mimic or block hormones, disrupting endocrine function',
    hormoneEffects: [
      'BPA and phthalates mimic estrogen (xenoestrogens)',
      'Reduce testosterone production',
      'Disrupt thyroid function',
      'Impair reproductive health',
      'Accumulate in body fat over time'
    ],
    implementation: [
      'Use glass or stainless steel instead of plastic containers',
      'Never microwave food in plastic',
      'Filter drinking water (removes many contaminants)',
      'Choose organic produce for "Dirty Dozen" foods',
      'Avoid BPA-lined cans when possible',
      'Use natural personal care products',
      'Avoid non-stick cookware (use cast iron, stainless steel)',
      'Limit exposure to pesticides and herbicides'
    ],
    evidence: 'BPA exposure associated with 10-20% lower testosterone. Phthalate exposure linked to reduced sperm quality and hormone disruption. Cumulative effect over time.',
    mistakes: [
      'Drinking from plastic water bottles regularly',
      'Microwaving in plastic',
      'Not filtering water',
      'Excessive pesticide exposure'
    ]
  }
];

const supplements: Supplement[] = [
  {
    id: 'vitamin-d',
    supplement: 'Vitamin D3',
    efficacy: 'strong',
    purpose: 'Optimize testosterone, bone health, immune function, and overall health',
    mechanism: 'Acts as steroid hormone, influences testosterone production, supports immune function, affects gene expression',
    dosage: '2000-4000 IU daily (or titrate based on blood test to achieve 40-60 ng/mL)',
    benefits: [
      'Increases testosterone by 20-25% in deficient individuals',
      'Improves bone density',
      'Enhances immune function',
      'Reduces inflammation',
      'Improves mood and energy',
      'Low cost, high safety'
    ],
    risks: [
      'Minimal risk at recommended doses',
      'Very high doses (>10,000 IU long-term) can cause hypercalcemia',
      'Test levels to avoid toxicity'
    ],
    bestFor: [
      'Anyone with limited sun exposure',
      'People living at northern latitudes',
      'Those with deficiency (<30 ng/mL)',
      'General health optimization'
    ],
    evidence: 'Meta-analyses show vitamin D supplementation increases testosterone in deficient men. Deficiency (<30 ng/mL) very common. One of few supplements with strong evidence.'
  },
  {
    id: 'zinc',
    supplement: 'Zinc',
    efficacy: 'moderate',
    purpose: 'Support testosterone production, immune function, and protein synthesis',
    mechanism: 'Cofactor for enzymes involved in testosterone synthesis, prevents aromatization to estrogen',
    dosage: '15-30mg daily (avoid exceeding 40mg long-term as it can deplete copper)',
    benefits: [
      'Prevents testosterone decline in athletes',
      'Supports immune function',
      'Aids protein synthesis and recovery',
      'Improves thyroid function',
      'Helps with sleep quality'
    ],
    risks: [
      'High doses (>50mg) can cause nausea',
      'Long-term high doses deplete copper',
      'Can interfere with antibiotic absorption'
    ],
    bestFor: [
      'Athletes with high sweat losses',
      'Vegetarians and vegans (low dietary zinc)',
      'Those with low testosterone and inadequate dietary zinc',
      'Frequent illness (immune support)'
    ],
    evidence: 'Studies show zinc supplementation prevents testosterone decline in athletes. Deficiency clearly impairs testosterone. Sufficient intake important, but megadosing not beneficial.'
  },
  {
    id: 'magnesium',
    supplement: 'Magnesium',
    efficacy: 'moderate',
    purpose: 'Support testosterone, improve sleep, reduce stress, and muscle function',
    mechanism: 'Reduces SHBG (increases free testosterone), supports enzyme function, improves sleep, reduces cortisol',
    dosage: '300-500mg daily (magnesium glycinate or citrate for better absorption)',
    benefits: [
      'Increases free testosterone by 15-20%',
      'Improves sleep quality',
      'Reduces stress and cortisol',
      'Supports muscle contraction and relaxation',
      'Helps with recovery',
      'Improves insulin sensitivity'
    ],
    risks: [
      'High doses (>500mg) can cause diarrhea (especially citrate)',
      'Can interact with some medications',
      'Generally very safe'
    ],
    bestFor: [
      'Athletes (magnesium lost in sweat)',
      'Those with poor sleep',
      'High-stress individuals',
      'Anyone not getting sufficient dietary magnesium'
    ],
    evidence: 'Research shows magnesium supplementation increases free testosterone in athletes and sedentary individuals. Many people deficient due to soil depletion.'
  },
  {
    id: 'ashwagandha',
    supplement: 'Ashwagandha',
    efficacy: 'moderate',
    purpose: 'Reduce stress, lower cortisol, support testosterone, improve sleep',
    mechanism: 'Adaptogenic herb that modulates stress response, reduces cortisol, may directly support testosterone',
    dosage: '300-600mg standardized extract (KSM-66 or Sensoril) daily',
    benefits: [
      'Reduces cortisol by 20-30%',
      'Increases testosterone by 10-15% in some studies',
      'Improves stress resilience',
      'Enhances sleep quality',
      'Improves strength and muscle gains (modest)',
      'Reduces anxiety'
    ],
    risks: [
      'Can cause drowsiness in some (take at night)',
      'May lower blood pressure',
      'Avoid if pregnant/nursing',
      'Rare cases of liver toxicity (monitor if concerned)'
    ],
    bestFor: [
      'High-stress individuals',
      'Those with elevated cortisol',
      'Poor sleep from stress',
      'Athletes with high training stress'
    ],
    evidence: 'Multiple studies show cortisol reduction and modest testosterone increase. Strong evidence for stress reduction. One of best adaptogens.'
  },
  {
    id: 'creatine',
    supplement: 'Creatine Monohydrate',
    efficacy: 'strong',
    purpose: 'Increase strength, muscle mass, and may support DHT (testosterone metabolite)',
    mechanism: 'Increases phosphocreatine stores for energy, may increase DHT conversion (controversial), improves training performance',
    dosage: '5g daily (no loading phase needed). Take consistently.',
    benefits: [
      'Increases strength by 5-10%',
      'Supports muscle gain (1-2 kg additional)',
      'Improves high-intensity exercise performance',
      'May increase DHT (potent testosterone metabolite)',
      'Cognitive benefits',
      'Extremely well-studied and safe'
    ],
    risks: [
      'Water retention (2-4 lbs, mostly intramuscular)',
      'Rare reports of cramping (usually from dehydration)',
      'Extremely safe long-term',
      'DHT increase concerns for hair loss (minimal risk for most)'
    ],
    bestFor: [
      'Anyone doing resistance training',
      'Athletes wanting strength/power gains',
      'General performance enhancement',
      'Arguably most effective legal supplement'
    ],
    evidence: 'Meta-analyses show creatine increases strength and muscle mass reliably. One study showed DHT increase, but subsequent studies mixed. Most well-researched supplement.'
  },
  {
    id: 'omega-3',
    supplement: 'Omega-3 Fish Oil (EPA/DHA)',
    efficacy: 'moderate',
    purpose: 'Reduce inflammation, support cardiovascular health, improve insulin sensitivity',
    mechanism: 'Anti-inflammatory, improves cell membrane function, supports hormone signaling',
    dosage: '2-3g combined EPA+DHA daily (from fish oil or algae)',
    benefits: [
      'Reduces inflammation',
      'Improves insulin sensitivity',
      'Supports cardiovascular health',
      'May support testosterone production',
      'Improves recovery',
      'Supports brain health and mood'
    ],
    risks: [
      'Fish burps (use enteric-coated or freeze)',
      'May increase bleeding risk at very high doses',
      'Quality matters (heavy metal testing important)',
      'Can go rancid (store in fridge)'
    ],
    bestFor: [
      'Anyone not eating fatty fish 2-3x weekly',
      'High inflammation',
      'Cardiovascular disease prevention',
      'Joint health and recovery'
    ],
    evidence: 'Strong evidence for cardiovascular and anti-inflammatory benefits. Modest evidence for testosterone support. Essential fatty acid many people lack.'
  }
];

const hormoneMyths: HormoneMyth[] = [
  {
    id: 'boosters-effective',
    myth: 'Testosterone booster supplements dramatically increase testosterone',
    truth: 'Most test boosters have weak evidence and minimal effects (5-10% at best)',
    explanation: 'The supplement industry markets countless "testosterone boosters" with bold claims. However, research shows most ingredients have weak or no evidence for increasing testosterone in healthy men. D-Aspartic Acid, Tribulus, Fenugreek, and most proprietary blends have minimal effects (if any) in controlled studies. The few ingredients with evidence (Vitamin D, Zinc, Magnesium, Ashwagandha) work mainly if you are deficient. No legal supplement comes close to pharmaceutical testosterone (which is 300-1000% increase). Best natural optimization: lose excess fat, sleep well, train hard, manage stress. Save your money.',
    evidence: 'Meta-analyses of popular testosterone boosters show no significant effects in healthy men with adequate nutrition. Industry marketing far exceeds scientific evidence.',
    icon: XCircle
  },
  {
    id: 'low-t-unavoidable',
    myth: 'Testosterone decline with age is unavoidable and untreatable',
    truth: 'Lifestyle factors maintain testosterone - decline is partly preventable and reversible',
    explanation: 'While testosterone does decline ~1% per year after age 30, much of this is due to lifestyle factors (weight gain, inactivity, poor sleep, stress) not aging itself. Healthy, active men in their 60s-70s can have testosterone levels comparable to sedentary men in their 30s. Studies show resistance training, fat loss, sleep optimization, and stress management can increase testosterone by 100-300 ng/dL even in older men. TRT (testosterone replacement therapy) is available for those with clinical hypogonadism (<300 ng/dL with symptoms), but lifestyle optimization should be first-line approach. Aging is factor, but not destiny.',
    evidence: 'Research shows healthy lifestyle can maintain testosterone 30-40% higher than sedentary peers at same age. Many "age-related" decline is lifestyle-related.',
    icon: TrendingUp
  },
  {
    id: 'cortisol-enemy',
    myth: 'Cortisol is always bad and should be eliminated',
    truth: 'Acute cortisol is necessary for performance - chronic elevation is the problem',
    explanation: 'Cortisol gets demonized, but it is essential. Acute cortisol elevation during training or stress is normal and beneficial - it mobilizes energy and enhances focus. Problems arise with chronic elevation from unmanaged stress, poor sleep, overtraining, or disease. Healthy cortisol follows circadian rhythm: high in morning (wakes you up), low at night (allows sleep). Goal is not to eliminate cortisol but to optimize its rhythm and prevent chronic elevation. Some stress is eustress (good stress) that promotes adaptation. Zero stress is not optimal.',
    evidence: 'Research shows acute stress and cortisol enhance performance and learning. Chronic uncontrolled cortisol causes health problems. Rhythm matters more than absolute levels.',
    icon: Heart
  },
  {
    id: 'more-training-better',
    myth: 'More training always leads to better hormone profiles',
    truth: 'Excessive training without recovery crushes hormones - balance is key',
    explanation: 'Training is a stressor that temporarily lowers testosterone and raises cortisol. With adequate recovery, you adapt and hormones improve. However, excessive training volume or intensity without sufficient recovery leads to overtraining syndrome: chronically elevated cortisol, suppressed testosterone (can drop 20-40%), poor sleep, illness, and performance decline. More is not always better. Optimal training maximizes stimulus while allowing recovery. Many athletes overtrain thinking more = better, but hormones reveal the truth. Listen to your body, track recovery markers, and program deloads.',
    evidence: 'Studies on overtraining show testosterone:cortisol ratio drops significantly. Moderate training improves hormones, excessive training impairs them. Recovery is when adaptation occurs.',
    icon: AlertTriangle
  },
  {
    id: 'soy-feminizing',
    myth: 'Soy products drastically lower testosterone and feminize men',
    truth: 'Moderate soy consumption does not affect testosterone or estrogen in men',
    explanation: 'Soy contains phytoestrogens (plant compounds that weakly bind estrogen receptors), leading to fears it feminizes men. However, meta-analyses of dozens of studies show soy protein and isoflavones do NOT affect testosterone, estrogen, or sperm quality in men at normal consumption levels. Phytoestrogens are 1000x weaker than human estrogen and may even block stronger estrogens. Asian populations consume high soy for generations without issues. Concerns about soy are largely unfounded. That said, whole food protein sources (meat, fish, eggs, dairy) are still preferable for athletes.',
    evidence: 'Meta-analysis of 47 studies shows no effect of soy on testosterone or estrogen in men. Clinical trials up to 50g soy protein daily show no hormonal changes.',
    icon: CheckCircle
  },
  {
    id: 'one-bad-night-ruins',
    myth: 'One bad night of sleep does not really matter for hormones',
    truth: 'Even single night of poor sleep significantly impairs hormone function',
    explanation: 'While chronic sleep deprivation is worse, even one night of insufficient sleep has measurable hormonal effects. Studies show one night of 4-5 hours sleep reduces testosterone by 10-15% next day. One night of sleep deprivation increases cortisol by 50-100% and impairs glucose tolerance. While occasional bad night will not ruin long-term health, the effects are immediate and significant. Prioritizing sleep is not optional for optimal hormones - it is foundational. Chronic partial sleep deprivation (6 hours nightly) has cumulative effects similar to complete sleep deprivation.',
    evidence: 'Research shows single night of 5 hours sleep decreases testosterone 10-15% and impairs glucose tolerance. Effects are immediate, not just chronic.',
    icon: Brain
  }
];

export default function HormoneOptimization() {
  const [selectedHormone, setSelectedHormone] = useState<Hormone | null>(null);
  const [selectedFactor, setSelectedFactor] = useState<LifestyleFactor | null>(null);
  const [selectedSupplement, setSelectedSupplement] = useState<Supplement | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<HormoneMyth | null>(null);

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'critical': return 'bg-red-500';
      case 'important': return 'bg-yellow-500';
      case 'beneficial': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'low': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getEfficacyColor = (efficacy: string) => {
    switch (efficacy) {
      case 'strong': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'weak': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Hormone Optimization</h1>
        <p className="text-muted-foreground">
          Evidence-based strategies to naturally optimize hormone balance for performance, health, and longevity
        </p>
      </div>

      <Alert className="mb-6 border-red-500 bg-red-500/5" data-testid="alert-hormone-disclaimer">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Medical Disclaimer:</strong> This is educational information, not medical advice. 
          Hormone issues require medical evaluation. Consult healthcare provider before making changes, especially if considering hormone therapy.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="key-hormones" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="key-hormones" data-testid="tab-hormones">
            Key Hormones
          </TabsTrigger>
          <TabsTrigger value="lifestyle-factors" data-testid="tab-lifestyle">
            Lifestyle Factors
          </TabsTrigger>
          <TabsTrigger value="supplementation" data-testid="tab-supplements">
            Supplementation
          </TabsTrigger>
          <TabsTrigger value="testing" data-testid="tab-testing">
            Testing & Monitoring
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="key-hormones" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">Understanding Key Hormones</h3>
            <p className="text-sm text-muted-foreground">
              These hormones have the greatest impact on training performance, body composition, and overall health.
            </p>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {hormones.map((hormone) => {
              const Icon = hormone.icon;
              return (
                <Card 
                  key={hormone.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedHormone(hormone)}
                  data-testid={`card-hormone-${hormone.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 ${hormone.color}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{hormone.name}</h3>
                        <Badge className={getImportanceColor(hormone.importance)}>
                          {hormone.importance}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2 capitalize">
                        {hormone.category} hormone
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{hormone.description}</p>
                      <p className="text-xs text-muted-foreground">Click for functions, symptoms, and optimization</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="lifestyle-factors" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Lifestyle factors have the greatest impact on hormone optimization. Address these before considering supplements or medications.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {lifestyleFactors.map((factor) => (
              <Card 
                key={factor.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedFactor(factor)}
                data-testid={`card-factor-${factor.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{factor.factor}</h3>
                      <Badge className={getImpactColor(factor.impact)}>
                        {factor.impact} impact
                      </Badge>
                    </div>
                    <Badge variant="outline" className="text-xs mb-2 capitalize">
                      {factor.type}
                    </Badge>
                    <p className="text-sm text-muted-foreground mb-2">{factor.description}</p>
                    <p className="text-xs text-muted-foreground">Click for implementation and evidence</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="supplementation" className="space-y-4">
          <Alert className="border-yellow-500 bg-yellow-500/5">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Supplements are adjuncts, not replacements for lifestyle factors. Most test boosters are marketing hype - focus on evidence-based options.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {supplements.map((supplement) => (
              <Card 
                key={supplement.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedSupplement(supplement)}
                data-testid={`card-supplement-${supplement.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{supplement.supplement}</h3>
                      <Badge className={getEfficacyColor(supplement.efficacy)}>
                        {supplement.efficacy} evidence
                      </Badge>
                    </div>
                    <div className="text-sm mb-2">
                      <strong>Purpose:</strong> {supplement.purpose}
                    </div>
                    <div className="text-xs text-muted-foreground mb-1">
                      <strong>Dosage:</strong> {supplement.dosage}
                    </div>
                    <p className="text-xs text-muted-foreground">Click for benefits, risks, and evidence</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="testing" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6 bg-blue-500/5 border-blue-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <Target className="h-5 w-5" />
                When to Test Hormones
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Baseline Testing:</strong>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>Men over 35: Consider baseline testosterone panel</li>
                    <li>Anyone with symptoms of hormonal imbalance</li>
                    <li>Before starting TRT or hormone therapy</li>
                    <li>Athletes experiencing unexplained performance decline</li>
                  </ul>
                </div>
                <div>
                  <strong>Follow-Up Testing:</strong>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>3-6 months after lifestyle changes to assess impact</li>
                    <li>If on TRT: Every 3-6 months to monitor levels</li>
                    <li>If symptoms persist despite optimization efforts</li>
                    <li>Annually for men over 40 as preventive screening</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle className="h-5 w-5" />
                Comprehensive Hormone Panel
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Essential Tests:</strong>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>Total Testosterone (morning, 8-10am)</li>
                    <li>Free Testosterone (bioavailable form)</li>
                    <li>Estradiol (E2)</li>
                    <li>SHBG (Sex Hormone Binding Globulin)</li>
                    <li>TSH, Free T3, Free T4 (thyroid panel)</li>
                    <li>Fasting insulin and glucose</li>
                    <li>Vitamin D (25-OH)</li>
                  </ul>
                </div>
                <div>
                  <strong>Additional (if symptoms):</strong>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>LH and FSH (pituitary function)</li>
                    <li>Prolactin</li>
                    <li>Cortisol (morning or 4-point salivary)</li>
                    <li>DHEA-S</li>
                    <li>IGF-1 (growth hormone marker)</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-purple-500/5 border-purple-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <Brain className="h-5 w-5" />
                Testing Best Practices
              </h3>
              <div className="space-y-3 text-sm">
                <ul className="space-y-2">
                  <li><strong>Test at same time:</strong> Hormones fluctuate. Test testosterone 8-10am when highest.</li>
                  <li><strong>Fasted state:</strong> 8-12 hours fasted for insulin, glucose, lipids.</li>
                  <li><strong>Avoid testing when sick:</strong> Illness temporarily alters hormones.</li>
                  <li><strong>Multiple tests:</strong> One test can be off. Confirm with second test if abnormal.</li>
                  <li><strong>Know your lab ranges:</strong> "Normal" ranges are population averages. Optimal may be mid-to-high normal.</li>
                  <li><strong>Track trends:</strong> Absolute number matters less than trend over time.</li>
                  <li><strong>Work with doctor:</strong> Interpret results with knowledgeable physician, not internet.</li>
                </ul>
              </div>
            </Card>

            <Card className="p-6 border-orange-500 bg-orange-500/5">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-orange-700 dark:text-orange-400">
                <AlertTriangle className="h-5 w-5" />
                When to Consider Medical Intervention
              </h3>
              <div className="space-y-3 text-sm">
                <p>Lifestyle optimization should be first-line approach. Consider medical evaluation if:</p>
                <ul className="ml-4 space-y-2">
                  <li><strong>Testosterone less than 300 ng/dL with symptoms:</strong> May indicate clinical hypogonadism. Discuss TRT with doctor.</li>
                  <li><strong>Thyroid dysfunction:</strong> TSH greater than 4.5 or less than 0.5, or symptoms despite optimal lifestyle.</li>
                  <li><strong>Severe insulin resistance:</strong> Fasting insulin greater than 20, HbA1c greater than 6.0% despite diet/exercise.</li>
                  <li><strong>Unexplained symptoms persisting:</strong> Despite 6+ months of lifestyle optimization.</li>
                  <li><strong>Pituitary or testicular issues:</strong> Very low LH/FSH or testosterone.</li>
                </ul>
                <p className="pt-2 font-semibold">Always work with qualified healthcare provider. Hormone manipulation has risks and requires monitoring.</p>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Hormone optimization is full of marketing hype and misconceptions. Here is what evidence actually shows.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {hormoneMyths.map((myth) => {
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

      {/* Hormone Detail Dialog */}
      <Dialog open={!!selectedHormone} onOpenChange={() => setSelectedHormone(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedHormone && <selectedHormone.icon className={`h-5 w-5 ${selectedHormone.color}`} />}
              {selectedHormone?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedHormone?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedHormone && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getImportanceColor(selectedHormone.importance)}>
                    {selectedHormone.importance}
                  </Badge>
                  <span className="text-sm capitalize">{selectedHormone.category} hormone</span>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">Key Functions</h3>
                  <ul className="space-y-2">
                    {selectedHormone.functions.map((func, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{func}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Optimal Range</h3>
                  <p className="text-sm">{selectedHormone.optimalRange}</p>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4 border-red-500 bg-red-500/5">
                    <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Low Symptoms</h3>
                    <ul className="space-y-2">
                      {selectedHormone.symptoms.low.map((symptom, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                          <span>{symptom}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>

                  <Card className="p-4 border-orange-500 bg-orange-500/5">
                    <h3 className="font-semibold mb-3 text-orange-700 dark:text-orange-400">High Symptoms</h3>
                    <ul className="space-y-2">
                      {selectedHormone.symptoms.high.map((symptom, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
                          <span>{symptom}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Natural Optimization Strategies</h3>
                  <ul className="space-y-2">
                    {selectedHormone.optimization.map((opt, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-2 text-purple-700 dark:text-purple-400">Testing</h3>
                  <p className="text-sm">{selectedHormone.testing}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Lifestyle Factor Detail Dialog */}
      <Dialog open={!!selectedFactor} onOpenChange={() => setSelectedFactor(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedFactor?.factor}</DialogTitle>
            <DialogDescription>
              {selectedFactor?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedFactor && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getImpactColor(selectedFactor.impact)}>
                    {selectedFactor.impact} impact
                  </Badge>
                  <span className="text-sm capitalize">{selectedFactor.type}</span>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">Hormone Effects</h3>
                  <ul className="space-y-2">
                    {selectedFactor.hormoneEffects.map((effect, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Activity className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{effect}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">How to Implement</h3>
                  <ul className="space-y-2">
                    {selectedFactor.implementation.map((impl, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{impl}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-2 text-purple-700 dark:text-purple-400">Scientific Evidence</h3>
                  <p className="text-sm">{selectedFactor.evidence}</p>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Common Mistakes</h3>
                  <ul className="space-y-2">
                    {selectedFactor.mistakes.map((mistake, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{mistake}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Supplement Detail Dialog */}
      <Dialog open={!!selectedSupplement} onOpenChange={() => setSelectedSupplement(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedSupplement?.supplement}</DialogTitle>
            <DialogDescription>
              {selectedSupplement?.purpose}
            </DialogDescription>
          </DialogHeader>

          {selectedSupplement && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getEfficacyColor(selectedSupplement.efficacy)}>
                    {selectedSupplement.efficacy} evidence
                  </Badge>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">Mechanism of Action</h3>
                  <p className="text-sm">{selectedSupplement.mechanism}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Dosage</h3>
                  <p className="text-sm">{selectedSupplement.dosage}</p>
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

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Risks & Considerations</h3>
                  <ul className="space-y-2">
                    {selectedSupplement.risks.map((risk, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Best For</h3>
                  <ul className="space-y-2">
                    {selectedSupplement.bestFor.map((item, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Target className="h-4 w-4 text-primary mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-2 text-purple-700 dark:text-purple-400">Scientific Evidence</h3>
                  <p className="text-sm">{selectedSupplement.evidence}</p>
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
