import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Dumbbell, Info, CheckCircle, XCircle, AlertTriangle,
  TrendingUp, Activity, Target, Calendar, Zap,
  Brain, Shield, Scale, Timer, Award, BarChart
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

interface TrainingPrinciple {
  id: string;
  name: string;
  category: 'fundamental' | 'advanced' | 'programming';
  importance: 'critical' | 'important' | 'beneficial';
  definition: string;
  application: string[];
  example: string;
  commonMistakes: string[];
  evidenceLevel: string;
  icon: any;
  color: string;
}

interface PeriodizationModel {
  id: string;
  name: string;
  structure: string;
  bestFor: string[];
  phases: {
    name: string;
    duration: string;
    focus: string;
    intensity: string;
    volume: string;
  }[];
  pros: string[];
  cons: string[];
}

interface TrainingVariable {
  id: string;
  variable: string;
  definition: string;
  howToManipulate: string;
  effects: {
    strength: string;
    hypertrophy: string;
    endurance: string;
    power: string;
  };
  recommendations: string[];
}

interface ProgrammingMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const trainingPrinciples: TrainingPrinciple[] = [
  {
    id: 'progressive-overload',
    name: 'Progressive Overload',
    category: 'fundamental',
    importance: 'critical',
    definition: 'Gradually increasing training stress over time to force adaptation and continued progress',
    application: [
      'Increase weight lifted (most common and effective)',
      'Increase reps performed with same weight',
      'Increase sets per exercise or muscle group',
      'Decrease rest periods between sets',
      'Increase training frequency (sessions per week)',
      'Improve exercise form and range of motion',
      'Increase time under tension (tempo manipulation)'
    ],
    example: 'Week 1: Bench press 135lbs x 8 reps x 3 sets. Week 4: Bench press 145lbs x 8 reps x 3 sets. Week 8: Bench press 155lbs x 8 reps x 3 sets.',
    commonMistakes: [
      'Adding weight too quickly (sacrificing form)',
      'Not tracking workouts (no way to measure progression)',
      'Changing too many variables at once',
      'Never deloading (leading to injury or burnout)',
      'Expecting linear progress forever (diminishing returns are normal)'
    ],
    evidenceLevel: 'Grade A - Fundamental principle supported by all strength research',
    icon: TrendingUp,
    color: 'text-green-400'
  },
  {
    id: 'specificity',
    name: 'Specificity (SAID Principle)',
    category: 'fundamental',
    importance: 'critical',
    definition: 'Specific Adaptation to Imposed Demands - your body adapts specifically to the stress you place on it',
    application: [
      'Want to get stronger? Lift heavy weights (1-6 reps)',
      'Want bigger muscles? Use moderate weights, higher volume (8-12 reps, multiple sets)',
      'Want endurance? Train with lighter weights, high reps, short rest',
      'Want to improve at running? Run (cycling won\'t transfer as much)',
      'Train movements and rep ranges specific to your goal',
      'Sport-specific training for athletes'
    ],
    example: 'Powerlifter trains low reps (1-5) with heavy weight in squat, bench, deadlift. Bodybuilder trains moderate reps (8-12) with various exercises for muscle growth.',
    commonMistakes: [
      'Training for multiple conflicting goals simultaneously',
      'Doing sport drills instead of strength training for strength goals',
      'Training only in one rep range when multiple qualities are needed',
      'Expecting general fitness to improve sport-specific skills'
    ],
    evidenceLevel: 'Grade A - Well-established principle of exercise science',
    icon: Target,
    color: 'text-blue-400'
  },
  {
    id: 'variation',
    name: 'Variation',
    category: 'fundamental',
    importance: 'important',
    definition: 'Systematically changing training variables to prevent adaptation plateaus and reduce injury risk',
    application: [
      'Vary exercises (switch from barbell to dumbbell, different angles)',
      'Vary rep ranges (strength phases vs hypertrophy phases)',
      'Vary intensity (heavy weeks vs lighter weeks)',
      'Vary volume (accumulation vs deload)',
      'Change exercise order or splits',
      'Rotate exercises every 4-12 weeks to prevent staleness'
    ],
    example: 'Cycle 1 (4 weeks): Barbell bench, 3x8. Cycle 2 (4 weeks): Dumbbell bench, 4x10. Cycle 3 (4 weeks): Incline barbell, 5x6.',
    commonMistakes: [
      'Changing too frequently (muscle confusion myth - prevents mastery)',
      'Random variation with no plan (program hopping)',
      'Never varying (leads to overuse injuries and plateaus)',
      'Varying core compounds too much (squat, deadlift, bench need consistency)'
    ],
    evidenceLevel: 'Grade A - Variation prevents plateaus and overuse injuries',
    icon: Activity,
    color: 'text-purple-400'
  },
  {
    id: 'individualization',
    name: 'Individualization',
    category: 'fundamental',
    importance: 'important',
    definition: 'Training must be tailored to individual needs, goals, recovery capacity, and biomechanics',
    application: [
      'Adjust volume based on recovery capacity',
      'Modify exercises for injury history or mobility limitations',
      'Adjust frequency based on lifestyle and recovery',
      'Account for training age (beginners vs advanced)',
      'Consider genetics, muscle fiber type distribution',
      'Adjust nutrition and supplementation to individual needs',
      'Modify programming for age, sex, hormones'
    ],
    example: 'Athlete A recovers quickly, trains 6x/week. Athlete B has high stress job, trains 4x/week with same results.',
    commonMistakes: [
      'Copying pro bodybuilder programs as a beginner',
      'Ignoring injury history or movement limitations',
      'Not adjusting for poor recovery or high life stress',
      'Following cookie-cutter programs without modification'
    ],
    evidenceLevel: 'Grade A - Individual differences are significant in training response',
    icon: Brain,
    color: 'text-indigo-400'
  },
  {
    id: 'reversibility',
    name: 'Reversibility (Use It or Lose It)',
    category: 'fundamental',
    importance: 'important',
    definition: 'Training adaptations are reversible - gains are lost when training stops or decreases significantly',
    application: [
      'Maintain training during busy periods (reduced volume/frequency)',
      'Strength maintained easier than gained (1/3 volume maintains)',
      'Muscle mass declines after 2-3 weeks without training',
      'Cardiovascular fitness declines fastest (days to weeks)',
      'Skill and technique maintained longer than physical qualities',
      'Detraining is faster in untrained individuals',
      'Some gains (muscle memory) return faster when retraining'
    ],
    example: 'Athlete takes 4 weeks off completely: loses 10-15% strength, 5-10% muscle mass. Returns to training: regains most within 4-8 weeks.',
    commonMistakes: [
      'Taking long, unplanned breaks thinking gains are permanent',
      'Not maintaining during vacations or busy periods',
      'Completely stopping vs reducing volume during recovery',
      'Panicking about short breaks (1-2 weeks has minimal effect)'
    ],
    evidenceLevel: 'Grade A - Detraining is well-documented in research',
    icon: TrendingUp,
    color: 'text-orange-400'
  },
  {
    id: 'diminishing-returns',
    name: 'Diminishing Returns',
    category: 'advanced',
    importance: 'important',
    definition: 'Progress slows as you become more trained - beginners make rapid gains, advanced athletes grind for small improvements',
    application: [
      'Beginners: can gain strength/muscle rapidly on simple programs',
      'Intermediate: progress slows, need more sophisticated programming',
      'Advanced: tiny improvements require perfect execution and patience',
      'Expect slower progress as you advance (this is normal)',
      'Advanced athletes need higher volume, frequency, or intensity for gains',
      'Recovery becomes more critical as you advance',
      'Patience and consistency become more important than tactics'
    ],
    example: 'Beginner: gains 20lbs on bench in 3 months. Advanced lifter: gains 5lbs in a year.',
    commonMistakes: [
      'Advanced lifters expecting beginner-level progress rates',
      'Beginners using advanced programs (overcomplicating)',
      'Giving up when progress slows (normal adaptation)',
      'Constantly changing programs chasing faster gains'
    ],
    evidenceLevel: 'Grade A - Well-established in strength and conditioning science',
    icon: BarChart,
    color: 'text-yellow-400'
  },
  {
    id: 'recovery-adaptation',
    name: 'Recovery-Adaptation Cycle',
    category: 'fundamental',
    importance: 'critical',
    definition: 'Training breaks you down, recovery builds you up - adaptation happens during rest, not training',
    application: [
      'Training is the stimulus, not the adaptation itself',
      'Adequate sleep, nutrition, and rest between sessions critical',
      'Manage fatigue through deloads every 4-8 weeks',
      'Allow 48-72 hours between training same muscle groups',
      'More training only helps if you can recover from it',
      'Monitor recovery markers (HRV, sleep, soreness, performance)',
      'Adjust training volume based on recovery capacity'
    ],
    example: 'Train chest Monday, allow 48h recovery, train again Wednesday or Thursday. Not Tuesday.',
    commonMistakes: [
      'Training same muscles daily (no time to adapt)',
      'Ignoring sleep and nutrition (limiting adaptation)',
      'Never deloading (accumulating fatigue)',
      'Adding volume without considering recovery',
      'Training through persistent soreness or declining performance'
    ],
    evidenceLevel: 'Grade A - Supercompensation and recovery are foundational concepts',
    icon: Shield,
    color: 'text-teal-400'
  },
  {
    id: 'minimum-effective-dose',
    name: 'Minimum Effective Dose',
    category: 'advanced',
    importance: 'important',
    definition: 'Use the least amount of training necessary to drive adaptation - more is not always better',
    application: [
      'Start with minimum volume that drives progress',
      'Add volume only when progress stalls',
      'Beginners can progress on 3-4 sets per muscle group per week',
      'Intermediates may need 10-15 sets per muscle per week',
      'Advanced may need 15-25+ sets per muscle per week',
      'Leave room to add volume over time',
      'Doing more than needed wastes recovery capacity'
    ],
    example: 'If 3 sets of squats per week drives strength gains, don\'t do 6 sets. Save that capacity for when you plateau.',
    commonMistakes: [
      'Doing maximum volume from the start (no room to progress)',
      'Junk volume (sets that don\'t contribute to gains)',
      'Following high-volume pro programs as a beginner',
      'Not reducing volume when recovery is impaired'
    ],
    evidenceLevel: 'Grade B - Concept supported by dose-response research',
    icon: Scale,
    color: 'text-pink-400'
  }
];

