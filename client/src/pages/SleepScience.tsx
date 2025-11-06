import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Moon, Sun, Brain, Heart, Activity, 
  AlertTriangle, CheckCircle, XCircle, Info, 
  Clock, Zap, Shield, Thermometer, Volume2, Coffee,
  Smartphone, Eye, Wind, Droplets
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

interface SleepStage {
  id: string;
  name: string;
  description: string;
  duration: string;
  percentOfSleep: string;
  characteristics: string[];
  benefits: string[];
  brainActivity: string;
  physicalState: string;
  importance: string;
  icon: any;
  color: string;
}

interface SleepHygieneTip {
  id: string;
  category: string;
  title: string;
  description: string;
  tips: string[];
  whyItMatters: string;
  icon: any;
  impact: 'high' | 'medium' | 'low';
}

interface SleepDisruptor {
  id: string;
  name: string;
  description: string;
  impact: 'severe' | 'moderate' | 'mild';
  affectedStages: string[];
  solutions: string[];
  scientificExplanation: string;
  icon: any;
}

const sleepStages: SleepStage[] = [
  {
    id: 'stage1',
    name: 'Stage 1: Light Sleep (N1)',
    description: 'Transition phase between wakefulness and sleep',
    duration: '1-5 minutes per cycle',
    percentOfSleep: '5% of total sleep',
    characteristics: [
      'Eyes move slowly under eyelids',
      'Muscle activity slows down',
      'Easy to wake up',
      'May experience sudden muscle contractions (hypnic jerks)',
      'Breathing and heart rate begin to slow',
      'Brain produces theta waves'
    ],
    benefits: [
      'Transition into deeper sleep stages',
      'Muscle relaxation begins',
      'Metabolic rate starts to slow'
    ],
    brainActivity: 'Theta waves (4-8 Hz) - slower than waking alpha waves',
    physicalState: 'Light muscle tension, occasional twitches, reduced consciousness',
    importance: 'Gateway to restorative sleep; brief but necessary transition period',
    icon: Eye,
    color: 'text-blue-400'
  },
  {
    id: 'stage2',
    name: 'Stage 2: Light Sleep (N2)',
    description: 'Deeper light sleep where body prepares for deep sleep',
    duration: '10-25 minutes in first cycle, lengthens with each cycle',
    percentOfSleep: '45-50% of total sleep',
    characteristics: [
      'Eye movement stops',
      'Heart rate slows further',
      'Body temperature drops',
      'Brain produces sleep spindles and K-complexes',
      'Less aware of surroundings',
      'Breathing becomes more rhythmic'
    ],
    benefits: [
      'Memory consolidation',
      'Information processing',
      'Preparation for deep sleep',
      'Sensory processing and motor skill learning'
    ],
    brainActivity: 'Sleep spindles (12-16 Hz bursts) and K-complexes - unique to Stage 2',
    physicalState: 'Decreased body temperature, slowed heart rate, muscle relaxation',
    importance: 'Largest portion of sleep; critical for memory consolidation and brain recovery',
    icon: Moon,
    color: 'text-indigo-400'
  },
  {
    id: 'stage3',
    name: 'Stage 3: Deep Sleep (N3/SWS)',
    description: 'Slow-wave sleep - the most restorative sleep stage',
    duration: '20-40 minutes in first cycle',
    percentOfSleep: '15-25% of total sleep',
    characteristics: [
      'Very difficult to wake up',
      'Extremely slow delta brain waves',
      'No eye movement',
      'Minimal muscle activity',
      'Deepest sleep state',
      'Body is least responsive to external stimuli'
    ],
    benefits: [
      'Physical recovery and muscle repair',
      'Tissue growth and regeneration',
      'Immune system strengthening',
      'Growth hormone release',
      'Energy restoration',
      'Metabolic waste clearance from brain',
      'Bone and muscle building'
    ],
    brainActivity: 'Delta waves (0.5-4 Hz) - slowest brain waves during sleep',
    physicalState: 'Lowest blood pressure, slowest breathing, maximum growth hormone release',
    importance: 'Most restorative stage for body; waking during this stage causes grogginess',
    icon: Activity,
    color: 'text-purple-400'
  },
  {
    id: 'rem',
    name: 'REM: Rapid Eye Movement Sleep',
    description: 'Dream stage with high brain activity',
    duration: '10 minutes in first cycle, up to 60 minutes in later cycles',
    percentOfSleep: '20-25% of total sleep',
    characteristics: [
      'Rapid eye movements behind closed lids',
      'Dreams are vivid and memorable',
      'Brain activity similar to waking state',
      'Temporary muscle paralysis (except diaphragm and eye muscles)',
      'Increased heart rate and blood pressure',
      'Irregular breathing pattern'
    ],
    benefits: [
      'Emotional regulation and processing',
      'Creative problem-solving',
      'Memory consolidation (especially emotional and procedural)',
      'Brain development and neural connections',
      'Learning enhancement',
      'Mood regulation'
    ],
    brainActivity: 'Mixed frequency - similar to waking brain activity; rapid eye movements',
    physicalState: 'Muscle atonia (paralysis), increased vital signs, active brain metabolism',
    importance: 'Critical for mental health, creativity, and emotional well-being',
    icon: Brain,
    color: 'text-pink-400'
  }
];

