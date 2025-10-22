import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, Info, CheckCircle, XCircle, AlertTriangle,
  Activity, Heart, Dumbbell, Timer, Brain, Zap,
  TrendingUp, Target, Scale, Flame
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

interface Injury {
  id: string;
  name: string;
  location: string;
  severity: 'common' | 'moderate' | 'serious';
  causes: string[];
  symptoms: string[];
  prevention: string[];
  treatment: string;
  recoveryTime: string;
  whenToSeePro: string[];
  icon: any;
  color: string;
}

interface PreventionStrategy {
  id: string;
  strategy: string;
  category: 'movement' | 'programming' | 'recovery' | 'equipment';
  importance: 'critical' | 'important' | 'beneficial';
  description: string;
  implementation: string[];
  benefits: string[];
  commonMistakes: string[];
}

interface RecoveryProtocol {
  id: string;
  protocol: string;
  phase: 'acute' | 'subacute' | 'chronic';
  timeline: string;
  goals: string[];
  activities: string[];
  avoid: string[];
  progressionCriteria: string[];
}

interface InjuryMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const commonInjuries: Injury[] = [
  {
    id: 'lower-back-pain',
    name: 'Lower Back Pain / Strain',
    location: 'Lumbar spine, erector spinae',
    severity: 'common',
    causes: [
      'Poor deadlift or squat form (rounding back)',
      'Weak core musculature',
      'Excessive flexion under load',
      'Poor hip mobility (compensating with back)',
      'Sudden increases in volume or intensity',
      'Chronic sitting with poor posture'
    ],
    symptoms: [
      'Sharp or dull pain in lower back',
      'Stiffness, especially in morning',
      'Pain with bending, twisting, or lifting',
      'Muscle spasms',
      'Pain radiating to buttocks or legs (if nerve involved)'
    ],
    prevention: [
      'Master hip hinge pattern before heavy loading',
      'Strengthen core (planks, dead bugs, bird dogs)',
      'Maintain neutral spine during lifts',
      'Build gradually - don\'t jump volume/intensity',
      'Warm up properly, include hip mobility work',
      'Use lifting belt for max effort sets if needed'
    ],
    treatment: 'Acute (1-3 days): Relative rest, ice if swelling, light movement. Subacute (3-14 days): Gradually resume activity, focus on pain-free movement. Core strengthening, mobility work. Chronic (2+ weeks): Progressive loading, address root causes.',
    recoveryTime: '1-6 weeks depending on severity. Most cases resolve in 2-4 weeks with proper management.',
    whenToSeePro: [
      'Severe pain that doesn\'t improve after 3-5 days',
      'Numbness or tingling down legs',
      'Loss of bladder/bowel control (emergency)',
      'Pain after trauma (fall, accident)',
      'Progressive weakness in legs'
    ],
    icon: Shield,
    color: 'text-red-400'
  },
  {
    id: 'shoulder-impingement',
    name: 'Shoulder Impingement',
    location: 'Rotator cuff, subacromial space',
    severity: 'common',
    causes: [
      'Excessive overhead pressing without scapular control',
      'Poor shoulder mobility and stability',
      'Internal rotation and forward shoulder posture',
      'Bench press with elbows flared excessively',
      'High volume overhead work without proper preparation',
      'Weak rotator cuff and scapular stabilizers'
    ],
    symptoms: [
      'Pain on top or front of shoulder',
      'Pain with overhead movements',
      'Pain lying on affected shoulder',
      'Weakness with arm elevation',
      'Clicking or catching sensation',
      'Pain arc (pain between 60-120 degrees of elevation)'
    ],
    prevention: [
      'Strengthen rotator cuff (external rotations, face pulls)',
      'Strengthen scapular stabilizers (rows, Y-T-W raises)',
      'Improve thoracic spine mobility',
      'Control descent on pressing movements',
      'Don\'t flare elbows excessively on bench press',
      'Include pulling exercises 1:1 or 2:1 ratio to pressing'
    ],
    treatment: 'Reduce or modify overhead activities. Focus on pain-free range. Strengthen rotator cuff and scapular muscles. Improve posture and thoracic mobility. Gradually reintroduce overhead work.',
    recoveryTime: '4-12 weeks with consistent rehab. Can become chronic if ignored.',
    whenToSeePro: [
      'Pain persists beyond 6 weeks',
      'Significant weakness or loss of motion',
      'Night pain interfering with sleep',
      'Sudden severe pain after injury',
      'Not improving with modified activity'
    ],
    icon: Dumbbell,
    color: 'text-orange-400'
  },
  {
    id: 'knee-tendinopathy',
    name: 'Patellar/Quad Tendinopathy',
    location: 'Patellar tendon or quadriceps tendon',
    severity: 'moderate',
    causes: [
      'Rapid increases in jumping or squatting volume',
      'High-frequency squatting without adequate recovery',
      'Poor squat mechanics (knee valgus, forward lean)',
      'Weak quadriceps or imbalanced leg strength',
      'Limited ankle or hip mobility',
      'Hard surfaces, poor footwear'
    ],
    symptoms: [
      'Pain at front of knee, just below kneecap',
      'Pain with squats, jumps, stairs',
      'Morning stiffness',
      'Pain after sitting (theater sign)',
      'Tenderness on tendon palpation',
      'Warm-up reduces pain temporarily'
    ],
    prevention: [
      'Progressive overload - don\'t spike volume',
      'Include eccentric quad exercises (slow negatives)',
      'Strengthen glutes to reduce knee valgus',
      'Improve ankle and hip mobility',
      'Deload every 4-6 weeks',
      'Use good footwear with cushioning for jumping'
    ],
    treatment: 'Continue training with modified load. Eccentric loading (slow squats, Spanish squats). Gradual progressive overload. Address mobility limitations. Ice after training if inflamed.',
    recoveryTime: '6-12 weeks minimum. Tendons heal slowly. Requires patience and progressive loading.',
    whenToSeePro: [
      'Pain worsening despite rest',
      'Severe pain limiting daily activities',
      'Swelling or visible deformity',
      'Sudden sharp pain (possible rupture)',
      'Not improving after 8-12 weeks of rehab'
    ],
    icon: Activity,
    color: 'text-blue-400'
  },
  {
    id: 'tennis-elbow',
    name: 'Lateral Epicondylitis (Tennis Elbow)',
    location: 'Common extensor tendon at elbow',
    severity: 'moderate',
    causes: [
      'High volume pulling exercises',
      'Poor grip strength relative to training demands',
      'Excessive bicep curl volume',
      'Sudden increase in pulling or gripping',
      'Poor form on deadlifts (over-gripping)',
      'Repetitive gripping in daily life + training'
    ],
    symptoms: [
      'Pain on outside of elbow',
      'Weak grip strength',
      'Pain with gripping or twisting motions',
      'Pain when lifting or carrying',
      'Tenderness on lateral epicondyle',
      'Pain with wrist extension against resistance'
    ],
    prevention: [
      'Build grip strength gradually',
      'Use straps for heavy deadlifts to reduce grip demand',
      'Avoid over-gripping (don\'t death-grip the bar)',
      'Strengthen wrist extensors and flexors',
      'Warm up forearms before pulling exercises',
      'Manage total grip volume per week'
    ],
    treatment: 'Reduce gripping activities. Eccentric wrist extensions. Use straps temporarily. Massage/foam roll forearms. Gradual return to pulling. Consider elbow sleeve for support.',
    recoveryTime: '6-12 weeks with proper management. Can become chronic if ignored.',
    whenToSeePro: [
      'Severe pain limiting daily activities',
      'No improvement after 6-8 weeks',
      'Numbness or tingling in hand',
      'Visible swelling or deformity',
      'Pain with minimal gripping'
    ],
    icon: Flame,
    color: 'text-yellow-400'
  },
  {
    id: 'hamstring-strain',
    name: 'Hamstring Strain',
    location: 'Hamstring muscles (biceps femoris, semitendinosus, semimembranosus)',
    severity: 'common',
    causes: [
      'Sprinting without proper warm-up',
      'Sudden acceleration or change of direction',
      'Insufficient eccentric hamstring strength',
      'Poor flexibility or previous injury',
      'Quad-dominant athletes with weak hamstrings',
      'Fatigue at end of workout'
    ],
    symptoms: [
      'Sudden sharp pain in back of thigh',
      'Pop or tearing sensation',
      'Bruising (if grade 2-3 strain)',
      'Weakness or difficulty walking',
      'Pain with knee flexion or hip extension',
      'Stiffness and swelling'
    ],
    prevention: [
      'Nordic hamstring curls (eccentric strength)',
      'Single-leg Romanian deadlifts',
      'Proper warm-up before sprinting',
      'Gradual progression in sprint training',
      'Address quad-hamstring imbalances',
      'Don\'t sprint when fatigued'
    ],
    treatment: 'Acute (1-3 days): RICE (rest, ice, compression, elevation). Subacute (3-14 days): Gentle stretching, isometric exercises. Chronic (2+ weeks): Progressive eccentric loading, return to sport protocol.',
    recoveryTime: 'Grade 1: 2-3 weeks. Grade 2: 4-8 weeks. Grade 3: 3+ months. High recurrence rate if rushed.',
    whenToSeePro: [
      'Unable to walk without significant pain',
      'Large bruising or swelling',
      'Suspected complete tear (grade 3)',
      'No improvement after 2 weeks',
      'Recurrent strains'
    ],
    icon: Zap,
    color: 'text-purple-400'
  }
];