const periodizationModels: PeriodizationModel[] = [
  {
    id: 'linear',
    name: 'Linear Periodization',
    structure: 'Progressive increase in intensity, decrease in volume over time',
    bestFor: ['Beginners', 'Powerlifters', 'Peaking for competition', 'Short training blocks (8-16 weeks)'],
    phases: [
      { name: 'Hypertrophy Phase', duration: '4-6 weeks', focus: 'Muscle growth', intensity: '60-70% 1RM', volume: 'High (12-15 reps, 4-5 sets)' },
      { name: 'Strength Phase', duration: '3-4 weeks', focus: 'Max strength', intensity: '75-85% 1RM', volume: 'Moderate (6-8 reps, 3-4 sets)' },
      { name: 'Power/Peak Phase', duration: '2-3 weeks', focus: 'Peak strength', intensity: '85-95% 1RM', volume: 'Low (1-5 reps, 3-5 sets)' }
    ],
    pros: [
      'Simple to understand and implement',
      'Works well for beginners',
      'Clear progression from phase to phase',
      'Effective for peaking strength'
    ],
    cons: [
      'Can be boring (same rep ranges for weeks)',
      'Only trains one quality at a time',
      'Less effective for advanced athletes',
      'Detraining of qualities not being emphasized'
    ]
  },
  {
    id: 'undulating',
    name: 'Daily Undulating Periodization (DUP)',
    structure: 'Vary intensity and volume daily or weekly within same microcycle',
    bestFor: ['Intermediate to advanced lifters', 'Year-round training', 'Those who enjoy variety', 'Hypertrophy and strength simultaneously'],
    phases: [
      { name: 'Heavy Day', duration: 'Per session', focus: 'Strength', intensity: '80-90% 1RM', volume: 'Low (3-5 reps, 4-5 sets)' },
      { name: 'Moderate Day', duration: 'Per session', focus: 'Hypertrophy', intensity: '70-80% 1RM', volume: 'Moderate (6-10 reps, 3-4 sets)' },
      { name: 'Light Day', duration: 'Per session', focus: 'Speed/Technique', intensity: '50-70% 1RM', volume: 'Moderate (8-12 reps, 3 sets)' }
    ],
    pros: [
      'Train multiple qualities simultaneously',
      'Less boring, more variety',
      'Better for advanced lifters',
      'Can adjust based on daily recovery',
      'Reduces risk of overtraining'
    ],
    cons: [
      'More complex to program',
      'Requires good recovery management',
      'Can be mentally taxing with constant variation',
      'Harder to peak for specific date'
    ]
  },
  {
    id: 'block',
    name: 'Block Periodization',
    structure: 'Focus on one training quality per block (2-4 weeks), then shift focus',
    bestFor: ['Advanced athletes', 'Multiple competitions per year', 'Sports with multiple physical qualities', 'Long-term development'],
    phases: [
      { name: 'Accumulation Block', duration: '2-4 weeks', focus: 'Volume, hypertrophy, work capacity', intensity: '60-75% 1RM', volume: 'Very high' },
      { name: 'Intensification Block', duration: '2-3 weeks', focus: 'Strength, reduce volume', intensity: '80-90% 1RM', volume: 'Moderate' },
      { name: 'Realization Block', duration: '1-2 weeks', focus: 'Peak performance, taper', intensity: '90-100% 1RM', volume: 'Low' }
    ],
    pros: [
      'Highly effective for advanced athletes',
      'Focused training adaptations per block',
      'Manages fatigue well',
      'Can peak multiple times per year'
    ],
    cons: [
      'Complex to program correctly',
      'Requires experience to execute',
      'Some detraining of un-emphasized qualities',
      'Not ideal for beginners'
    ]
  },
  {
    id: 'conjugate',
    name: 'Conjugate Method (Westside)',
    structure: 'Rotate exercises frequently, train max effort, dynamic effort, and repetition methods weekly',
    bestFor: ['Advanced powerlifters', 'Those who enjoy exercise variety', 'Breaking plateaus', 'Year-round strength development'],
    phases: [
      { name: 'Max Effort Day', duration: 'Weekly', focus: 'Max strength (1-3RM)', intensity: '90-100% 1RM', volume: 'Very low, rotate exercise weekly' },
      { name: 'Dynamic Effort Day', duration: 'Weekly', focus: 'Speed and power', intensity: '50-70% 1RM', volume: 'Moderate, explosive reps' },
      { name: 'Repetition Method', duration: 'Weekly', focus: 'Hypertrophy, accessories', intensity: '60-80% 1RM', volume: 'High (8-15 reps)' }
    ],
    pros: [
      'Constant variety prevents boredom',
      'Addresses multiple qualities weekly',
      'Effective for breaking plateaus',
      'Reduces overuse injuries'
    ],
    cons: [
      'Very complex to program',
      'Requires advanced technique on many lifts',
      'Can be overwhelming for beginners',
      'Requires specialized equipment sometimes'
    ]
  }
];

