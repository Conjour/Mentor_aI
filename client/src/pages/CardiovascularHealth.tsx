import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, Info, CheckCircle, Activity, TrendingUp,
  Timer, Zap, Target, Brain, AlertTriangle, Scale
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

interface CardioType {
  id: string;
  name: string;
  type: 'steady-state' | 'interval' | 'circuit' | 'sport';
  intensity: 'low' | 'moderate' | 'high' | 'variable';
  description: string;
  benefits: string[];
  bestFor: string[];
  protocol: string;
  frequency: string;
  duration: string;
  hrZone: string;
  pros: string[];
  cons: string[];
  icon: any;
  color: string;
}

interface HealthMarker {
  id: string;
  marker: string;
  category: 'critical' | 'important' | 'beneficial';
  whatIsIt: string;
  whyItMatters: string;
  optimalRange: string;
  howToImprove: string[];
  howToTest: string;
}

interface TrainingZone {
  id: string;
  zone: string;
  intensity: string;
  hrPercent: string;
  perceivedEffort: string;
  benefits: string[];
  duration: string;
  frequency: string;
  example: string;
}

interface CardioMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const cardioTypes: CardioType[] = [
  {
    id: 'liss',
    name: 'LISS (Low Intensity Steady State)',
    type: 'steady-state',
    intensity: 'low',
    description: 'Sustained low-intensity cardio at conversational pace for extended periods',
    benefits: [
      'Improves aerobic base and fat oxidation',
      'Minimal interference with strength training',
      'Easy recovery, low stress on body',
      'Improves cardiovascular endurance',
      'Promotes active recovery',
      'Low injury risk'
    ],
    bestFor: [
      'Building aerobic base',
      'Fat loss without muscle loss',
      'Active recovery days',
      'Beginners starting cardio',
      'Those training for endurance events',
      'Maintaining health without high stress'
    ],
    protocol: 'Maintain conversation-pace intensity. Should be able to talk in full sentences. Heart rate 50-65% max. Activities: walking, easy cycling, light jogging, swimming.',
    frequency: '3-7 days per week',
    duration: '30-60 minutes',
    hrZone: '50-65% max HR (Zone 2)',
    pros: [
      'Sustainable long-term',
      'Minimal fatigue or interference with lifting',
      'Can do frequently',
      'Easy on joints'
    ],
    cons: [
      'Time-consuming for significant calorie burn',
      'Less time-efficient than HIIT',
      'May be boring for some',
      'Limited strength/power benefits'
    ],
    icon: Activity,
    color: 'text-green-400'
  },
  {
    id: 'miss',
    name: 'MISS (Moderate Intensity Steady State)',
    type: 'steady-state',
    intensity: 'moderate',
    description: 'Sustained moderate-intensity cardio where you can talk in short sentences',
    benefits: [
      'Improves VO2 max and aerobic capacity',
      'Good calorie burn',
      'Improves cardiovascular fitness',
      'Still manageable recovery demands',
      'Versatile for many goals'
    ],
    bestFor: [
      'Improving cardiovascular fitness',
      'Moderate calorie expenditure',
      'Building work capacity',
      'Sport-specific conditioning',
      'General health maintenance'
    ],
    protocol: 'Breathing harder but can speak short sentences. Heart rate 65-75% max. Activities: jogging, moderate cycling, rowing, swimming at moderate pace.',
    frequency: '2-5 days per week',
    duration: '20-45 minutes',
    hrZone: '65-75% max HR (Zone 3)',
    pros: [
      'Good balance of intensity and recovery',
      'Effective for fitness improvements',
      'Time-efficient compared to LISS',
      'Versatile activities'
    ],
    cons: [
      'More fatiguing than LISS',
      'May interfere with leg training if overdone',
      'Not as efficient as HIIT for time',
      'Can be "junk middle" if not programmed well'
    ],
    icon: TrendingUp,
    color: 'text-blue-400'
  },
  {
    id: 'hiit',
    name: 'HIIT (High Intensity Interval Training)',
    type: 'interval',
    intensity: 'high',
    description: 'Alternating short bursts of maximum effort with recovery periods',
    benefits: [
      'Time-efficient calorie and fat burn',
      'Improves VO2 max significantly',
      'EPOC (afterburn effect) for hours post-workout',
      'Improves anaerobic capacity',
      'Preserves muscle mass during fat loss',
      'Improves insulin sensitivity'
    ],
    bestFor: [
      'Time-efficient fat loss',
      'Improving VO2 max and anaerobic capacity',
      'Athletes needing high-intensity conditioning',
      'Those who enjoy intense, short workouts',
      'Breaking through fitness plateaus'
    ],
    protocol: 'Work intervals: 20-90 seconds at 85-95% max HR. Rest intervals: 1:1 to 1:3 work:rest ratio. Total: 10-30 minutes including warm-up/cool-down.',
    frequency: '2-3 days per week maximum',
    duration: '10-30 minutes total (including rest)',
    hrZone: '85-95% max HR during work intervals',
    pros: [
      'Very time-efficient',
      'Excellent for fat loss and fitness',
      'Improves multiple energy systems',
      'Metabolic benefits persist hours post-workout'
    ],
    cons: [
      'Very demanding on recovery',
      'Can interfere with strength training',
      'High injury risk if done incorrectly',
      'Not suitable for beginners',
      'Easy to overtrain'
    ],
    icon: Zap,
    color: 'text-red-400'
  },
  {
    id: 'liss-intervals',
    name: 'Tempo/Threshold Training',
    type: 'interval',
    intensity: 'moderate',
    description: 'Sustained effort at lactate threshold - the edge of comfortable discomfort',
    benefits: [
      'Improves lactate threshold significantly',
      'Enhances endurance at higher intensities',
      'Improves race pace for endurance athletes',
      'Good for VO2 max improvements',
      'Mental toughness training'
    ],
    bestFor: [
      'Endurance athletes (runners, cyclists, rowers)',
      'Improving race pace',
      'Those training for specific events',
      'Improving work capacity at higher intensities'
    ],
    protocol: 'Sustain 75-85% max HR for 20-40 minutes. Perceived effort: "comfortably hard" - can speak 3-5 words at a time. Also can do intervals: 3-5x 8-10 min at threshold with 2-3 min easy.',
    frequency: '1-2 days per week',
    duration: '20-60 minutes',
    hrZone: '75-85% max HR (Zone 4)',
    pros: [
      'Highly effective for endurance performance',
      'Improves lactate clearance',
      'Mental toughness builder',
      'Sport-specific for endurance events'
    ],
    cons: [
      'Quite demanding on recovery',
      'Can interfere with leg training',
      'Requires experience to execute properly',
      'Uncomfortable intensity level'
    ],
    icon: Target,
    color: 'text-purple-400'
  },
  {
    id: 'circuit',
    name: 'Circuit Training / Metabolic Conditioning',
    type: 'circuit',
    intensity: 'variable',
    description: 'Combining strength exercises with minimal rest to elevate heart rate',
    benefits: [
      'Time-efficient strength and cardio combo',
      'Improves work capacity',
      'Burns significant calories',
      'Maintains muscle while burning fat',
      'Functional fitness improvements'
    ],
    bestFor: [
      'Time-efficient workouts',
      'Improving work capacity and conditioning',
      'Those who dislike traditional cardio',
      'Functional fitness goals',
      'Fat loss while maintaining strength'
    ],
    protocol: '5-10 exercises performed back-to-back with minimal rest. 30-60 seconds per exercise. Rest 1-2 minutes between rounds. 3-5 rounds total.',
    frequency: '2-4 days per week',
    duration: '20-40 minutes',
    hrZone: 'Variable 70-85% max HR',
    pros: [
      'Time-efficient',
      'Combines strength and cardio',
      'Versatile and creative',
      'Can be done anywhere'
    ],
    cons: [
      'May compromise pure strength gains',
      'Can lead to poor exercise form when fatigued',
      'Difficult to track progressive overload',
      'Easy to overtrain'
    ],
    icon: Activity,
    color: 'text-orange-400'
  },
  {
    id: 'sport',
    name: 'Sport-Specific Cardio',
    type: 'sport',
    intensity: 'variable',
    description: 'Cardiovascular conditioning through actual sport participation',
    benefits: [
      'Enjoyable and sustainable',
      'Skill development alongside fitness',
      'Social interaction',
      'Variable intensity naturally',
      'Functional movement patterns'
    ],
    bestFor: [
      'Those who find traditional cardio boring',
      'Athletes in specific sports',
      'Social exercisers',
      'Those seeking enjoyment over optimization'
    ],
    protocol: 'Participate in sports: basketball, soccer, tennis, martial arts, swimming, rock climbing, etc. Intensity and duration vary by sport.',
    frequency: '2-5 days per week',
    duration: '30-90 minutes',
    hrZone: 'Variable based on sport',
    pros: [
      'Most enjoyable form of cardio for many',
      'Develops skills and coordination',
      'Social benefits',
      'Natural variety'
    ],
    cons: [
      'Hard to control intensity and volume',
      'Injury risk from competition',
      'Schedule dependent',
      'May not target specific fitness goals'
    ],
    icon: Heart,
    color: 'text-pink-400'
  }
];