const preventionStrategies: PreventionStrategy[] = [
  {
    id: 'proper-technique',
    strategy: 'Master Movement Patterns',
    category: 'movement',
    importance: 'critical',
    description: 'Learning and maintaining proper exercise technique is the foundation of injury prevention',
    implementation: [
      'Practice movements with light weight until mastered',
      'Record yourself to check form',
      'Get coaching or feedback on technique',
      'Never sacrifice form for weight or reps',
      'Re-establish technique after breaks from training',
      'Focus on controlled eccentrics (lowering phase)'
    ],
    benefits: [
      'Reduces acute injury risk by 50-70%',
      'Distributes stress evenly across muscles and joints',
      'Allows progressive overload without compensation',
      'Builds better movement patterns long-term',
      'Improves training efficiency'
    ],
    commonMistakes: [
      'Ego lifting - using too much weight',
      'Never getting form checked by experienced lifter',
      'Form breaks down when fatigued (stop set earlier)',
      'Copying pro bodybuilders without understanding biomechanics'
    ]
  },
  {
    id: 'progressive-overload',
    strategy: 'Gradual Progressive Overload',
    category: 'programming',
    importance: 'critical',
    description: 'Systematic, gradual increases in training stress allow adaptation without overwhelming tissues',
    implementation: [
      'Increase weight by 2.5-5% when you hit rep targets',
      'Add 1-2 reps before adding weight',
      'Increase volume by max 10-20% per month',
      'Track workouts to ensure progression is planned',
      'Use deload weeks every 4-8 weeks',
      'Don\'t increase weight, volume, and frequency simultaneously'
    ],
    benefits: [
      'Allows tendons/ligaments time to adapt',
      'Reduces overuse injury risk significantly',
      'Sustainable long-term progress',
      'Manages fatigue accumulation'
    ],
    commonMistakes: [
      'Jumping 10-20lbs on lifts weekly',
      'Doubling volume when motivated',
      'Never deloading',
      'Not tracking workouts (random progression)'
    ]
  },
  {
    id: 'warmup',
    strategy: 'Comprehensive Warm-Up',
    category: 'movement',
    importance: 'important',
    description: 'Proper warm-up prepares tissues for training demands and reduces acute injury risk',
    implementation: [
      '5-10 min general warm-up (light cardio, dynamic stretching)',
      'Specific warm-up: light sets of your first exercise',
      'Include mobility work for limited joints',
      'Practice movement patterns before heavy sets',
      'Ramp up weight gradually (50% -> 70% -> 85% -> working weight)',
      'More warm-up needed when cold or early morning'
    ],
    benefits: [
      'Increases muscle temperature and blood flow',
      'Improves range of motion temporarily',
      'Activates nervous system for better performance',
      'Identifies limitations or pain before heavy loading'
    ],
    commonMistakes: [
      'Skipping warm-up entirely',
      'Static stretching only (reduces power output)',
      'Jumping straight to working weight',
      'Same warm-up regardless of lift complexity'
    ]
  },
  {
    id: 'balanced-programming',
    strategy: 'Balanced Programming',
    category: 'programming',
    importance: 'important',
    description: 'Balanced training prevents muscular imbalances and overuse injuries',
    implementation: [
      'Match pushing with pulling volume (1:1 or 2:1 pull:push)',
      'Train antagonist muscles equally (quad:hamstring, chest:back)',
      'Include unilateral work to address imbalances',
      'Don\'t neglect posterior chain (back, glutes, hamstrings)',
      'Vary rep ranges and exercises over time',
      'Address weak points proactively'
    ],
    benefits: [
      'Prevents postural issues (forward shoulders, etc.)',
      'Reduces joint stress from imbalances',
      'Improves overall strength and performance',
      'Reduces chronic overuse injury risk'
    ],
    commonMistakes: [
      'Only training "mirror muscles" (chest, biceps, abs)',
      'High bench volume with minimal rowing',
      'Ignoring single-leg exercises',
      'Never rotating exercises (overuse same movement patterns)'
    ]
  },
  {
    id: 'listen-to-body',
    strategy: 'Auto-Regulation & Listening to Body',
    category: 'recovery',
    importance: 'important',
    description: 'Adjusting training based on recovery status and pain signals prevents overtraining injuries',
    implementation: [
      'Distinguish between muscle soreness (OK) and joint/tendon pain (warning)',
      'Reduce intensity or volume when not recovered',
      'Skip exercises that cause sharp pain',
      'Use RPE or RIR to adjust training daily',
      'Track recovery markers (sleep, HRV, soreness, performance)',
      'Don\'t train through sharp pain - modify or rest'
    ],
    benefits: [
      'Catches injuries early before they worsen',
      'Optimizes training based on actual recovery',
      'Prevents overtraining syndrome',
      'Allows longevity in training'
    ],
    commonMistakes: [
      'Ignoring pain signals (pushing through)',
      'Following program rigidly despite poor recovery',
      'Confusing discipline with ignoring body signals',
      'Not distinguishing soreness from injury pain'
    ]
  },
  {
    id: 'equipment',
    strategy: 'Proper Equipment & Setup',
    category: 'equipment',
    importance: 'beneficial',
    description: 'Using appropriate equipment and setup reduces injury risk and improves performance',
    implementation: [
      'Use lifting shoes with solid heel for squats',
      'Wear belt for max effort squats/deadlifts',
      'Use proper grip width and bar placement',
      'Set safety bars at appropriate height',
      'Use wrist wraps for heavy pressing if needed',
      'Invest in quality footwear for running/jumping'
    ],
    benefits: [
      'Improves biomechanics and leverage',
      'Provides external support when needed',
      'Reduces risk of catastrophic failure',
      'Enhances confidence and performance'
    ],
    commonMistakes: [
      'Squatting heavy in running shoes (unstable)',
      'Never using safety equipment (bars, spotters)',
      'Using equipment as crutch instead of addressing weakness',
      'Improper equipment setup (bench height, rack position)'
    ]
  }
];

