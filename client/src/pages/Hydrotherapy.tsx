import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Droplets, Thermometer, Snowflake, Flame, Heart, Activity,
  AlertTriangle, CheckCircle, Info, Timer, Target, Waves, Wind, Sparkles,
  AlertCircle, Zap, XCircle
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

interface HydroTherapy {
  id: string;
  name: string;
  category: 'cryotherapy' | 'thermotherapy' | 'contrast' | 'active' | 'passive' | 'specialized';
  effectiveness: 'high' | 'moderate' | 'emerging';
  waterTemp: string;
  tempRange: string;
  description: string;
  benefits: string[];
  procedure: string[];
  duration: string;
  frequency: string;
  indications: string[];
  contraindications: string[];
  physiologicalEffects: string[];
  evidenceLevel: string;
  scientificRationale: string;
  icon: any;
  color: string;
  videoUrl?: string;
}

interface TherapyBenefit {
  id: string;
  category: string;
  title: string;
  description: string;
  therapies: string[];
  mechanism: string;
  evidence: string;
  icon: any;
}

interface SafetyGuideline {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'important' | 'caution';
  conditions: string[];
  recommendations: string[];
  icon: any;
}

const hydroTherapies: HydroTherapy[] = [
  {
    id: 'cold-water-immersion',
    name: 'Cold Water Immersion (Ice Bath)',
    category: 'cryotherapy',
    effectiveness: 'high',
    waterTemp: 'Very Cold',
    tempRange: '10-15°C (50-59°F)',
    description: 'Full or partial body immersion in very cold water to reduce inflammation, muscle soreness, and accelerate recovery. Powerful tool for post-exercise recovery and inflammation management.',
    benefits: [
      'Reduces delayed onset muscle soreness (DOMS) by 20-25%',
      'Decreases inflammation and swelling rapidly',
      'Accelerates recovery between training sessions',
      'Provides analgesic (pain-relieving) effect',
      'May enhance subsequent performance',
      'Mental toughness and stress adaptation'
    ],
    procedure: [
      'Prepare ice bath at 10-15°C using ice and water',
      'Wear appropriate clothing (shorts recommended)',
      'Enter gradually - don\'t jump in',
      'Immerse to waist or chest level',
      'Stay for 10-15 minutes maximum',
      'Focus on breathing - slow and controlled',
      'Exit carefully and warm up gradually',
      'Dry off and put on warm, dry clothing'
    ],
    duration: '10-15 minutes',
    frequency: 'Post-training or competition (2-4x per week)',
    indications: [
      'Post-exercise recovery (especially high-intensity)',
      'Acute soft tissue injuries (after activity)',
      'Delayed onset muscle soreness',
      'Athletic training recovery',
      'Heat-related fatigue',
      'Overtraining symptoms'
    ],
    contraindications: [
      'Raynaud\'s disease or cold sensitivity',
      'Cardiovascular disease (consult doctor first)',
      'Hypertension (uncontrolled)',
      'Open wounds or infections',
      'Peripheral neuropathy',
      'Recent surgery (without clearance)'
    ],
    physiologicalEffects: [
      'Vasoconstriction reduces blood flow and inflammation',
      'Decreased nerve conduction velocity (reduces pain)',
      'Reduced metabolic rate and tissue damage',
      'Blunted inflammatory response',
      'Post-immersion reactive hyperemia (increased blood flow)'
    ],
    evidenceLevel: 'Grade A - Strong evidence for reducing soreness and accelerating recovery. May blunt training adaptation if used immediately after strength training.',
    scientificRationale: 'Cold water causes vasoconstriction, reducing inflammatory mediator accumulation. Post-immersion vasodilation enhances waste removal. Temperature drop slows cellular metabolism, limiting secondary tissue damage. Note: May interfere with muscle hypertrophy if used immediately post-resistance training.',
    icon: Snowflake,
    color: 'text-cyan-400',
    videoUrl: 'https://www.youtube.com/embed/pq6WHJzOkno'
  },
  {
    id: 'contrast-therapy',
    name: 'Contrast Bath Therapy',
    category: 'contrast',
    effectiveness: 'high',
    waterTemp: 'Hot & Cold Alternating',
    tempRange: 'Hot: 38-44°C, Cold: 10-18°C',
    description: 'Alternating immersion between hot and cold water creates a vascular pumping action. Excellent for circulation, reducing inflammation, and accelerating healing through thermal contrast.',
    benefits: [
      'Creates vascular pumping - enhanced circulation',
      'Reduces swelling and edema effectively',
      'Decreases pain and muscle soreness',
      'Accelerates metabolic waste removal',
      'Improves tissue healing rate',
      'Reduces chronic inflammation'
    ],
    procedure: [
      'Prepare two containers: hot (38-44°C) and cold (10-18°C)',
      'Always begin with hot immersion (3-4 minutes)',
      'Switch to cold immersion (30-60 seconds)',
      'Repeat cycle 3-5 times',
      'ALWAYS end with cold immersion',
      'Dry and elevate affected area',
      'Monitor skin response throughout'
    ],
    duration: '15-20 minutes total (including all cycles)',
    frequency: '1-2 times daily for acute issues',
    indications: [
      'Chronic inflammation',
      'Sports injuries (after acute phase - 48+ hours)',
      'Arthritis and joint stiffness',
      'Muscle soreness and tension',
      'Peripheral circulation issues (with medical clearance)',
      'Post-exercise recovery'
    ],
    contraindications: [
      'Acute inflammation (first 48 hours)',
      'Open wounds or active infection',
      'Severe peripheral vascular disease',
      'Raynaud\'s disease',
      'Impaired sensation (diabetes neuropathy)',
      'Unstable cardiovascular conditions'
    ],
    physiologicalEffects: [
      'Alternating vasodilation and vasoconstriction',
      'Enhanced local and systemic circulation',
      'Reduced inflammatory mediator accumulation',
      'Pain gate mechanism activation',
      'Increased metabolic rate and healing'
    ],
    evidenceLevel: 'Grade B - Good evidence for reducing swelling and improving circulation. Very effective for subacute injuries and chronic conditions.',
    scientificRationale: 'Alternating temperatures create a "vascular pump" effect. Hot water causes vasodilation (blood vessels expand), cold causes vasoconstriction (vessels contract). This alternation flushes metabolic waste and brings fresh nutrients and oxygen to tissues.',
    icon: Waves,
    color: 'text-blue-400',
    videoUrl: 'https://www.youtube.com/embed/VWgwJmbTFkI'
  },
  {
    id: 'hot-bath',
    name: 'Hot Bath Immersion',
    category: 'thermotherapy',
    effectiveness: 'high',
    waterTemp: 'Hot',
    tempRange: '38-42°C (100-108°F)',
    description: 'Therapeutic hot water immersion promoting deep relaxation, muscle tension release, and improved sleep quality. One of the most accessible and effective recovery tools.',
    benefits: [
      'Deep muscle relaxation and tension relief',
      'Significantly improved sleep quality (if timed correctly)',
      'Reduced chronic pain and stiffness',
      'Enhanced circulation and nutrient delivery',
      'Stress and anxiety relief',
      'Improved tissue extensibility for stretching'
    ],
    procedure: [
      'Fill bath with hot water at 38-42°C',
      'Test temperature before entry',
      'Enter slowly and sit comfortably',
      'Immerse body up to shoulders',
      'Relax for 15-20 minutes',
      'Stay hydrated - drink water before and after',
      'Exit slowly to prevent dizziness',
      'Cool down gradually, then rest'
    ],
    duration: '15-20 minutes',
    frequency: 'Daily for chronic conditions, 3-4x weekly for general wellness',
    indications: [
      'Chronic muscle tension and spasm',
      'Insomnia and sleep disorders',
      'Stress, anxiety, and mental fatigue',
      'Fibromyalgia and chronic pain',
      'Chronic back and joint pain',
      'General relaxation and recovery'
    ],
    contraindications: [
      'Pregnancy (consult doctor - especially first trimester)',
      'Cardiovascular disease (consult doctor)',
      'Hypotension (low blood pressure)',
      'Fever or acute infection',
      'Diabetes with neuropathy',
      'Multiple sclerosis (heat sensitivity)'
    ],
    physiologicalEffects: [
      'Vasodilation increases blood flow dramatically',
      'Reduced muscle spindle activity (relaxation)',
      'Decreased pain perception via gate control',
      'Activation of heat shock proteins (cellular protection)',
      'Parasympathetic nervous system activation (rest mode)'
    ],
    evidenceLevel: 'Grade A - Excellent evidence for sleep improvement, pain reduction, and relaxation. Taking a hot bath 90 minutes before bed can improve deep sleep by 10-15%.',
    scientificRationale: 'Hot water raises core body temperature. Upon exiting, the subsequent cooling mimics the natural temperature drop that signals sleep onset. Heat also activates heat shock proteins, which protect cells and reduce inflammation. Vasodilation improves nutrient delivery to tissues.',
    icon: Flame,
    color: 'text-orange-500',
    videoUrl: 'https://www.youtube.com/embed/xS0xu70RoGk'
  },
  {
    id: 'aquatic-exercise',
    name: 'Aquatic Exercise Therapy',
    category: 'active',
    effectiveness: 'high',
    waterTemp: 'Neutral to Warm',
    tempRange: '32-35°C (90-95°F)',
    description: 'Therapeutic exercises performed in water, utilizing buoyancy, resistance, and hydrostatic pressure. Ideal for rehabilitation with reduced joint stress.',
    benefits: [
      'Reduces joint stress by up to 90% in chest-deep water',
      'Provides 360-degree resistance for strength',
      'Improves cardiovascular fitness safely',
      'Enhances balance and coordination',
      'Increases strength and flexibility',
      'Safe environment for fall-risk individuals'
    ],
    procedure: [
      'Assess swimming ability and water comfort',
      'Begin in shallow water, progress to deeper',
      'Start with 5-10 minute warm-up',
      'Perform prescribed exercises using water resistance',
      'Use buoyancy aids if needed',
      'Progress intensity gradually over weeks',
      'Cool down with gentle stretching',
      'Monitor fatigue and vital signs'
    ],
    duration: '30-45 minutes',
    frequency: '2-3 times per week',
    indications: [
      'Arthritis (osteoarthritis, rheumatoid)',
      'Post-joint replacement surgery',
      'Chronic back pain',
      'Fibromyalgia',
      'Multiple sclerosis',
      'Parkinson\'s disease',
      'Obesity-related joint stress',
      'General conditioning with joint limitations'
    ],
    contraindications: [
      'Open wounds or infections',
      'Uncontrolled epilepsy',
      'Severe cardiac conditions (unstable)',
      'Incontinence',
      'Fear of water (aquaphobia)',
      'Chlorine allergy'
    ],
    physiologicalEffects: [
      'Buoyancy offloads 50-90% of body weight depending on depth',
      'Hydrostatic pressure improves venous return',
      'Water resistance strengthens muscles safely',
      'Warmth promotes muscle relaxation',
      'Proprioceptive challenge enhances balance and body awareness'
    ],
    evidenceLevel: 'Grade A - Strong evidence for arthritis, chronic pain, and post-surgical rehabilitation. Superior to land-based exercise for many joint conditions.',
    scientificRationale: 'Buoyancy reduces gravitational forces on joints, allowing pain-free movement. Water provides consistent resistance in all directions, strengthening muscles without impact. Hydrostatic pressure compresses tissues, reducing swelling and improving circulation.',
    icon: Activity,
    color: 'text-teal-400'
  },
  {
    id: 'steam-therapy',
    name: 'Steam Bath / Sauna Therapy',
    category: 'thermotherapy',
    effectiveness: 'moderate',
    waterTemp: 'Hot Humid Air',
    tempRange: '40-50°C (104-122°F) with high humidity',
    description: 'Exposure to hot, humid air promoting profuse sweating, cardiovascular benefits, and deep relaxation. Combines heat and humidity for therapeutic effects.',
    benefits: [
      'Deep muscle relaxation',
      'Improved cardiovascular function (mimics moderate exercise)',
      'Enhanced detoxification through profuse sweating',
      'Respiratory benefits - opens airways',
      'Significant stress reduction',
      'Improved skin health and circulation'
    ],
    procedure: [
      'Shower before entering (remove oils and lotions)',
      'Enter steam room and find comfortable position',
      'Start with 10-15 minutes for first session',
      'Hydrate well before and after',
      'Exit immediately if dizzy or uncomfortable',
      'Cool down gradually with lukewarm shower',
      'Rehydrate with water or electrolyte drink',
      'Rest for 15-30 minutes post-session'
    ],
    duration: '10-20 minutes',
    frequency: '2-3 times per week',
    indications: [
      'Chronic muscle tension',
      'Arthritis pain',
      'Stress and anxiety',
      'Mild respiratory congestion',
      'General wellness and recovery',
      'Cardiovascular conditioning (with clearance)'
    ],
    contraindications: [
      'Cardiovascular disease (unstable)',
      'Pregnancy (consult doctor)',
      'Hypotension (low blood pressure)',
      'Fever or acute infection',
      'Dehydration',
      'Recent alcohol consumption'
    ],
    physiologicalEffects: [
      'Profuse sweating and toxin elimination',
      'Increased heart rate (20-30 bpm) and cardiac output',
      'Systemic vasodilation improving circulation',
      'Respiratory tract moisture and mucus clearance',
      'Heat shock protein activation (cellular protection)'
    ],
    evidenceLevel: 'Grade B - Good evidence for cardiovascular health and relaxation. Regular sauna use (4-7x per week) associated with 50% reduction in cardiovascular disease mortality.',
    scientificRationale: 'Heat stress mimics moderate cardiovascular exercise, improving endothelial function and arterial compliance. Sweating eliminates metabolic waste. Heat shock proteins protect against cellular damage and reduce inflammation. Humidity opens airways and improves breathing.',
    icon: Wind,
    color: 'text-purple-400'
  },
  {
    id: 'watsu',
    name: 'Watsu (Water Shiatsu)',
    category: 'passive',
    effectiveness: 'moderate',
    waterTemp: 'Warm',
    tempRange: '34-36°C (93-97°F)',
    description: 'Passive aquatic bodywork combining massage, joint mobilization, and gentle stretching while supported in warm water. Profound relaxation and therapeutic benefits.',
    benefits: [
      'Profound relaxation and stress relief',
      'Releases deep chronic muscle tension',
      'Improves flexibility and joint mobility',
      'Reduces pain perception significantly',
      'Emotional release and mindfulness',
      'Enhanced body awareness and connection'
    ],
    procedure: [
      'Pool heated to 34-36°C for optimal comfort',
      'Patient continuously supported by trained practitioner',
      'Gentle rocking, stretching, and massage movements',
      'Continuous support ensures safety and deep relaxation',
      'Focus on breathing and present moment',
      'Session flows through various positions smoothly',
      'Gradual return to standing and full awareness',
      'Rest period recommended post-session'
    ],
    duration: '45-60 minutes',
    frequency: 'Weekly or bi-weekly for therapeutic effect',
    indications: [
      'Chronic pain syndromes',
      'Fibromyalgia',
      'Stress and anxiety disorders',
      'PTSD and trauma recovery',
      'Chronic muscle tension and spasm',
      'Limited mobility and stiffness'
    ],
    contraindications: [
      'Fear of water (aquaphobia)',
      'Uncontrolled epilepsy',
      'Incontinence',
      'Severe psychiatric conditions (unstable)',
      'Active infectious diseases',
      'Pregnancy (first trimester - consult doctor)'
    ],
    physiologicalEffects: [
      'Parasympathetic nervous system activation (deep rest mode)',
      'Significantly reduced cortisol (stress hormone)',
      'Muscle relaxation via warmth, support, and gentle movement',
      'Enhanced proprioceptive and interoceptive awareness',
      'Meditative brainwave state induction (alpha waves)'
    ],
    evidenceLevel: 'Grade C - Emerging evidence for chronic pain and psychological benefits. Strong anecdotal support and growing clinical interest.',
    scientificRationale: 'Warm water combined with gentle, supported movement triggers deep parasympathetic activation. The cradling effect creates a safe environment for nervous system regulation. Buoyancy allows pain-free stretching and mobilization impossible on land.',
    icon: Sparkles,
    color: 'text-pink-400'
  },
  {
    id: 'sitz-bath',
    name: 'Sitz Bath',
    category: 'specialized',
    effectiveness: 'high',
    waterTemp: 'Warm',
    tempRange: '37-40°C (99-104°F)',
    description: 'Shallow bath for hips and buttocks targeting pelvic and perineal regions. Highly effective for specific conditions affecting the pelvic area.',
    benefits: [
      'Reduces perineal pain and swelling',
      'Promotes healing after childbirth or surgery',
      'Relieves hemorrhoid discomfort',
      'Gently cleanses perineal area',
      'Improves blood flow to pelvic region',
      'Provides soothing, immediate relief'
    ],
    procedure: [
      'Fill sitz bath basin or shallow tub (37-40°C)',
      'Add prescribed additives if recommended (Epsom salt, etc.)',
      'Position basin over toilet or use bathtub',
      'Sit so water covers hips and buttocks',
      'Soak for 15-20 minutes',
      'Pat dry gently - never rub',
      'Repeat 2-4 times daily as prescribed',
      'Keep area clean and dry between sessions'
    ],
    duration: '15-20 minutes',
    frequency: '2-4 times daily for acute conditions',
    indications: [
      'Postpartum perineal healing',
      'Hemorrhoids (internal and external)',
      'Anal fissures',
      'Pelvic floor dysfunction',
      'Post-surgical healing (perineal, rectal)',
      'Prostatitis'
    ],
    contraindications: [
      'Severe active bleeding',
      'Unhealed surgical wounds (immediate post-op)',
      'Severe active infection (consult doctor)',
      'Extreme pain requiring immediate medical evaluation'
    ],
    physiologicalEffects: [
      'Local vasodilation increases blood flow',
      'Reduced pelvic floor muscle spasm',
      'Enhanced tissue healing through improved circulation',
      'Gentle cleansing action',
      'Pain gate activation reducing discomfort'
    ],
    evidenceLevel: 'Grade B - Well-established practice with strong clinical support for postpartum healing and hemorrhoids. Recommended by medical organizations worldwide.',
    scientificRationale: 'Warm water increases blood flow to pelvic region, delivering oxygen and nutrients for healing. Heat reduces muscle spasm and activates pain gate mechanisms. Gentle immersion cleanses without irritation.',
    icon: Heart,
    color: 'text-rose-400'
  },
  {
    id: 'underwater-treadmill',
    name: 'Underwater Treadmill Therapy',
    category: 'active',
    effectiveness: 'high',
    waterTemp: 'Neutral',
    tempRange: '32-34°C (90-93°F)',
    description: 'Walking or running on treadmill while partially submerged. Combines land-based exercise benefits with buoyancy support for safe rehabilitation.',
    benefits: [
      'Reduces joint loading by 50-90% depending on depth',
      'Improves walking pattern and gait mechanics',
      'Builds cardiovascular endurance safely',
      'Strengthens lower extremity muscles',
      'Enhances proprioception and balance',
      'Allows earlier return to walking post-injury'
    ],
    procedure: [
      'Fill tank to desired depth (waist to chest typically)',
      'Adjust water temperature to 32-34°C',
      'Patient enters tank and positions on treadmill',
      'Start treadmill at very slow speed (0.5 mph)',
      'Gradually increase speed as tolerated',
      'Monitor gait pattern, form, and pain level',
      'Progress depth and speed over multiple sessions',
      'Cool down and exit safely'
    ],
    duration: '15-30 minutes',
    frequency: '3-5 times per week during rehab phase',
    indications: [
      'Post-joint replacement rehabilitation',
      'Fracture recovery (progressive weight-bearing)',
      'Gait abnormalities and training',
      'Arthritis with pain during land walking',
      'Obesity with excessive joint stress',
      'Athletic conditioning and injury recovery'
    ],
    contraindications: [
      'Open wounds',
      'Uncontrolled cardiac conditions',
      'Severe balance deficits (without harness)',
      'Incontinence',
      'Fear of water'
    ],
    physiologicalEffects: [
      'Buoyancy reduces effective body weight dramatically',
      'Water resistance increases muscle activation compared to land',
      'Hydrostatic pressure reduces lower extremity edema',
      'Cardiovascular challenge without impact stress',
      'Enhanced proprioceptive training through water turbulence'
    ],
    evidenceLevel: 'Grade A - Excellent evidence for post-surgical rehabilitation and gait training. Allows earlier mobilization and faster recovery than land-based therapy alone.',
    scientificRationale: 'Water depth determines percentage of body weight support. Chest-deep water reduces load by ~80%, allowing pain-free gait practice. Water resistance provides strength training while walking. Gradual progression from deeper to shallower water bridges gap to full weight-bearing.',
    icon: Target,
    color: 'text-emerald-400'
  }
];

