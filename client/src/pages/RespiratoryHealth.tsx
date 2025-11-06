import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Wind, AlertTriangle, Shield, Activity, 
  Heart, Clock, Thermometer, Leaf, AlertCircle,
  Info, CheckCircle, XCircle, Zap, Timer
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

interface RespiratoryCondition {
  id: string;
  name: string;
  description: string;
  category: 'chronic' | 'acute' | 'exercise-induced';
  triggers: string[];
  symptoms: string[];
  emergencySigns: string[];
  management: string[];
  preventionStrategies: string[];
  medicationTypes?: string[];
  safeExercises?: string[];
  unsafeActivities?: string[];
}

interface BreathingExercise {
  id: string;
  name: string;
  purpose: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  benefits: string[];
  steps: string[];
  frequency: string;
  contraindications?: string[];
}

const respiratoryConditions: RespiratoryCondition[] = [
  {
    id: 'asthma',
    name: 'Asthma',
    description: 'Chronic inflammatory disease of the airways causing episodes of wheezing, breathlessness, chest tightness, and coughing.',
    category: 'chronic',
    triggers: [
      'Allergens (pollen, dust mites, pet dander, mold)',
      'Cold air or sudden temperature changes',
      'Exercise (especially in cold, dry air)',
      'Respiratory infections (colds, flu)',
      'Air pollution and smoke',
      'Strong odors or chemical fumes',
      'Stress and strong emotions',
      'Certain medications (aspirin, NSAIDs, beta-blockers)'
    ],
    symptoms: [
      'Shortness of breath',
      'Chest tightness or pain',
      'Wheezing when exhaling',
      'Trouble sleeping due to breathing issues',
      'Coughing or wheezing attacks worsened by respiratory viruses'
    ],
    emergencySigns: [
      'Severe shortness of breath or wheezing',
      'No improvement after using quick-relief inhaler',
      'Shortness of breath with minimal activity',
      'Lips or fingernails turning blue',
      'Difficulty speaking in full sentences',
      'Peak flow readings in red zone',
      'Chest feels tight and does not improve'
    ],
    management: [
      'Use controller medications daily as prescribed',
      'Keep rescue inhaler accessible at all times',
      'Monitor symptoms and peak flow regularly',
      'Identify and avoid personal triggers',
      'Follow asthma action plan',
      'Get annual flu vaccine',
      'Maintain healthy weight through appropriate exercise'
    ],
    preventionStrategies: [
      'Use allergen-proof covers on mattresses and pillows',
      'Keep indoor humidity between 30-50%',
      'Use HEPA air filters in home',
      'Wash bedding weekly in hot water',
      'Avoid outdoor activity during high pollen counts',
      'Warm up properly before exercise',
      'Cover mouth and nose in cold weather',
      'Practice stress-reduction techniques'
    ],
    medicationTypes: [
      'Quick-relief inhalers (Short-acting beta agonists)',
      'Long-term control medications (Inhaled corticosteroids)',
      'Combination inhalers (Corticosteroid + Long-acting beta agonist)',
      'Leukotriene modifiers',
      'Biologic therapies for severe asthma'
    ],
    safeExercises: [
      'Swimming (warm, humid environment)',
      'Walking at moderate pace',
      'Yoga and tai chi',
      'Cycling at controlled intensity',
      'Indoor activities in climate-controlled environments'
    ],
    unsafeActivities: [
      'Intense outdoor running in cold/dry weather without proper warmup',
      'Activities in high-pollen environments during allergy season',
      'Scuba diving (absolute contraindication for most asthmatics)',
      'Exercise during active respiratory infection',
      'High-altitude activities without proper acclimatization'
    ]
  },
  {
    id: 'eia',
    name: 'Exercise-Induced Asthma (EIA)',
    description: 'Narrowing of airways during or after exercise, causing difficulty breathing.',
    category: 'exercise-induced',
    triggers: [
      'Intense aerobic exercise',
      'Cold, dry air during exercise',
      'High pollen or pollution levels',
      'Inadequate warm-up',
      'Dehydration',
      'Chlorine in swimming pools (for some individuals)'
    ],
    symptoms: [
      'Coughing during or after exercise',
      'Wheezing or chest tightness',
      'Shortness of breath',
      'Decreased athletic performance',
      'Symptoms appearing 5-10 minutes into exercise'
    ],
    emergencySigns: [
      'Severe breathing difficulty',
      'No improvement with rescue inhaler',
      'Inability to catch breath after stopping exercise',
      'Dizziness or chest pain with breathing difficulty'
    ],
    management: [
      'Use pre-exercise inhaler 15 minutes before activity',
      'Perform thorough 10-15 minute warm-up',
      'Breathe through nose when possible',
      'Cover mouth with scarf in cold weather',
      'Choose swimming or indoor sports when possible',
      'Stay well-hydrated',
      'Gradually increase exercise intensity over time'
    ],
    preventionStrategies: [
      'Extended warm-up period (15+ minutes)',
      'Interval training instead of continuous high-intensity',
      'Exercise in warm, humid environments when possible',
      'Avoid outdoor exercise during high pollen counts',
      'Build cardiovascular fitness gradually',
      'Practice breathing techniques during exercise'
    ],
    safeExercises: [
      'Swimming in heated pools',
      'Walking with gradual pace increases',
      'Indoor cycling',
      'Strength training with controlled breathing',
      'Sports with intermittent activity (tennis, volleyball)'
    ]
  }
];