const healthMarkers: HealthMarker[] = [
  {
    id: 'resting-hr',
    marker: 'Resting Heart Rate (RHR)',
    category: 'important',
    whatIsIt: 'Your heart rate when at complete rest, typically measured first thing in the morning before getting out of bed',
    whyItMatters: 'Lower RHR indicates better cardiovascular efficiency and fitness. Elite endurance athletes often have RHR 40-50 bpm. Elevated RHR can indicate overtraining, illness, or poor recovery.',
    optimalRange: 'Excellent: 50-60 bpm. Good: 60-70 bpm. Average: 70-80 bpm. Poor: 80+ bpm. (Lower is generally better for healthy adults)',
    howToImprove: [
      'Regular aerobic exercise (especially LISS and MISS)',
      'Improve sleep quality and duration',
      'Reduce stress and manage recovery',
      'Lose excess body fat',
      'Avoid excessive alcohol and stimulants',
      'Stay hydrated'
    ],
    howToTest: 'Measure pulse for 60 seconds first thing in morning before getting out of bed. Use fitness tracker or smartwatch for continuous monitoring.'
  },
  {
    id: 'vo2-max',
    marker: 'VO2 Max',
    category: 'critical',
    whatIsIt: 'Maximum amount of oxygen your body can utilize during intense exercise. Measured in ml/kg/min. Best single predictor of cardiovascular fitness and all-cause mortality.',
    whyItMatters: 'Higher VO2 max = better cardiovascular health and longevity. Every 1 MET (3.5 ml/kg/min) increase reduces mortality risk by 12-15%. Strong predictor of healthspan and lifespan.',
    optimalRange: 'Men - Elite: 60+ | Excellent: 50-60 | Good: 42-50 | Average: 35-42 | Poor: <35. Women - Elite: 56+ | Excellent: 46-56 | Good: 38-46 | Average: 31-38 | Poor: <31.',
    howToImprove: [
      'HIIT training 2-3x per week',
      'Tempo/threshold training 1-2x per week',
      'Long slow distance to build aerobic base',
      'Strength training (improves muscular efficiency)',
      'Maintain healthy body composition',
      'Consistent training over time (years, not weeks)'
    ],
    howToTest: 'Lab test on treadmill or bike (gold standard). Fitness tracker estimates (less accurate but useful for trends). Fitness tests: Cooper test, beep test.'
  },
  {
    id: 'hrv',
    marker: 'Heart Rate Variability (HRV)',
    category: 'important',
    whatIsIt: 'Variation in time between heartbeats. Higher variability indicates better autonomic nervous system function and recovery capacity.',
    whyItMatters: 'HRV reflects your body\'s stress and recovery status. High HRV = good recovery, ready for hard training. Low HRV = stressed, need recovery. Helps optimize training intensity daily.',
    optimalRange: 'Highly individual. Track your baseline (30-day average). Optimal: +10-20% above baseline. Good: Within 10% of baseline. Low: -10%+ below baseline.',
    howToImprove: [
      'Prioritize sleep quality and quantity',
      'Manage life stress effectively',
      'Avoid overtraining',
      'Regular meditation or breathwork',
      'Moderate alcohol consumption',
      'Consistent exercise routine (not too much or too little)'
    ],
    howToTest: 'Smartphone apps (HRV4Training, Elite HRV) with chest strap or camera. Fitness trackers with HRV (Whoop, Oura, Garmin). Measure same time daily, ideally morning.'
  },
  {
    id: 'blood-pressure',
    marker: 'Blood Pressure',
    category: 'critical',
    whatIsIt: 'Force of blood against artery walls. Measured as systolic/diastolic (e.g., 120/80 mmHg).',
    whyItMatters: 'High blood pressure (hypertension) is silent killer - damages heart, brain, kidneys. Major risk factor for heart disease, stroke, kidney disease. Often symptomless until damage done.',
    optimalRange: 'Optimal: <120/80. Elevated: 120-129/<80. Stage 1 Hypertension: 130-139 or 80-89. Stage 2: 140+ or 90+. Crisis: 180+ or 120+.',
    howToImprove: [
      'Regular aerobic exercise (especially LISS)',
      'Lose excess weight',
      'Reduce sodium intake (<2300mg/day)',
      'Increase potassium intake (vegetables, fruits)',
      'Limit alcohol consumption',
      'Manage stress effectively',
      'Adequate sleep (7-9 hours)',
      'Quit smoking'
    ],
    howToTest: 'Home blood pressure monitor (validated device). Measure at same time daily, seated, relaxed. Medical checkups annually minimum.'
  },
  {
    id: 'cholesterol',
    marker: 'Cholesterol Panel (LDL, HDL, Triglycerides)',
    category: 'critical',
    whatIsIt: 'Lipids in blood. LDL ("bad" cholesterol), HDL ("good" cholesterol), Triglycerides (fat in blood). Key markers of cardiovascular disease risk.',
    whyItMatters: 'High LDL and triglycerides, low HDL increase risk of atherosclerosis, heart attack, stroke. Managing lipids is critical for heart health.',
    optimalRange: 'LDL: <100 (optimal), 100-129 (near optimal). HDL: >60 (protective), 40-60 (acceptable). Triglycerides: <150 (normal), 150-199 (borderline high). Total cholesterol: <200.',
    howToImprove: [
      'Regular exercise (both cardio and strength)',
      'Reduce saturated and trans fats',
      'Increase soluble fiber (oats, beans, fruits)',
      'Eat fatty fish (omega-3s)',
      'Maintain healthy weight',
      'Limit refined carbs and sugar',
      'Consider statins if high-risk (consult doctor)'
    ],
    howToTest: 'Blood test (lipid panel). Fasting 9-12 hours before test. Annual screening recommended, more frequent if abnormal.'
  },
  {
    id: 'recovery-time',
    marker: 'Heart Rate Recovery (HRR)',
    category: 'beneficial',
    whatIsIt: 'How quickly your heart rate drops after exercise stops. Measure: HR drop in first 60-120 seconds after stopping intense exercise.',
    whyItMatters: 'Faster recovery indicates better cardiovascular fitness and autonomic function. Slow recovery (<12 bpm drop in first minute) predicts higher mortality risk.',
    optimalRange: 'Excellent: 25+ bpm drop in 1 minute. Good: 15-25 bpm. Fair: 12-15 bpm. Poor: <12 bpm (associated with higher mortality risk).',
    howToImprove: [
      'Regular cardiovascular training',
      'HIIT training (improves parasympathetic activation)',
      'Adequate recovery between sessions',
      'Stress management',
      'Good sleep quality',
      'Avoid overtraining'
    ],
    howToTest: 'After intense cardio session, stop completely. Measure heart rate immediately, then again after 60 and 120 seconds. Track over time.'
  }
];