const trainingVariables: TrainingVariable[] = [
  {
    id: 'intensity',
    variable: 'Intensity (% 1RM or RPE)',
    definition: 'How heavy the weight is relative to your maximum capability',
    howToManipulate: 'Measured as % of 1 rep max (1RM) or Rate of Perceived Exertion (RPE 1-10 scale). Increase weight, or train closer to failure.',
    effects: {
      strength: 'High intensity (85-100% 1RM, RPE 9-10) maximizes strength gains',
      hypertrophy: 'Moderate to high (65-85% 1RM, RPE 7-9) effective for muscle growth',
      endurance: 'Low intensity (<65% 1RM, RPE 4-6) for muscular endurance',
      power: 'Moderate intensity (50-70% 1RM) moved explosively'
    },
    recommendations: [
      'Beginners: stay RPE 7-8, leave 2-3 reps in reserve',
      'Intermediates: occasionally push to RPE 9 (1 rep left)',
      'Advanced: strategic use of RPE 9-10 for peak sets',
      'Never train to failure on every set (excessive fatigue)'
    ]
  },
  {
    id: 'volume',
    variable: 'Volume (Sets × Reps × Weight)',
    definition: 'Total amount of work performed - most commonly measured as number of hard sets per muscle group per week',
    howToManipulate: 'Increase sets, reps, or both. Track total sets per muscle group weekly.',
    effects: {
      strength: 'Lower volume (3-8 sets per muscle per week) sufficient with high intensity',
      hypertrophy: 'Moderate to high volume (10-20+ sets per muscle per week) drives muscle growth',
      endurance: 'Very high volume with low intensity',
      power: 'Low to moderate volume (fatigue management critical)'
    },
    recommendations: [
      'Beginners: 5-10 sets per muscle per week',
      'Intermediates: 10-15 sets per muscle per week',
      'Advanced: 15-25+ sets per muscle per week',
      'Increase volume gradually (10-20% per month max)'
    ]
  },
  {
    id: 'frequency',
    variable: 'Frequency (Sessions per Week)',
    definition: 'How often you train each muscle group or movement pattern per week',
    howToManipulate: 'Increase or decrease training days per week, or train muscles more frequently within same weekly volume.',
    effects: {
      strength: 'Higher frequency (2-4x per week per lift) effective for skill practice',
      hypertrophy: 'Moderate frequency (2-3x per week per muscle) optimal for most',
      endurance: 'Can train frequently with lower intensity',
      power: 'Moderate frequency (2-3x per week) to manage CNS fatigue'
    },
    recommendations: [
      'Train each muscle group 2-3x per week for optimal growth',
      'Distribute volume across multiple sessions vs one',
      'More frequency allows lower per-session volume (better recovery)',
      'Match frequency to your recovery capacity'
    ]
  },
  {
    id: 'rest-periods',
    variable: 'Rest Periods Between Sets',
    definition: 'Time taken to recover between sets',
    howToManipulate: 'Shorten or lengthen rest periods based on goal and intensity.',
    effects: {
      strength: 'Long rest (3-5 minutes) allows full recovery for max force',
      hypertrophy: 'Moderate rest (60-120 seconds) balances volume and metabolic stress',
      endurance: 'Short rest (<60 seconds) for muscular endurance and work capacity',
      power: 'Long rest (3-5 minutes) to maintain quality of explosive reps'
    },
    recommendations: [
      'Rest longer for heavy compound lifts (3-5 min)',
      'Rest shorter for accessories and isolation (60-90 sec)',
      'Self-regulate: rest until you can complete next set with good form',
      'Shortening rest can increase training density (more work in less time)'
    ]
  },
  {
    id: 'exercise-selection',
    variable: 'Exercise Selection',
    definition: 'Which exercises you choose to train specific muscles or movements',
    howToManipulate: 'Rotate exercises, change angles, switch from barbell to dumbbell, etc.',
    effects: {
      strength: 'Focus on main lifts (squat, bench, deadlift) plus variations',
      hypertrophy: 'Variety of exercises, different angles, isolation + compounds',
      endurance: 'Compound movements, circuits, varied modalities',
      power: 'Olympic lifts, plyometrics, jump variations'
    },
    recommendations: [
      '80% of volume from proven compound exercises',
      '20% from accessories targeting weak points',
      'Rotate exercises every 4-12 weeks to prevent staleness',
      'Master movement patterns before adding variety'
    ]
  },
  {
    id: 'tempo',
    variable: 'Tempo (Time Under Tension)',
    definition: 'Speed at which you perform each phase of the lift (eccentric, pause, concentric)',
    howToManipulate: 'Control eccentric (lowering) speed, add pauses, slow concentric.',
    effects: {
      strength: 'Fast concentric (explosive), controlled eccentric. Minimal pauses.',
      hypertrophy: 'Controlled eccentric (2-4 sec), optional pause, explosive concentric',
      endurance: 'Varied tempo, often continuous tension',
      power: 'Explosive concentric, controlled eccentric, no pauses'
    },
    recommendations: [
      'Control the eccentric (2-3 seconds) for muscle growth',
      'Explode concentrically for strength and power',
      'Pauses increase difficulty and time under tension',
      'Very slow tempo limits weight used and may reduce strength gains'
    ]
  }
];

