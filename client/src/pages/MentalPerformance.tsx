import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, Info, CheckCircle, XCircle, AlertTriangle,
  Heart, Target, Zap, TrendingUp, Timer, Activity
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

interface MentalSkill {
  id: string;
  skill: string;
  category: 'focus' | 'motivation' | 'resilience' | 'recovery';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  benefits: string[];
  techniques: string[];
  practiceProtocol: string;
  dailyApplication: string;
  scienceBacked: string;
  icon: any;
  color: string;
}

interface StressManagement {
  id: string;
  technique: string;
  type: 'acute' | 'chronic' | 'preventive';
  timeRequired: string;
  effectiveness: 'high' | 'moderate' | 'low';
  description: string;
  howTo: string[];
  benefits: string[];
  bestFor: string[];
  evidence: string;
}

interface PerformanceState {
  id: string;
  state: string;
  description: string;
  physiology: string;
  performance: string;
  howToAchieve: string[];
  commonIn: string[];
  pitfalls: string[];
}

interface MentalMyth {
  id: string;
  myth: string;
  truth: string;
  explanation: string;
  evidence: string;
  icon: any;
}

const mentalSkills: MentalSkill[] = [
  {
    id: 'visualization',
    skill: 'Mental Imagery / Visualization',
    category: 'focus',
    difficulty: 'beginner',
    description: 'Creating vivid mental images of successful performance to improve motor learning and confidence',
    benefits: [
      'Improves motor learning and skill acquisition',
      'Enhances confidence and reduces anxiety',
      'Primes neuromuscular patterns before performance',
      'Helps overcome mental barriers',
      'Accelerates recovery from injury (mental rehearsal)'
    ],
    techniques: [
      'Close eyes and visualize perfect lift execution',
      'Engage all senses: see, feel, hear the movement',
      'Practice from first-person perspective (most effective)',
      'Visualize both technique and successful outcome',
      'Include emotional state (confidence, calm, focused)',
      'Use for 3-5 minutes before training or competition'
    ],
    practiceProtocol: 'Daily practice: 5-10 minutes before bed or training. Close eyes, take 3 deep breaths. Visualize upcoming workout or specific lift. See yourself executing perfect form, feeling strong and confident. Engage all senses. Make it vivid and detailed.',
    dailyApplication: 'Before training: visualize your top sets. Before competition: visualize your lifts and desired outcome. During injury: mental rehearsal maintains neural pathways.',
    scienceBacked: 'fMRI studies show visualization activates same brain regions as physical practice. Mental practice improves performance by 10-15% on average, nearly as effective as physical practice for motor learning.',
    icon: Brain,
    color: 'text-purple-400'
  },
  {
    id: 'self-talk',
    skill: 'Positive Self-Talk & Internal Dialogue',
    category: 'motivation',
    difficulty: 'beginner',
    description: 'Consciously directing your internal dialogue to be constructive, motivating, and performance-enhancing',
    benefits: [
      'Increases motivation and effort',
      'Reduces negative thought spirals',
      'Improves pain tolerance during training',
      'Enhances confidence and self-belief',
      'Helps maintain focus under pressure'
    ],
    techniques: [
      'Replace "I can\'t" with "I can" or "I will"',
      'Use instructional cues: "Tight core", "Drive through floor"',
      'Create personal mantras for tough sets',
      'Reframe negative thoughts immediately',
      'Use third-person self-talk for emotional control',
      'Practice gratitude and positive affirmations daily'
    ],
    practiceProtocol: 'Catch yourself when using negative self-talk. Pause. Consciously reframe to neutral or positive. Before hard sets, use motivational or instructional cues. After training, acknowledge what went well (not just what didn\'t).',
    dailyApplication: 'During training: "One more rep", "You are strong", "Tight and controlled". After mistakes: "Next rep", "Learn from this". Morning routine: State 3 goals or affirmations.',
    scienceBacked: 'Research shows positive self-talk improves endurance by 15-20%, increases pain tolerance, and enhances motor learning. Athletes using structured self-talk outperform those who don\'t.',
    icon: Heart,
    color: 'text-pink-400'
  },
  {
    id: 'goal-setting',
    skill: 'Strategic Goal Setting',
    category: 'motivation',
    difficulty: 'beginner',
    description: 'Setting specific, measurable, achievable outcome and process goals to guide training and maintain motivation',
    benefits: [
      'Provides clear direction and purpose',
      'Maintains motivation long-term',
      'Allows objective progress tracking',
      'Increases training adherence',
      'Builds confidence through small wins'
    ],
    techniques: [
      'Set SMART goals: Specific, Measurable, Achievable, Relevant, Time-bound',
      'Combine outcome goals (bench 225) with process goals (train 4x/week)',
      'Break big goals into micro-goals (monthly, weekly)',
      'Write goals down and review weekly',
      'Set both performance and learning goals',
      'Adjust goals based on progress and context'
    ],
    practiceProtocol: 'Quarterly: Set 1-3 main goals. Monthly: Break into sub-goals. Weekly: Define specific process goals. Daily: Review and commit to today\'s actions. After achieving goal: Celebrate, then set new one.',
    dailyApplication: 'Start each training with clear session goal. Track progress objectively. End week reviewing what worked toward goals. Adjust training plan based on progress.',
    scienceBacked: 'Goal-setting research shows specific, challenging goals improve performance by 15-25% compared to "do your best" goals. Process goals predict success better than outcome-only goals.',
    icon: Target,
    color: 'text-blue-400'
  },
  {
    id: 'breathwork',
    skill: 'Controlled Breathing & Arousal Regulation',
    category: 'recovery',
    difficulty: 'beginner',
    description: 'Using breath control to regulate nervous system activation, reduce stress, and optimize performance state',
    benefits: [
      'Reduces pre-competition anxiety and overthinking',
      'Improves recovery between sets and workouts',
      'Enhances focus and present-moment awareness',
      'Lowers cortisol and stress hormones',
      'Improves HRV and nervous system balance'
    ],
    techniques: [
      'Box breathing: 4 sec inhale, 4 hold, 4 exhale, 4 hold',
      'Physiological sigh: 2 quick inhales, long exhale (instant calm)',
      '4-7-8 breathing: Inhale 4, hold 7, exhale 8 (before bed)',
      'Wim Hof breathing: 30 deep breaths, hold (increases arousal)',
      'Coherent breathing: 5-6 breaths/minute (HRV optimization)',
      'Match breath to activity: slow for calm, forceful for activation'
    ],
    practiceProtocol: 'Daily practice: 5 minutes box breathing morning or evening. Before training: 2-3 minutes to find optimal activation. Between sets: controlled breathing to manage heart rate. Before bed: 4-7-8 breathing for sleep.',
    dailyApplication: 'Nervous before max attempt: Box breathing 2 minutes. Between hard sets: Deep belly breaths. Overthinking: Focus solely on breath. Evening wind-down: 10 minutes slow breathing.',
    scienceBacked: 'Controlled breathing activates parasympathetic nervous system, reducing cortisol by 20-30%. Breath control improves HRV, focus, and anxiety symptoms. Used by elite military and athletes.',
    icon: Activity,
    color: 'text-green-400'
  },
  {
    id: 'pre-performance-routine',
    skill: 'Pre-Performance Routine & Rituals',
    category: 'focus',
    difficulty: 'intermediate',
    description: 'Consistent sequence of mental and physical actions before performance to enter optimal state',
    benefits: [
      'Creates consistency and confidence',
      'Triggers optimal performance state',
      'Reduces anxiety through familiarity',
      'Improves focus and concentration',
      'Provides sense of control'
    ],
    techniques: [
      'Design 2-5 minute pre-lift routine (same every time)',
      'Include physical actions (chalk hands, touch bar)',
      'Include mental preparation (visualization, breathing)',
      'Include focus cues (specific body position, gaze)',
      'Practice routine until automatic',
      'Use cue words or phrases to trigger state'
    ],
    practiceProtocol: 'Create routine: Select 3-5 actions that feel natural. Practice before every heavy set for 2 weeks. Refine based on what helps most. Make it yours - authentic to you. Use consistently in training and competition.',
    dailyApplication: 'Before max effort sets: Execute full routine. Before competition lifts: Full routine triggers familiar state. During technique work: Abbreviated version maintains quality.',
    scienceBacked: 'Research shows athletes with consistent pre-performance routines have 15-20% better performance under pressure. Routines reduce anxiety and improve focus by creating predictability.',
    icon: Zap,
    color: 'text-orange-400'
  },
  {
    id: 'growth-mindset',
    skill: 'Growth Mindset & Resilience',
    category: 'resilience',
    difficulty: 'intermediate',
    description: 'Viewing challenges and setbacks as opportunities for growth rather than threats or failures',
    benefits: [
      'Maintains motivation after setbacks',
      'Increases willingness to try difficult things',
      'Reduces fear of failure',
      'Improves learning and adaptation',
      'Builds long-term resilience and grit'
    ],
    techniques: [
      'Reframe failures as learning experiences',
      'Ask "What can I learn?" instead of "Why me?"',
      'Celebrate effort and progress, not just outcomes',
      'View abilities as developable, not fixed',
      'Seek feedback as information, not judgment',
      'Compare to past self, not others'
    ],
    practiceProtocol: 'After missed lift or bad session: Write what you learned (1-2 insights). Identify one thing to try next time. Acknowledge difficulty without catastrophizing. Review past progress to maintain perspective.',
    dailyApplication: 'Bad training day: "This is data, not failure. I\'m learning." Plateaus: "Time to adjust approach, not give up." Someone stronger: "Inspiration, not competition." Injury: "Opportunity to improve weaknesses."',
    scienceBacked: 'Carol Dweck\'s research shows growth mindset predicts long-term success better than talent. Growth-mindset athletes persist longer, learn faster, and achieve more over time.',
    icon: TrendingUp,
    color: 'text-red-400'
  }
];