const trainingZones: TrainingZone[] = [
  {
    id: 'zone-1',
    zone: 'Zone 1 - Recovery',
    intensity: 'Very Light',
    hrPercent: '50-60% max HR',
    perceivedEffort: 'Very easy, can sing',
    benefits: [
      'Active recovery',
      'Promotes blood flow and healing',
      'Fat metabolism',
      'Foundation for aerobic base'
    ],
    duration: '30-90 minutes',
    frequency: 'Daily if desired',
    example: 'Easy walking, very light cycling, gentle swimming'
  },
  {
    id: 'zone-2',
    zone: 'Zone 2 - Aerobic Base',
    intensity: 'Light',
    hrPercent: '60-70% max HR',
    perceivedEffort: 'Easy, conversational pace',
    benefits: [
      'Builds aerobic base',
      'Improves fat oxidation',
      'Increases mitochondrial density',
      'Minimal stress, high benefit'
    ],
    duration: '45-120 minutes',
    frequency: '3-6 days per week',
    example: 'Easy jogging, conversational cycling, relaxed swimming'
  },
  {
    id: 'zone-3',
    zone: 'Zone 3 - Tempo',
    intensity: 'Moderate',
    hrPercent: '70-80% max HR',
    perceivedEffort: 'Moderate effort, short sentences',
    benefits: [
      'Improves aerobic capacity',
      'Moderate calorie burn',
      'Builds work capacity',
      'Versatile training zone'
    ],
    duration: '20-60 minutes',
    frequency: '2-4 days per week',
    example: 'Moderate jogging, steady cycling, continuous rowing'
  },
  {
    id: 'zone-4',
    zone: 'Zone 4 - Threshold',
    intensity: 'Hard',
    hrPercent: '80-90% max HR',
    perceivedEffort: 'Hard effort, few words only',
    benefits: [
      'Improves lactate threshold',
      'Increases VO2 max',
      'Improves race pace',
      'Mental toughness'
    ],
    duration: '10-40 minutes (continuous or intervals)',
    frequency: '1-2 days per week',
    example: 'Tempo runs, threshold intervals, time trials'
  },
  {
    id: 'zone-5',
    zone: 'Zone 5 - VO2 Max / Anaerobic',
    intensity: 'Very Hard to Maximum',
    hrPercent: '90-100% max HR',
    perceivedEffort: 'Very hard to all-out, cannot speak',
    benefits: [
      'Maximizes VO2 max improvements',
      'Improves anaerobic capacity',
      'EPOC and metabolic benefits',
      'Time-efficient'
    ],
    duration: '30 seconds to 5 minutes (intervals)',
    frequency: '1-2 days per week maximum',
    example: 'HIIT sprints, hill repeats, all-out intervals'
  }
];