const recoveryProtocols: RecoveryProtocol[] = [
  {
    id: 'acute-phase',
    protocol: 'Acute Phase (0-72 hours)',
    phase: 'acute',
    timeline: 'First 1-3 days after injury',
    goals: [
      'Reduce pain and inflammation',
      'Prevent further damage',
      'Maintain range of motion',
      'Begin healing process'
    ],
    activities: [
      'RICE protocol: Rest, Ice (15-20 min every 2-3 hours), Compression, Elevation',
      'Gentle pain-free range of motion exercises',
      'Isometric exercises if tolerated',
      'Light movement of non-injured areas',
      'Anti-inflammatory medication if approved by doctor'
    ],
    avoid: [
      'Complete immobilization (causes stiffness)',
      'Heat application (increases inflammation)',
      'Stretching aggressively',
      'Training through sharp pain',
      'Alcohol (impairs healing)'
    ],
    progressionCriteria: [
      'Pain reduced to 3/10 or less',
      'Swelling decreased',
      'Able to move through pain-free range',
      'No sharp pain with gentle movement'
    ]
  },
  {
    id: 'subacute-phase',
    protocol: 'Subacute Phase (3-14 days)',
    phase: 'subacute',
    timeline: '3 days to 2 weeks post-injury',
    goals: [
      'Restore full range of motion',
      'Begin strengthening',
      'Improve tissue quality',
      'Return to modified activity'
    ],
    activities: [
      'Progress from isometric to light isotonic exercises',
      'Gradual stretching within pain limits',
      'Low-load, high-rep strengthening',
      'Foam rolling and soft tissue work',
      'Modified training of injured area (reduce load 50-70%)',
      'Continue training uninjured areas normally'
    ],
    avoid: [
      'Jumping back to full training too quickly',
      'Exercises that reproduce sharp pain',
      'Excessive stretching (can re-injure)',
      'Completely stopping all activity'
    ],
    progressionCriteria: [
      'Full or near-full pain-free range of motion',
      'Minimal pain with daily activities',
      'Can perform basic exercises with light weight',
      'Strength at least 70% of uninjured side'
    ]
  },
  {
    id: 'chronic-phase',
    protocol: 'Chronic/Return to Sport Phase (2+ weeks)',
    phase: 'chronic',
    timeline: '2 weeks to several months depending on injury',
    goals: [
      'Full strength restoration',
      'Return to pre-injury performance',
      'Address root causes',
      'Prevent recurrence'
    ],
    activities: [
      'Progressive loading back to normal training',
      'Sport-specific exercises and movements',
      'Address mobility or strength deficits that caused injury',
      'Gradual increase in volume and intensity',
      'Implement injury prevention exercises permanently',
      'Monitor for signs of overload'
    ],
    avoid: [
      'Returning to max effort too quickly',
      'Skipping rehab exercises once feeling better',
      'Not addressing root cause of injury',
      'Ignoring minor pain signals (early warning)'
    ],
    progressionCriteria: [
      'Strength equal to uninjured side',
      'No pain with sport-specific movements',
      'Confidence in injured area restored',
      'Passed return-to-sport testing if applicable',
      'Maintained pain-free for 2+ weeks at high intensity'
    ]
  }
];