const stressManagement: StressManagement[] = [
  {
    id: 'box-breathing',
    technique: 'Box Breathing (4-4-4-4)',
    type: 'acute',
    timeRequired: '2-5 minutes',
    effectiveness: 'high',
    description: 'Equal-count breath pattern to rapidly calm nervous system and reduce acute stress',
    howTo: [
      'Sit comfortably with good posture',
      'Inhale through nose for 4 seconds',
      'Hold breath for 4 seconds',
      'Exhale through mouth for 4 seconds',
      'Hold empty for 4 seconds',
      'Repeat for 5-10 cycles'
    ],
    benefits: [
      'Reduces heart rate within 2 minutes',
      'Lowers cortisol and stress hormones',
      'Improves focus and mental clarity',
      'Activates parasympathetic nervous system',
      'Easy to do anywhere, anytime'
    ],
    bestFor: [
      'Pre-competition nerves',
      'Acute stress or anxiety',
      'Between intense work sessions',
      'Before important decisions',
      'When feeling overwhelmed'
    ],
    evidence: 'Used by Navy SEALs and elite performers. Research shows 5 minutes of box breathing reduces cortisol by 20-25% and improves HRV immediately.'
  },
  {
    id: 'exercise',
    technique: 'Regular Exercise / Movement',
    type: 'preventive',
    timeRequired: '20-60 minutes',
    effectiveness: 'high',
    description: 'Physical activity is one of the most effective stress management tools available',
    howTo: [
      'Aim for 150 minutes moderate or 75 minutes vigorous per week',
      'Include both cardio and strength training',
      'Find activities you enjoy (sustainability)',
      'Exercise in nature when possible (added benefits)',
      'Use exercise as "moving meditation"',
      'Be consistent - regularity matters more than intensity'
    ],
    benefits: [
      'Reduces baseline stress levels long-term',
      'Improves sleep quality',
      'Increases stress resilience',
      'Releases endorphins and improves mood',
      'Provides mental break and perspective',
      'Improves confidence and body image'
    ],
    bestFor: [
      'Long-term stress management',
      'Building resilience',
      'Improving mood and energy',
      'Processing emotions',
      'General health and wellbeing'
    ],
    evidence: 'Meta-analyses show exercise reduces anxiety by 20-30% and depression by 25-35%. As effective as therapy for mild-moderate depression. Prevents stress-related disease.'
  },
  {
    id: 'meditation',
    technique: 'Mindfulness Meditation',
    type: 'chronic',
    timeRequired: '10-20 minutes daily',
    effectiveness: 'high',
    description: 'Non-judgmental awareness of present moment to reduce rumination and build stress tolerance',
    howTo: [
      'Sit comfortably, back straight',
      'Close eyes or soft gaze',
      'Focus attention on breath',
      'Notice when mind wanders (it will)',
      'Gently return focus to breath (no judgment)',
      'Start with 5 minutes, build to 10-20',
      'Use guided meditation apps if helpful (Headspace, Calm)'
    ],
    benefits: [
      'Reduces chronic stress and anxiety',
      'Improves emotional regulation',
      'Increases gray matter in brain (proven)',
      'Enhances focus and attention',
      'Improves sleep quality',
      'Reduces stress-related inflammation'
    ],
    bestFor: [
      'Chronic stress and anxiety',
      'Racing thoughts and worry',
      'Building mental resilience',
      'Improving focus and clarity',
      'Emotional regulation'
    ],
    evidence: '8 weeks of daily meditation reduces anxiety by 30%, increases cortical thickness in areas related to attention and emotional regulation. Used by elite athletes and CEOs.'
  },
  {
    id: 'social-connection',
    technique: 'Social Connection & Support',
    type: 'chronic',
    timeRequired: 'Ongoing',
    effectiveness: 'high',
    description: 'Maintaining strong relationships and social support network to buffer against stress',
    howTo: [
      'Prioritize quality time with friends/family weekly',
      'Join communities aligned with interests (gym, clubs)',
      'Share struggles with trusted people',
      'Offer support to others (reciprocal)',
      'Limit toxic relationships that increase stress',
      'Build network before you need it'
    ],
    benefits: [
      'Buffers against stress impact',
      'Provides perspective and problem-solving',
      'Reduces loneliness (major health risk)',
      'Increases happiness and life satisfaction',
      'Improves immune function',
      'Predicts longevity (strong predictor)'
    ],
    bestFor: [
      'Long-term stress resilience',
      'Preventing burnout',
      'Maintaining mental health',
      'Processing difficult emotions',
      'Finding meaning and purpose'
    ],
    evidence: 'Social connection is among strongest predictors of longevity and disease resistance. Loneliness is as harmful as smoking 15 cigarettes daily. Strong relationships reduce stress hormone levels.'
  },
  {
    id: 'time-in-nature',
    technique: 'Nature Exposure',
    type: 'preventive',
    timeRequired: '20-120 minutes',
    effectiveness: 'moderate',
    description: 'Spending time in natural environments to reduce stress and restore mental energy',
    howTo: [
      'Walk in parks, forests, or natural areas',
      'Aim for 20-120 minutes per session',
      '2-3 times per week minimum',
      'Leave phone behind or on silent',
      'Practice mindful presence (notice sights, sounds, smells)',
      'Combine with exercise (hiking, trail running) for double benefit'
    ],
    benefits: [
      'Reduces cortisol by 15-20%',
      'Lowers blood pressure and heart rate',
      'Improves mood and reduces rumination',
      'Restores attention and mental energy',
      'Enhances creativity and problem-solving',
      'Increases vitamin D production (sunlight)'
    ],
    bestFor: [
      'Mental fatigue and burnout',
      'Rumination and overthinking',
      'Restoring creativity',
      'General stress reduction',
      'Improving overall wellbeing'
    ],
    evidence: 'Research shows 20 minutes in nature significantly reduces stress hormones. "Forest bathing" (Japanese shinrin-yoku) improves immune function, mood, and cardiovascular health.'
  },
  {
    id: 'sleep-optimization',
    technique: 'Sleep Optimization',
    type: 'preventive',
    timeRequired: '7-9 hours nightly',
    effectiveness: 'high',
    description: 'Prioritizing quality sleep as foundation for stress resilience and recovery',
    howTo: [
      'Consistent sleep schedule (same time daily)',
      '7-9 hours for most adults',
      'Dark, cool room (65-68°F)',
      'No screens 1 hour before bed',
      'No caffeine after 2pm',
      'Wind-down routine (reading, stretching)',
      'Limit alcohol (impairs sleep quality)'
    ],
    benefits: [
      'Reduces baseline stress and cortisol',
      'Improves emotional regulation dramatically',
      'Enhances cognitive function and decision-making',
      'Supports immune function',
      'Improves physical recovery',
      'Prevents burnout and overtraining'
    ],
    bestFor: [
      'Building stress resilience',
      'Mood regulation',
      'Athletic performance and recovery',
      'Preventing chronic stress',
      'Overall health optimization'
    ],
    evidence: 'Sleep deprivation increases cortisol by 50-100%. Poor sleep is strongest predictor of next-day stress. 7-9 hours optimal for health, performance, and longevity.'
  }
];

