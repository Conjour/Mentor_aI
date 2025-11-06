import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, Brain, Heart, Zap, Users, Timer, Dumbbell, Wind, Target,
  AlertTriangle, CheckCircle, Info, Sparkles, Stethoscope, Shield, 
  AlertCircle, XCircle, TrendingUp, BookOpen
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

interface PhysioTechnique {
  id: string;
  name: string;
  category: 'manual-therapy' | 'exercise' | 'electrotherapy' | 'neuro-rehab' | 'sports-rehab' | 'pain-management';
  effectiveness: 'high' | 'moderate' | 'emerging';
  bodyPart: string[];
  description: string;
  benefits: string[];
  procedure: string[];
  duration: string;
  frequency: string;
  precautions: string[];
  contraindications: string[];
  physiologicalEffects: string[];
  evidenceLevel: string;
  scientificRationale: string;
  icon: any;
  color: string;
  videoUrl?: string;
}

interface ClinicalApplication {
  id: string;
  condition: string;
  category: string;
  description: string;
  recommendedTechniques: string[];
  protocol: string;
  expectedOutcomes: string[];
  timeframe: string;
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

const physioTechniques: PhysioTechnique[] = [
  {
    id: 'joint-mobilization',
    name: 'Joint Mobilization',
    category: 'manual-therapy',
    effectiveness: 'high',
    bodyPart: ['Spine', 'Shoulders', 'Hips', 'Knees', 'Ankles'],
    description: 'Skilled passive movement of skeletal joints using graded forces to restore motion, reduce pain, and improve function. One of the most effective manual therapy techniques.',
    benefits: [
      'Reduces joint pain by 30-50% in most conditions',
      'Improves range of motion significantly',
      'Decreases muscle guarding and spasm',
      'Enhances synovial fluid circulation',
      'Promotes cartilage health',
      'Reduces need for pain medication'
    ],
    procedure: [
      'Position patient comfortably with target joint accessible',
      'Stabilize proximal segment firmly but comfortably',
      'Apply graded oscillatory force to distal segment',
      'Use Maitland Grades I-IV based on tissue resistance and pain',
      'Grade I-II for pain relief (small amplitude, early range)',
      'Grade III-IV for stiffness (larger amplitude, end range)',
      'Perform 30-60 second bouts with brief rest intervals',
      'Monitor patient response continuously and adjust'
    ],
    duration: '10-15 minutes per joint',
    frequency: '2-3 times per week for 4-6 weeks',
    precautions: ['Acute inflammation', 'Healing fractures', 'Hypermobility syndromes', 'Osteoporosis (use lower grades)'],
    contraindications: ['Unstable fractures', 'Active infection', 'Malignancy in area', 'Severe vascular disorders', 'Cauda equina syndrome'],
    physiologicalEffects: [
      'Mechanoreceptor stimulation gates pain signals',
      'Improved synovial fluid exchange nourishes cartilage',
      'Reduced muscle guarding via reflex inhibition',
      'Enhanced proprioceptive input',
      'Neurophysiological pain modulation'
    ],
    evidenceLevel: 'Grade A - Excellent evidence for spinal and peripheral joints. Meta-analyses show consistent pain reduction and mobility improvement for various musculoskeletal conditions.',
    scientificRationale: 'Joint mobilization works through multiple mechanisms: mechanical (breaking adhesions, improving fluid dynamics), neurophysiological (pain gate activation, descending pain inhibition), and psychological (reduced fear-avoidance). Graded oscillations provide different therapeutic effects based on amplitude and position in range.',
    icon: Target,
    color: 'text-blue-500',
    videoUrl: 'https://www.youtube.com/embed/x-xTttimcNk'
  },
  {
    id: 'soft-tissue-mobilization',
    name: 'Soft Tissue Mobilization & Myofascial Release',
    category: 'manual-therapy',
    effectiveness: 'high',
    bodyPart: ['Full Body', 'Back', 'Neck', 'Legs', 'Arms'],
    description: 'Manual techniques targeting muscles, fascia, and connective tissue to reduce restrictions, improve circulation, and restore optimal tissue mechanics.',
    benefits: [
      'Reduces muscle tension and trigger points',
      'Improves tissue flexibility and extensibility',
      'Enhances blood flow and lymphatic drainage',
      'Breaks down scar tissue and adhesions',
      'Relieves referred pain patterns',
      'Restores optimal muscle length-tension relationships'
    ],
    procedure: [
      'Assess tissue quality - identify restrictions, trigger points, adhesions',
      'Apply sustained pressure to myofascial restrictions',
      'Use progressive techniques: effleurage → petrissage → friction → trigger point',
      'Hold sustained pressure on trigger points 30-90 seconds',
      'Apply cross-fiber friction to break adhesions',
      'Progress from superficial to deep tissue work',
      'Integrate active movement with mobilization',
      'End with gentle soothing strokes'
    ],
    duration: '15-30 minutes',
    frequency: '1-3 times per week',
    precautions: ['Recent trauma', 'Bruising tendency', 'Anticoagulant use', 'Skin conditions', 'Varicose veins'],
    contraindications: ['Deep vein thrombosis', 'Open wounds', 'Acute inflammation', 'Tumors', 'Severe atherosclerosis'],
    physiologicalEffects: [
      'Increased local blood flow and oxygen delivery',
      'Enhanced waste product removal',
      'Reduced muscle tone via reflex mechanisms',
      'Fascial restriction release',
      'Trigger point deactivation',
      'Improved tissue compliance'
    ],
    evidenceLevel: 'Grade B - Good evidence for chronic pain, muscle tension, and range of motion. Most effective when combined with active exercise and patient education.',
    scientificRationale: 'Manual pressure creates mechanical deformation of tissues, stimulating mechanoreceptors and affecting fascial ground substance viscosity. Sustained pressure on trigger points causes local ischemia followed by reactive hyperemia, flushing metabolic waste. Cross-fiber friction disrupts pathological adhesions.',
    icon: Activity,
    color: 'text-purple-500',
    videoUrl: 'https://www.youtube.com/embed/FcxsgZGK2o8'
  },
  {
    id: 'progressive-resistance',
    name: 'Progressive Resistance Training',
    category: 'exercise',
    effectiveness: 'high',
    bodyPart: ['Full Body', 'Upper Extremity', 'Lower Extremity', 'Core'],
    description: 'Systematic strength training using progressively increasing resistance. The gold standard for building strength, improving function, and preventing disability.',
    benefits: [
      'Increases muscle strength by 25-100% depending on baseline',
      'Improves bone mineral density (reduces osteoporosis risk)',
      'Enhances functional performance and independence',
      'Prevents muscle atrophy and sarcopenia',
      'Supports joint stability and injury prevention',
      'Improves metabolic health and insulin sensitivity'
    ],
    procedure: [
      'Assess baseline strength using 1-rep max or functional testing',
      'Determine functional goals and target muscles',
      'Start with pain-free range of motion only',
      'Begin at 40-60% 1RM for 12-15 reps (endurance)',
      'Progress to 60-80% 1RM for 8-12 reps (hypertrophy)',
      'Advance to 80-90% 1RM for 3-6 reps (strength/power)',
      'Increase resistance 5-10% when completing target reps',
      'Allow minimum 48 hours recovery between sessions',
      'Progress to functional, multi-joint patterns'
    ],
    duration: '30-45 minutes',
    frequency: '2-3 times per week (muscle groups)',
    precautions: ['Acute pain or inflammation', 'Recent surgery (without clearance)', 'Cardiac conditions (monitor vitals)', 'Joint instability'],
    contraindications: ['Unhealed fractures', 'Severe acute inflammation', 'Unstable angina', 'Uncontrolled hypertension', 'Acute myocardial infarction'],
    physiologicalEffects: [
      'Muscle fiber hypertrophy (increased size)',
      'Neural adaptations (improved recruitment)',
      'Enhanced bone remodeling and density',
      'Increased tendon and ligament strength',
      'Improved metabolic function',
      'Elevated growth hormone and testosterone'
    ],
    evidenceLevel: 'Grade A - Strongest evidence in all of physiotherapy. Proven effective for virtually all musculoskeletal conditions, aging, chronic disease, and functional improvement.',
    scientificRationale: 'Resistance training creates mechanical tension, metabolic stress, and muscle damage - the three primary drivers of adaptation. Progressive overload ensures continued adaptation. Resistance exercise is the only intervention proven to reverse sarcopenia and prevent age-related functional decline.',
    icon: Dumbbell,
    color: 'text-orange-500'
  },
  {
    id: 'flexibility-stretching',
    name: 'Flexibility & Stretching Protocols',
    category: 'exercise',
    effectiveness: 'moderate',
    bodyPart: ['Full Body', 'Hamstrings', 'Hip Flexors', 'Shoulders', 'Calves', 'Spine'],
    description: 'Systematic stretching to improve tissue extensibility, joint range of motion, and muscle flexibility. Essential for maintaining mobility and preventing injury.',
    benefits: [
      'Increases range of motion 15-30% with consistent practice',
      'Reduces muscle tension and stiffness',
      'Improves posture and alignment',
      'Decreases injury risk (when part of comprehensive program)',
      'Enhances athletic and functional performance',
      'Reduces pain in chronic conditions'
    ],
    procedure: [
      'Warm up tissues with light activity (5-10 minutes)',
      'Static stretching: Hold position of mild tension 30-60 seconds',
      'Do NOT stretch into pain - mild tension only',
      'Perform 2-4 repetitions per muscle group',
      'PNF technique: Contract muscle against resistance 6 sec, then stretch',
      'Dynamic stretching for pre-activity warm-up',
      'Breathe normally - do not hold breath',
      'Cool down with gentle movement'
    ],
    duration: '15-30 minutes',
    frequency: 'Daily or 5-6 times per week for best results',
    precautions: ['Hypermobility syndromes', 'Acute muscle strains', 'Recent surgery', 'Joint effusion'],
    contraindications: ['Joint instability', 'Acute fractures', 'Acute inflammation', 'Hematoma'],
    physiologicalEffects: [
      'Increased muscle compliance and extensibility',
      'Enhanced tendon flexibility',
      'Improved sarcomere length and flexibility',
      'Reduced muscle tone via stretch reflex modulation',
      'Enhanced parasympathetic activity (relaxation)'
    ],
    evidenceLevel: 'Grade B - Good evidence for improving flexibility. Mixed evidence for injury prevention (most effective when combined with strengthening). Very effective for chronic pain and mobility limitations.',
    scientificRationale: 'Sustained stretch increases sarcomere compliance and reduces neural tone. PNF techniques use reciprocal inhibition and autogenic inhibition to achieve greater gains. Regular stretching induces long-term adaptations in muscle architecture and fascia.',
    icon: Wind,
    color: 'text-cyan-500',
    videoUrl: 'https://www.youtube.com/embed/dgiLn-6KhT8'
  },
  {
    id: 'balance-proprioception',
    name: 'Balance & Proprioception Training',
    category: 'neuro-rehab',
    effectiveness: 'high',
    bodyPart: ['Lower Extremity', 'Core', 'Full Body'],
    description: 'Progressive exercises challenging postural control and body awareness. Essential for fall prevention and athletic performance.',
    benefits: [
      'Reduces fall risk by 30-40% in older adults',
      'Improves coordination and agility',
      'Enhances proprioceptive awareness and reaction time',
      'Strengthens stabilizing muscles',
      'Boosts confidence in movement',
      'Reduces ankle sprain recurrence by 50%'
    ],
    procedure: [
      'Start on stable surface with eyes open and wide base',
      'Progress to narrow base (tandem, single leg)',
      'Advance to unstable surfaces (foam, wobble board, BOSU)',
      'Reduce visual input (eyes closed)',
      'Add cognitive dual-task challenges',
      'Incorporate dynamic perturbations',
      'Practice functional activities (stairs, turns, reaching)',
      'Ensure safety with harness, rails, or spotter'
    ],
    duration: '20-30 minutes',
    frequency: '3-5 times per week for optimal results',
    precautions: ['Severe balance deficits (safety first)', 'High fall risk (use harness)', 'Uncontrolled dizziness', 'Acute vestibular disorders'],
    contraindications: ['Severe orthostatic hypotension', 'Acute vestibular crisis', 'Uncontrolled seizures'],
    physiologicalEffects: [
      'Enhanced vestibular-ocular-somatosensory integration',
      'Improved ankle and hip strategy coordination',
      'Faster automatic postural responses',
      'Enhanced cerebellar processing',
      'Increased muscle activation patterns'
    ],
    evidenceLevel: 'Grade A - Excellent evidence for fall prevention and ankle sprain prevention. Cochrane reviews consistently show 30-40% reduction in falls when balance training included in multimodal programs.',
    scientificRationale: 'Balance requires integration of vestibular, visual, and proprioceptive systems. Training challenges these systems, forcing adaptation and improved central processing. Unstable surfaces enhance ankle proprioception. Dual-task training improves executive function integration with movement.',
    icon: Target,
    color: 'text-green-500'
  },
  {
    id: 'tens-therapy',
    name: 'TENS (Transcutaneous Electrical Nerve Stimulation)',
    category: 'electrotherapy',
    effectiveness: 'moderate',
    bodyPart: ['Full Body', 'Back', 'Knees', 'Shoulders', 'Neck'],
    description: 'Low-voltage electrical currents applied through skin for drug-free pain relief. Works via gate control theory and endorphin release.',
    benefits: [
      'Provides effective drug-free pain relief',
      'Reduces reliance on pain medication',
      'Improves local circulation',
      'Safe for long-term use',
      'Portable for home use',
      'No significant side effects when used properly'
    ],
    procedure: [
      'Clean skin thoroughly and ensure no lotions/oils',
      'Place electrodes around pain site (not directly on)',
      'Select mode: High frequency (50-100Hz) for acute pain',
      'Or low frequency (2-10Hz) for chronic pain and endorphin release',
      'Adjust intensity to strong but comfortable tingling',
      'Run session for 20-30 minutes',
      'Can be used multiple times daily',
      'Monitor skin for irritation'
    ],
    duration: '20-30 minutes',
    frequency: '2-4 times daily as needed',
    precautions: ['Skin sensitivity', 'Pacemaker users', 'Pregnancy (abdominal/pelvic)', 'Epilepsy'],
    contraindications: ['Over carotid sinus', 'Anterior neck', 'Undiagnosed pain', 'Cardiac arrhythmias', 'Demand pacemakers'],
    physiologicalEffects: [
      'High frequency activates pain gate mechanism (blocks pain signals)',
      'Low frequency stimulates endorphin release',
      'Improves local blood flow',
      'Reduces muscle spasm',
      'Modulates pain perception at spinal cord level'
    ],
    evidenceLevel: 'Grade B - Good evidence for acute and chronic pain. Most effective for neuropathic pain, arthritis, and post-surgical pain. Less effective for visceral pain.',
    scientificRationale: 'High-frequency TENS activates large-diameter A-beta fibers which inhibit pain transmission (gate control theory). Low-frequency TENS triggers endorphin release providing longer-lasting analgesia. Most effective when combined with movement and exercise.',
    icon: Zap,
    color: 'text-yellow-500'
  },
  {
    id: 'therapeutic-ultrasound',
    name: 'Therapeutic Ultrasound',
    category: 'electrotherapy',
    effectiveness: 'moderate',
    bodyPart: ['Tendons', 'Ligaments', 'Muscles', 'Joints'],
    description: 'High-frequency sound waves (1-3 MHz) creating thermal and non-thermal effects to promote healing and reduce inflammation.',
    benefits: [
      'Accelerates soft tissue healing',
      'Reduces chronic inflammation',
      'Increases collagen extensibility',
      'Enhances drug delivery (phonophoresis)',
      'Decreases pain and muscle spasm',
      'Promotes tissue regeneration'
    ],
    procedure: [
      'Apply generous ultrasound gel to treatment area',
      'Select frequency: 3MHz for superficial tissues (<2cm deep)',
      'Or 1MHz for deep tissues (2-5cm deep)',
      'Set intensity: 0.5-1.0 W/cm² (non-thermal) or 1.0-2.5 W/cm² (thermal)',
      'Move transducer continuously in slow circular or overlapping strokes',
      'Cover area 2-3 times the transducer size',
      'Treat for 5-10 minutes per area',
      'Clean skin afterward and monitor response'
    ],
    duration: '5-10 minutes per area',
    frequency: '3-5 times per week',
    precautions: ['Growth plates in children', 'Recent fractures', 'Impaired sensation', 'Plastic implants'],
    contraindications: ['Pregnancy (over abdomen/pelvis)', 'Active tumors', 'Acute infection', 'DVT', 'Metal implants', 'Eyes', 'Reproductive organs'],
    physiologicalEffects: [
      'Thermal effects increase tissue temperature 1-4°C',
      'Enhanced blood flow and metabolic rate',
      'Increased collagen extensibility',
      'Non-thermal effects: cavitation, acoustic streaming',
      'Accelerated cellular repair processes',
      'Reduced inflammatory mediators'
    ],
    evidenceLevel: 'Grade B - Moderate evidence. Most effective for calcific tendinitis, plantar fasciitis, and promoting tissue healing. Less effective for non-specific pain. Pulsed ultrasound may be more effective than continuous.',
    scientificRationale: 'Ultrasound energy is absorbed by tissues, creating heat and mechanical effects. Thermal effects improve blood flow and tissue extensibility. Non-thermal (mechanical) effects include cavitation and acoustic streaming, which may enhance cellular repair and reduce inflammation.',
    icon: Stethoscope,
    color: 'text-teal-500'
  },
  {
    id: 'plyometric-training',
    name: 'Plyometric Training',
    category: 'sports-rehab',
    effectiveness: 'high',
    bodyPart: ['Lower Extremity', 'Full Body'],
    description: 'High-intensity explosive exercises using stretch-shortening cycle to develop power and reactive strength. Essential for return to sport.',
    benefits: [
      'Develops explosive power and rate of force development',
      'Improves vertical jump height by 10-20%',
      'Enhances speed, agility, and change of direction',
      'Increases bone density significantly',
      'Prepares neuromuscular system for sport demands',
      'Reduces ACL injury risk when properly progressed'
    ],
    procedure: [
      'Complete thorough warm-up including dynamic stretching (15 min)',
      'Ensure adequate strength base (1.5x body weight squat minimum)',
      'Start with low-intensity jumps (double-leg, low height)',
      'Progress to single-leg and multi-directional',
      'Focus on minimal ground contact time (<0.2 seconds)',
      'Perform 3-5 sets of 5-10 repetitions',
      'Allow 48-72 hours recovery between sessions',
      'Land softly with proper mechanics (toe-ball-heel, knee aligned)',
      'Stop immediately if form deteriorates'
    ],
    duration: '30-45 minutes',
    frequency: '2-3 times per week (non-consecutive days)',
    precautions: ['Joint pain', 'Inadequate strength base', 'Poor landing mechanics', 'Fatigue'],
    contraindications: ['Acute injuries', 'Uncontrolled joint instability', 'Active growth plate injuries', 'Severe tendinopathy'],
    physiologicalEffects: [
      'Enhanced stretch reflex and neural drive',
      'Improved elastic energy storage and return',
      'Increased tendon stiffness (performance benefit)',
      'Greater motor unit synchronization',
      'Improved rate of force development',
      'Enhanced bone mineral density'
    ],
    evidenceLevel: 'Grade A - Excellent evidence for athletic performance and ACL injury prevention. Meta-analyses show consistent improvements in jump height, sprint speed, and change of direction when properly implemented.',
    scientificRationale: 'Plyometrics exploit the stretch-shortening cycle: eccentric stretch stores elastic energy in tendons, followed immediately by powerful concentric contraction. This enhances neuromuscular efficiency and power production. Proper progression prevents injury while maximizing adaptation.',
    icon: TrendingUp,
    color: 'text-red-500'
  }
];

const clinicalApplications: ClinicalApplication[] = [
  {
    id: 'low-back-pain',
    condition: 'Chronic Low Back Pain',
    category: 'Musculoskeletal',
    description: 'Non-specific chronic low back pain affecting 60-80% of adults at some point. Evidence-based physiotherapy is first-line treatment.',
    recommendedTechniques: [
      'Progressive Resistance Training',
      'Core Stabilization Training',
      'Joint Mobilization',
      'Soft Tissue Mobilization',
      'Flexibility & Stretching Protocols'
    ],
    protocol: 'Phase 1 (Weeks 1-4): Pain reduction with joint mobilization, soft tissue work, gentle ROM. Phase 2 (Weeks 4-8): Core stabilization exercises, progressive strengthening. Phase 3 (Weeks 8-12): Advanced functional training, return to full activity.',
    expectedOutcomes: [
      '50-70% reduction in pain intensity',
      'Significant improvement in function and disability',
      'Reduced medication use',
      'Improved quality of life',
      'Lower recurrence rate with ongoing exercise'
    ],
    timeframe: '8-12 weeks for significant improvement, ongoing exercise for maintenance',
    evidence: 'Grade A - Strongest evidence for exercise therapy (especially motor control and strengthening). Moderate evidence for manual therapy when combined with exercise. Poor evidence for passive modalities alone.',
    icon: Shield
  },
  {
    id: 'knee-osteoarthritis',
    condition: 'Knee Osteoarthritis',
    category: 'Musculoskeletal',
    description: 'Degenerative joint disease affecting millions. Exercise and manual therapy are as effective as surgery for many patients.',
    recommendedTechniques: [
      'Progressive Resistance Training',
      'Aquatic Exercise Therapy',
      'Balance & Proprioception Training',
      'Joint Mobilization',
      'TENS Therapy'
    ],
    protocol: 'Combine strengthening (quadriceps, hip muscles) with aerobic exercise and weight management. Include balance training for functional improvement. Manual therapy for pain relief and mobility. Progress to higher-level activities as tolerated.',
    expectedOutcomes: [
      '40-50% reduction in pain',
      '30-40% improvement in function',
      'Delayed or avoided knee replacement',
      'Improved walking distance and speed',
      'Enhanced quality of life'
    ],
    timeframe: '6-12 weeks for initial gains, ongoing program prevents deterioration',
    evidence: 'Grade A - Exercise therapy (especially strengthening) is as effective as NSAIDs and more effective long-term. Combining exercise with manual therapy and education provides best outcomes.',
    icon: Heart
  },
  {
    id: 'stroke-rehabilitation',
    condition: 'Post-Stroke Recovery',
    category: 'Neurological',
    description: 'Comprehensive rehabilitation is critical for recovery. Earlier and more intensive therapy leads to better outcomes.',
    recommendedTechniques: [
      'Task-Specific Training',
      'Balance & Proprioception Training',
      'Progressive Resistance Training',
      'Constraint-Induced Movement Therapy',
      'Soft Tissue Mobilization'
    ],
    protocol: 'High-intensity, task-specific practice. Emphasis on functional activities and repetitive practice. Progressive strengthening to combat weakness. Balance training for fall prevention. Cardiovascular conditioning for endurance.',
    expectedOutcomes: [
      'Significant improvement in motor function',
      'Enhanced independence in ADLs',
      'Improved gait speed and quality',
      'Reduced fall risk',
      'Better cardiovascular fitness'
    ],
    timeframe: 'Greatest gains in first 3-6 months, but improvement possible years post-stroke',
    evidence: 'Grade A - High-intensity, task-specific training most effective. Constraint-induced therapy effective for upper limb. Strength training safe and beneficial. Earlier intervention leads to better outcomes.',
    icon: Brain
  },
  {
    id: 'ankle-sprain',
    condition: 'Ankle Sprain Recovery & Prevention',
    category: 'Sports Injury',
    description: 'Common injury with high recurrence rate (up to 70%). Proper rehabilitation dramatically reduces re-injury risk.',
    recommendedTechniques: [
      'Balance & Proprioception Training',
      'Progressive Resistance Training',
      'Joint Mobilization',
      'Agility and Sport-Specific Training',
      'Cryotherapy'
    ],
    protocol: 'Acute phase (0-72hr): RICE protocol, gentle ROM. Subacute (3-14 days): Progressive weight-bearing, strengthening, early balance work. Advanced (2+ weeks): Sport-specific drills, plyometrics, agility training.',
    expectedOutcomes: [
      'Return to sport in 3-6 weeks (grade I-II)',
      '50-60% reduction in re-injury risk',
      'Full strength and range of motion',
      'Restored proprioception and balance',
      'Confidence in cutting and jumping'
    ],
    timeframe: '3-6 weeks for grades I-II, 6-12 weeks for grade III',
    evidence: 'Grade A - Balance/proprioception training reduces recurrence by 50%+. Early mobilization superior to immobilization. Sport-specific training essential for return to play.',
    icon: Target
  },
  {
    id: 'rotator-cuff',
    condition: 'Rotator Cuff Tendinopathy',
    category: 'Musculoskeletal',
    description: 'Common shoulder condition. Exercise therapy is as effective as surgery for many patients, with lower risks.',
    recommendedTechniques: [
      'Progressive Resistance Training',
      'Joint Mobilization',
      'Soft Tissue Mobilization',
      'Flexibility & Stretching Protocols',
      'Therapeutic Ultrasound'
    ],
    protocol: 'Pain reduction with manual therapy and modalities. Progressive strengthening of rotator cuff and scapular stabilizers. Restore normal shoulder mechanics. Gradual return to overhead activities.',
    expectedOutcomes: [
      '60-80% improvement without surgery',
      'Restored strength and function',
      'Reduced pain with overhead activities',
      'Improved shoulder mechanics',
      'Prevention of future problems'
    ],
    timeframe: '12-16 weeks for significant improvement',
    evidence: 'Grade A - Exercise therapy (especially eccentric strengthening) highly effective. Manual therapy beneficial when combined with exercise. Surgery no better than exercise for most non-traumatic tears.',
    icon: Dumbbell
  },
  {
    id: 'fall-prevention',
    condition: 'Fall Prevention in Older Adults',
    category: 'Geriatric',
    description: 'Falls are leading cause of injury and death in seniors. Multimodal exercise reduces falls by 30-40%.',
    recommendedTechniques: [
      'Balance & Proprioception Training',
      'Progressive Resistance Training',
      'Gait Training',
      'Dual-Task Training',
      'Home Safety Assessment'
    ],
    protocol: 'Comprehensive program including balance exercises, strength training (especially lower extremity), gait training, and cognitive dual-task training. Home safety evaluation and modification. Medication review. Education on fall risk.',
    expectedOutcomes: [
      '30-40% reduction in fall incidence',
      'Improved confidence and reduced fear of falling',
      'Better balance and gait quality',
      'Increased strength and function',
      'Maintained independence'
    ],
    timeframe: '12+ weeks for optimal results, ongoing for maintenance',
    evidence: 'Grade A - Cochrane review confirms 30-40% fall reduction with exercise. Most effective programs include balance, strength, and are individually tailored. Tai Chi also effective.',
    icon: Shield
  }
];

const safetyGuidelines: SafetyGuideline[] = [
  {
    id: 'red-flags',
    title: 'Red Flags Requiring Immediate Medical Attention',
    description: 'Serious conditions that may present as musculoskeletal pain but require urgent medical care, not physiotherapy.',
    severity: 'critical',
    conditions: [
      'Cauda equina syndrome: saddle anesthesia, bladder/bowel dysfunction',
      'Fracture: severe trauma, inability to bear weight, deformity',
      'Infection: fever, night sweats, unexplained weight loss',
      'Cancer: age >50 with new onset pain, history of cancer, unexplained weight loss',
      'Cardiovascular: chest pain, severe shortness of breath',
      'Neurological: progressive weakness, loss of reflexes, saddle anesthesia'
    ],
    recommendations: [
      'Do NOT attempt physiotherapy - seek immediate medical evaluation',
      'Call emergency services for chest pain, severe neurological symptoms',
      'Same-day physician referral for suspected serious pathology',
      'Document red flags and reasoning for referral',
      'Never dismiss unexplained systemic symptoms',
      'When in doubt, refer out - better safe than sorry'
    ],
    icon: AlertTriangle
  },
  {
    id: 'exercise-safety',
    title: 'Exercise Safety Guidelines',
    description: 'Essential safety principles for therapeutic exercise to prevent injury and ensure effective treatment.',
    severity: 'important',
    conditions: [
      'Pain that increases during or after exercise',
      'Excessive fatigue or prolonged recovery',
      'Joint swelling or warmth',
      'Decreased range of motion',
      'Dizziness or cardiovascular symptoms'
    ],
    recommendations: [
      'Start low, go slow - especially with deconditioned patients',
      'Pain should NOT increase during exercise - stay within tolerance',
      'Soreness next day is okay, pain lasting 24+ hours indicates overload',
      'Monitor vital signs with cardiac or respiratory conditions',
      'Ensure proper form before increasing resistance or complexity',
      'Allow adequate recovery - progressive overload requires rest',
      'Modify exercises if pain or symptoms increase',
      'Stop immediately if severe pain, dizziness, or chest discomfort occurs'
    ],
    icon: Shield
  },
  {
    id: 'manual-therapy-safety',
    title: 'Manual Therapy Safety',
    description: 'Critical safety considerations for hands-on techniques to prevent adverse events.',
    severity: 'important',
    conditions: [
      'Vertebrobasilar insufficiency (cervical spine manipulation)',
      'Anticoagulant use (bleeding risk)',
      'Osteoporosis (fracture risk)',
      'Hypermobility (risk of over-mobilization)',
      'Acute inflammation (may worsen)',
      'Infection or malignancy'
    ],
    recommendations: [
      'Screen for contraindications before manual therapy',
      'Cervical manipulation requires vascular screening',
      'Use lower grade mobilizations with osteoporosis',
      'Avoid aggressive techniques with hypermobility',
      'Never manipulate acute inflammation or infection',
      'Monitor patient response continuously',
      'Obtain informed consent explaining risks/benefits',
      'Know when to modify or avoid techniques'
    ],
    icon: Heart
  },
  {
    id: 'electrotherapy-safety',
    title: 'Electrotherapy Contraindications',
    description: 'Critical safety guidelines for TENS, ultrasound, and other electrical modalities.',
    severity: 'critical',
    conditions: [
      'Pacemakers or implanted cardiac devices',
      'Pregnancy (over abdomen or pelvis)',
      'Malignancy in treatment area',
      'Deep vein thrombosis',
      'Anterior neck (carotid sinus)',
      'Impaired sensation or cognition'
    ],
    recommendations: [
      'NEVER use electrical modalities over pacemakers',
      'Avoid abdominal/pelvic electrotherapy during pregnancy',
      'Do not treat over known or suspected tumors',
      'Never use over DVT - risk of embolism',
      'Avoid anterior neck due to risk of vasovagal response',
      'Monitor skin closely with impaired sensation',
      'Test skin temperature perception before heat/cold therapy',
      'Document contraindication screening'
    ],
    icon: Zap
  },
  {
    id: 'patient-education',
    title: 'Patient Education & Informed Consent',
    description: 'Essential communication and education principles for safe, effective treatment.',
    severity: 'important',
    conditions: [
      'Understanding treatment plan and goals',
      'Awareness of expected timeframes',
      'Knowledge of warning signs',
      'Realistic expectations',
      'Home exercise compliance'
    ],
    recommendations: [
      'Explain diagnosis and treatment plan in plain language',
      'Set realistic expectations about timeframe and outcomes',
      'Educate on warning signs requiring medical attention',
      'Obtain informed consent for manual therapy and modalities',
      'Provide written home exercise program with clear instructions',
      'Address fear-avoidance beliefs and misconceptions',
      'Encourage questions and active participation',
      'Document patient education and understanding'
    ],
    icon: BookOpen
  },
  {
    id: 'special-populations',
    title: 'Special Population Considerations',
    description: 'Important modifications for children, older adults, pregnancy, and complex medical conditions.',
    severity: 'important',
    conditions: [
      'Children and adolescents',
      'Older adults (65+)',
      'Pregnancy',
      'Diabetes',
      'Cardiac disease',
      'Multiple comorbidities'
    ],
    recommendations: [
      'Children: avoid excessive load on growth plates, focus on movement quality',
      'Older adults: emphasize fall prevention, functional training, medication awareness',
      'Pregnancy: modify abdominal exercises, avoid supine after 20 weeks, monitor vitals',
      'Diabetes: check feet for neuropathy, monitor blood sugar with exercise',
      'Cardiac: obtain clearance, monitor HR/BP, watch for angina symptoms',
      'Complex patients: coordinate with medical team, conservative progression',
      'Always consider multiple medications and their interactions',
      'Adapt communication and education to cognitive ability'
    ],
    icon: Users
  }
];

export default function Physiotherapy() {
  const [selectedTechnique, setSelectedTechnique] = useState<PhysioTechnique | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<ClinicalApplication | null>(null);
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

  const TechniqueCard = ({ technique }: { technique: PhysioTechnique }) => {
    const Icon = technique.icon;
    return (
      <Card 
        className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
        onClick={() => setSelectedTechnique(technique)}
        data-testid={`card-technique-${technique.id}`}
        role="button"
        tabIndex={0}
      >
        <div className="flex items-start gap-3">
          <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${technique.color} flex-shrink-0`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-sm sm:text-base md:text-lg break-words flex-1 min-w-0">{technique.name}</h3>
              <Badge className={`${getEffectivenessColor(technique.effectiveness)} text-xs flex-shrink-0`}>
                {technique.effectiveness}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 break-words">{technique.description}</p>
            
            <div className="grid grid-cols-2 gap-2 text-xs mb-3">
              <div>
                <span className="text-muted-foreground">Duration:</span>
                <div className="font-medium break-words">{technique.duration}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Frequency:</span>
                <div className="font-medium break-words">{technique.frequency}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              <Badge variant="outline" className="text-xs">
                {technique.category}
              </Badge>
              {technique.videoUrl && (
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

  const ApplicationCard = ({ application }: { application: ClinicalApplication }) => {
    const Icon = application.icon;
    return (
      <Card 
        className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
        onClick={() => setSelectedApplication(application)}
        data-testid={`card-application-${application.id}`}
        role="button"
        tabIndex={0}
      >
        <div className="flex items-start gap-3">
          <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="mb-2">
              <Badge variant="secondary" className="text-xs mb-2">
                {application.category}
              </Badge>
              <h3 className="font-semibold text-sm sm:text-base md:text-lg break-words">{application.condition}</h3>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 break-words">{application.description}</p>
            
            <div className="text-xs text-muted-foreground break-words">
              <strong>Recommended techniques:</strong> {application.recommendedTechniques.slice(0, 2).join(', ')}
              {application.recommendedTechniques.length > 2 && ` +${application.recommendedTechniques.length - 2} more`}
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
              <strong>Key considerations:</strong> {safety.conditions.slice(0, 2).join(', ')}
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
        <h1 className="text-3xl font-serif font-bold">Physiotherapy Library</h1>
        <p className="text-muted-foreground mt-1">Evidence-based physical therapy techniques for optimal movement, function, and recovery</p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Physiotherapy combines manual therapy, exercise, and education to restore function and prevent disability. These evidence-based techniques are proven to be as effective as many medical interventions.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="techniques" className="w-full">
        <TabsList className="grid w-full grid-cols-4" data-testid="tabs-physiotherapy">
          <TabsTrigger value="techniques" data-testid="tab-techniques">Techniques</TabsTrigger>
          <TabsTrigger value="applications" data-testid="tab-applications">Clinical Applications</TabsTrigger>
          <TabsTrigger value="evidence" data-testid="tab-evidence">Evidence & Research</TabsTrigger>
          <TabsTrigger value="safety" data-testid="tab-safety">Safety</TabsTrigger>
        </TabsList>

        <TabsContent value="techniques" className="space-y-4 mt-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Treatment Techniques</h2>
            <p className="text-sm text-muted-foreground">
              Click any technique to view detailed protocols, scientific rationale, and evidence levels
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {physioTechniques.map((technique) => (
              <TechniqueCard key={technique.id} technique={technique} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="applications" className="space-y-4 mt-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Clinical Applications by Condition</h2>
            <p className="text-sm text-muted-foreground">
              Evidence-based treatment protocols for common conditions
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {clinicalApplications.map((application) => (
              <ApplicationCard key={application.id} application={application} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="evidence" className="space-y-4 mt-4">
          <div>
            <h2 className="text-xl font-semibold mb-4">Evidence Levels Explained</h2>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold text-lg mb-4">Understanding Research Quality</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Badge className="bg-green-500 shrink-0">Grade A</Badge>
                <div>
                  <p className="font-medium">High Quality Evidence</p>
                  <p className="text-sm text-muted-foreground">
                    Multiple high-quality randomized controlled trials (RCTs) or systematic reviews/meta-analyses showing consistent results. Strong recommendation for use.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Badge className="bg-yellow-500 shrink-0">Grade B</Badge>
                <div>
                  <p className="font-medium">Moderate Quality Evidence</p>
                  <p className="text-sm text-muted-foreground">
                    Some RCTs with limitations, or consistent evidence from well-designed observational studies. Generally recommended but may have limitations.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Badge className="bg-blue-500 shrink-0">Grade C</Badge>
                <div>
                  <p className="font-medium">Emerging Evidence</p>
                  <p className="text-sm text-muted-foreground">
                    Limited research, case studies, or conflicting evidence. May be beneficial but requires more research. Use with caution and clinical judgment.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Key Research Insights
            </h3>
            <div className="space-y-4 text-sm">
              <div>
                <p className="font-medium text-base mb-2">Exercise is Medicine</p>
                <p className="text-muted-foreground">
                  Exercise therapy has the strongest evidence in all of physiotherapy. Progressive resistance training, in particular, is effective for virtually every musculoskeletal and many chronic disease conditions. It's as effective as surgery for many conditions (e.g., knee OA, rotator cuff tears) with much lower risks.
                </p>
              </div>

              <div>
                <p className="font-medium text-base mb-2">Active {'>'}  Passive</p>
                <p className="text-muted-foreground">
                  Active treatments (exercise, movement) consistently outperform passive modalities (ultrasound, electrical stimulation) in long-term outcomes. Manual therapy is most effective when combined with exercise and patient education, not as a standalone treatment.
                </p>
              </div>

              <div>
                <p className="font-medium text-base mb-2">Early Intervention Matters</p>
                <p className="text-muted-foreground">
                  For many conditions (stroke, surgery, acute injuries), earlier and more intensive physiotherapy leads to better outcomes. However, it's rarely "too late" - even chronic conditions benefit from proper rehabilitation.
                </p>
              </div>

              <div>
                <p className="font-medium text-base mb-2">Specificity Principle</p>
                <p className="text-muted-foreground">
                  Training adaptations are specific to the stimulus. Want to improve balance? Train balance. Want to get stronger? Progressive resistance. Want to run faster? Practice running. Generic exercise helps, but specific training is most effective.
                </p>
              </div>

              <div>
                <p className="font-medium text-base mb-2">Dosage Matters</p>
                <p className="text-muted-foreground">
                  Too little exercise won't create adaptation. Too much causes injury. The "sweet spot" varies by individual and condition, but generally: strength 2-3x/week, balance 3-5x/week, flexibility 5-7x/week for optimal results.
                </p>
              </div>

              <div>
                <p className="font-medium text-base mb-2">Pain Science Revolution</p>
                <p className="text-muted-foreground">
                  Modern understanding: pain ≠ tissue damage. Chronic pain involves nervous system sensitization. Treatment should address movement, strength, education, and gradual exposure to feared activities - not just passive modalities.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-lg mb-4">Comparing Common Treatments</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-4 text-xs font-medium border-b pb-2">
                <div>Treatment</div>
                <div>Evidence Grade</div>
                <div>Best Used For</div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-sm items-center">
                <div>Exercise Therapy</div>
                <Badge className="bg-green-500 w-fit">Grade A</Badge>
                <div className="text-xs text-muted-foreground">Almost everything - first-line treatment</div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm items-center">
                <div>Joint Mobilization</div>
                <Badge className="bg-green-500 w-fit">Grade A</Badge>
                <div className="text-xs text-muted-foreground">Joint pain, stiffness (with exercise)</div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm items-center">
                <div>Balance Training</div>
                <Badge className="bg-green-500 w-fit">Grade A</Badge>
                <div className="text-xs text-muted-foreground">Fall prevention, ankle instability</div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm items-center">
                <div>Soft Tissue Work</div>
                <Badge className="bg-yellow-500 w-fit">Grade B</Badge>
                <div className="text-xs text-muted-foreground">Muscle tension, prep for exercise</div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm items-center">
                <div>TENS</div>
                <Badge className="bg-yellow-500 w-fit">Grade B</Badge>
                <div className="text-xs text-muted-foreground">Acute/chronic pain relief</div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm items-center">
                <div>Ultrasound</div>
                <Badge className="bg-yellow-500 w-fit">Grade B</Badge>
                <div className="text-xs text-muted-foreground">Calcific tendinitis, plantar fasciitis</div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="safety" className="space-y-4 mt-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Safety Guidelines & Contraindications</h2>
            <p className="text-sm text-muted-foreground">
              Essential safety information for safe and effective physiotherapy practice
            </p>
          </div>

          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Always Screen for Red Flags:</strong> Some serious conditions present as musculoskeletal pain. Know when to refer for medical evaluation rather than treating.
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
              When to Stop Treatment Immediately
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>New or worsening neurological symptoms (weakness, numbness, loss of reflexes)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Chest pain, severe shortness of breath, or cardiac symptoms</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Severe increase in pain that doesn't subside</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Loss of bowel or bladder function (possible cauda equina)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Severe dizziness, nausea, or loss of coordination</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Signs of infection (fever, redness, warmth, severe swelling)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Any symptom that seems concerning or unusual</span>
              </li>
            </ul>
            <p className="text-xs text-muted-foreground mt-4">
              Seek immediate medical attention if experiencing any of these symptoms. When in doubt, refer to appropriate medical professional.
            </p>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Technique Detail Dialog */}
      <Dialog open={!!selectedTechnique} onOpenChange={() => setSelectedTechnique(null)}>
        <DialogContent className="w-[95vw] max-w-3xl h-[90vh] max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedTechnique && <selectedTechnique.icon className={`h-6 w-6 ${selectedTechnique.color}`} />}
              {selectedTechnique?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedTechnique?.description}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[calc(90vh-180px)] pr-4">
            {selectedTechnique && (
              <div className="space-y-6">
                {selectedTechnique.videoUrl && (
                  <div className="aspect-video rounded-md overflow-hidden bg-muted">
                    <iframe
                      width="100%"
                      height="100%"
                      src={selectedTechnique.videoUrl}
                      title={selectedTechnique.name}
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
                    <p className="text-sm font-medium mb-1">Duration</p>
                    <p className="text-sm text-muted-foreground">{selectedTechnique.duration}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Frequency</p>
                    <p className="text-sm text-muted-foreground">{selectedTechnique.frequency}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Category</p>
                    <Badge variant="secondary">{selectedTechnique.category}</Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Effectiveness</p>
                    <Badge className={getEffectivenessColor(selectedTechnique.effectiveness)}>
                      {selectedTechnique.effectiveness}
                    </Badge>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Scientific Rationale</h4>
                    <SpeakButton text={selectedTechnique.scientificRationale} />
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedTechnique.scientificRationale}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Evidence Level</h4>
                    <SpeakButton text={selectedTechnique.evidenceLevel} />
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedTechnique.evidenceLevel}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Benefits</h4>
                    <SpeakButton text={`Benefits include: ${selectedTechnique.benefits.join('. ')}`} />
                  </div>
                  <ul className="space-y-2">
                    {selectedTechnique.benefits.map((benefit, i) => (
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
                    <SpeakButton text={`Step-by-step procedure: ${selectedTechnique.procedure.join('. Then, ')}`} />
                  </div>
                  <ol className="space-y-2">
                    {selectedTechnique.procedure.map((step, i) => (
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
                    {selectedTechnique.physiologicalEffects.map((effect, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Zap className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                        <span>{effect}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Body Parts Treated</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTechnique.bodyPart.map((part, i) => (
                      <Badge key={i} variant="secondary">{part}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Info className="h-4 w-4 text-blue-500" />
                    Precautions
                  </h4>
                  <ul className="space-y-2">
                    {selectedTechnique.precautions.map((precaution, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <AlertCircle className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" />
                        <span>{precaution}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    Contraindications (Do Not Use)
                  </h4>
                  <ul className="space-y-2">
                    {selectedTechnique.contraindications.map((contra, i) => (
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

      {/* Clinical Application Detail Dialog */}
      <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
        <DialogContent className="w-[95vw] max-w-2xl h-[90vh] max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedApplication && <selectedApplication.icon className="h-6 w-6 text-primary" />}
              {selectedApplication?.condition}
            </DialogTitle>
            <DialogDescription>
              {selectedApplication?.description}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[calc(90vh-180px)] pr-4">
            {selectedApplication && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Treatment Protocol</h4>
                    <SpeakButton text={selectedApplication.protocol} />
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedApplication.protocol}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Scientific Evidence</h4>
                    <SpeakButton text={selectedApplication.evidence} />
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedApplication.evidence}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Expected Outcomes</h4>
                  <ul className="space-y-2">
                    {selectedApplication.expectedOutcomes.map((outcome, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Timeframe</h4>
                  <p className="text-sm text-muted-foreground">{selectedApplication.timeframe}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Recommended Techniques</h4>
                  <div className="space-y-2">
                    {selectedApplication.recommendedTechniques.map((techniqueName, i) => {
                      const technique = physioTechniques.find(t => t.name === techniqueName);
                      return technique ? (
                        <div 
                          key={i}
                          className="flex items-center justify-between p-3 border rounded-md hover-elevate cursor-pointer"
                          onClick={() => {
                            setSelectedApplication(null);
                            setSelectedTechnique(technique);
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <technique.icon className={`h-5 w-5 ${technique.color}`} />
                            <span className="font-medium text-sm">{technique.name}</span>
                          </div>
                          <Badge className={getEffectivenessColor(technique.effectiveness)} variant="outline">
                            {technique.effectiveness}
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
                    <h4 className="font-semibold">Key Conditions & Considerations</h4>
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