const cardioMyths: CardioMyth[] = [
  {
    id: 'cardio-kills-gains',
    myth: 'Cardio kills muscle gains and should be avoided when building muscle',
    truth: 'Moderate cardio improves recovery and doesn\'t harm muscle growth - excessive cardio can interfere',
    explanation: 'Low to moderate cardio (LISS, MISS) actually enhances recovery by improving blood flow, nutrient delivery, and cardiovascular efficiency. The "interference effect" only becomes significant with high volumes (60+ min daily) or high intensities (HIIT multiple times weekly). Smart cardio programming: 2-3x weekly LISS 20-40 min, separate from leg training, improves overall training capacity without hampering gains. The real problem is excessive cardio creating a recovery deficit or calorie deficit too large to support muscle growth.',
    evidence: 'Research shows concurrent training (cardio + strength) produces similar muscle gains to strength-only when cardio is moderate (2-3x weekly, 20-40 min). Only very high cardio volumes (6+ hours weekly) or doing cardio immediately before leg training shows interference.',
    icon: Heart
  },
  {
    id: 'fat-burn-zone',
    myth: 'You must train in the "fat burning zone" (low intensity) to burn fat',
    truth: 'Total calorie burn matters more than fuel source - higher intensities burn more total fat',
    explanation: 'While it\'s true that lower intensity uses a higher percentage of fat for fuel, higher intensities burn more total calories and therefore more total fat. Example: Zone 2 = 60% fat, 200 cal/30 min = 120 fat calories. HIIT = 40% fat, 400 cal/30 min = 160 fat calories. Plus, HIIT creates EPOC (afterburn) for hours. Fat loss is determined by total caloric deficit over time, not exercise fuel source. Best approach: Mix LISS for sustainability and HIIT for efficiency.',
    evidence: 'Studies consistently show high-intensity training produces equal or greater fat loss than low-intensity despite using less fat during exercise, due to higher total calorie burn and EPOC.',
    icon: TrendingUp
  },
  {
    id: 'fasted-cardio',
    myth: 'Fasted cardio burns more fat and is superior for fat loss',
    truth: 'Fasted cardio burns more fat during exercise, but total daily fat loss is the same',
    explanation: 'Fasted cardio does use more fat for fuel during the session (due to low insulin, depleted glycogen). However, the body compensates by using less fat later in the day. Total 24-hour fat oxidation is the same. Fasted cardio may impair performance, making you burn fewer total calories. It can be useful if it fits your schedule or you perform better, but it\'s not superior for fat loss. Fed cardio often allows higher intensity and better performance.',
    evidence: 'Meta-analyses show no difference in fat loss between fasted and fed cardio when total calories and protein are equated. Performance is often better in fed state.',
    icon: Activity
  },
  {
    id: 'more-cardio-better',
    myth: 'More cardio is always better - do cardio every day for optimal health',
    truth: 'Diminishing returns and potential harm beyond 200-300 minutes weekly',
    explanation: 'Cardiovascular exercise follows a dose-response curve with diminishing returns. Health benefits peak around 150-300 minutes of moderate cardio per week. Beyond that, benefits plateau and risks increase: overuse injuries, overtraining, interference with strength gains, elevated cortisol. Excessive cardio (90+ min daily, every day) can increase oxidative stress, suppress immune function, and harm heart health paradoxically (increased arterial calcification in extreme cases). Optimal: 150-300 min/week moderate cardio, or 75-150 min/week vigorous.',
    evidence: 'Studies show mortality benefits plateau around 300 min/week moderate cardio. Ultra-endurance athletes show higher rates of atrial fibrillation and arterial calcification. More is not always better.',
    icon: AlertTriangle
  },
  {
    id: 'running-bad-knees',
    myth: 'Running is bad for your knees and causes arthritis',
    truth: 'Running actually protects joints and reduces arthritis risk when done properly',
    explanation: 'Contrary to popular belief, research shows recreational runners have LOWER rates of knee arthritis than sedentary people. Running strengthens cartilage, bones, and connective tissues when progressive overload is applied properly. The caveat: excessive running volume (70+ miles weekly), poor biomechanics, or running through pain increases injury risk. Recreational running (20-40 miles weekly) with proper form, recovery, and progression is joint-protective. Sedentary lifestyle and obesity are far worse for joint health.',
    evidence: 'Large studies show recreational runners have 3.5% arthritis rate vs 10.2% in sedentary individuals. Running appears protective at moderate doses.',
    icon: Activity
  },
  {
    id: 'steady-state-only',
    myth: 'Steady-state cardio is outdated - everyone should do HIIT',
    truth: 'Both have value - optimal approach includes both based on goals and recovery',
    explanation: 'HIIT became trendy due to time efficiency and research showing comparable benefits. However, steady-state cardio (LISS, MISS) has unique advantages: builds aerobic base, improves fat oxidation, minimal recovery cost, can be done frequently, excellent for active recovery. HIIT is time-efficient but very demanding on recovery and can interfere with strength training. Best approach: 80/20 rule - 80% steady-state, 20% high-intensity for most people. Endurance athletes need more steady-state. Those focused on strength need less total cardio volume with emphasis on LISS.',
    evidence: 'Research shows both HIIT and steady-state produce cardiovascular benefits. Combination approaches outperform either alone for most outcomes.',
    icon: Heart
  }
];

