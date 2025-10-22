import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, Info, CheckCircle, XCircle, AlertTriangle,
  Timer, Target, Zap, Brain, TrendingUp, Heart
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

interface MobilityExercise {
  id: string;
  name: string;
  area: string;
  type: 'dynamic' | 'static' | 'loaded' | 'pnf';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  benefits: string[];
  protocol: string;
  cues: string[];
  commonMistakes: string[];
  progressions: string[];
  videoUrl?: string;
  icon: any;
  color: string;
}

interface FlexibilityType {
  id: string;
  type: string;
  category: 'dynamic' | 'static' | 'ballistic' | 'pnf';
  effectiveness: 'high' | 'moderate' | 'low';
  description: string;
  benefits: string[];
  bestFor: string[];
  timing: string;
  duration: string;
  frequency: string;
  risks: string[];
}

interface MobilityProtocol {
  id: string;
  protocol: string;
  goal: string;
  duration: string;
  exercises: {
    name: string;
    sets: string;
    duration: string;
  }[];
  notes: string[];
}

interface MobilityMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const mobilityExercises: MobilityExercise[] = [
  {
    id: 'hip-90-90',
    name: '90/90 Hip Stretch',
    area: 'Hips (internal/external rotation)',
    type: 'static',
    difficulty: 'beginner',
    description: 'Seated position with both legs at 90-degree angles to improve hip internal and external rotation',
    benefits: [
      'Improves hip mobility for squats and deadlifts',
      'Reduces lower back compensation',
      'Addresses common sitting-related tightness',
      'Improves hip internal rotation (often limited)',
      'Enhances squat depth and comfort'
    ],
    protocol: 'Sit with front leg at 90 degrees (external rotation), back leg at 90 degrees (internal rotation). Keep back straight, lean forward from hips. Hold 60-90 seconds each side. Switch positions.',
    cues: [
      'Keep both sit bones on ground',
      'Maintain upright torso',
      'Lean forward from hips, not spine',
      'Breathe deeply, relax into stretch',
      'Feel stretch in hip, not knee'
    ],
    commonMistakes: [
      'Forcing knee into ground (knee pain)',
      'Rounding spine instead of hinging at hip',
      'Holding breath',
      'Not relaxing into position',
      'Pushing too hard too fast'
    ],
    progressions: [
      'Start with hands behind for support',
      'Progress to upright position',
      'Advance to forward lean',
      'Add active reach forward',
      'Incorporate rotational movements'
    ],
    videoUrl: 'https://www.youtube.com/embed/5C8P0QGUZLI',
    icon: Activity,
    color: 'text-blue-400'
  },
  {
    id: 'cat-cow',
    name: 'Cat-Cow (Thoracic Mobility)',
    area: 'Thoracic spine, shoulders',
    type: 'dynamic',
    difficulty: 'beginner',
    description: 'Flowing movement between spinal flexion and extension to improve thoracic spine mobility',
    benefits: [
      'Improves thoracic extension (counters desk posture)',
      'Enhances overhead pressing mechanics',
      'Reduces shoulder impingement risk',
      'Warms up spine for training',
      'Improves breathing mechanics'
    ],
    protocol: 'Hands and knees position. Alternate between arching back (cow) and rounding spine (cat). 10-15 slow, controlled reps. Focus on thoracic spine movement.',
    cues: [
      'Initiate movement from mid-back, not lower back',
      'Keep neck neutral',
      'Move slowly and controlled',
      'Breathe in on cow, out on cat',
      'Feel movement in upper back'
    ],
    commonMistakes: [
      'Moving only at lower back',
      'Cranking neck up/down',
      'Rushing through reps',
      'Holding breath',
      'Not moving through full range'
    ],
    progressions: [
      'Basic cat-cow',
      'Add quadruped rocks',
      'Thread the needle variation',
      'Thoracic rotations on hands and knees',
      'Weighted overhead cat-cow'
    ],
    videoUrl: 'https://www.youtube.com/embed/kqnua4rHVVA',
    icon: TrendingUp,
    color: 'text-purple-400'
  },
  {
    id: 'world-greatest-stretch',
    name: 'World\'s Greatest Stretch',
    area: 'Full body (hips, thoracic, shoulders)',
    type: 'dynamic',
    difficulty: 'intermediate',
    description: 'Multi-planar dynamic stretch targeting hips, thoracic spine, and shoulders simultaneously',
    benefits: [
      'Comprehensive full-body mobility',
      'Time-efficient warm-up',
      'Improves hip flexor, hamstring, and thoracic mobility',
      'Enhances rotational capacity',
      'Prepares body for complex movements'
    ],
    protocol: 'Lunge position. Hand inside front foot. Rotate torso and reach up with opposite arm. Hold 2-3 seconds. Return and repeat. 5-8 reps each side.',
    cues: [
      'Deep lunge position',
      'Back knee hovering off ground',
      'Inside elbow reaches toward ground',
      'Rotate from thoracic spine',
      'Follow hand with eyes'
    ],
    commonMistakes: [
      'Not getting deep enough in lunge',
      'Rotating from lower back instead of thoracic',
      'Rushing through reps',
      'Poor balance (modify if needed)',
      'Not following rotation with eyes'
    ],
    progressions: [
      'Start with hand on block for support',
      'Progress to floor reach',
      'Add thoracic rotation',
      'Increase lunge depth',
      'Add hamstring stretch at end'
    ],
    videoUrl: 'https://www.youtube.com/embed/2SmVo17g40Q',
    icon: Zap,
    color: 'text-red-400'
  },
  {
    id: 'ankle-mobility',
    name: 'Ankle Dorsiflexion (Wall Test)',
    area: 'Ankle mobility',
    type: 'dynamic',
    difficulty: 'beginner',
    description: 'Improving ankle dorsiflexion range for better squat depth and mechanics',
    benefits: [
      'Improves squat depth without heel lift',
      'Reduces knee valgus (knees caving)',
      'Decreases Achilles and calf tightness',
      'Enhances athletic performance',
      'Reduces injury risk in jumping/running'
    ],
    protocol: 'Face wall, toes 4-5 inches from wall. Drive knee forward trying to touch wall without heel lifting. Hold 2 seconds, return. 10-15 reps each side. Increase distance as mobility improves.',
    cues: [
      'Keep heel flat on ground',
      'Drive knee forward and slightly in',
      'Feel stretch in calf and front of ankle',
      'Don\'t let arch collapse',
      'Breathe throughout'
    ],
    commonMistakes: [
      'Heel lifting off ground',
      'Foot arch collapsing',
      'Not driving knee far enough forward',
      'Starting too far from wall',
      'Rushing reps'
    ],
    progressions: [
      'Start closer to wall (2-3 inches)',
      'Progress to 4-5 inches',
      'Advance to 5-6 inches',
      'Add weight (dumbbell)',
      'Elevate front of foot on small plate'
    ],
    videoUrl: 'https://www.youtube.com/embed/uwLF2JJJwvM',
    icon: Activity,
    color: 'text-green-400'
  },
  {
    id: 'shoulder-dislocates',
    name: 'Shoulder Dislocates (Band/PVC)',
    area: 'Shoulders, thoracic spine',
    type: 'dynamic',
    difficulty: 'beginner',
    description: 'Pass band or PVC pipe overhead from front to back to improve shoulder mobility and thoracic extension',
    benefits: [
      'Improves overhead pressing mechanics',
      'Enhances shoulder internal/external rotation',
      'Prepares shoulders for heavy lifting',
      'Reduces shoulder impingement risk',
      'Improves thoracic extension'
    ],
    protocol: 'Hold band or PVC with wide grip. Keep arms straight, slowly pass overhead behind body. Return same path. 10-15 reps. Gradually narrow grip as mobility improves.',
    cues: [
      'Start with very wide grip',
      'Keep arms completely straight',
      'Move slowly and controlled',
      'Don\'t arch lower back excessively',
      'Feel stretch in shoulders and chest'
    ],
    commonMistakes: [
      'Bending elbows (defeats purpose)',
      'Starting with grip too narrow',
      'Moving too quickly',
      'Excessive lower back arch',
      'Forcing range beyond capability'
    ],
    progressions: [
      'Very wide grip',
      'Gradually narrow grip width',
      'Use band for accommodating resistance',
      'Add pause at back',
      'Single arm variations'
    ],
    videoUrl: 'https://www.youtube.com/embed/02HdChcpyBs',
    icon: Target,
    color: 'text-orange-400'
  },
  {
    id: 'cossack-squat',
    name: 'Cossack Squat',
    area: 'Hips, adductors, ankles',
    type: 'loaded',
    difficulty: 'intermediate',
    description: 'Lateral squat pattern improving hip and ankle mobility in frontal plane',
    benefits: [
      'Improves adductor flexibility and strength',
      'Enhances hip mobility in all planes',
      'Builds single-leg stability',
      'Addresses lateral movement deficiencies',
      'Improves squat mechanics'
    ],
    protocol: 'Wide stance. Shift weight to one side, bending knee while keeping other leg straight. Sit deep into hip. Return to center. Alternate sides. 5-10 reps each side.',
    cues: [
      'Keep heel flat on squatting side',
      'Point toes up on straight leg',
      'Sit back into hip',
      'Keep chest up',
      'Feel stretch in adductors'
    ],
    commonMistakes: [
      'Heel lifting on squatting side',
      'Rounding back',
      'Not shifting far enough laterally',
      'Bending straight leg',
      'Poor balance'
    ],
    progressions: [
      'Hold onto support for balance',
      'Bodyweight only',
      'Add goblet hold (dumbbell/kettlebell)',
      'Increase depth',
      'Add pulse at bottom'
    ],
    icon: Activity,
    color: 'text-pink-400'
  }
];