const therapyBenefits: TherapyBenefit[] = [
  {
    id: 'pain-relief',
    category: 'Pain Management',
    title: 'Pain Reduction & Management',
    description: 'Hydrotherapy provides powerful pain relief through multiple mechanisms, often rivaling medication in effectiveness.',
    therapies: ['Cold Water Immersion', 'Hot Bath', 'Contrast Therapy', 'Watsu', 'Aquatic Exercise'],
    mechanism: 'Cold reduces inflammation and nerve conduction. Heat activates pain gate mechanisms and promotes endorphin release. Water buoyancy reduces mechanical stress on painful joints and tissues.',
    evidence: 'Grade A - Multiple systematic reviews show hydrotherapy reduces pain by 20-40% across various conditions including arthritis, fibromyalgia, and chronic back pain.',
    icon: Heart
  },
  {
    id: 'muscle-recovery',
    category: 'Athletic Recovery',
    title: 'Accelerated Muscle Recovery',
    description: 'Reduces muscle soreness, speeds recovery between training sessions, and enhances performance readiness.',
    therapies: ['Cold Water Immersion', 'Contrast Therapy', 'Hot Bath', 'Aquatic Exercise'],
    mechanism: 'Cold reduces inflammatory response and metabolic demand. Contrast therapy creates vascular pumping effect removing metabolic waste. Heat improves blood flow delivering nutrients for repair.',
    evidence: 'Grade A - Consistent evidence that cold water immersion reduces DOMS by 20-25% and improves recovery markers. Most effective when used strategically (not immediately after hypertrophy training).',
    icon: Activity
  },
  {
    id: 'circulation',
    category: 'Cardiovascular Health',
    title: 'Enhanced Circulation',
    description: 'Improves blood flow, reduces swelling, and supports cardiovascular health through temperature-induced vascular changes.',
    therapies: ['Contrast Therapy', 'Hot Bath', 'Steam Therapy', 'Aquatic Exercise'],
    mechanism: 'Heat causes vasodilation (vessel expansion) increasing blood flow. Cold causes vasoconstriction (vessel contraction). Alternating creates pumping action. Hydrostatic pressure improves venous return.',
    evidence: 'Grade A - Well-established. Regular sauna use reduces cardiovascular mortality by up to 50%. Contrast therapy significantly reduces edema and improves circulation markers.',
    icon: Heart
  },
  {
    id: 'stress-reduction',
    category: 'Mental Health',
    title: 'Stress Reduction & Relaxation',
    description: 'Activates parasympathetic nervous system, reduces cortisol, and promotes deep mental relaxation.',
    therapies: ['Hot Bath', 'Steam Therapy', 'Watsu', 'Aquatic Exercise'],
    mechanism: 'Warm water activates parasympathetic (rest and digest) nervous system. Reduces cortisol and adrenaline. Buoyancy creates supportive, womb-like environment. Mindful movement enhances relaxation response.',
    evidence: 'Grade B - Strong evidence that hydrotherapy reduces anxiety, depression, and stress markers. Hot bathing before bed significantly improves sleep quality.',
    icon: Sparkles
  },
  {
    id: 'inflammation',
    category: 'Inflammation Control',
    title: 'Inflammation Reduction',
    description: 'Reduces acute and chronic inflammation, supporting healing and reducing disease risk.',
    therapies: ['Cold Water Immersion', 'Contrast Therapy', 'Hot Bath (chronic only)'],
    mechanism: 'Cold directly reduces inflammatory mediator release and cellular metabolic rate. Heat (chronic inflammation only) improves circulation and activates heat shock proteins which are anti-inflammatory.',
    evidence: 'Grade A - Cold therapy is gold standard for acute inflammation. Contrast therapy effective for chronic inflammation. Hot therapy contraindicated for acute inflammation but beneficial for chronic.',
    icon: Flame
  },
  {
    id: 'joint-health',
    category: 'Joint & Arthritis',
    title: 'Joint Health & Arthritis Relief',
    description: 'Reduces joint pain, improves mobility, and slows arthritis progression through reduced mechanical stress and improved circulation.',
    therapies: ['Aquatic Exercise', 'Hot Bath', 'Contrast Therapy', 'Underwater Treadmill'],
    mechanism: 'Buoyancy offloads joints by 50-90%. Warmth reduces stiffness and improves tissue extensibility. Gentle exercise maintains cartilage health without impact stress. Hydrostatic pressure reduces swelling.',
    evidence: 'Grade A - Strongest evidence of any intervention for arthritis. Aquatic therapy superior to land-based for pain reduction and function improvement in osteoarthritis and rheumatoid arthritis.',
    icon: Target
  }
];