const programmingMyths: ProgrammingMyth[] = [
  {
    id: 'muscle-confusion',
    myth: 'You need to constantly change exercises to "confuse" muscles',
    truth: 'Muscles don\'t get confused - progressive overload on consistent movements drives growth',
    explanation: 'The "muscle confusion" myth suggests you must constantly change exercises to shock muscles into growth. Reality: muscles respond to increasing mechanical tension over time, not novelty. Constantly changing exercises prevents you from tracking progress and mastering movement patterns. You can\'t progressively overload if you change exercises weekly. Stick with core movements for 4-12 weeks, track progress, THEN rotate if needed. Variation has a place, but strategic, not random.',
    evidence: 'Research shows progressive overload on consistent movements drives more growth than random exercise variation. Studies comparing programs show those with consistent exercises outperform "muscle confusion" approaches.',
    icon: Dumbbell
  },
  {
    id: 'soreness-equals-growth',
    myth: 'If you are not sore, you didn\'t train hard enough',
    truth: 'Soreness (DOMS) indicates novel stimulus, not muscle growth - you can grow without soreness',
    explanation: 'Delayed Onset Muscle Soreness (DOMS) occurs when muscles face unfamiliar stress - new exercises, higher volume, or eccentric emphasis. Once adapted, you can train effectively without significant soreness. Soreness does not correlate with muscle growth. Many advanced lifters rarely get sore yet continue making gains. Chasing soreness leads to junk volume and poor recovery. Focus on progressive overload and performance, not soreness.',
    evidence: 'Studies show no correlation between muscle soreness and muscle growth. Elite bodybuilders often report minimal soreness while making continuous progress.',
    icon: Activity
  },
  {
    id: 'failure-required',
    myth: 'Every set must go to complete failure to maximize gains',
    truth: 'Training close to failure (1-3 RIR) is sufficient - going to failure every set causes excessive fatigue',
    explanation: 'Training to absolute muscular failure (cannot complete another rep) on every set generates huge fatigue that impairs recovery and subsequent set quality. Research shows training within 1-3 reps of failure (RPE 7-9) produces similar muscle growth with less fatigue. Save true failure for last set of an exercise, or use occasionally for intensity. Constantly training to failure leads to overtraining, injuries, and burnout. Most sets should be hard (RPE 7-8), some very hard (RPE 9), few to failure.',
    evidence: 'Meta-analyses show training to failure provides minimal additional benefit compared to stopping 1-3 reps short, while dramatically increasing fatigue and injury risk.',
    icon: AlertTriangle
  },
  {
    id: 'more-always-better',
    myth: 'More volume is always better - if 10 sets works, 20 must be better',
    truth: 'Volume has an optimal range - too little or too much both limit gains',
    explanation: 'Volume and gains follow an inverted U-curve. Too little volume (under-training) doesn\'t provide enough stimulus. Optimal volume drives maximum gains. Excess volume (junk volume) wastes recovery and can impair progress. Individual maximum recoverable volume (MRV) varies based on genetics, recovery, stress, nutrition. Start with minimum effective dose, add volume when progress stalls, monitor recovery markers. More is only better if you can recover from it.',
    evidence: 'Dose-response studies show gains increase with volume up to a point, then plateau or decline. Individual recovery capacity varies significantly.',
    icon: Scale
  },
  {
    id: 'beginner-advanced-programs',
    myth: 'Beginners should use advanced programs with high volume to grow faster',
    truth: 'Beginners make great gains on simple programs - complexity is for advanced lifters',
    explanation: 'Beginners respond to almost any training stimulus due to novelty and high sensitivity. Simple programs (3-4 exercises, 3-4 days per week) drive rapid progress. Advanced programs with high volume, frequency, and complexity are designed to squeeze out small gains when adaptation is harder. Using advanced programs as a beginner is like using a sledgehammer to crack an egg - unnecessary and counterproductive. Master basics first, add complexity only when progress stalls.',
    evidence: 'Research consistently shows beginners make similar or better progress on simple full-body routines compared to complex split programs.',
    icon: Brain
  },
  {
    id: 'one-perfect-program',
    myth: 'There is one perfect training program that works for everyone',
    truth: 'Effective programs share principles, but must be individualized to goals, recovery, and preferences',
    explanation: 'No single program is optimal for everyone. Effective programs all include progressive overload, appropriate volume, sufficient intensity, and adequate recovery - but the details vary based on training age, goals, recovery capacity, injury history, schedule, and preferences. A program that works for a 20-year-old college student training 2 hours daily won\'t work for a 40-year-old with a demanding job and family. Program hopping searching for the "perfect" program wastes time. Find a sound program, commit for 8-12 weeks, adjust based on results.',
    evidence: 'Individual response to training varies significantly. Research shows successful programs share core principles but differ in application based on individual factors.',
    icon: Target
  }
];