const flexibilityTypes: FlexibilityType[] = [
  {
    id: 'dynamic-stretching',
    type: 'Dynamic Stretching',
    category: 'dynamic',
    effectiveness: 'high',
    description: 'Active movements taking joints and muscles through their full range of motion repeatedly',
    benefits: [
      'Prepares body for training without reducing power',
      'Increases body temperature and blood flow',
      'Improves neuromuscular activation',
      'Enhances coordination and movement quality',
      'Does not reduce strength or power output'
    ],
    bestFor: [
      'Pre-workout warm-up',
      'Before athletic activities',
      'General mobility improvement',
      'Movement preparation',
      'Skill practice'
    ],
    timing: 'Before training or athletic activities',
    duration: '5-10 minutes, 10-15 reps per movement',
    frequency: 'Daily, before every training session',
    risks: [
      'Minimal risk when done correctly',
      'Can cause injury if too aggressive',
      'Not ideal for extreme flexibility goals'
    ]
  },
  {
    id: 'static-stretching',
    type: 'Static Stretching',
    category: 'static',
    effectiveness: 'high',
    description: 'Holding a stretch position for extended period (30-60 seconds) to increase flexibility',
    benefits: [
      'Improves flexibility and range of motion long-term',
      'Reduces muscle tension',
      'Promotes relaxation',
      'Useful for addressing specific tight areas',
      'Can improve posture over time'
    ],
    bestFor: [
      'Post-workout flexibility work',
      'Dedicated mobility sessions',
      'Evening relaxation routines',
      'Addressing chronic tightness',
      'Improving specific ROM limitations'
    ],
    timing: 'After training when muscles are warm, or separate session',
    duration: '30-60 seconds per stretch, 2-4 sets',
    frequency: '3-7 days per week for best results',
    risks: [
      'Reduces power output if done before training',
      'Can cause injury if done cold',
      'Over-stretching can create joint instability',
      'Not ideal immediately pre-workout'
    ]
  },
  {
    id: 'pnf-stretching',
    type: 'PNF Stretching (Proprioceptive Neuromuscular Facilitation)',
    category: 'pnf',
    effectiveness: 'high',
    description: 'Contract-relax technique: stretch, contract muscle, relax deeper into stretch',
    benefits: [
      'Most effective for increasing ROM quickly',
      'Overcomes stretch reflex',
      'Produces immediate flexibility gains',
      'Addresses stubborn tight areas',
      'Research-backed effectiveness'
    ],
    bestFor: [
      'Dedicated mobility work',
      'Addressing severe limitations',
      'Rehabilitation settings',
      'Breaking through flexibility plateaus',
      'Athletes needing specific ROM'
    ],
    timing: 'After training or dedicated session, muscles must be warm',
    duration: '6-10 seconds contract, 30 seconds stretch, 3-5 sets',
    frequency: '2-3 times per week (intense technique)',
    risks: [
      'Can cause injury if muscles not warmed up',
      'Requires understanding of technique',
      'Can cause excessive soreness',
      'Partner needed for some variations'
    ]
  },
  {
    id: 'loaded-mobility',
    type: 'Loaded Mobility (Strength through ROM)',
    category: 'dynamic',
    effectiveness: 'high',
    description: 'Using resistance (bodyweight, weights) through full range of motion to build strength and mobility',
    benefits: [
      'Builds strength at end range (prevents injury)',
      'Creates stable, usable flexibility',
      'Most functional for athletic performance',
      'Combines flexibility and strength work',
      'Reduces need for separate stretching'
    ],
    bestFor: [
      'Athletes and lifters',
      'Building functional mobility',
      'Those short on time',
      'Preventing injuries',
      'Improving movement quality'
    ],
    timing: 'During warm-up or as main training',
    duration: 'Movement-dependent (8-12 reps, 2-3 sets typical)',
    frequency: 'Daily to several times per week',
    risks: [
      'Requires good baseline mobility',
      'Can cause injury if loading too aggressively',
      'Need proper technique'
    ]
  }
];