const safetyGuidelines: SafetyGuideline[] = [
  {
    id: 'cardiovascular',
    title: 'Cardiovascular Precautions',
    description: 'Temperature extremes stress the cardiovascular system. Take precautions if you have heart conditions.',
    severity: 'critical',
    conditions: [
      'Heart disease (any type)',
      'Uncontrolled hypertension',
      'Recent heart attack or stroke',
      'Arrhythmias',
      'Severe atherosclerosis'
    ],
    recommendations: [
      'Get medical clearance before starting any hydrotherapy program',
      'Avoid extreme temperature contrasts',
      'Start with shorter durations and moderate temperatures',
      'Never use hot therapy immediately after cold therapy without cooling period',
      'Monitor heart rate and stop if it exceeds safe limits',
      'Stay well-hydrated',
      'Have someone nearby, especially for first sessions'
    ],
    icon: Heart
  },
  {
    id: 'temperature-safety',
    title: 'Temperature Guidelines',
    description: 'Proper temperature ranges prevent burns, hypothermia, and maximize therapeutic benefits.',
    severity: 'important',
    conditions: [
      'Cold therapy: 10-15°C (50-59°F)',
      'Contrast cold: 10-18°C (50-65°F)',
      'Neutral therapy: 32-35°C (90-95°F)',
      'Warm therapy: 37-40°C (99-104°F)',
      'Hot therapy: 38-42°C (100-108°F)',
      'Steam/Sauna: 40-50°C (104-122°F)'
    ],
    recommendations: [
      'Always test water temperature before full immersion',
      'Use thermometer for accuracy - don\'t guess',
      'Gradual entry - don\'t jump into extreme temperatures',
      'Monitor skin for excessive redness or numbness',
      'Reduce temperature if experiencing dizziness or nausea',
      'Exit immediately if experiencing chest pain or severe discomfort',
      'Cool down gradually from hot therapy'
    ],
    icon: Thermometer
  },
  {
    id: 'timing-acute-injury',
    title: 'Acute Injury Protocol',
    description: 'Timing matters critically for acute injuries. Wrong therapy at wrong time can worsen injury.',
    severity: 'critical',
    conditions: [
      'Fresh injury (0-48 hours)',
      'Acute inflammation',
      'New swelling',
      'Recent trauma',
      'Post-surgical (first week)'
    ],
    recommendations: [
      'First 48-72 hours: ONLY use cold therapy',
      'Never use heat on acute injuries - it increases swelling',
      'Cold: 15-20 minutes every 2-3 hours',
      'Elevate injured area above heart when possible',
      'After 48-72 hours: Can begin contrast therapy',
      'Wait 5-7 days before hot therapy on injuries',
      'Always consult healthcare provider for severe injuries'
    ],
    icon: AlertTriangle
  },
  {
    id: 'pregnancy',
    title: 'Pregnancy Considerations',
    description: 'Pregnant women must avoid hyperthermia and extreme temperature changes.',
    severity: 'critical',
    conditions: [
      'Any trimester of pregnancy',
      'Trying to conceive',
      'Recently postpartum (consult doctor)'
    ],
    recommendations: [
      'Avoid hot tubs, saunas, and hot baths over 40°C (104°F)',
      'Limit bath temperature to 37-38°C (99-100°F)',
      'Limit hot water exposure to 10-15 minutes',
      'Exit immediately if feeling overheated or dizzy',
      'Cold therapy generally safe but avoid full-body immersion',
      'Aquatic exercise excellent for pregnancy (with clearance)',
      'Always consult OB/GYN before starting any hydrotherapy'
    ],
    icon: Heart
  },
  {
    id: 'medication-interactions',
    title: 'Medication & Supplement Interactions',
    description: 'Certain medications interact with temperature therapies. Know your medications.',
    severity: 'important',
    conditions: [
      'Blood pressure medications',
      'Blood thinners',
      'Diuretics',
      'Diabetes medications',
      'Sedatives or muscle relaxants'
    ],
    recommendations: [
      'Inform healthcare provider before starting hydrotherapy',
      'Blood pressure meds: Monitor for dizziness, especially with heat',
      'Blood thinners: Avoid aggressive cold (increased bleeding risk)',
      'Diuretics: Increased dehydration risk - hydrate well',
      'Diabetes meds: Monitor blood sugar before and after',
      'Be extra cautious combining sedatives with heat (drowsiness)',
      'Keep medication list updated and share with therapists'
    ],
    icon: AlertTriangle
  },
  {
    id: 'hydration',
    title: 'Hydration Requirements',
    description: 'All hydrotherapy causes fluid shifts. Proper hydration is essential for safety and effectiveness.',
    severity: 'important',
    conditions: [
      'All hot water therapy',
      'Steam and sauna',
      'Extended aquatic exercise',
      'Multiple daily sessions',
      'Exercising in water'
    ],
    recommendations: [
      'Drink 16-20 oz water 1-2 hours before session',
      'Sip water during longer sessions (bring water bottle)',
      'Drink 16-24 oz water within 30 minutes after session',
      'Monitor urine color - should be pale yellow',
      'Add electrolytes for sessions over 30 minutes',
      'Avoid alcohol before and immediately after hydrotherapy',
      'Watch for signs of dehydration: dark urine, dizziness, headache'
    ],
    icon: Droplets
  }
];