const sleepHygieneTips: SleepHygieneTip[] = [
  {
    id: 'schedule',
    category: 'Sleep Schedule',
    title: 'Consistent Sleep-Wake Times',
    description: 'Maintain the same bedtime and wake time every day, including weekends',
    tips: [
      'Go to bed and wake up at the same time daily (within 30 minutes)',
      'Aim for 7-9 hours of sleep for adults',
      'Avoid sleeping in more than 1 hour on weekends',
      'If you miss sleep, gradually adjust rather than oversleeping',
      'Set an alarm for bedtime, not just wake time'
    ],
    whyItMatters: 'Regulates circadian rhythm, improves sleep quality, and makes falling asleep easier. Inconsistent schedules confuse your internal clock.',
    icon: Clock,
    impact: 'high'
  },
  {
    id: 'environment',
    category: 'Sleep Environment',
    title: 'Optimize Your Bedroom',
    description: 'Create an ideal sleep sanctuary',
    tips: [
      'Keep bedroom cool (60-67°F / 15-19°C)',
      'Make room as dark as possible (blackout curtains, eye mask)',
      'Minimize noise (white noise machine, earplugs)',
      'Reserve bed for sleep and intimacy only (not work or TV)',
      'Invest in comfortable mattress and pillows',
      'Remove electronic devices or cover LED lights',
      'Use calming colors and minimal clutter'
    ],
    whyItMatters: 'Cool, dark, quiet environments promote melatonin production and prevent sleep disruptions. Your brain associates the bedroom with sleep.',
    icon: Moon,
    impact: 'high'
  },
  {
    id: 'light',
    category: 'Light Exposure',
    title: 'Light Management',
    description: 'Control light exposure throughout the day',
    tips: [
      'Get 10-30 minutes of bright light within 1 hour of waking',
      'Spend time outdoors during the day',
      'Dim lights 2-3 hours before bedtime',
      'Use warm, amber lighting in the evening',
      'Avoid blue light 2-3 hours before sleep',
      'Use blue light blocking glasses if needed',
      'Keep bedroom completely dark during sleep'
    ],
    whyItMatters: 'Light is the primary regulator of circadian rhythm. Blue light suppresses melatonin production for up to 3 hours.',
    icon: Sun,
    impact: 'high'
  },
  {
    id: 'caffeine',
    category: 'Substance Timing',
    title: 'Caffeine & Alcohol Management',
    description: 'Strategic consumption timing',
    tips: [
      'No caffeine after 2 PM (or 8-10 hours before bed)',
      'Limit caffeine to 400mg daily (about 4 cups of coffee)',
      'Avoid alcohol 3-4 hours before bedtime',
      'Remember caffeine is in tea, soda, chocolate, and some medications',
      'Consider caffeine half-life is 5-6 hours',
      'Stop nicotine 2-3 hours before bed'
    ],
    whyItMatters: 'Caffeine blocks adenosine receptors, preventing sleepiness. Alcohol fragments sleep and reduces REM. Both severely impact sleep quality.',
    icon: Coffee,
    impact: 'high'
  },
  {
    id: 'exercise',
    category: 'Physical Activity',
    title: 'Exercise Timing',
    description: 'When and how to exercise for better sleep',
    tips: [
      'Exercise regularly, but finish 3+ hours before bed',
      'Morning or afternoon exercise improves sleep quality',
      'Light stretching or yoga is okay before bed',
      'Aim for 150+ minutes of moderate exercise weekly',
      'Avoid intense workouts within 3 hours of bedtime',
      'Even 10-minute walks improve sleep'
    ],
    whyItMatters: 'Exercise increases body temperature and cortisol. Your body needs 3-4 hours to cool down and relax for optimal sleep.',
    icon: Activity,
    impact: 'medium'
  },
  {
    id: 'meals',
    category: 'Eating & Drinking',
    title: 'Meal Timing',
    description: 'What and when to eat for better sleep',
    tips: [
      'Finish dinner 2-3 hours before bedtime',
      'Avoid large, heavy meals before bed',
      'Light snack is okay if hungry (complex carbs, protein)',
      'Avoid spicy or acidic foods in evening',
      'Stop drinking fluids 1-2 hours before bed',
      'Foods high in tryptophan may help (turkey, nuts, seeds)',
      'Avoid sugar and simple carbs before bed'
    ],
    whyItMatters: 'Digestion raises body temperature and metabolism. Full bladder causes nighttime awakenings. Blood sugar spikes disrupt sleep.',
    icon: Droplets,
    impact: 'medium'
  },
  {
    id: 'technology',
    category: 'Technology Use',
    title: 'Digital Detox',
    description: 'Screen time and device management',
    tips: [
      'No screens 1-2 hours before bedtime',
      'Keep phone out of bedroom or in airplane mode',
      'Disable notifications after 8 PM',
      'Use "Night Shift" or blue light filters if screen use is necessary',
      'Avoid stimulating content (action movies, news, social media)',
      'Use e-readers with warm lighting instead of tablets',
      'Charge devices outside bedroom'
    ],
    whyItMatters: 'Blue light suppresses melatonin. Mental stimulation from content activates brain. Notifications fragment sleep.',
    icon: Smartphone,
    impact: 'high'
  },
  {
    id: 'routine',
    category: 'Bedtime Routine',
    title: 'Wind-Down Ritual',
    description: 'Create a relaxing pre-sleep routine',
    tips: [
      'Start wind-down routine 60-90 minutes before bed',
      'Take warm bath or shower (body cooling afterward promotes sleep)',
      'Practice relaxation: meditation, deep breathing, progressive muscle relaxation',
      'Read physical books (not on screens)',
      'Listen to calming music or white noise',
      'Journal or write tomorrow\'s to-do list to clear mind',
      'Do the same activities in same order each night'
    ],
    whyItMatters: 'Signals to brain that sleep is approaching. Routine triggers conditioned relaxation response. Reduces anxiety and racing thoughts.',
    icon: Moon,
    impact: 'high'
  }
];