export default function CardiovascularHealth() {
  const [selectedCardioType, setSelectedCardioType] = useState<CardioType | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<HealthMarker | null>(null);
  const [selectedZone, setSelectedZone] = useState<TrainingZone | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<CardioMyth | null>(null);

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'low': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'high': return 'bg-red-500';
      case 'variable': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'critical': return 'bg-red-500';
      case 'important': return 'bg-yellow-500';
      case 'beneficial': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h1 className="text-3xl font-bold">Cardiovascular Health & Training</h1>
          <SpeakButton 
            text="Cardiovascular Health and Training. Master cardio training, understand heart health markers, and optimize your cardiovascular fitness."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Master cardio training, understand heart health markers, and optimize your cardiovascular fitness
        </p>
      </div>

      <Alert className="mb-6 border-red-500 bg-red-500/5" data-testid="alert-cardio-importance">
        <Heart className="h-4 w-4" />
        <AlertDescription>
          <strong>Cardiovascular Fitness Matters:</strong> VO2 max is the single best predictor of all-cause mortality. 
          Every 1 MET increase reduces death risk by 12-15%. Cardio training is longevity medicine.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="cardio-types" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="cardio-types" data-testid="tab-cardio-types">
            Cardio Types
          </TabsTrigger>
          <TabsTrigger value="health-markers" data-testid="tab-health-markers">
            Health Markers
          </TabsTrigger>
          <TabsTrigger value="training-zones" data-testid="tab-training-zones">
            Training Zones
          </TabsTrigger>
          <TabsTrigger value="programming" data-testid="tab-programming">
            Programming
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cardio-types" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">Types of Cardiovascular Training</h3>
            <p className="text-sm text-muted-foreground">
              Different cardio modalities serve different purposes. Choose based on your goals, schedule, and recovery capacity.
            </p>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {cardioTypes.map((cardio) => {
              const Icon = cardio.icon;
              return (
                <Card 
                  key={cardio.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedCardioType(cardio)}
                  data-testid={`card-cardio-${cardio.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 ${cardio.color}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{cardio.name}</h3>
                        <Badge className={getIntensityColor(cardio.intensity)}>
                          {cardio.intensity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{cardio.description}</p>
                      <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                        <div><strong>Frequency:</strong> {cardio.frequency}</div>
                        <div><strong>Duration:</strong> {cardio.duration}</div>
                      </div>
                      <p className="text-xs text-muted-foreground">Click for detailed protocol and pros/cons</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="health-markers" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Track these markers to assess and improve your cardiovascular health. Regular monitoring allows early intervention.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {healthMarkers.map((marker) => (
              <Card 
                key={marker.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedMarker(marker)}
                data-testid={`card-marker-${marker.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{marker.marker}</h3>
                      <Badge className={getCategoryColor(marker.category)}>
                        {marker.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{marker.whatIsIt}</p>
                    <div className="text-xs mb-2">
                      <strong>Optimal Range:</strong> {marker.optimalRange.substring(0, 80)}...
                    </div>
                    <p className="text-xs text-muted-foreground">Click for why it matters and how to improve</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="training-zones" className="space-y-4">
          <Alert className="border-purple-500 bg-purple-500/5">
            <Timer className="h-4 w-4" />
            <AlertDescription>
              Training in different heart rate zones produces different adaptations. Use zone-based training to optimize your cardio.
            </AlertDescription>
          </Alert>

          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-2">Calculate Your Zones</h3>
            <p className="text-sm mb-2">Max HR = 220 - age (rough estimate) or 208 - (0.7 × age) (more accurate)</p>
            <p className="text-xs text-muted-foreground">Example: 30-year-old → Max HR = 190 → Zone 2 = 114-133 bpm</p>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {trainingZones.map((zone) => (
              <Card 
                key={zone.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedZone(zone)}
                data-testid={`card-zone-${zone.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2">{zone.zone}</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                      <div><strong>Intensity:</strong> {zone.intensity}</div>
                      <div><strong>HR:</strong> {zone.hrPercent}</div>
                    </div>
                    <div className="text-sm mb-2">
                      <strong>Feel:</strong> {zone.perceivedEffort}
                    </div>
                    <p className="text-xs text-muted-foreground">Click for benefits and programming guidelines</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="programming" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <Heart className="h-5 w-5" />
                General Health & Longevity (Minimum Effective Dose)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Goal:</strong> Reduce disease risk, improve longevity, maintain basic fitness
                </div>
                <div>
                  <strong>Weekly Target:</strong> 150 min moderate OR 75 min vigorous cardio
                </div>
                <div>
                  <strong>Sample Week:</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>3-5x LISS: 30-40 min walking, cycling, swimming (Zone 2)</li>
                    <li>OR 2-3x MISS: 25-30 min jogging, moderate cycling (Zone 3)</li>
                    <li>Optional: 1x recreational sport for enjoyment</li>
                  </ul>
                </div>
                <div className="pt-2">
                  <strong>Key Point:</strong> Consistency over intensity. Make it sustainable long-term.
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-blue-500/5 border-blue-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <TrendingUp className="h-5 w-5" />
                Fat Loss While Preserving Muscle
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Goal:</strong> Maximize calorie burn, preserve muscle mass, manage fatigue
                </div>
                <div>
                  <strong>Weekly Target:</strong> 200-300 min total cardio (mix of intensities)
                </div>
                <div>
                  <strong>Sample Week:</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>3-4x LISS: 30-45 min post-workout or separate days (easy recovery)</li>
                    <li>1-2x HIIT: 15-20 min (calorie-efficient, preserves muscle)</li>
                    <li>Optional: 10-15 min post-lifting on upper body days</li>
                  </ul>
                </div>
                <div className="pt-2">
                  <strong>Key Points:</strong> Prioritize LISS (low interference). HIIT sparingly. Keep strength training intensity high. Adequate protein.
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-purple-500/5 border-purple-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <Zap className="h-5 w-5" />
                Performance & VO2 Max Improvement
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Goal:</strong> Maximize VO2 max, improve race performance, build elite conditioning
                </div>
                <div>
                  <strong>Weekly Target:</strong> 4-6 cardio sessions across multiple zones
                </div>
                <div>
                  <strong>Sample Week:</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>2-3x Zone 2 (LISS): 45-90 min easy aerobic base</li>
                    <li>1x Zone 4 (Threshold): 20-40 min tempo or intervals</li>
                    <li>1x Zone 5 (HIIT): 4-8x 2-4 min hard with equal rest</li>
                    <li>1x Long slow distance: 60-120 min Zone 2</li>
                  </ul>
                </div>
                <div className="pt-2">
                  <strong>Key Point:</strong> 80/20 rule - 80% easy (Zone 2), 20% hard (Zone 4-5). Avoid junk middle (Zone 3).
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-yellow-500/5 border-yellow-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                <Scale className="h-5 w-5" />
                Strength Athletes (Minimal Interference)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Goal:</strong> Maintain cardiovascular health without compromising strength gains
                </div>
                <div>
                  <strong>Weekly Target:</strong> 60-150 min LISS, minimal HIIT
                </div>
                <div>
                  <strong>Sample Week:</strong>
                  <ul className="mt-2 space-y-1 ml-4">
                    <li>2-3x LISS: 20-30 min walking, cycling, rowing (Zone 2)</li>
                    <li>Optional: 10 min post-upper body lifting</li>
                    <li>Avoid: HIIT before/after leg days, long runs</li>
                    <li>Timing: Separate from leg training by 6+ hours if possible</li>
                  </ul>
                </div>
                <div className="pt-2">
                  <strong>Key Point:</strong> Minimum effective dose for health. Prioritize recovery for strength training.
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Cardiovascular training is surrounded by myths and outdated beliefs. Here is what modern research shows.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {cardioMyths.map((myth) => {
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

      {/* Cardio Type Detail Dialog */}
      <Dialog open={!!selectedCardioType} onOpenChange={() => setSelectedCardioType(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedCardioType && <selectedCardioType.icon className={`h-5 w-5 ${selectedCardioType.color}`} />}
              {selectedCardioType?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedCardioType?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedCardioType && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getIntensityColor(selectedCardioType.intensity)}>
                    {selectedCardioType.intensity} intensity
                  </Badge>
                </div>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Protocol</h3>
                  <p className="text-sm mb-2">{selectedCardioType.protocol}</p>
                  <div className="grid grid-cols-3 gap-2 text-sm mt-3">
                    <div><strong>Frequency:</strong> {selectedCardioType.frequency}</div>
                    <div><strong>Duration:</strong> {selectedCardioType.duration}</div>
                    <div><strong>HR Zone:</strong> {selectedCardioType.hrZone}</div>
                  </div>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedCardioType.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">Best For</h3>
                  <ul className="space-y-2">
                    {selectedCardioType.bestFor.map((item, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4 bg-green-500/5 border-green-500">
                    <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Pros</h3>
                    <ul className="space-y-2">
                      {selectedCardioType.pros.map((pro, idx) => (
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
                      {selectedCardioType.cons.map((con, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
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

      {/* Health Marker Detail Dialog */}
      <Dialog open={!!selectedMarker} onOpenChange={() => setSelectedMarker(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedMarker?.marker}</DialogTitle>
            <DialogDescription>
              {selectedMarker?.whatIsIt}
            </DialogDescription>
          </DialogHeader>

          {selectedMarker && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getCategoryColor(selectedMarker.category)}>
                    {selectedMarker.category}
                  </Badge>
                </div>

                <Card className="p-4 bg-red-500/5 border-red-500">
                  <h3 className="font-semibold mb-2 text-red-700 dark:text-red-400">Why It Matters</h3>
                  <p className="text-sm">{selectedMarker.whyItMatters}</p>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">Optimal Range</h3>
                  <p className="text-sm">{selectedMarker.optimalRange}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">How to Improve</h3>
                  <ul className="space-y-2">
                    {selectedMarker.howToImprove.map((tip, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">How to Test</h3>
                  <p className="text-sm">{selectedMarker.howToTest}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Training Zone Detail Dialog */}
      <Dialog open={!!selectedZone} onOpenChange={() => setSelectedZone(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedZone?.zone}</DialogTitle>
            <DialogDescription>
              {selectedZone?.intensity} intensity
            </DialogDescription>
          </DialogHeader>

          {selectedZone && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><strong>Heart Rate:</strong> {selectedZone.hrPercent}</div>
                    <div><strong>Feel:</strong> {selectedZone.perceivedEffort}</div>
                    <div><strong>Duration:</strong> {selectedZone.duration}</div>
                    <div><strong>Frequency:</strong> {selectedZone.frequency}</div>
                  </div>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedZone.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Example Activities</h3>
                  <p className="text-sm">{selectedZone.example}</p>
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