const performanceStates: PerformanceState[] = [
  {
    id: 'flow-state',
    state: 'Flow State (Optimal Performance)',
    description: 'Complete absorption in task with effortless focus and peak performance',
    physiology: 'Moderate arousal, balanced cortisol, increased dopamine and endorphins, alpha/theta brain waves',
    performance: 'Peak performance, effortless execution, time distortion, complete focus',
    howToAchieve: [
      'Challenge matched to skill level (not too easy, not too hard)',
      'Clear goals and immediate feedback',
      'Minimal distractions',
      'Intrinsic motivation (doing for its own sake)',
      'Practice and mastery of fundamentals',
      'Let go of outcome focus, trust process'
    ],
    commonIn: [
      'Athletes "in the zone"',
      'Musicians and artists fully engaged',
      'Surgeons during complex procedures',
      'Writers, coders deep in creative work'
    ],
    pitfalls: [
      'Can\'t force flow, only create conditions',
      'Requires practice and skill development',
      'Overthinking disrupts flow state',
      'Too much or too little challenge prevents flow'
    ]
  },
  {
    id: 'optimal-arousal',
    state: 'Optimal Arousal (Yerkes-Dodson Zone)',
    description: 'Ideal activation level for task - energized but controlled, focused but flexible',
    physiology: 'Moderate heart rate elevation, heightened senses, good cortisol level, balanced sympathetic/parasympathetic',
    performance: 'Best performance for given skill level, good decision-making, adaptable',
    howToAchieve: [
      'Use breathing to regulate up or down',
      'Pre-performance routine for consistency',
      'Music or self-talk to increase arousal',
      'Relaxation techniques if too amped up',
      'Know your optimal zone through experience',
      'Different tasks need different arousal levels'
    ],
    commonIn: [
      'Competition performances',
      'Important presentations',
      'Max effort training sets',
      'High-stakes decisions'
    ],
    pitfalls: [
      'Optimal zone varies by person and task',
      'Complex tasks need lower arousal',
      'Simple tasks benefit from higher arousal',
      'Over-arousal causes anxiety, under-arousal causes lethargy'
    ]
  },
  {
    id: 'over-arousal',
    state: 'Over-Arousal / Anxiety',
    description: 'Excessive activation leading to anxiety, muscle tension, and impaired performance',
    physiology: 'High heart rate, rapid breathing, excessive cortisol, sympathetic dominance, muscle tension',
    performance: 'Impaired fine motor skills, poor decision-making, negative self-talk, performance decreases',
    howToAchieve: [
      'Happens with excessive pressure or fear',
      'Perfectionism and outcome fixation',
      'Inadequate preparation increases anxiety',
      'Excessive caffeine or stimulants',
      'Sleep deprivation and overtraining'
    ],
    commonIn: [
      'Anxious athletes',
      'Test anxiety',
      'Competition nerves',
      'Overthinking before performance'
    ],
    pitfalls: [
      'Breathing techniques to down-regulate',
      'Progressive muscle relaxation',
      'Reframe pressure as challenge',
      'Focus on process, not outcome',
      'Adequate preparation builds confidence'
    ]
  },
  {
    id: 'under-arousal',
    state: 'Under-Arousal / Low Energy',
    description: 'Insufficient activation leading to sluggishness, poor focus, and suboptimal performance',
    physiology: 'Low heart rate, low cortisol, parasympathetic dominance, low neurotransmitter activity',
    performance: 'Slow reactions, lack of motivation, poor intensity, inconsistent execution',
    howToAchieve: [
      'Inadequate sleep or recovery',
      'Lack of motivation or purpose',
      'Monotonous training without variety',
      'Overtraining and burnout',
      'Low stress/challenge (too easy)'
    ],
    commonIn: [
      'Overtraining syndrome',
      'Depression and burnout',
      'Lack of competition',
      'Training monotony'
    ],
    pitfalls: [
      'Music to increase arousal',
      'Caffeine strategically',
      'Explosive warm-up movements',
      'Competition or training partners',
      'Set challenging goals',
      'Address underlying recovery or motivation issues'
    ]
  }
];