const injuryMyths: InjuryMyth[] = [
  {
    id: 'no-pain-no-gain',
    myth: 'You should train through pain - no pain, no gain',
    truth: 'Pain is a warning signal - training through it often makes injuries worse',
    explanation: 'There is a difference between muscle soreness/discomfort (OK to train through) and sharp/joint pain (warning sign). Muscle burn during sets and soreness 24-48 hours later are normal. Sharp pain, joint pain, or pain that worsens during a set are red flags. Training through these signals often converts minor issues into serious injuries requiring months of recovery. Listen to your body: muscle fatigue is OK, pain is not.',
    evidence: 'Research shows athletes who train through pain have significantly higher injury rates and longer recovery times. Early intervention prevents 70% of minor issues from becoming serious injuries.',
    icon: AlertTriangle
  },
  {
    id: 'rest-cure-all',
    myth: 'Complete rest is the best treatment for all injuries',
    truth: 'Most injuries heal better with modified activity and progressive loading',
    explanation: 'While acute injuries (first 1-3 days) benefit from relative rest, complete immobilization often delays healing and causes stiffness, weakness, and loss of conditioning. Modern injury management emphasizes early, progressive loading within pain limits. Movement promotes blood flow, maintains mobility, and stimulates healing. The key is modifying training, not stopping entirely. Continue training uninjured areas and progressively load injured tissues as tolerated.',
    evidence: 'Studies consistently show early mobilization and progressive loading result in faster recovery and better outcomes compared to complete rest for most soft tissue injuries.',
    icon: Activity
  },
  {
    id: 'ice-always',
    myth: 'Ice is always the best treatment for injuries',
    truth: 'Ice reduces pain but may slow healing - use strategically, not habitually',
    explanation: 'Ice reduces pain and swelling by constricting blood vessels and slowing inflammation. However, inflammation is part of the healing process - it brings healing factors to injured tissue. Excessive icing may slow healing. Current evidence suggests: use ice for pain relief in first 24-48 hours if needed, but don\'t over-ice. After 48 hours, focus on movement, progressive loading, and proper nutrition. Heat may be better for muscle tension and stiffness.',
    evidence: 'Recent research questions routine ice use. Dr. Gabe Mirkin (who coined RICE) now states ice may delay healing. Use for pain management, not habitually.',
    icon: Shield
  },
  {
    id: 'one-injury-method',
    myth: 'There is one best treatment method for each injury type',
    truth: 'Injury recovery is individual - what works varies person to person',
    explanation: 'While there are evidence-based principles (progressive loading, movement, etc.), the specific exercises, timeline, and approach must be individualized. Factors affecting recovery: injury severity, training age, genetics, recovery capacity, stress levels, nutrition, sleep, previous injuries, and individual biomechanics. Cookie-cutter rehab protocols often fail. Work with professionals to develop personalized plans, and adjust based on response.',
    evidence: 'Research shows significant individual variability in injury recovery. Personalized rehab programs outperform standardized protocols by 30-40% in outcome measures.',
    icon: Brain
  },
  {
    id: 'imaging-required',
    myth: 'You need an MRI or X-ray to diagnose all injuries',
    truth: 'Most training injuries are diagnosed clinically - imaging often unnecessary',
    explanation: 'Many soft tissue injuries (strains, sprains, tendinopathies) are diagnosed based on history and physical examination. Imaging is expensive and often shows abnormalities that don\'t correlate with symptoms (many healthy athletes have MRI findings). Imaging is needed for: suspected fractures, complete tears, neurological symptoms, or cases not improving with conservative treatment. For most muscle/tendon issues, skilled assessment and trial treatment are sufficient.',
    evidence: 'Studies show MRI findings (tendon degeneration, disc bulges) are common in asymptomatic athletes. Clinical diagnosis is often more useful than imaging for treatment decisions.',
    icon: Target
  },
  {
    id: 'surgery-last-resort',
    myth: 'Surgery is always a last resort after everything else fails',
    truth: 'Some injuries benefit from early surgery - timing depends on injury type',
    explanation: 'For some injuries (complete tendon/ligament tears, severe fractures), early surgery produces better outcomes than prolonged conservative treatment. However, most training injuries (muscle strains, tendinopathies, minor sprains) should exhaust conservative options first. Surgery has risks, recovery time, and complications. Get multiple opinions. For most soft tissue issues, 3-6 months of proper rehab should be tried before considering surgery. But for complete tears or mechanical issues, early surgery may be appropriate.',
    evidence: 'Research shows early surgery for complete ACL tears in athletes results in better return-to-sport rates than delayed surgery. However, most partial tears and tendinopathies respond to conservative treatment.',
    icon: Shield
  }
];