export default function TrainingPrinciples() {
  const [selectedPrinciple, setSelectedPrinciple] = useState<TrainingPrinciple | null>(null);
  const [selectedPeriodization, setSelectedPeriodization] = useState<PeriodizationModel | null>(null);
  const [selectedVariable, setSelectedVariable] = useState<TrainingVariable | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<ProgrammingMyth | null>(null);

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'critical': return 'bg-red-500';
      case 'important': return 'bg-yellow-500';
      case 'beneficial': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'fundamental': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'advanced': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'programming': return 'bg-green-500/10 text-green-700 dark:text-green-400';
      default: return '';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h1 className="text-3xl font-bold">Training Principles & Programming</h1>
          <SpeakButton 
            text="Training Principles and Programming. Master the science of program design: principles, periodization, variables, and evidence-based programming."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Master the science of program design: principles, periodization, variables, and evidence-based programming
        </p>
      </div>

      <Alert className="mb-6 border-green-500 bg-green-500/5" data-testid="alert-programming-foundation">
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Programming Foundation:</strong> All effective programs share core principles. 
          Master progressive overload, specificity, and recovery. Everything else is details.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="principles" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="principles" data-testid="tab-principles">
            Core Principles
          </TabsTrigger>
          <TabsTrigger value="periodization" data-testid="tab-periodization">
            Periodization
          </TabsTrigger>
          <TabsTrigger value="variables" data-testid="tab-variables">
            Training Variables
          </TabsTrigger>
          <TabsTrigger value="progression" data-testid="tab-progression">
            Progression Models
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="principles" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">Universal Training Principles</h3>
            <p className="text-sm text-muted-foreground">
              These principles apply to all effective training programs regardless of goal or experience level.
              Master these before worrying about advanced tactics.
            </p>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trainingPrinciples.map((principle) => {
              const Icon = principle.icon;
              return (
                <Card 
                  key={principle.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedPrinciple(principle)}
                  data-testid={`card-principle-${principle.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 ${principle.color}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{principle.name}</h3>
                        <Badge className={getImportanceColor(principle.importance)}>
                          {principle.importance}
                        </Badge>
                      </div>
                      <Badge variant="outline" className={`text-xs mb-2 ${getCategoryBadgeColor(principle.category)}`}>
                        {principle.category}
                      </Badge>
                      <p className="text-sm text-muted-foreground mb-2">{principle.definition}</p>
                      <p className="text-xs text-muted-foreground">Click for detailed application and examples</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="periodization" className="space-y-4">
          <Alert>
            <Calendar className="h-4 w-4" />
            <AlertDescription>
              Periodization is systematic planning of training variables over time. Choose a model based on experience level and goals.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {periodizationModels.map((model) => (
              <Card 
                key={model.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedPeriodization(model)}
                data-testid={`card-periodization-${model.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">{model.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{model.structure}</p>
                    <div className="mb-3">
                      <div className="text-xs font-semibold mb-1">Best For:</div>
                      <div className="flex flex-wrap gap-1">
                        {model.bestFor.map((item, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Click for detailed phase breakdown and pros/cons</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="variables" className="space-y-4">
          <Alert className="border-purple-500 bg-purple-500/5">
            <Zap className="h-4 w-4" />
            <AlertDescription>
              Manipulating training variables (intensity, volume, frequency, rest, exercise selection, tempo) drives different adaptations.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {trainingVariables.map((variable) => (
              <Card 
                key={variable.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedVariable(variable)}
                data-testid={`card-variable-${variable.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2">{variable.variable}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{variable.definition}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><strong>Strength:</strong> {variable.effects.strength.substring(0, 40)}...</div>
                      <div><strong>Hypertrophy:</strong> {variable.effects.hypertrophy.substring(0, 40)}...</div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Click for complete effects and recommendations</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progression" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <Award className="h-5 w-5" />
                Beginner Progression (0-1 Year Training)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Program Type:</strong> Full-body or upper/lower split, 3-4x per week
                </div>
                <div>
                  <strong>Progression Method:</strong> Linear progression - add weight every session or week
                </div>
                <div>
                  <strong>Volume:</strong> 3-4 exercises per session, 3-4 sets per exercise
                </div>
                <div>
                  <strong>Exercise Selection:</strong> Master compound movements (squat, bench, deadlift, row, press)
                </div>
                <div>
                  <strong>Expected Progress:</strong> Add 5-10lbs per week on lower body, 2.5-5lbs on upper body
                </div>
                <div className="pt-2">
                  <strong>Example Week:</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>Monday: Squat, Bench, Row (3x8-10)</li>
                    <li>Wednesday: Deadlift, Press, Pulldowns (3x8-10)</li>
                    <li>Friday: Squat, Bench, Row (3x8-10, slightly heavier)</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-yellow-500/5 border-yellow-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                <TrendingUp className="h-5 w-5" />
                Intermediate Progression (1-3 Years Training)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Program Type:</strong> Upper/lower, push/pull/legs, or body part splits, 4-5x per week
                </div>
                <div>
                  <strong>Progression Method:</strong> Weekly or monthly progression, periodized training blocks
                </div>
                <div>
                  <strong>Volume:</strong> 10-15 sets per muscle per week, varied rep ranges
                </div>
                <div>
                  <strong>Exercise Selection:</strong> Main lifts + variations + accessories for weak points
                </div>
                <div>
                  <strong>Expected Progress:</strong> 5-10lbs per month on main lifts, slower but steady
                </div>
                <div className="pt-2">
                  <strong>Key Differences:</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>Need deload weeks every 4-8 weeks</li>
                    <li>Periodize intensity and volume in blocks</li>
                    <li>Track and progressively overload on more exercises</li>
                    <li>Recovery and nutrition become more critical</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-red-500/5 border-red-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-red-700 dark:text-red-400">
                <Target className="h-5 w-5" />
                Advanced Progression (3+ Years Training)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Program Type:</strong> Highly individualized, specialized splits, 4-6x per week
                </div>
                <div>
                  <strong>Progression Method:</strong> Block periodization, DUP, or conjugate methods
                </div>
                <div>
                  <strong>Volume:</strong> 15-25+ sets per muscle per week, auto-regulation based on recovery
                </div>
                <div>
                  <strong>Exercise Selection:</strong> Strategic rotation, addressing specific weaknesses
                </div>
                <div>
                  <strong>Expected Progress:</strong> 2-5lbs per year on main lifts - micro-progression
                </div>
                <div className="pt-2">
                  <strong>Key Differences:</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>Meticulous recovery management (HRV, sleep tracking)</li>
                    <li>Precise nutrition and supplementation</li>
                    <li>Advanced techniques (clusters, rest-pause, drop sets)</li>
                    <li>Strategic deloads and planned overreaching</li>
                    <li>Patience and consistency more important than tactics</li>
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
              Training programming is filled with myths that waste time and limit progress. Here is what research shows.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {programmingMyths.map((myth) => {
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

      {/* Principle Detail Dialog */}
      <Dialog open={!!selectedPrinciple} onOpenChange={() => setSelectedPrinciple(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedPrinciple && <selectedPrinciple.icon className={`h-5 w-5 ${selectedPrinciple.color}`} />}
              {selectedPrinciple?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedPrinciple?.definition}
            </DialogDescription>
          </DialogHeader>

          {selectedPrinciple && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getImportanceColor(selectedPrinciple.importance)}>
                    {selectedPrinciple.importance}
                  </Badge>
                  <Badge variant="outline" className={getCategoryBadgeColor(selectedPrinciple.category)}>
                    {selectedPrinciple.category}
                  </Badge>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <div className="text-sm font-semibold mb-1">Evidence Level</div>
                  <p className="text-sm">{selectedPrinciple.evidenceLevel}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">How to Apply</h3>
                  <ul className="space-y-2">
                    {selectedPrinciple.application.map((app, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{app}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Practical Example</h3>
                  <p className="text-sm">{selectedPrinciple.example}</p>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Common Mistakes</h3>
                  <ul className="space-y-2">
                    {selectedPrinciple.commonMistakes.map((mistake, idx) => (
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

      {/* Periodization Detail Dialog */}
      <Dialog open={!!selectedPeriodization} onOpenChange={() => setSelectedPeriodization(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedPeriodization?.name}</DialogTitle>
            <DialogDescription>
              {selectedPeriodization?.structure}
            </DialogDescription>
          </DialogHeader>

          {selectedPeriodization && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">Best For</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedPeriodization.bestFor.map((item, idx) => (
                      <Badge key={idx} variant="outline">{item}</Badge>
                    ))}
                  </div>
                </Card>

                <div>
                  <h3 className="font-semibold mb-3">Training Phases</h3>
                  <div className="space-y-3">
                    {selectedPeriodization.phases.map((phase, idx) => (
                      <Card key={idx} className="p-4">
                        <h4 className="font-semibold mb-2">{phase.name}</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div><strong>Duration:</strong> {phase.duration}</div>
                          <div><strong>Focus:</strong> {phase.focus}</div>
                          <div><strong>Intensity:</strong> {phase.intensity}</div>
                          <div><strong>Volume:</strong> {phase.volume}</div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4 bg-green-500/5 border-green-500">
                    <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Pros</h3>
                    <ul className="space-y-2">
                      {selectedPeriodization.pros.map((pro, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>

                  <Card className="p-4 border-red-500 bg-red-500/5">
                    <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Cons</h3>
                    <ul className="space-y-2">
                      {selectedPeriodization.cons.map((con, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Variable Detail Dialog */}
      <Dialog open={!!selectedVariable} onOpenChange={() => setSelectedVariable(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedVariable?.variable}</DialogTitle>
            <DialogDescription>
              {selectedVariable?.definition}
            </DialogDescription>
          </DialogHeader>

          {selectedVariable && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4">
                  <h3 className="font-semibold mb-2">How to Manipulate</h3>
                  <p className="text-sm">{selectedVariable.howToManipulate}</p>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-3 text-purple-700 dark:text-purple-400">Effects on Different Goals</h3>
                  <div className="space-y-2 text-sm">
                    <div><strong>Strength:</strong> {selectedVariable.effects.strength}</div>
                    <div><strong>Hypertrophy:</strong> {selectedVariable.effects.hypertrophy}</div>
                    <div><strong>Endurance:</strong> {selectedVariable.effects.endurance}</div>
                    <div><strong>Power:</strong> {selectedVariable.effects.power}</div>
                  </div>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Recommendations</h3>
                  <ul className="space-y-2">
                    {selectedVariable.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{rec}</span>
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