const mobilityProtocols: MobilityProtocol[] = [
  {
    id: 'daily-maintenance',
    protocol: 'Daily Maintenance (10 minutes)',
    goal: 'Maintain mobility, counter sitting, prepare for day',
    duration: '10 minutes',
    exercises: [
      { name: 'Cat-Cow', sets: '1', duration: '15 reps' },
      { name: '90/90 Hip Stretch', sets: '1 per side', duration: '60 sec each' },
      { name: 'World\'s Greatest Stretch', sets: '1', duration: '5 reps per side' },
      { name: 'Shoulder Dislocates', sets: '1', duration: '15 reps' },
      { name: 'Ankle Mobility', sets: '1 per side', duration: '10 reps each' }
    ],
    notes: [
      'Can be done morning or evening',
      'Focus on quality over speed',
      'Breathe deeply throughout',
      'No warm-up needed for gentle work'
    ]
  },
  {
    id: 'pre-workout',
    protocol: 'Pre-Workout Dynamic Warm-Up (8 minutes)',
    goal: 'Prepare body for training, activate muscles, reduce injury risk',
    duration: '8 minutes',
    exercises: [
      { name: 'Cat-Cow', sets: '1', duration: '10 reps' },
      { name: 'World\'s Greatest Stretch', sets: '1', duration: '6 reps per side' },
      { name: 'Leg Swings (front/back, side)', sets: '1', duration: '10 each direction' },
      { name: 'Arm Circles', sets: '1', duration: '10 forward, 10 back' },
      { name: 'Bodyweight Squats', sets: '1', duration: '10 reps' },
      { name: 'Specific lift warm-up sets', sets: '2-3', duration: 'Progressive loading' }
    ],
    notes: [
      'Always before training',
      'Specific to workout (add more hip work before squats, etc.)',
      'Increase intensity gradually',
      'Should feel ready, not fatigued'
    ]
  },
  {
    id: 'flexibility-session',
    protocol: 'Dedicated Flexibility Session (30 minutes)',
    goal: 'Improve flexibility and ROM significantly',
    duration: '30 minutes',
    exercises: [
      { name: 'Light cardio warm-up', sets: '1', duration: '5 minutes' },
      { name: 'Hip 90/90 (static hold + active reach)', sets: '3 per side', duration: '90 sec each' },
      { name: 'Hamstring PNF stretch', sets: '3 per side', duration: '6 sec contract, 30 sec stretch' },
      { name: 'Thoracic extension over foam roller', sets: '3', duration: '60 seconds' },
      { name: 'Shoulder PNF stretch', sets: '3 per side', duration: '6 sec contract, 30 sec stretch' },
      { name: 'Cossack squats (loaded)', sets: '3', duration: '8 reps per side' },
      { name: 'Deep breathing in stretches', sets: 'Throughout', duration: 'Continuous' }
    ],
    notes: [
      'Done 2-3x per week separate from training',
      'Must be warmed up first',
      'Focus on breathing and relaxation',
      'Stretch should be mild discomfort, never pain'
    ]
  },
  {
    id: 'lower-body-focus',
    protocol: 'Lower Body Mobility (Before Squat/Deadlift Day)',
    goal: 'Prepare hips, ankles, and lower body for heavy lifts',
    duration: '12 minutes',
    exercises: [
      { name: 'Cat-Cow', sets: '1', duration: '10 reps' },
      { name: '90/90 Hip Stretch', sets: '2 per side', duration: '60 sec each' },
      { name: 'Ankle Dorsiflexion Wall Test', sets: '2 per side', duration: '12 reps each' },
      { name: 'Cossack Squats (bodyweight)', sets: '2', duration: '8 reps per side' },
      { name: 'Goblet Squat Hold', sets: '2', duration: '30 seconds' },
      { name: 'Hip Airplanes', sets: '2 per side', duration: '6 reps each' }
    ],
    notes: [
      'Critical before heavy lower body days',
      'Can add specific lift warm-up after',
      'Pay attention to any restrictions',
      'Modify lifts if mobility limited'
    ]
  }
];