const sleepDisruptors: SleepDisruptor[] = [
  {
    id: 'blue-light',
    name: 'Blue Light Exposure',
    description: 'Short-wavelength light from screens and LED bulbs',
    impact: 'severe',
    affectedStages: ['Sleep Onset', 'REM Sleep', 'Deep Sleep Duration'],
    solutions: [
      'No screens 2-3 hours before bed',
      'Use blue light blocking glasses after sunset',
      'Enable "Night Shift" or "Night Mode" on devices',
      'Use warm amber lighting (2700K or lower) in evening',
      'Install f.lux or similar software on computers',
      'Replace LED bulbs with warmer alternatives in bedroom'
    ],
    scientificExplanation: 'Blue light (450-480nm wavelength) directly suppresses melatonin production in the pineal gland. Just 2 hours of iPad use before bed can suppress melatonin by 23% and delay its release by 3 hours. This shifts circadian rhythm later, making it harder to fall asleep and reducing total sleep time.',
    icon: Smartphone
  },
  {
    id: 'temperature',
    name: 'Room Temperature',
    description: 'Bedroom that is too warm or too cold',
    impact: 'severe',
    affectedStages: ['Deep Sleep', 'Sleep Maintenance', 'All Stages'],
    solutions: [
      'Keep bedroom 60-67°F (15-19°C)',
      'Use breathable bedding materials (cotton, bamboo)',
      'Take warm bath 90 minutes before bed (cooling afterward helps)',
      'Use cooling mattress pad or pillow',
      'Sleep with minimal clothing',
      'Use fan for air circulation and white noise',
      'Consider separate blankets if partner has different preferences'
    ],
    scientificExplanation: 'Core body temperature must drop 2-3°F to initiate and maintain sleep. Warm rooms prevent this temperature drop and reduce time spent in deep sleep. Temperatures above 70°F significantly fragment sleep and reduce REM. The body\'s natural circadian rhythm drops temperature at night - warm rooms fight this process.',
    icon: Thermometer
  },
  {
    id: 'caffeine',
    name: 'Caffeine Consumption',
    description: 'Stimulant consumed too late in the day',
    impact: 'severe',
    affectedStages: ['Sleep Onset', 'Deep Sleep', 'Total Sleep Time'],
    solutions: [
      'No caffeine after 2 PM (or 10 hours before bed)',
      'Limit total daily intake to 400mg or less',
      'Switch to decaf in afternoon',
      'Check medications for hidden caffeine',
      'Avoid chocolate, tea, and energy drinks in evening',
      'Read labels on sodas and supplements',
      'Taper slowly if currently high consumer'
    ],
    scientificExplanation: 'Caffeine blocks adenosine receptors, preventing the sleep-promoting effects of adenosine buildup. Half-life is 5-6 hours, meaning 200mg at 3 PM still leaves 100mg in system at 9 PM. Even small amounts (100mg) consumed 6 hours before bed reduces total sleep by 1 hour and deep sleep by 12-15%.',
    icon: Coffee
  },
  {
    id: 'alcohol',
    name: 'Alcohol Before Bed',
    description: 'Using alcohol as a sleep aid',
    impact: 'severe',
    affectedStages: ['REM Sleep', 'Sleep Architecture', 'Sleep Quality'],
    solutions: [
      'Stop alcohol 3-4 hours before bedtime',
      'Limit to 1-2 drinks if consuming',
      'Drink water between alcoholic beverages',
      'Never use alcohol as sleep aid',
      'Find alternative relaxation methods',
      'Allow metabolism time (1 drink = 1 hour to process)'
    ],
    scientificExplanation: 'Alcohol is a sedative, not a sleep aid. It fragments sleep architecture, suppresses REM sleep (critical for memory and mood), and causes middle-of-night awakenings as it metabolizes. REM suppression can last entire night even from evening drinks. Withdrawal symptoms (sweating, nightmares) occur in second half of night.',
    icon: XCircle
  },
  {
    id: 'irregular-schedule',
    name: 'Irregular Sleep Schedule',
    description: 'Inconsistent bedtimes and wake times',
    impact: 'severe',
    affectedStages: ['Sleep Onset', 'Circadian Rhythm', 'All Stages'],
    solutions: [
      'Go to bed within 30 minutes of same time daily',
      'Wake up at same time every day, including weekends',
      'Limit weekend "sleep-in" to 1 hour maximum',
      'Use light exposure to reset if shifted',
      'Avoid naps if they interfere with night sleep',
      'Gradually adjust schedule if needed (15-30 min per day)'
    ],
    scientificExplanation: 'Circadian rhythm requires consistency. Varying sleep times by 2+ hours is equivalent to crossing time zones repeatedly ("social jet lag"). This desynchronizes internal clock, reduces sleep quality, and increases risk of metabolic disorders, mood issues, and cognitive impairment.',
    icon: Clock
  },
  {
    id: 'stress-anxiety',
    name: 'Stress & Racing Thoughts',
    description: 'Mental hyperarousal preventing sleep',
    impact: 'severe',
    affectedStages: ['Sleep Onset', 'Sleep Maintenance', 'Deep Sleep'],
    solutions: [
      'Practice meditation or deep breathing before bed',
      'Keep worry journal - write down thoughts 2 hours before bed',
      'Use progressive muscle relaxation',
      'Try cognitive behavioral therapy for insomnia (CBT-I)',
      'Create tomorrow\'s to-do list before bed',
      'Practice "constructive worry" earlier in day',
      'Consider professional help if chronic'
    ],
    scientificExplanation: 'Stress activates HPA axis, increasing cortisol and adrenaline. These suppress melatonin and maintain high alertness. Rumination keeps prefrontal cortex active, preventing the brain state transition needed for sleep. Chronic stress reduces deep sleep by up to 30% and fragments all sleep stages.',
    icon: Brain
  },
  {
    id: 'noise',
    name: 'Noise Disruption',
    description: 'Environmental sounds during sleep',
    impact: 'moderate',
    affectedStages: ['Sleep Maintenance', 'Deep Sleep', 'Sleep Fragmentation'],
    solutions: [
      'Use white noise machine or fan',
      'Wear comfortable earplugs (foam or custom)',
      'Soundproof bedroom (curtains, door seals)',
      'Talk to neighbors about noise',
      'Use brown or pink noise for deeper frequencies',
      'Time sound-masking to match sleep schedule'
    ],
    scientificExplanation: 'Sudden noises above 50-60 decibels can cause micro-arousals, even if not consciously noticed. These fragment sleep architecture and reduce deep sleep. Brain remains partially vigilant for threats. Consistent white noise masks sudden sounds and can improve sleep continuity by 30%.',
    icon: Volume2
  },
  {
    id: 'exercise-timing',
    name: 'Late-Night Exercise',
    description: 'Intense physical activity too close to bedtime',
    impact: 'moderate',
    affectedStages: ['Sleep Onset', 'Body Temperature'],
    solutions: [
      'Finish intense workouts 3+ hours before bed',
      'Morning or afternoon exercise is ideal',
      'Light yoga or stretching is okay before bed',
      'Take cool shower after evening workouts',
      'Focus on relaxing activities in evening'
    ],
    scientificExplanation: 'Vigorous exercise raises core body temperature by 2-3°F and increases cortisol, adrenaline, and endorphins. Body needs 3-4 hours to cool down and for stress hormones to return to baseline. Exercise too close to bed delays sleep onset by 30-60 minutes.',
    icon: Activity
  },
  {
    id: 'napping',
    name: 'Poor Napping Habits',
    description: 'Late or long daytime naps',
    impact: 'moderate',
    affectedStages: ['Sleep Onset', 'Sleep Pressure', 'Deep Sleep'],
    solutions: [
      'Nap before 3 PM only',
      'Limit naps to 20-30 minutes maximum',
      'Avoid naps if you have insomnia',
      'Set alarm to prevent oversleeping',
      'Nap in dark, cool environment',
      'If sleepy, try bright light and movement instead'
    ],
    scientificExplanation: 'Naps reduce adenosine (sleep pressure) needed for night sleep. Long naps (90+ min) include full sleep cycles, dramatically reducing nighttime deep sleep. Late naps shift circadian rhythm later. However, short "power naps" (20 min) before 3 PM can boost performance without affecting night sleep.',
    icon: Moon
  }
];