const mentalMyths: MentalMyth[] = [
  {
    id: 'mental-toughness-innate',
    myth: 'Mental toughness is innate - you either have it or you don\'t',
    truth: 'Mental skills are trainable just like physical skills - everyone can improve',
    explanation: 'While some personality traits predispose toward mental toughness (conscientiousness, low neuroticism), research clearly shows mental skills like focus, stress tolerance, and resilience can be systematically developed through practice. Mental skills training (visualization, self-talk, goal-setting, mindfulness) improves performance by 10-20% across diverse populations. The key is treating mental training like physical training: consistent practice, progressive challenge, and patience. Athletes who believe mental skills are trainable outperform those with fixed mindsets about mental attributes.',
    evidence: 'Meta-analyses of mental skills training show consistent performance improvements across sports and domains. Mindfulness meditation physically changes brain structure in 8 weeks. Mental skills are skills.',
    icon: Brain
  },
  {
    id: 'stress-always-bad',
    myth: 'All stress is bad and should be avoided',
    truth: 'Optimal performance requires optimal stress - too little or too much both harm performance',
    explanation: 'The Yerkes-Dodson law shows performance follows an inverted-U curve with arousal. Too little stress (under-arousal) leads to boredom, lack of motivation, and poor performance. Moderate stress (eustress) is optimal - it energizes, focuses attention, and maximizes performance. Excessive stress (distress) causes anxiety and performance decline. The goal is not stress elimination but stress optimization. Elite performers actively seek challenge and pressure (optimal stress) while managing recovery. Chronic unmanaged stress is harmful, but acute stress during performance is beneficial and necessary.',
    evidence: 'Research consistently shows moderate stress enhances learning, memory, and performance. Complete stress elimination leads to under-performance. Stress management, not elimination, is the goal.',
    icon: TrendingUp
  },
  {
    id: 'motivation-required',
    myth: 'You need to feel motivated to train hard - wait until you are motivated',
    truth: 'Action creates motivation more than motivation creates action - discipline beats motivation',
    explanation: 'Motivation is a feeling that comes and goes. Relying on feeling motivated means inconsistent training and poor results. Discipline is taking action regardless of motivation. Interestingly, action often creates motivation (not the other way around). The 5-minute rule: commit to just 5 minutes. Usually, once you start, motivation follows. High performers train whether motivated or not. They have systems, routines, and habits that don\'t depend on feelings. Motivation is bonus, discipline is requirement. Build systems that work even on unmotivated days.',
    evidence: 'Behavioral research shows action precedes motivation. "Starting ritual" triggers motivation even when initially absent. Habit formation reduces reliance on motivation over time.',
    icon: Zap
  },
  {
    id: 'positive-thinking-cure-all',
    myth: 'Positive thinking alone will solve all problems',
    truth: 'Realistic optimism beats toxic positivity - acknowledge reality, then problem-solve',
    explanation: 'Blind positive thinking ("Just stay positive!") ignores real problems and prevents solutions. Realistic optimism acknowledges difficulties honestly while maintaining belief in ability to overcome them. It\'s saying "This is hard AND I can handle it" not "This is easy!" Research shows realistic optimists outperform both pessimists AND unrealistic optimists. Toxic positivity invalidates real struggles and prevents seeking help. Better approach: acknowledge the challenge, feel the emotion, then shift to problem-solving. Positive self-talk works, but it must be grounded in reality and coupled with action.',
    evidence: 'Studies show "defensive pessimism" (preparing for difficulties) outperforms naive optimism. Realistic optimism predicts success better than positive thinking alone. Action matters more than thoughts.',
    icon: Heart
  },
  {
    id: 'meditation-requires-clear-mind',
    myth: 'Good meditation means clearing your mind completely of thoughts',
    truth: 'Meditation is noticing thoughts without engaging - a wandering mind is normal',
    explanation: 'The goal of meditation is NOT to stop thinking (nearly impossible). It\'s to notice thoughts arise, then return attention to breath (or focal point) without judgment. Your mind will wander hundreds of times in 10 minutes - this is normal and expected. Each time you notice and return to breath is a "rep" - that\'s the practice. Expecting no thoughts creates frustration and failure. Instead: expect thoughts, notice them neutrally ("thinking"), gently return to breath. The skill is in the noticing and returning, not in preventing thoughts. Even experienced meditators have wandering minds.',
    evidence: 'Neuroscience shows mind-wandering is default mode network activity - completely normal. Meditation strengthens ability to notice and redirect attention, not eliminate thoughts.',
    icon: Brain
  },
  {
    id: 'mental-training-separate',
    myth: 'Mental training is separate from physical training',
    truth: 'Every training session is mental training - physical and mental are inseparable',
    explanation: 'You cannot separate mind and body - they are one integrated system. Every physical training session trains mental attributes: focus, pain tolerance, discipline, resilience, self-talk. How you approach physical training shapes mental patterns. Training through discomfort builds mental toughness. Maintaining technique when fatigued trains concentration. Showing up when unmotivated builds discipline. Conversely, mental state affects physical performance profoundly. The dichotomy is false - train both simultaneously by being intentional about mental approach during physical training.',
    evidence: 'Sports psychology research shows physical training with mental awareness produces better results than physical training alone. Mindful training enhances learning and performance.',
    icon: Activity
  }
];