const breathingExercises: BreathingExercise[] = [
  {
    id: 'diaphragmatic',
    name: 'Diaphragmatic Breathing',
    purpose: 'Strengthen diaphragm, increase lung capacity, and promote relaxation',
    difficulty: 'beginner',
    duration: '5-10 minutes',
    benefits: [
      'Increases oxygen intake',
      'Strengthens diaphragm muscle',
      'Reduces stress and anxiety',
      'Improves core stability',
      'Helps control breathing during exercise'
    ],
    steps: [
      'Lie on your back or sit comfortably with shoulders relaxed',
      'Place one hand on your chest and the other on your belly',
      'Breathe in slowly through your nose for 4 counts',
      'Feel your belly rise while chest remains relatively still',
      'Exhale slowly through pursed lips for 6 counts',
      'Feel your belly fall as air leaves your lungs',
      'Repeat for 5-10 minutes, twice daily'
    ],
    frequency: '2-3 times daily, 5-10 minutes per session',
    contraindications: ['Acute asthma attack', 'Severe shortness of breath']
  },
  {
    id: 'pursed-lip',
    name: 'Pursed-Lip Breathing',
    purpose: 'Keep airways open longer and reduce air trapping',
    difficulty: 'beginner',
    duration: '5 minutes',
    benefits: [
      'Slows breathing rate',
      'Keeps airways open longer',
      'Reduces work of breathing',
      'Improves ventilation',
      'Helpful during exercise and stress'
    ],
    steps: [
      'Relax your neck and shoulders',
      'Breathe in through your nose for 2 counts',
      'Purse your lips as if about to whistle',
      'Breathe out slowly through pursed lips for 4 counts',
      'Do not force the air out',
      'Repeat 4-5 times'
    ],
    frequency: 'Use during exercise, stress, or shortness of breath',
    contraindications: []
  },
  {
    id: 'box-breathing',
    name: 'Box Breathing (4-4-4-4)',
    purpose: 'Improve focus, reduce stress, and increase lung capacity',
    difficulty: 'intermediate',
    duration: '5-10 minutes',
    benefits: [
      'Reduces stress and anxiety',
      'Improves concentration',
      'Increases CO2 tolerance',
      'Enhances respiratory muscle strength',
      'Promotes mental clarity'
    ],
    steps: [
      'Sit upright with back supported',
      'Exhale all air from lungs',
      'Inhale through nose for 4 counts',
      'Hold breath for 4 counts',
      'Exhale through mouth for 4 counts',
      'Hold empty lungs for 4 counts',
      'Repeat for 5-10 minutes'
    ],
    frequency: '1-2 times daily or before stressful situations',
    contraindications: ['During asthma attack', 'If feeling dizzy, stop immediately']
  },
  {
    id: 'wim-hof',
    name: 'Power Breathing (Modified Wim Hof)',
    purpose: 'Increase oxygen saturation and lung capacity',
    difficulty: 'advanced',
    duration: '10-15 minutes',
    benefits: [
      'Significantly increases lung capacity',
      'Improves oxygen efficiency',
      'Boosts energy levels',
      'Enhances mental focus',
      'Strengthens immune response'
    ],
    steps: [
      'Sit or lie in a comfortable position',
      'Take 30-40 deep breaths: fully in, relaxed out',
      'After final exhale, hold breath as long as comfortable',
      'When needed, take a deep breath in and hold 15 seconds',
      'Exhale and return to normal breathing',
      'Repeat for 3-4 rounds',
      'IMPORTANT: Never practice in water or while driving'
    ],
    frequency: 'Once daily, preferably in morning',
    contraindications: [
      'Pregnancy',
      'Epilepsy',
      'High blood pressure (uncontrolled)',
      'Recent surgery',
      'During active asthma symptoms'
    ]
  },
  {
    id: 'alternate-nostril',
    name: 'Alternate Nostril Breathing (Nadi Shodhana)',
    purpose: 'Balance nervous system and improve respiratory efficiency',
    difficulty: 'intermediate',
    duration: '5-10 minutes',
    benefits: [
      'Balances left and right brain hemispheres',
      'Reduces stress and anxiety',
      'Improves lung function',
      'Enhances mental clarity',
      'Promotes relaxation'
    ],
    steps: [
      'Sit comfortably with straight spine',
      'Use right thumb to close right nostril',
      'Inhale slowly through left nostril for 4 counts',
      'Close left nostril with ring finger',
      'Open right nostril and exhale for 4 counts',
      'Inhale through right nostril for 4 counts',
      'Close right, open left, exhale for 4 counts',
      'This completes one round - repeat 5-10 times'
    ],
    frequency: '1-2 times daily, 5-10 minutes',
    contraindications: ['Nasal congestion', 'Sinus infection']
  },
  {
    id: 'lung-expansion',
    name: 'Rib Stretch for Lung Expansion',
    purpose: 'Increase chest wall flexibility and lung capacity',
    difficulty: 'beginner',
    duration: '5 minutes',
    benefits: [
      'Expands rib cage',
      'Increases total lung capacity',
      'Improves posture',
      'Enhances breathing efficiency',
      'Reduces chest tightness'
    ],
    steps: [
      'Stand upright with feet shoulder-width apart',
      'Exhale all air from lungs',
      'Slowly inhale to maximum capacity',
      'Hold breath for 20 seconds (or as long as comfortable)',
      'Raise arms overhead while holding',
      'Slowly lower arms and exhale completely',
      'Rest for 30 seconds and repeat 3-5 times'
    ],
    frequency: 'Once daily, preferably in morning',
    contraindications: ['During asthma flare-up', 'If experiencing chest pain']
  }
];