const mobilityMyths: MobilityMyth[] = [
  {
    id: 'stretch-before-workout',
    myth: 'You should always static stretch before working out',
    truth: 'Static stretching before training reduces power output - use dynamic stretching instead',
    explanation: 'Static stretching (holding stretches 30+ seconds) before training temporarily reduces muscle force production by 5-10% and power output even more. This impairs performance on strength exercises and explosive movements. The mechanism involves neural inhibition and reduced muscle stiffness (which is actually helpful for force production). Dynamic stretching, conversely, increases temperature, blood flow, and neural drive without reducing power. Save static stretching for after training or separate sessions.',
    evidence: 'Meta-analyses show static stretching before exercise reduces strength by 5.5%, power by 2-3%, and sprint performance. Dynamic stretching shows no such impairment and may enhance performance.',
    icon: AlertTriangle
  },
  {
    id: 'flexibility-genetic',
    myth: 'Flexibility is genetic - if you are not naturally flexible, you cannot improve much',
    truth: 'Anyone can improve flexibility significantly with consistent training, regardless of starting point',
    explanation: 'While genetics influence baseline flexibility (muscle fiber type, bone structure, ligament laxity), consistent stretching produces substantial gains in everyone. Studies show 6-8 weeks of regular stretching increases ROM by 10-30% in most individuals. The limiting factor is usually stretch tolerance (nervous system) not physical tissue length. Your nervous system adapts to allow more range as it learns the position is safe. Consistency and progressive overload apply to flexibility just like strength.',
    evidence: 'Research shows inflexible individuals can reach average or above-average flexibility with 6-12 months of consistent stretching. Gains are dose-dependent on frequency and duration.',
    icon: TrendingUp
  },
  {
    id: 'more-flexibility-better',
    myth: 'More flexibility is always better - everyone should aim for extreme range of motion',
    truth: 'Excessive flexibility without strength can increase injury risk - balance is key',
    explanation: 'Flexibility exists on a spectrum. Too little ROM limits movement quality and increases injury risk. However, excessive flexibility (hypermobility) without corresponding strength creates joint instability and also increases injury risk. Gymnasts and dancers need extreme ROM for their sports, but most people need "sufficient" ROM: enough to perform their activities with good technique. The goal is not maximum flexibility but optimal flexibility for your activities, combined with strength throughout that range.',
    evidence: 'Studies show hypermobile individuals have higher injury rates in certain sports. Joint stability requires both mobility AND strength. "Controlled mobility" is more functional than "passive flexibility."',
    icon: Target
  },
  {
    id: 'stretching-prevents-soreness',
    myth: 'Stretching after working out prevents muscle soreness (DOMS)',
    truth: 'Post-workout stretching has minimal effect on DOMS - active recovery is more effective',
    explanation: 'Despite being common practice, research shows static stretching after exercise has minimal to no effect on DOMS (delayed onset muscle soreness). DOMS is caused by micro-tears in muscle fibers and inflammation - stretching doesn\'t address this mechanism. What does help: light active recovery (walking, cycling), adequate protein, sleep, and time. Stretching post-workout is still useful for flexibility development when muscles are warm, but don\'t expect it to reduce next-day soreness significantly.',
    evidence: 'Meta-analyses show post-exercise stretching reduces muscle soreness by only 1 point on a 100-point scale - not statistically or practically significant.',
    icon: Heart
  },
  {
    id: 'yoga-only-flexibility',
    myth: 'You need yoga or dedicated flexibility sessions to improve mobility',
    truth: 'Strength training through full ROM builds mobility effectively without separate stretching',
    explanation: 'While yoga and dedicated stretching sessions work great, they are not the only way to build mobility. Strength training through full range of motion (full depth squats, Romanian deadlifts, overhead press, etc.) builds both flexibility and strength at end ranges. This "loaded mobility" is highly effective and time-efficient. Many successful athletes maintain excellent mobility from lifting alone. That said, adding dedicated mobility work 2-3x weekly enhances results for most people. The key: train movements through full available ROM with good technique.',
    evidence: 'Studies show resistance training through full ROM increases flexibility similar to static stretching, while also building strength. Combination of both produces best results.',
    icon: Activity
  },
  {
    id: 'hold-breath-stretch',
    myth: 'Hold your breath during stretches to push deeper',
    truth: 'Deep breathing during stretches enhances relaxation and allows greater ROM',
    explanation: 'Holding your breath activates the sympathetic nervous system (stress response), increasing muscle tension and limiting how deep you can stretch. Deep, relaxed breathing activates the parasympathetic nervous system (rest and digest), promoting muscle relaxation and allowing you to safely go deeper into stretches. Proper breathing: inhale to prepare, exhale as you move deeper into stretch. Some advanced techniques use breath-holding strategically, but for most people, relaxed breathing is superior.',
    evidence: 'Research shows breathing techniques reduce muscle tension and improve flexibility training outcomes. Relaxation is key to overcoming stretch reflex.',
    icon: Brain
  }
];