export default function Hydrotherapy() {
  const [selectedTherapy, setSelectedTherapy] = useState<HydroTherapy | null>(null);
  const [selectedBenefit, setSelectedBenefit] = useState<TherapyBenefit | null>(null);
  const [selectedSafety, setSelectedSafety] = useState<SafetyGuideline | null>(null);

  const getEffectivenessColor = (effectiveness: string) => {
    switch (effectiveness) {
      case 'high':
        return 'bg-green-500';
      case 'moderate':
        return 'bg-yellow-500';
      case 'emerging':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500';
      case 'important':
        return 'bg-orange-500';
      case 'caution':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const TherapyCard = ({ therapy }: { therapy: HydroTherapy }) => {
    const Icon = therapy.icon;
    return (
      <Card 
        className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
        onClick={() => setSelectedTherapy(therapy)}
        data-testid={`card-therapy-${therapy.id}`}
        role="button"
        tabIndex={0}
      >
        <div className="flex items-start gap-3">
          <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${therapy.color} flex-shrink-0`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-sm sm:text-base md:text-lg break-words flex-1 min-w-0">{therapy.name}</h3>
              <Badge className={`${getEffectivenessColor(therapy.effectiveness)} text-xs flex-shrink-0`}>
                {therapy.effectiveness}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 break-words">{therapy.description}</p>
            
            <div className="grid grid-cols-2 gap-2 text-xs mb-3">
              <div>
                <span className="text-muted-foreground">Temperature:</span>
                <div className="font-medium break-words">{therapy.waterTemp}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Duration:</span>
                <div className="font-medium break-words">{therapy.duration}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              <Badge variant="outline" className="text-xs">
                {therapy.category}
              </Badge>
              {therapy.videoUrl && (
                <Badge variant="outline" className="text-xs">
                  Video Available
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  const BenefitCard = ({ benefit }: { benefit: TherapyBenefit }) => {
    const Icon = benefit.icon;
    return (
      <Card 
        className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
        onClick={() => setSelectedBenefit(benefit)}
        data-testid={`card-benefit-${benefit.id}`}
        role="button"
        tabIndex={0}
      >
        <div className="flex items-start gap-3">
          <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="mb-2">
              <Badge variant="secondary" className="text-xs mb-2">
                {benefit.category}
              </Badge>
              <h3 className="font-semibold text-sm sm:text-base md:text-lg break-words">{benefit.title}</h3>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 break-words">{benefit.description}</p>
            
            <div className="text-xs text-muted-foreground break-words">
              <strong>Best therapies:</strong> {benefit.therapies.slice(0, 2).join(', ')}
              {benefit.therapies.length > 2 && ` +${benefit.therapies.length - 2} more`}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  const SafetyCard = ({ safety }: { safety: SafetyGuideline }) => {
    const Icon = safety.icon;
    return (
      <Card 
        className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
        onClick={() => setSelectedSafety(safety)}
        data-testid={`card-safety-${safety.id}`}
        role="button"
        tabIndex={0}
      >
        <div className="flex items-start gap-3">
          <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-destructive flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-sm sm:text-base md:text-lg break-words flex-1 min-w-0">{safety.title}</h3>
              <Badge className={`${getSeverityColor(safety.severity)} text-xs flex-shrink-0`}>
                {safety.severity}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 break-words">{safety.description}</p>
            
            <div className="text-xs text-muted-foreground break-words">
              <strong>Key conditions:</strong> {safety.conditions.slice(0, 2).join(', ')}
              {safety.conditions.length > 2 && ` +${safety.conditions.length - 2} more`}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Hydrotherapy Library</h1>
        <p className="text-muted-foreground mt-1">Evidence-based water therapy protocols for healing, recovery, and wellness</p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Hydrotherapy uses water temperature and pressure for therapeutic effects. From ancient civilizations to modern medicine, water remains one of the most powerful healing tools available.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="therapies" className="w-full">
        <TabsList className="grid w-full grid-cols-4" data-testid="tabs-hydrotherapy">
          <TabsTrigger value="therapies" data-testid="tab-therapies">Therapies</TabsTrigger>
          <TabsTrigger value="benefits" data-testid="tab-benefits">Benefits & Uses</TabsTrigger>
          <TabsTrigger value="protocols" data-testid="tab-protocols">Protocols</TabsTrigger>
          <TabsTrigger value="safety" data-testid="tab-safety">Safety</TabsTrigger>
        </TabsList>

        <TabsContent value="therapies" className="space-y-4 mt-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Water-Based Therapies</h2>
            <p className="text-sm text-muted-foreground">
              Click any therapy to view detailed protocols, scientific rationale, and evidence levels
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {hydroTherapies.map((therapy) => (
              <TherapyCard key={therapy.id} therapy={therapy} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="benefits" className="space-y-4 mt-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Therapeutic Benefits</h2>
            <p className="text-sm text-muted-foreground">
              Understand the mechanisms and evidence behind hydrotherapy's healing effects
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {therapyBenefits.map((benefit) => (
              <BenefitCard key={benefit.id} benefit={benefit} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="protocols" className="space-y-4 mt-4">
          <div>
            <h2 className="text-xl font-semibold mb-4">Treatment Protocols by Condition</h2>
          </div>

          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Post-Exercise Recovery
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium">Immediately Post-Workout (0-30 min):</p>
                  <p className="text-muted-foreground">Cold Water Immersion (10-15°C) for 10-15 minutes. Reduces inflammation and accelerates recovery.</p>
                </div>
                <div>
                  <p className="font-medium">Evening Same Day:</p>
                  <p className="text-muted-foreground">Hot Bath (38-40°C) for 15-20 minutes. Promotes relaxation and sleep quality.</p>
                </div>
                <div>
                  <p className="font-medium">Next Day:</p>
                  <p className="text-muted-foreground">Contrast Therapy or Aquatic Exercise. Reduces soreness and maintains mobility.</p>
                </div>
                <Alert className="mt-3">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <strong>Important:</strong> Avoid cold therapy immediately after strength training if muscle growth is the goal. Wait 3-4 hours or save cold therapy for non-hypertrophy days.
                  </AlertDescription>
                </Alert>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                Chronic Pain Management
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium">Daily Foundation:</p>
                  <p className="text-muted-foreground">Hot Bath (38-42°C) for 15-20 minutes daily, ideally before bed. Reduces pain and improves sleep.</p>
                </div>
                <div>
                  <p className="font-medium">Flare-Up Management:</p>
                  <p className="text-muted-foreground">Contrast Therapy 2x daily during flare-ups. Reduces inflammation while maintaining circulation.</p>
                </div>
                <div>
                  <p className="font-medium">Long-term Management:</p>
                  <p className="text-muted-foreground">Aquatic Exercise 2-3x weekly. Builds strength and function without impact stress.</p>
                </div>
                <div className="text-xs text-muted-foreground mt-3">
                  <SpeakButton text="For chronic pain: consistency is more important than intensity. Daily gentle heat therapy often superior to occasional intensive treatments." />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Acute Injury (First 72 Hours)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium">First 48-72 Hours:</p>
                  <p className="text-muted-foreground">Cold therapy ONLY. 15-20 minutes every 2-3 hours. Reduces swelling and tissue damage.</p>
                </div>
                <Alert className="mt-3">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <strong>Critical:</strong> NO heat therapy during acute phase. Heat increases inflammation and swelling, worsening injury.
                  </AlertDescription>
                </Alert>
                <div>
                  <p className="font-medium">After 72 Hours:</p>
                  <p className="text-muted-foreground">Can begin gentle Contrast Therapy. Promotes healing while managing inflammation.</p>
                </div>
                <div>
                  <p className="font-medium">After 5-7 Days:</p>
                  <p className="text-muted-foreground">Hot therapy safe once swelling controlled. Improves circulation for healing.</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Stress & Sleep Optimization
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium">Evening Routine (90 min before bed):</p>
                  <p className="text-muted-foreground">Hot Bath (38-40°C) for 20 minutes. Body cooling afterward signals sleep onset.</p>
                </div>
                <div>
                  <p className="font-medium">Weekly Deep Relaxation:</p>
                  <p className="text-muted-foreground">Steam/Sauna 2-3x weekly. Profound stress reduction and cardiovascular benefits.</p>
                </div>
                <div>
                  <p className="font-medium">Therapeutic Option:</p>
                  <p className="text-muted-foreground">Watsu weekly or bi-weekly. Deep nervous system regulation for chronic stress or trauma.</p>
                </div>
                <div className="text-xs text-muted-foreground mt-3">
                  <SpeakButton text="Hot bathing 90 minutes before bed can improve deep sleep by 10-15%. The subsequent cooling mimics natural sleep preparation." />
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="safety" className="space-y-4 mt-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Safety Guidelines & Contraindications</h2>
            <p className="text-sm text-muted-foreground">
              Essential safety information for safe and effective hydrotherapy practice
            </p>
          </div>

          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Medical Clearance Required:</strong> If you have cardiovascular disease, pregnancy, or any serious medical condition, consult your healthcare provider before starting hydrotherapy.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4 md:grid-cols-2">
            {safetyGuidelines.map((safety) => (
              <SafetyCard key={safety.id} safety={safety} />
            ))}
          </div>

          <Card className="p-6 border-orange-500/50">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              When to Stop Immediately
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Chest pain, severe shortness of breath, or heart palpitations</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Severe dizziness, nausea, or feeling faint</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Excessive shivering or inability to warm up after cold therapy</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Burning sensation, excessive redness, or blistering from heat</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Numbness, tingling, or loss of sensation from cold</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Severe headache or confusion</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Any unexpected severe pain or discomfort</span>
              </li>
            </ul>
            <p className="text-xs text-muted-foreground mt-4">
              Exit the water immediately and seek medical attention if experiencing any of these symptoms.
            </p>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Therapy Detail Dialog */}
      <Dialog open={!!selectedTherapy} onOpenChange={() => setSelectedTherapy(null)}>
        <DialogContent className="w-[95vw] max-w-3xl h-[90vh] max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedTherapy && <selectedTherapy.icon className={`h-6 w-6 ${selectedTherapy.color}`} />}
              {selectedTherapy?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedTherapy?.description}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[calc(90vh-180px)] pr-4">
            {selectedTherapy && (
              <div className="space-y-6">
                {selectedTherapy.videoUrl && (
                  <div className="aspect-video rounded-md overflow-hidden bg-muted">
                    <iframe
                      width="100%"
                      height="100%"
                      src={selectedTherapy.videoUrl}
                      title={selectedTherapy.name}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                      className="w-full h-full"
                    ></iframe>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium mb-1">Temperature Range</p>
                    <p className="text-sm text-muted-foreground">{selectedTherapy.tempRange}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Duration</p>
                    <p className="text-sm text-muted-foreground">{selectedTherapy.duration}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Frequency</p>
                    <p className="text-sm text-muted-foreground">{selectedTherapy.frequency}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Effectiveness</p>
                    <Badge className={getEffectivenessColor(selectedTherapy.effectiveness)}>
                      {selectedTherapy.effectiveness}
                    </Badge>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Scientific Rationale</h4>
                    <SpeakButton text={selectedTherapy.scientificRationale} />
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedTherapy.scientificRationale}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Evidence Level</h4>
                    <SpeakButton text={selectedTherapy.evidenceLevel} />
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedTherapy.evidenceLevel}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Benefits</h4>
                    <SpeakButton text={`Benefits include: ${selectedTherapy.benefits.join('. ')}`} />
                  </div>
                  <ul className="space-y-2">
                    {selectedTherapy.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Procedure</h4>
                    <SpeakButton text={`Step-by-step procedure: ${selectedTherapy.procedure.join('. Then, ')}`} />
                  </div>
                  <ol className="space-y-2">
                    {selectedTherapy.procedure.map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="font-medium text-primary">{i + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Physiological Effects</h4>
                  <ul className="space-y-2">
                    {selectedTherapy.physiologicalEffects.map((effect, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Zap className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                        <span>{effect}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Indications (Best For)</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTherapy.indications.map((indication, i) => (
                      <Badge key={i} variant="secondary">{indication}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    Contraindications (Do Not Use If)
                  </h4>
                  <ul className="space-y-2">
                    {selectedTherapy.contraindications.map((contra, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <XCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <span>{contra}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Benefit Detail Dialog */}
      <Dialog open={!!selectedBenefit} onOpenChange={() => setSelectedBenefit(null)}>
        <DialogContent className="w-[95vw] max-w-2xl h-[90vh] max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedBenefit && <selectedBenefit.icon className="h-6 w-6 text-primary" />}
              {selectedBenefit?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedBenefit?.description}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[calc(90vh-180px)] pr-4">
            {selectedBenefit && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">How It Works</h4>
                    <SpeakButton text={selectedBenefit.mechanism} />
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedBenefit.mechanism}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Scientific Evidence</h4>
                    <SpeakButton text={selectedBenefit.evidence} />
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedBenefit.evidence}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Recommended Therapies</h4>
                  <div className="space-y-2">
                    {selectedBenefit.therapies.map((therapyName, i) => {
                      const therapy = hydroTherapies.find(t => t.name === therapyName);
                      return therapy ? (
                        <div 
                          key={i}
                          className="flex items-center justify-between p-3 border rounded-md hover-elevate cursor-pointer"
                          onClick={() => {
                            setSelectedBenefit(null);
                            setSelectedTherapy(therapy);
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <therapy.icon className={`h-5 w-5 ${therapy.color}`} />
                            <span className="font-medium text-sm">{therapy.name}</span>
                          </div>
                          <Badge className={getEffectivenessColor(therapy.effectiveness)} variant="outline">
                            {therapy.effectiveness}
                          </Badge>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Safety Detail Dialog */}
      <Dialog open={!!selectedSafety} onOpenChange={() => setSelectedSafety(null)}>
        <DialogContent className="w-[95vw] max-w-2xl h-[90vh] max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedSafety && <selectedSafety.icon className="h-6 w-6 text-destructive" />}
              {selectedSafety?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedSafety?.description}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[calc(90vh-180px)] pr-4">
            {selectedSafety && (
              <div className="space-y-6">
                <Alert variant={selectedSafety.severity === 'critical' ? 'destructive' : 'default'}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Severity Level:</strong> {selectedSafety.severity.toUpperCase()}
                  </AlertDescription>
                </Alert>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Affected Conditions</h4>
                    <SpeakButton text={`Conditions include: ${selectedSafety.conditions.join('. ')}`} />
                  </div>
                  <ul className="space-y-2">
                    {selectedSafety.conditions.map((condition, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <AlertCircle className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" />
                        <span>{condition}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Safety Recommendations</h4>
                    <SpeakButton text={`Recommendations: ${selectedSafety.recommendations.join('. ')}`} />
                  </div>
                  <ul className="space-y-2">
                    {selectedSafety.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