export default function RespiratoryHealth() {
  const [selectedCondition, setSelectedCondition] = useState<RespiratoryCondition | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<BreathingExercise | null>(null);
  const [activeTab, setActiveTab] = useState('conditions');

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500';
      case 'intermediate': return 'bg-yellow-500';
      case 'advanced': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const ConditionCard = ({ condition }: { condition: RespiratoryCondition }) => (
    <Card 
      className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
      onClick={() => setSelectedCondition(condition)}
      data-testid={`card-condition-${condition.id}`}
    >
      <div className="flex items-start gap-3">
        <Wind className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm sm:text-base md:text-lg mb-2 break-words">{condition.name}</h3>
          
          <p className="text-xs sm:text-sm text-muted-foreground mb-3 break-words">
            {condition.description}
          </p>

          <div className="flex flex-wrap gap-1 sm:gap-2">
            <Badge variant="outline" className="text-xs">
              {condition.category}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {condition.triggers.length} known triggers
            </Badge>
          </div>
        </div>
      </div>
    </Card>
  );

  const ExerciseCard = ({ exercise }: { exercise: BreathingExercise }) => (
    <Card 
      className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
      onClick={() => setSelectedExercise(exercise)}
      data-testid={`card-exercise-${exercise.id}`}
    >
      <div className="flex items-start gap-3">
        <Activity className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm sm:text-base md:text-lg mb-2 break-words">{exercise.name}</h3>
          
          <p className="text-xs sm:text-sm text-muted-foreground mb-3 break-words">
            {exercise.purpose}
          </p>

          <div className="flex flex-wrap gap-1 sm:gap-2 mb-3">
            <Badge 
              variant="outline" 
              className={`text-xs ${getDifficultyColor(exercise.difficulty)}`}
            >
              {exercise.difficulty}
            </Badge>
            <Badge variant="secondary" className="text-xs flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {exercise.duration}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {exercise.benefits.slice(0, 2).map((benefit, idx) => (
              <div key={idx} className="flex items-start gap-1">
                <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                <span className="break-words">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Respiratory Health & Lung Training</h1>
        <p className="text-muted-foreground">
          Comprehensive guide to respiratory conditions, breathing exercises, and lung capacity expansion
        </p>
      </div>

      <Alert className="mb-6" data-testid="alert-medical-disclaimer">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Medical Disclaimer:</strong> This information is for educational purposes only. 
          Always consult a licensed healthcare provider for diagnosis and treatment of respiratory conditions. 
          If you experience severe shortness of breath, chest pain, or other emergency symptoms, seek immediate medical attention.
        </AlertDescription>
      </Alert>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="conditions" data-testid="tab-conditions">
            Respiratory Conditions
          </TabsTrigger>
          <TabsTrigger value="exercises" data-testid="tab-exercises">
            Breathing Exercises
          </TabsTrigger>
          <TabsTrigger value="safety" data-testid="tab-safety">
            Safety & Prevention
          </TabsTrigger>
        </TabsList>

        <TabsContent value="conditions" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {respiratoryConditions.map((condition) => (
              <ConditionCard key={condition.id} condition={condition} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="exercises" className="space-y-4">
          <Alert className="mb-4">
            <Info className="h-4 w-4" />
            <AlertDescription>
              Start with beginner exercises and progress gradually. Stop immediately if you feel dizzy or experience discomfort.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {breathingExercises.map((exercise) => (
              <ExerciseCard key={exercise.id} exercise={exercise} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="safety" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                General Safety Guidelines
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Always carry rescue inhaler if you have asthma</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Warm up for 15+ minutes before intense exercise</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Avoid outdoor exercise during high pollen counts or poor air quality</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Practice breathing exercises when calm, not during an attack</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Stay hydrated to keep airways moist</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>Monitor air quality index before outdoor activities</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-red-500 bg-red-500/5">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-red-700 dark:text-red-400">
                <AlertCircle className="h-5 w-5" />
                When to Seek Emergency Care
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span>Severe shortness of breath or difficulty speaking</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span>Blue lips or fingernails</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span>Chest pain or pressure</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span>Confusion or altered mental state</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span>No improvement after using rescue inhaler</span>
                </div>
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <span>Rapid breathing with no relief from rest</span>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Thermometer className="h-5 w-5 text-primary" />
                Environmental Factors to Monitor
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <Leaf className="h-4 w-4 text-primary mt-0.5" />
                  <div>
                    <strong>Pollen Counts:</strong> Check daily forecasts, exercise indoors during high counts
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Wind className="h-4 w-4 text-primary mt-0.5" />
                  <div>
                    <strong>Air Quality Index (AQI):</strong> Avoid outdoor exercise when AQI &gt; 100
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Thermometer className="h-4 w-4 text-primary mt-0.5" />
                  <div>
                    <strong>Temperature:</strong> Cold air can trigger symptoms; use scarf or mask to warm inhaled air
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Zap className="h-4 w-4 text-primary mt-0.5" />
                  <div>
                    <strong>Humidity:</strong> Very dry or very humid conditions can affect breathing
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-blue-500/5 border-blue-500">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <Heart className="h-5 w-5" />
                Building Lung Capacity Over Time
              </h3>
              <div className="space-y-3 text-sm">
                <p>Progressive training can significantly improve lung capacity and respiratory efficiency:</p>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                    <div>
                      <strong>Week 1-2:</strong> Practice diaphragmatic breathing 5 min, 2x daily
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                    <div>
                      <strong>Week 3-4:</strong> Add pursed-lip breathing during light exercise
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                    <div>
                      <strong>Week 5-8:</strong> Introduce box breathing and rib stretches
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Timer className="h-4 w-4 text-blue-500 mt-0.5" />
                    <div>
                      <strong>Week 9+:</strong> Progress to advanced techniques like power breathing
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground mt-3">
                  Studies show consistent practice can increase lung capacity by 5-15% over 8-12 weeks.
                </p>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Condition Detail Dialog */}
      <Dialog open={!!selectedCondition} onOpenChange={() => setSelectedCondition(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Wind className="h-5 w-5 text-primary" />
              {selectedCondition?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedCondition?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedCondition && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                {/* Triggers */}
                <Card className="p-4 border-orange-500 bg-orange-500/5">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-orange-700 dark:text-orange-400">
                    <AlertTriangle className="h-5 w-5" />
                    Common Triggers
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {selectedCondition.triggers.map((trigger, idx) => (
                      <div key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-orange-600 mt-1">•</span>
                        <span>{trigger}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Symptoms */}
                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Symptoms
                  </h3>
                  <ul className="space-y-2">
                    {selectedCondition.symptoms.map((symptom, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                {/* Emergency Signs */}
                <Card className="p-4 border-red-500 bg-red-500/5">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-red-700 dark:text-red-400">
                    <AlertCircle className="h-5 w-5" />
                    Emergency Warning Signs
                  </h3>
                  <ul className="space-y-2">
                    {selectedCondition.emergencySigns.map((sign, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                        <span>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                {/* Management */}
                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Management Strategies
                  </h3>
                  <ul className="space-y-2">
                    {selectedCondition.management.map((strategy, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{strategy}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                {/* Prevention */}
                <Card className="p-4 bg-green-500/5 border-green-500">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-700 dark:text-green-400">
                    <Shield className="h-5 w-5" />
                    Prevention Strategies
                  </h3>
                  <ul className="space-y-2">
                    {selectedCondition.preventionStrategies.map((strategy, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{strategy}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                {/* Safe/Unsafe Activities */}
                {selectedCondition.safeExercises && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4 bg-green-500/5">
                      <h3 className="font-semibold mb-3 text-sm flex items-center gap-2 text-green-700 dark:text-green-400">
                        <CheckCircle className="h-4 w-4" />
                        Recommended Exercises
                      </h3>
                      <ul className="space-y-1">
                        {selectedCondition.safeExercises.map((exercise, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <span className="text-green-600">✓</span>
                            <span>{exercise}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>

                    {selectedCondition.unsafeActivities && (
                      <Card className="p-4 bg-red-500/5">
                        <h3 className="font-semibold mb-3 text-sm flex items-center gap-2 text-red-700 dark:text-red-400">
                          <XCircle className="h-4 w-4" />
                          Activities to Avoid
                        </h3>
                        <ul className="space-y-1">
                          {selectedCondition.unsafeActivities.map((activity, idx) => (
                            <li key={idx} className="text-sm flex items-start gap-2">
                              <span className="text-red-600">✗</span>
                              <span>{activity}</span>
                            </li>
                          ))}
                        </ul>
                      </Card>
                    )}
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Exercise Detail Dialog */}
      <Dialog open={!!selectedExercise} onOpenChange={() => setSelectedExercise(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Activity className="h-5 w-5 text-primary" />
              {selectedExercise?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedExercise?.purpose}
            </DialogDescription>
          </DialogHeader>

          {selectedExercise && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                {/* Quick Info */}
                <div className="grid grid-cols-3 gap-4">
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Difficulty</div>
                    <Badge variant="outline" className={getDifficultyColor(selectedExercise.difficulty)}>
                      {selectedExercise.difficulty}
                    </Badge>
                  </Card>
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Duration</div>
                    <div className="text-sm flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {selectedExercise.duration}
                    </div>
                  </Card>
                  <Card className="p-3">
                    <div className="text-xs font-semibold mb-1">Frequency</div>
                    <div className="text-sm">{selectedExercise.frequency}</div>
                  </Card>
                </div>

                {/* Benefits */}
                <Card className="p-4 bg-green-500/5">
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-700 dark:text-green-400">
                    <Heart className="h-5 w-5" />
                    Benefits
                  </h3>
                  <ul className="space-y-2">
                    {selectedExercise.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                {/* Steps */}
                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Step-by-Step Instructions
                  </h3>
                  <ol className="space-y-3">
                    {selectedExercise.steps.map((step, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-3">
                        <span className="font-semibold text-primary min-w-6">{idx + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </Card>

                {/* Contraindications */}
                {selectedExercise.contraindications && selectedExercise.contraindications.length > 0 && (
                  <Card className="p-4 border-red-500 bg-red-500/5">
                    <h3 className="font-semibold mb-3 flex items-center gap-2 text-red-700 dark:text-red-400">
                      <AlertTriangle className="h-5 w-5" />
                      Contraindications & Warnings
                    </h3>
                    <ul className="space-y-2">
                      {selectedExercise.contraindications.map((warning, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                          <span>{warning}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