export default function MobilityFlexibility() {
  const [selectedExercise, setSelectedExercise] = useState<MobilityExercise | null>(null);
  const [selectedType, setSelectedType] = useState<FlexibilityType | null>(null);
  const [selectedProtocol, setSelectedProtocol] = useState<MobilityProtocol | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<MobilityMyth | null>(null);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500';
      case 'intermediate': return 'bg-yellow-500';
      case 'advanced': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getEffectivenessColor = (effectiveness: string) => {
    switch (effectiveness) {
      case 'high': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'low': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h1 className="text-3xl font-bold">Mobility & Flexibility Training</h1>
          <SpeakButton 
            text="Mobility and Flexibility Training. Master movement quality through evidence-based mobility and flexibility protocols."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Master movement quality through evidence-based mobility and flexibility protocols
        </p>
      </div>

      <Alert className="mb-6 border-blue-500 bg-blue-500/5" data-testid="alert-mobility-importance">
        <Activity className="h-4 w-4" />
        <AlertDescription>
          <strong>Mobility Matters:</strong> Adequate mobility allows you to perform exercises with proper form, 
          reducing injury risk and maximizing performance. Movement quality is foundational.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="exercises" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="exercises" data-testid="tab-exercises">
            Key Exercises
          </TabsTrigger>
          <TabsTrigger value="types" data-testid="tab-types">
            Flexibility Types
          </TabsTrigger>
          <TabsTrigger value="protocols" data-testid="tab-protocols">
            Protocols
          </TabsTrigger>
          <TabsTrigger value="assessment" data-testid="tab-assessment">
            Self-Assessment
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="exercises" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">Essential Mobility Exercises</h3>
            <p className="text-sm text-muted-foreground">
              These foundational movements address the most common mobility limitations in athletes and lifters.
            </p>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {mobilityExercises.map((exercise) => {
              const Icon = exercise.icon;
              return (
                <Card 
                  key={exercise.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedExercise(exercise)}
                  data-testid={`card-exercise-${exercise.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 ${exercise.color}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{exercise.name}</h3>
                        <Badge className={getDifficultyColor(exercise.difficulty)}>
                          {exercise.difficulty}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mb-2">
                        <strong>Area:</strong> {exercise.area}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{exercise.description}</p>
                      <p className="text-xs text-muted-foreground">Click for protocol, cues, and progressions</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="types" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Different stretching methods serve different purposes. Choose based on timing, goals, and individual needs.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {flexibilityTypes.map((type) => (
              <Card 
                key={type.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedType(type)}
                data-testid={`card-type-${type.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{type.type}</h3>
                      <Badge className={getEffectivenessColor(type.effectiveness)}>
                        {type.effectiveness} effectiveness
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{type.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                      <div><strong>Timing:</strong> {type.timing}</div>
                      <div><strong>Duration:</strong> {type.duration}</div>
                    </div>
                    <p className="text-xs text-muted-foreground">Click for benefits and best use cases</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="protocols" className="space-y-4">
          <Alert className="border-green-500 bg-green-500/5">
            <Timer className="h-4 w-4" />
            <AlertDescription>
              Use these ready-made protocols based on your goals and available time. Consistency is more important than perfection.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {mobilityProtocols.map((protocol) => (
              <Card 
                key={protocol.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedProtocol(protocol)}
                data-testid={`card-protocol-${protocol.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">{protocol.protocol}</h3>
                      <Badge variant="outline">{protocol.duration}</Badge>
                    </div>
                    <div className="text-sm mb-3">
                      <strong>Goal:</strong> {protocol.goal}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {protocol.exercises.length} exercises - Click for full breakdown
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="assessment" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6 bg-blue-500/5 border-blue-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <Activity className="h-5 w-5" />
                Ankle Mobility Test
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Test:</strong> Stand facing wall. Place toes 4-5 inches from wall. Try to touch knee to wall without heel lifting.
                </div>
                <div>
                  <strong>Pass:</strong> Knee touches wall easily with heel flat.
                </div>
                <div>
                  <strong>Fail:</strong> Heel lifts before knee reaches wall, or can only do it at 2-3 inches.
                </div>
                <div>
                  <strong>Why It Matters:</strong> Poor ankle mobility limits squat depth, causes knee valgus, and forces compensation.
                </div>
                <div>
                  <strong>Fix:</strong> Daily ankle dorsiflexion drills, calf stretching, foam rolling.
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-purple-500/5 border-purple-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <Target className="h-5 w-5" />
                Hip Flexor Length Test (Modified Thomas Test)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Test:</strong> Lie on edge of bench/bed. Pull one knee to chest. Other leg hangs off edge.
                </div>
                <div>
                  <strong>Pass:</strong> Hanging thigh is parallel to ground or lower, knee bent 90 degrees.
                </div>
                <div>
                  <strong>Fail:</strong> Thigh lifts up (hip flexor tightness), knee extends (quad/rectus femoris tightness).
                </div>
                <div>
                  <strong>Why It Matters:</strong> Tight hip flexors cause anterior pelvic tilt, lower back pain, and limit hip extension.
                </div>
                <div>
                  <strong>Fix:</strong> Hip flexor stretches, couch stretch, deadlifts, glute strengthening.
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <TrendingUp className="h-5 w-5" />
                Shoulder Mobility Test (Overhead Reach)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Test:</strong> Stand against wall, back flat. Raise arms overhead trying to touch wall with hands.
                </div>
                <div>
                  <strong>Pass:</strong> Arms reach wall overhead with back still flat against wall.
                </div>
                <div>
                  <strong>Fail:</strong> Arms can't reach wall, or back arches excessively to get arms up.
                </div>
                <div>
                  <strong>Why It Matters:</strong> Poor overhead mobility causes shoulder impingement, limits pressing performance, and forces lower back compensation.
                </div>
                <div>
                  <strong>Fix:</strong> Shoulder dislocates, thoracic mobility work, lat stretching, scapular strengthening.
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-yellow-500/5 border-yellow-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                <Zap className="h-5 w-5" />
                Thoracic Rotation Test
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Test:</strong> Sit with legs straddling bench (fixes pelvis). Arms crossed on chest. Rotate torso maximally to each side.
                </div>
                <div>
                  <strong>Pass:</strong> Can rotate 45+ degrees each direction.
                </div>
                <div>
                  <strong>Fail:</strong> Less than 30 degrees rotation, or significant asymmetry between sides.
                </div>
                <div>
                  <strong>Why It Matters:</strong> Poor thoracic rotation limits overhead press, causes shoulder issues, and forces lumbar spine rotation.
                </div>
                <div>
                  <strong>Fix:</strong> Thoracic rotations, open book stretch, foam rolling thoracic spine, cat-cow variations.
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-red-500/5 border-red-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-red-700 dark:text-red-400">
                <Heart className="h-5 w-5" />
                Deep Squat Assessment
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <strong>Test:</strong> Bodyweight squat as deep as possible, heels flat, arms overhead.
                </div>
                <div>
                  <strong>Pass:</strong> Thighs below parallel, heels flat, upright torso, knees tracking over toes, arms overhead.
                </div>
                <div>
                  <strong>Fail:</strong> Heels lift, excessive forward lean, knees cave in, can't reach parallel, or arms can't stay overhead.
                </div>
                <div>
                  <strong>Why It Matters:</strong> Fundamental movement pattern. Limitations here affect all lower body training.
                </div>
                <div>
                  <strong>Fix:</strong> Address specific limitations - ankle mobility, hip mobility, thoracic extension, or motor control.
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Mobility and flexibility training is full of outdated advice. Here is what current research shows.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {mobilityMyths.map((myth) => {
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

      {/* Exercise Detail Dialog */}
      <Dialog open={!!selectedExercise} onOpenChange={() => setSelectedExercise(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedExercise && <selectedExercise.icon className={`h-5 w-5 ${selectedExercise.color}`} />}
              {selectedExercise?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedExercise?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedExercise && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                {selectedExercise.videoUrl && (
                  <Card className="p-4 bg-primary/5 border-primary">
                    <h3 className="font-semibold mb-3 text-primary flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      Video Demonstration
                    </h3>
                    <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                      <iframe
                        className="absolute top-0 left-0 w-full h-full rounded-md"
                        src={selectedExercise.videoUrl}
                        title={`${selectedExercise.name} demonstration`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </Card>
                )}
                
                <div className="flex items-center gap-4">
                  <Badge className={getDifficultyColor(selectedExercise.difficulty)}>
                    {selectedExercise.difficulty}
                  </Badge>
                  <div className="text-sm"><strong>Area:</strong> {selectedExercise.area}</div>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">Protocol</h3>
                  <p className="text-sm">{selectedExercise.protocol}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedExercise.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Coaching Cues</h3>
                  <ul className="space-y-2">
                    {selectedExercise.cues.map((cue, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary mt-0.5" />
                        <span>{cue}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Common Mistakes</h3>
                  <ul className="space-y-2">
                    {selectedExercise.commonMistakes.map((mistake, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{mistake}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-3 text-purple-700 dark:text-purple-400">Progressions</h3>
                  <ul className="space-y-2">
                    {selectedExercise.progressions.map((progression, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <TrendingUp className="h-4 w-4 text-purple-500 mt-0.5" />
                        <span>{progression}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Flexibility Type Detail Dialog */}
      <Dialog open={!!selectedType} onOpenChange={() => setSelectedType(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedType?.type}</DialogTitle>
            <DialogDescription>
              {selectedType?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedType && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getEffectivenessColor(selectedType.effectiveness)}>
                    {selectedType.effectiveness} effectiveness
                  </Badge>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><strong>Timing:</strong> {selectedType.timing}</div>
                    <div><strong>Duration:</strong> {selectedType.duration}</div>
                    <div><strong>Frequency:</strong> {selectedType.frequency}</div>
                  </div>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedType.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Best For</h3>
                  <ul className="space-y-2">
                    {selectedType.bestFor.map((item, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Risks & Considerations</h3>
                  <ul className="space-y-2">
                    {selectedType.risks.map((risk, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Protocol Detail Dialog */}
      <Dialog open={!!selectedProtocol} onOpenChange={() => setSelectedProtocol(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedProtocol?.protocol}</DialogTitle>
            <DialogDescription>
              {selectedProtocol?.goal}
            </DialogDescription>
          </DialogHeader>

          {selectedProtocol && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <div className="text-sm"><strong>Total Duration:</strong> {selectedProtocol.duration}</div>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Exercise Sequence</h3>
                  <div className="space-y-3">
                    {selectedProtocol.exercises.map((exercise, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                        <div className="flex-1">
                          <div className="font-medium text-sm">{idx + 1}. {exercise.name}</div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {exercise.sets} × {exercise.duration}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Notes & Tips</h3>
                  <ul className="space-y-2">
                    {selectedProtocol.notes.map((note, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Info className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{note}</span>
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