export default function InjuryPrevention() {
  const [selectedInjury, setSelectedInjury] = useState<Injury | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<PreventionStrategy | null>(null);
  const [selectedProtocol, setSelectedProtocol] = useState<RecoveryProtocol | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<InjuryMyth | null>(null);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'common': return 'bg-yellow-500';
      case 'moderate': return 'bg-orange-500';
      case 'serious': return 'bg-red-500';
      default: return 'bg-gray-500';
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

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'movement': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'programming': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'recovery': return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'equipment': return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      default: return '';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h1 className="text-3xl font-bold">Injury Prevention & Management</h1>
          <SpeakButton 
            text="Injury Prevention and Management. Evidence-based strategies to prevent common injuries and recover effectively when they occur."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Evidence-based strategies to prevent common injuries and recover effectively when they occur
        </p>
      </div>

      <Alert className="mb-6 border-red-500 bg-red-500/5" data-testid="alert-injury-warning">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Prevention First:</strong> Most training injuries are preventable through proper technique, progressive overload, and listening to your body. 
          An ounce of prevention is worth a pound of cure.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="common-injuries" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="common-injuries" data-testid="tab-injuries">
            Common Injuries
          </TabsTrigger>
          <TabsTrigger value="prevention" data-testid="tab-prevention">
            Prevention
          </TabsTrigger>
          <TabsTrigger value="recovery" data-testid="tab-recovery">
            Recovery Protocol
          </TabsTrigger>
          <TabsTrigger value="warning-signs" data-testid="tab-warning-signs">
            Warning Signs
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="common-injuries" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">Most Common Training Injuries</h3>
            <p className="text-sm text-muted-foreground">
              These injuries account for 80% of training-related issues. Know the causes, symptoms, and prevention strategies.
            </p>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {commonInjuries.map((injury) => {
              const Icon = injury.icon;
              return (
                <Card 
                  key={injury.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedInjury(injury)}
                  data-testid={`card-injury-${injury.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 ${injury.color}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{injury.name}</h3>
                        <Badge className={getSeverityColor(injury.severity)}>
                          {injury.severity}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mb-2">
                        <strong>Location:</strong> {injury.location}
                      </div>
                      <div className="text-xs">
                        <strong>Recovery Time:</strong> {injury.recoveryTime}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">Click for causes, prevention, and treatment</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="prevention" className="space-y-4">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Prevention is always better than treatment. These strategies dramatically reduce injury risk when implemented consistently.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {preventionStrategies.map((strategy) => (
              <Card 
                key={strategy.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedStrategy(strategy)}
                data-testid={`card-strategy-${strategy.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{strategy.strategy}</h3>
                      <Badge className={getImportanceColor(strategy.importance)}>
                        {strategy.importance}
                      </Badge>
                    </div>
                    <Badge variant="outline" className={`text-xs mb-2 ${getCategoryBadgeColor(strategy.category)}`}>
                      {strategy.category}
                    </Badge>
                    <p className="text-sm text-muted-foreground mb-2">{strategy.description}</p>
                    <p className="text-xs text-muted-foreground">Click for implementation and benefits</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recovery" className="space-y-4">
          <Alert className="border-green-500 bg-green-500/5">
            <Heart className="h-4 w-4" />
            <AlertDescription>
              Recovery from injury follows predictable phases. Rushing through phases delays healing and increases recurrence risk.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {recoveryProtocols.map((protocol) => (
              <Card 
                key={protocol.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedProtocol(protocol)}
                data-testid={`card-protocol-${protocol.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">{protocol.protocol}</h3>
                    <div className="text-sm mb-3">
                      <strong>Timeline:</strong> {protocol.timeline}
                    </div>
                    <div className="mb-2">
                      <div className="text-xs font-semibold mb-1">Goals:</div>
                      <div className="flex flex-wrap gap-1">
                        {protocol.goals.slice(0, 2).map((goal, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {goal}
                          </Badge>
                        ))}
                        {protocol.goals.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{protocol.goals.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Click for complete protocol and progression criteria</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="warning-signs" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6 border-red-500 bg-red-500/5">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-red-700 dark:text-red-400">
                <XCircle className="h-5 w-5" />
                Red Flags - See a Professional Immediately
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Severe pain</strong> that doesn't improve after 3-5 days</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Numbness, tingling, or weakness</strong> in extremities</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Loss of bladder/bowel control</strong> (medical emergency)</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Visible deformity</strong> or significant swelling</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Inability to bear weight</strong> or move joint</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Pop or snap</strong> followed by immediate severe pain and swelling</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span><strong>Night pain</strong> that wakes you from sleep consistently</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-yellow-500/5 border-yellow-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                <AlertTriangle className="h-5 w-5" />
                Yellow Flags - Monitor Closely, Consider Professional Help
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <span><strong>Pain worsening</strong> despite rest and modified activity</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <span><strong>No improvement</strong> after 2-3 weeks of conservative treatment</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <span><strong>Recurring injury</strong> in same location multiple times</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <span><strong>Pain with daily activities</strong> (walking, stairs, reaching)</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <span><strong>Significant weakness</strong> or loss of range of motion</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <span><strong>Pain spreading</strong> to new areas over time</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle className="h-5 w-5" />
                Green Flags - Normal Training Sensations
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span><strong>Muscle soreness</strong> 24-48 hours after training (DOMS)</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span><strong>Muscle burn</strong> during sets (lactic acid accumulation)</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span><strong>Temporary fatigue</strong> that resolves with rest</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span><strong>Mild stiffness</strong> that improves with movement</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span><strong>Comfortable discomfort</strong> during challenging sets</span>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Injury prevention and treatment is full of outdated advice. Here is what modern evidence shows.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {injuryMyths.map((myth) => {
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

      {/* Injury Detail Dialog */}
      <Dialog open={!!selectedInjury} onOpenChange={() => setSelectedInjury(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedInjury && <selectedInjury.icon className={`h-5 w-5 ${selectedInjury.color}`} />}
              {selectedInjury?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedInjury?.location}
            </DialogDescription>
          </DialogHeader>

          {selectedInjury && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getSeverityColor(selectedInjury.severity)}>
                    {selectedInjury.severity} injury
                  </Badge>
                </div>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Recovery Timeline</h3>
                  <p className="text-sm">{selectedInjury.recoveryTime}</p>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Common Causes</h3>
                  <ul className="space-y-2">
                    {selectedInjury.causes.map((cause, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{cause}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-yellow-500/5 border-yellow-500">
                  <h3 className="font-semibold mb-3 text-yellow-700 dark:text-yellow-400">Symptoms</h3>
                  <ul className="space-y-2">
                    {selectedInjury.symptoms.map((symptom, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Prevention Strategies</h3>
                  <ul className="space-y-2">
                    {selectedInjury.prevention.map((prev, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{prev}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">Treatment Protocol</h3>
                  <p className="text-sm">{selectedInjury.treatment}</p>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">When to See a Professional</h3>
                  <ul className="space-y-2">
                    {selectedInjury.whenToSeePro.map((when, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{when}</span>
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
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedStrategy?.strategy}</DialogTitle>
            <DialogDescription>
              {selectedStrategy?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedStrategy && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getImportanceColor(selectedStrategy.importance)}>
                    {selectedStrategy.importance}
                  </Badge>
                  <Badge variant="outline" className={getCategoryBadgeColor(selectedStrategy.category)}>
                    {selectedStrategy.category}
                  </Badge>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">How to Implement</h3>
                  <ul className="space-y-2">
                    {selectedStrategy.implementation.map((impl, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{impl}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedStrategy.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Common Mistakes</h3>
                  <ul className="space-y-2">
                    {selectedStrategy.commonMistakes.map((mistake, idx) => (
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

      {/* Protocol Detail Dialog */}
      <Dialog open={!!selectedProtocol} onOpenChange={() => setSelectedProtocol(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedProtocol?.protocol}</DialogTitle>
            <DialogDescription>
              {selectedProtocol?.timeline}
            </DialogDescription>
          </DialogHeader>

          {selectedProtocol && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">Phase Goals</h3>
                  <ul className="space-y-2">
                    {selectedProtocol.goals.map((goal, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Target className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{goal}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Recommended Activities</h3>
                  <ul className="space-y-2">
                    {selectedProtocol.activities.map((activity, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{activity}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 text-red-700 dark:text-red-400">Avoid These</h3>
                  <ul className="space-y-2">
                    {selectedProtocol.avoid.map((item, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-3 text-purple-700 dark:text-purple-400">Progress to Next Phase When:</h3>
                  <ul className="space-y-2">
                    {selectedProtocol.progressionCriteria.map((criteria, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <TrendingUp className="h-4 w-4 text-purple-500 mt-0.5" />
                        <span>{criteria}</span>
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