export default function SleepScience() {
  const [selectedStage, setSelectedStage] = useState<SleepStage | null>(null);
  const [selectedTip, setSelectedTip] = useState<SleepHygieneTip | null>(null);
  const [selectedDisruptor, setSelectedDisruptor] = useState<SleepDisruptor | null>(null);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'severe':
      case 'high':
        return 'bg-red-500';
      case 'moderate':
      case 'medium':
        return 'bg-orange-500';
      case 'mild':
      case 'low':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const StageCard = ({ stage }: { stage: SleepStage }) => {
    const Icon = stage.icon;
    return (
      <Card 
        className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
        onClick={() => setSelectedStage(stage)}
        data-testid={`card-stage-${stage.id}`}
      >
        <div className="flex items-start gap-3">
          <Icon className={`h-6 w-6 ${stage.color}`} />
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-2">{stage.name}</h3>
            <p className="text-sm text-muted-foreground mb-3">{stage.description}</p>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-muted-foreground">Duration:</span>
                <div className="font-medium">{stage.duration}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Of Total Sleep:</span>
                <div className="font-medium">{stage.percentOfSleep}</div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  };

  const HygieneTipCard = ({ tip }: { tip: SleepHygieneTip }) => {
    const Icon = tip.icon;
    return (
      <Card 
        className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
        onClick={() => setSelectedTip(tip)}
        data-testid={`card-hygiene-${tip.id}`}
      >
        <div className="flex items-start gap-3">
          <Icon className="h-5 w-5 text-primary" />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">{tip.title}</h3>
              <Badge variant="outline" className={`text-xs ${getImpactColor(tip.impact)}`}>
                {tip.impact} impact
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">{tip.description}</p>
            <div className="text-xs text-muted-foreground">
              {tip.tips.length} practical tips
            </div>
          </div>
        </div>
      </Card>
    );
  };

  const DisruptorCard = ({ disruptor }: { disruptor: SleepDisruptor }) => {
    const Icon = disruptor.icon;
    return (
      <Card 
        className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
        onClick={() => setSelectedDisruptor(disruptor)}
        data-testid={`card-disruptor-${disruptor.id}`}
      >
        <div className="flex items-start gap-3">
          <Icon className="h-5 w-5 text-red-500" />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">{disruptor.name}</h3>
              <Badge variant="outline" className={`text-xs ${getImpactColor(disruptor.impact)}`}>
                {disruptor.impact}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{disruptor.description}</p>
            <div className="text-xs text-muted-foreground">
              Affects: {disruptor.affectedStages.join(', ')}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
          <h1 className="text-3xl font-bold">Sleep Science & Optimization</h1>
          <SpeakButton 
            text="Sleep Science and Optimization. Master the science of sleep to optimize recovery, performance, and well-being."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Master the science of sleep to optimize recovery, performance, and well-being
        </p>
      </div>

      <Alert className="mb-6" data-testid="alert-sleep-info">
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Sleep Foundation:</strong> Quality sleep is as important as nutrition and exercise for health. 
          Adults need 7-9 hours nightly. Poor sleep increases risk of obesity, diabetes, heart disease, and mental health issues.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="stages" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="stages" data-testid="tab-stages">
            Sleep Stages
          </TabsTrigger>
          <TabsTrigger value="hygiene" data-testid="tab-hygiene">
            Sleep Hygiene
          </TabsTrigger>
          <TabsTrigger value="disruptors" data-testid="tab-disruptors">
            Disruptors
          </TabsTrigger>
          <TabsTrigger value="optimization" data-testid="tab-optimization">
            Optimization
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stages" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-2">Understanding Sleep Cycles</h3>
            <p className="text-sm text-muted-foreground">
              Sleep occurs in 90-110 minute cycles, repeating 4-6 times per night. Each cycle progresses through all stages. 
              Deep sleep dominates early cycles, while REM increases in later cycles. Waking during a cycle causes grogginess.
            </p>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sleepStages.map((stage) => (
              <StageCard key={stage.id} stage={stage} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="hygiene" className="space-y-4">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Sleep hygiene refers to habits and environmental factors that optimize sleep quality. 
              Implementing even 3-4 of these practices can improve sleep by 30-50%.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sleepHygieneTips.map((tip) => (
              <HygieneTipCard key={tip.id} tip={tip} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="disruptors" className="space-y-4">
          <Alert className="border-red-500 bg-red-500/5">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Common Sleep Destroyers:</strong> These factors can reduce sleep quality by 20-70%. 
              Identifying and addressing your top 3 disruptors often yields dramatic improvements.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sleepDisruptors.map((disruptor) => (
              <DisruptorCard key={disruptor.id} disruptor={disruptor} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Sleep Optimization Protocol
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Morning (6-9 AM)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Wake at same time daily (within 30 minutes)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Get 10-30 minutes bright light exposure within 1 hour</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Caffeine okay, but track total daily intake</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Afternoon (12-5 PM)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Last caffeine by 2 PM (or 10 hours before bed)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Power nap (20 min) before 3 PM if needed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Exercise ideal (but finish 3+ hours before bed)</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Evening (6-9 PM)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Finish dinner 2-3 hours before bed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Dim lights and use warm lighting</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Stop fluids 1-2 hours before bed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>No screens 1-2 hours before bed</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Pre-Bed Routine (60-90 min before)</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Warm bath or shower (body cooling after helps)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Meditation, reading, or gentle stretching</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Write tomorrow's to-do list to clear mind</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Set bedroom to 60-67°F</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Bedtime</h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Same time every night (within 30 minutes)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>Dark, cool, quiet bedroom</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                      <span>If not asleep in 20 min, get up and do relaxing activity</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <Heart className="h-5 w-5" />
                Sleep Tracking & Improvement
              </h3>
              <div className="space-y-3 text-sm">
                <p>Track these metrics to identify your sleep patterns:</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 font-semibold">1.</span>
                    <span>Total sleep time (aim for 7-9 hours)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 font-semibold">2.</span>
                    <span>Sleep onset (how long to fall asleep - should be 10-20 min)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 font-semibold">3.</span>
                    <span>Nighttime awakenings (fewer is better)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 font-semibold">4.</span>
                    <span>Morning energy and alertness (subjective 1-10 scale)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 font-semibold">5.</span>
                    <span>Afternoon energy dip (should be minimal)</span>
                  </li>
                </ul>
                <p className="text-muted-foreground mt-3">
                  Implement 1-2 changes at a time and track for 2 weeks before adding more. 
                  Most people see improvements within 7-10 days of consistent sleep hygiene.
                </p>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Stage Detail Dialog */}
      <Dialog open={!!selectedStage} onOpenChange={() => setSelectedStage(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedStage && <selectedStage.icon className={`h-5 w-5 ${selectedStage.color}`} />}
              {selectedStage?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedStage?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedStage && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Duration per Cycle</div>
                    <div className="text-sm">{selectedStage.duration}</div>
                  </Card>
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Percent of Total Sleep</div>
                    <div className="text-sm">{selectedStage.percentOfSleep}</div>
                  </Card>
                </div>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Characteristics</h3>
                  <ul className="space-y-2">
                    {selectedStage.characteristics.map((char, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{char}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-green-500/5">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-700 dark:text-green-400">
                    <Heart className="h-5 w-5" />
                    Benefits
                  </h3>
                  <ul className="space-y-2">
                    {selectedStage.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Brain className="h-5 w-5 text-primary" />
                    Brain Activity
                  </h3>
                  <p className="text-sm">{selectedStage.brainActivity}</p>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Physical State
                  </h3>
                  <p className="text-sm">{selectedStage.physicalState}</p>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                    <Info className="h-5 w-5" />
                    Why It Matters
                  </h3>
                  <p className="text-sm">{selectedStage.importance}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Hygiene Tip Detail Dialog */}
      <Dialog open={!!selectedTip} onOpenChange={() => setSelectedTip(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedTip && <selectedTip.icon className="h-5 w-5 text-primary" />}
              {selectedTip?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedTip?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedTip && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    Practical Tips
                  </h3>
                  <ul className="space-y-3">
                    {selectedTip.tips.map((tip, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-3">
                        <span className="font-semibold text-primary min-w-6">{idx + 1}.</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                    <Info className="h-5 w-5" />
                    Why It Matters
                  </h3>
                  <p className="text-sm">{selectedTip.whyItMatters}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Disruptor Detail Dialog */}
      <Dialog open={!!selectedDisruptor} onOpenChange={() => setSelectedDisruptor(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedDisruptor && <selectedDisruptor.icon className="h-5 w-5 text-red-500" />}
              {selectedDisruptor?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedDisruptor?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedDisruptor && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-red-700 dark:text-red-400">
                    <AlertTriangle className="h-5 w-5" />
                    Impact Level: {selectedDisruptor.impact}
                  </h3>
                  <div className="text-sm mb-2">
                    <strong>Affected Sleep Stages:</strong>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedDisruptor.affectedStages.map((stage, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {stage}
                      </Badge>
                    ))}
                  </div>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Brain className="h-5 w-5 text-primary" />
                    Scientific Explanation
                  </h3>
                  <p className="text-sm">{selectedDisruptor.scientificExplanation}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-700 dark:text-green-400">
                    <Shield className="h-5 w-5" />
                    Solutions
                  </h3>
                  <ul className="space-y-2">
                    {selectedDisruptor.solutions.map((solution, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{solution}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