export default function MentalPerformance() {
  const [selectedSkill, setSelectedSkill] = useState<MentalSkill | null>(null);
  const [selectedStress, setSelectedStress] = useState<StressManagement | null>(null);
  const [selectedState, setSelectedState] = useState<PerformanceState | null>(null);
  const [selectedMyth, setSelectedMyth] = useState<MentalMyth | null>(null);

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

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'focus': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'motivation': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'resilience': return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'recovery': return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      default: return '';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
          <h1 className="text-3xl font-bold">Mental Performance & Stress Management</h1>
          <SpeakButton 
            text="Mental Performance and Stress Management. Develop mental skills to optimize performance, manage stress, and build resilience."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Develop mental skills to optimize performance, manage stress, and build resilience
        </p>
      </div>

      <Alert className="mb-6 border-purple-500 bg-purple-500/5" data-testid="alert-mental-importance">
        <Brain className="h-4 w-4" />
        <AlertDescription>
          <strong>Mind Matters:</strong> Mental skills training improves performance by 10-20% on average. 
          The mind is trainable just like the body - consistency and practice build mental strength.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="mental-skills" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="mental-skills" data-testid="tab-mental-skills">
            Mental Skills
          </TabsTrigger>
          <TabsTrigger value="stress-management" data-testid="tab-stress-management">
            Stress Management
          </TabsTrigger>
          <TabsTrigger value="performance-states" data-testid="tab-performance-states">
            Performance States
          </TabsTrigger>
          <TabsTrigger value="building-resilience" data-testid="tab-building-resilience">
            Building Resilience
          </TabsTrigger>
          <TabsTrigger value="myths" data-testid="tab-myths">
            Myths vs Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mental-skills" className="space-y-4">
          <Card className="p-4 bg-blue-500/5 border-blue-500">
            <h3 className="font-semibold mb-3">Trainable Mental Skills</h3>
            <p className="text-sm text-muted-foreground">
              These evidence-based mental skills can be developed systematically to enhance performance and wellbeing.
            </p>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {mentalSkills.map((skill) => {
              const Icon = skill.icon;
              return (
                <Card 
                  key={skill.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedSkill(skill)}
                  data-testid={`card-skill-${skill.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0 ${skill.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-xs sm:text-sm break-words flex-1 min-w-0">{skill.skill}</h3>
                        <Badge className={`flex-shrink-0 text-xs ${getDifficultyColor(skill.difficulty)}`}>
                          {skill.difficulty}
                        </Badge>
                      </div>
                      <Badge variant="outline" className={`text-xs mb-2 ${getCategoryBadgeColor(skill.category)}`}>
                        {skill.category}
                      </Badge>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-2 break-words">{skill.description}</p>
                      <p className="text-xs text-muted-foreground">Click for techniques and practice protocol</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="stress-management" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Different stress management techniques work for different situations. Build a toolkit of strategies.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {stressManagement.map((technique) => (
              <Card 
                key={technique.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedStress(technique)}
                data-testid={`card-stress-${technique.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-xs sm:text-sm break-words flex-1 min-w-0">{technique.technique}</h3>
                      <Badge className={`flex-shrink-0 text-xs ${getEffectivenessColor(technique.effectiveness)}`}>
                        {technique.effectiveness}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <Badge variant="outline" className="text-xs capitalize flex-shrink-0">
                        {technique.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{technique.timeRequired}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-2 break-words">{technique.description}</p>
                    <p className="text-xs text-muted-foreground">Click for step-by-step and evidence</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="performance-states" className="space-y-4">
          <Alert className="border-purple-500 bg-purple-500/5">
            <Timer className="h-4 w-4" />
            <AlertDescription>
              Understanding performance states helps you recognize and regulate your activation level for optimal results.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {performanceStates.map((state) => (
              <Card 
                key={state.id}
                className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => setSelectedState(state)}
                data-testid={`card-state-${state.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-xs sm:text-sm mb-2 break-words">{state.state}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-3 break-words">{state.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="break-words"><strong>Physiology:</strong> {state.physiology.substring(0, 50)}...</div>
                      <div className="break-words"><strong>Performance:</strong> {state.performance.substring(0, 50)}...</div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Click for full details and how to achieve</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="building-resilience" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6 bg-green-500/5 border-green-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle className="h-5 w-5" />
                Physical Foundation
              </h3>
              <div className="space-y-3 text-sm">
                <p>Mental resilience starts with physical health - you cannot separate mind and body.</p>
                <ul className="space-y-2 ml-4">
                  <li><strong>Sleep 7-9 hours:</strong> Non-negotiable. Sleep deprivation destroys emotional regulation and stress tolerance.</li>
                  <li><strong>Exercise regularly:</strong> 150 min/week moderate cardio. Strength training 2-4x/week. Builds stress resilience dramatically.</li>
                  <li><strong>Nutrition quality:</strong> Adequate protein, micronutrients, hydration. Gut health affects mental health (gut-brain axis).</li>
                  <li><strong>Limit alcohol:</strong> Alcohol impairs sleep quality and increases anxiety/depression long-term despite short-term relief.</li>
                  <li><strong>Manage caffeine:</strong> No caffeine after 2pm. Excessive caffeine increases anxiety and impairs sleep.</li>
                </ul>
              </div>
            </Card>

            <Card className="p-6 bg-blue-500/5 border-blue-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <Brain className="h-5 w-5" />
                Mental Practices
              </h3>
              <div className="space-y-3 text-sm">
                <p>Daily mental practices build resilience like compound interest - small consistent actions create massive results.</p>
                <ul className="space-y-2 ml-4">
                  <li><strong>Meditation 10-20 min daily:</strong> Strongest evidence for stress reduction and resilience. Non-negotiable for optimal mental health.</li>
                  <li><strong>Gratitude practice:</strong> Write 3 things you are grateful for daily. Rewires brain for positivity. 2 minutes, huge impact.</li>
                  <li><strong>Journaling:</strong> Process emotions and thoughts. Externalizes rumination. Problem-solving becomes clearer.</li>
                  <li><strong>Limit news and social media:</strong> Information overwhelm increases anxiety. Set boundaries (30 min/day max).</li>
                  <li><strong>Learn continuously:</strong> Reading, podcasts, courses. Growth mindset and intellectual stimulation build resilience.</li>
                </ul>
              </div>
            </Card>

            <Card className="p-6 bg-purple-500/5 border-purple-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <Heart className="h-5 w-5" />
                Social & Emotional
              </h3>
              <div className="space-y-3 text-sm">
                <p>Humans are social creatures - resilience cannot be built in isolation.</p>
                <ul className="space-y-2 ml-4">
                  <li><strong>Strong relationships:</strong> Prioritize quality time with family/friends. Strongest predictor of happiness and resilience.</li>
                  <li><strong>Community involvement:</strong> Join groups aligned with interests. Sense of belonging is protective against stress.</li>
                  <li><strong>Vulnerability and sharing:</strong> Share struggles with trusted people. Isolation amplifies problems, connection reduces them.</li>
                  <li><strong>Boundary setting:</strong> Learn to say no. Protect time and energy. Boundaries prevent burnout.</li>
                  <li><strong>Seek help when needed:</strong> Therapy is not weakness. Professional help provides tools and perspective.</li>
                </ul>
              </div>
            </Card>

            <Card className="p-6 bg-orange-500/5 border-orange-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-orange-700 dark:text-orange-400">
                <Target className="h-5 w-5" />
                Purpose & Meaning
              </h3>
              <div className="space-y-3 text-sm">
                <p>Resilience is easier when life has meaning beyond yourself.</p>
                <ul className="space-y-2 ml-4">
                  <li><strong>Define your values:</strong> What matters most to you? Align actions with values. Reduces regret and increases fulfillment.</li>
                  <li><strong>Set meaningful goals:</strong> Both short and long-term. Goals provide direction and motivation through challenges.</li>
                  <li><strong>Contribute to others:</strong> Volunteer, mentor, help. Purpose beyond self increases resilience and happiness.</li>
                  <li><strong>Engage in meaningful work:</strong> Find or create meaning in your work. Purpose-driven work buffers against burnout.</li>
                  <li><strong>Cultivate spirituality/philosophy:</strong> Framework for understanding suffering and finding meaning increases resilience.</li>
                </ul>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="myths" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Mental performance is surrounded by myths and misconceptions. Here is what research actually shows.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4">
            {mentalMyths.map((myth) => {
              const Icon = myth.icon;
              return (
                <Card 
                  key={myth.id}
                  className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedMyth(myth)}
                  data-testid={`card-myth-${myth.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0 text-red-500" />
                    <div className="flex-1 min-w-0">
                      <div className="mb-2">
                        <Badge variant="outline" className="bg-red-500/10 text-xs mb-2">MYTH</Badge>
                        <h3 className="font-semibold text-xs sm:text-sm break-words">{myth.myth}</h3>
                      </div>
                      <div className="mb-2">
                        <Badge variant="outline" className="bg-green-500/10 text-xs mb-1">TRUTH</Badge>
                        <p className="text-xs sm:text-sm break-words">{myth.truth}</p>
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

      {/* Mental Skill Detail Dialog */}
      <Dialog open={!!selectedSkill} onOpenChange={() => setSelectedSkill(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedSkill && <selectedSkill.icon className={`h-5 w-5 ${selectedSkill.color}`} />}
              {selectedSkill?.skill}
            </DialogTitle>
            <DialogDescription>
              {selectedSkill?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedSkill && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getDifficultyColor(selectedSkill.difficulty)}>
                    {selectedSkill.difficulty}
                  </Badge>
                  <Badge variant="outline" className={getCategoryBadgeColor(selectedSkill.category)}>
                    {selectedSkill.category}
                  </Badge>
                </div>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedSkill.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">Techniques</h3>
                  <ul className="space-y-2">
                    {selectedSkill.techniques.map((technique, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{technique}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-2">Practice Protocol</h3>
                  <p className="text-sm">{selectedSkill.practiceProtocol}</p>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-2 text-purple-700 dark:text-purple-400">Daily Application</h3>
                  <p className="text-sm">{selectedSkill.dailyApplication}</p>
                </Card>

                <Card className="p-4 border-orange-500 bg-orange-500/5">
                  <h3 className="font-semibold mb-2 text-orange-700 dark:text-orange-400">Science-Backed Evidence</h3>
                  <p className="text-sm">{selectedSkill.scienceBacked}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Stress Management Detail Dialog */}
      <Dialog open={!!selectedStress} onOpenChange={() => setSelectedStress(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedStress?.technique}</DialogTitle>
            <DialogDescription>
              {selectedStress?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedStress && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="flex items-center gap-4">
                  <Badge className={getEffectivenessColor(selectedStress.effectiveness)}>
                    {selectedStress.effectiveness} effectiveness
                  </Badge>
                  <Badge variant="outline" className="capitalize">{selectedStress.type}</Badge>
                  <span className="text-sm">{selectedStress.timeRequired}</span>
                </div>

                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-400">How To Practice</h3>
                  <ul className="space-y-2">
                    {selectedStress.howTo.map((step, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="font-semibold text-blue-500">{idx + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">Benefits</h3>
                  <ul className="space-y-2">
                    {selectedStress.benefits.map((benefit, idx) => (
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
                    {selectedStress.bestFor.map((item, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-2 text-purple-700 dark:text-purple-400">Scientific Evidence</h3>
                  <p className="text-sm">{selectedStress.evidence}</p>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Performance State Detail Dialog */}
      <Dialog open={!!selectedState} onOpenChange={() => setSelectedState(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedState?.state}</DialogTitle>
            <DialogDescription>
              {selectedState?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedState && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <Card className="p-4 bg-blue-500/5 border-blue-500">
                  <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">Physiology</h3>
                  <p className="text-sm">{selectedState.physiology}</p>
                </Card>

                <Card className="p-4 bg-purple-500/5 border-purple-500">
                  <h3 className="font-semibold mb-2 text-purple-700 dark:text-purple-400">Performance Impact</h3>
                  <p className="text-sm">{selectedState.performance}</p>
                </Card>

                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 text-green-700 dark:text-green-400">How to Achieve This State</h3>
                  <ul className="space-y-2">
                    {selectedState.howToAchieve.map((how, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{how}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Common In</h3>
                  <ul className="space-y-2">
                    {selectedState.commonIn.map((common, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Info className="h-4 w-4 text-primary mt-0.5" />
                        <span>{common}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 border-orange-500 bg-orange-500/5">
                  <h3 className="font-semibold mb-3 text-orange-700 dark:text-orange-400">Important Considerations</h3>
                  <ul className="space-y-2">
                    {selectedState.pitfalls.map((pitfall, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
                        <span>{pitfall}</span>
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
