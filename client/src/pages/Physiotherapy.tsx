import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Volume2, VolumeX, Heart, Brain, Zap, Users, Activity, Timer } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type PhysioTechnique = {
  id: string;
  name: string;
  category: string;
  bodyPart: string[];
  description: string;
  benefits: string[];
  procedure: string[];
  duration: string;
  frequency: string;
  precautions: string[];
  contraindications: string[];
  equipment: string[];
  videoUrl?: string;
};

const PHYSIOTHERAPY_LIBRARY: PhysioTechnique[] = [
  {
    id: "manual-therapy-joint-mob",
    name: "Joint Mobilization",
    category: "Manual Therapy",
    bodyPart: ["Spine", "Shoulders", "Hips", "Knees", "Ankles"],
    description: "Passive movement of skeletal joints using skilled, graded forces to improve joint mobility and reduce pain. Involves gentle oscillatory movements at various grades based on patient tolerance.",
    benefits: [
      "Reduces joint pain and stiffness",
      "Improves range of motion",
      "Decreases muscle guarding",
      "Enhances synovial fluid circulation",
      "Promotes tissue healing"
    ],
    procedure: [
      "Position patient comfortably with joint accessible",
      "Stabilize proximal segment of joint",
      "Apply graded mobilization force to distal segment",
      "Use rhythmic oscillations (Grades I-IV based on resistance)",
      "Monitor patient response and adjust intensity",
      "Perform 30-60 second bouts with rest intervals"
    ],
    duration: "10-15 minutes per joint",
    frequency: "2-3 times per week",
    precautions: ["Acute inflammation", "Fracture sites", "Hypermobility", "Severe osteoporosis"],
    contraindications: ["Unstable fractures", "Active infection", "Malignancy", "Vascular disorders"],
    equipment: ["Treatment table", "Pillows for positioning", "Wedges"],
    videoUrl: "https://www.youtube.com/embed/x-xTttimcNk"
  },
  {
    id: "manual-therapy-soft-tissue",
    name: "Soft Tissue Mobilization",
    category: "Manual Therapy",
    bodyPart: ["Full Body", "Back", "Neck", "Legs", "Arms"],
    description: "Manual techniques targeting muscles, fascia, and connective tissue to reduce restrictions, improve circulation, and decrease pain. Includes massage, myofascial release, and trigger point therapy.",
    benefits: [
      "Reduces muscle tension and spasms",
      "Improves tissue flexibility",
      "Enhances blood flow and lymphatic drainage",
      "Breaks down scar tissue adhesions",
      "Relieves trigger point pain"
    ],
    procedure: [
      "Identify areas of restriction or tenderness",
      "Apply sustained pressure or rhythmic strokes",
      "Use techniques: effleurage, petrissage, friction",
      "Progress from superficial to deep tissue work",
      "Monitor patient tolerance and tissue response",
      "End with gentle strokes to calm nervous system"
    ],
    duration: "15-30 minutes",
    frequency: "1-3 times per week",
    videoUrl: "https://www.youtube.com/embed/FcxsgZGK2o8",
    precautions: ["Recent injury", "Bruising tendency", "Skin conditions", "Varicose veins"],
    contraindications: ["DVT", "Open wounds", "Acute inflammation", "Tumors"],
    equipment: ["Massage oil/lotion", "Treatment table", "Hot/cold packs"]
  },
  {
    id: "therapeutic-exercise-strengthening",
    name: "Progressive Resistance Training",
    category: "Therapeutic Exercise",
    bodyPart: ["Full Body", "Upper Extremity", "Lower Extremity", "Core"],
    description: "Systematic strength training using gradually increasing resistance to improve muscle power, endurance, and functional capacity. Progresses from isometric to isotonic to functional movements.",
    benefits: [
      "Increases muscle strength and power",
      "Improves bone density",
      "Enhances functional performance",
      "Prevents muscle atrophy",
      "Supports joint stability"
    ],
    procedure: [
      "Assess baseline strength and functional goals",
      "Start with pain-free range of motion",
      "Begin with low resistance, high repetitions",
      "Progress resistance by 5-10% when able",
      "Incorporate 3 sets of 8-12 repetitions",
      "Allow 48 hours recovery between sessions",
      "Advance to functional movement patterns"
    ],
    duration: "30-45 minutes",
    frequency: "2-3 times per week",
    precautions: ["Acute pain", "Recent surgery", "Cardiac conditions", "Joint instability"],
    contraindications: ["Unhealed fractures", "Severe inflammation", "Unstable angina"],
    equipment: ["Resistance bands", "Free weights", "Cable machines", "Body weight"]
  },
  {
    id: "therapeutic-exercise-stretching",
    name: "Flexibility and Stretching Program",
    category: "Therapeutic Exercise",
    bodyPart: ["Full Body", "Hamstrings", "Hip Flexors", "Shoulders", "Calves"],
    description: "Systematic stretching protocols to improve tissue extensibility, joint range of motion, and muscle flexibility. Includes static, dynamic, and proprioceptive neuromuscular facilitation (PNF) techniques.",
    videoUrl: "https://www.youtube.com/embed/dgiLn-6KhT8",
    benefits: [
      "Increases range of motion",
      "Reduces muscle tension",
      "Improves posture and alignment",
      "Decreases injury risk",
      "Enhances athletic performance"
    ],
    procedure: [
      "Warm up tissues with light activity (5-10 min)",
      "Stretch to point of mild tension, not pain",
      "Hold static stretches for 30-60 seconds",
      "Perform 2-4 repetitions per muscle group",
      "Use PNF: contract-relax technique for greater gains",
      "Include dynamic stretches for pre-activity",
      "Cool down with gentle movements"
    ],
    duration: "15-30 minutes",
    frequency: "Daily or 5-6 times per week",
    precautions: ["Hypermobility", "Acute muscle strains", "Recent surgery"],
    contraindications: ["Joint instability", "Fractures", "Acute inflammation"],
    equipment: ["Stretching strap", "Foam roller", "Yoga mat"]
  },
  {
    id: "neuro-balance-training",
    name: "Balance and Proprioception Training",
    category: "Neurological Rehabilitation",
    bodyPart: ["Lower Extremity", "Core", "Full Body"],
    description: "Progressive exercises to improve postural control, coordination, and body awareness. Challenges vestibular, visual, and somatosensory systems to enhance stability and prevent falls.",
    benefits: [
      "Reduces fall risk",
      "Improves coordination and agility",
      "Enhances proprioceptive awareness",
      "Strengthens stabilizing muscles",
      "Boosts confidence in movement"
    ],
    procedure: [
      "Start on stable surface with eyes open",
      "Progress to unstable surfaces (foam, wobble board)",
      "Reduce visual input (eyes closed)",
      "Add dual-task challenges (cognitive tasks)",
      "Incorporate dynamic movements",
      "Practice functional activities (stairs, turns)",
      "Ensure safety with spotting or rails"
    ],
    duration: "20-30 minutes",
    frequency: "3-4 times per week",
    precautions: ["Severe balance deficits", "High fall risk", "Uncontrolled dizziness"],
    contraindications: ["Acute vestibular disorders", "Severe orthostatic hypotension"],
    equipment: ["Balance board", "Foam pads", "BOSU ball", "Parallel bars"]
  },
  {
    id: "electrotherapy-tens",
    name: "TENS (Transcutaneous Electrical Nerve Stimulation)",
    category: "Electrotherapy",
    bodyPart: ["Full Body", "Back", "Knees", "Shoulders", "Neck"],
    description: "Application of low-voltage electrical currents through skin to reduce pain via gate control theory and endorphin release. Adjustable frequency and intensity for acute or chronic pain.",
    benefits: [
      "Provides drug-free pain relief",
      "Reduces reliance on medication",
      "Improves circulation locally",
      "Safe for long-term use",
      "Portable for home use"
    ],
    procedure: [
      "Clean skin and apply electrodes near pain site",
      "Select mode: high frequency (50-100Hz) or low (2-10Hz)",
      "Adjust intensity to comfortable tingling sensation",
      "Run session for 20-30 minutes",
      "Monitor skin for irritation",
      "Can use multiple times daily as needed"
    ],
    duration: "20-30 minutes",
    frequency: "2-4 times daily as needed",
    precautions: ["Skin sensitivity", "Pacemaker", "Pregnancy", "Epilepsy"],
    contraindications: ["Over carotid sinus", "Anterior neck", "Undiagnosed pain", "Cardiac arrhythmias"],
    equipment: ["TENS unit", "Electrodes", "Conductive gel", "Batteries"]
  },
  {
    id: "electrotherapy-ultrasound",
    name: "Therapeutic Ultrasound",
    category: "Electrotherapy",
    bodyPart: ["Tendons", "Ligaments", "Muscles", "Joints"],
    description: "High-frequency sound waves (1-3 MHz) that penetrate tissues causing thermal and non-thermal effects to promote healing, reduce inflammation, and improve tissue extensibility.",
    benefits: [
      "Accelerates tissue healing",
      "Reduces chronic inflammation",
      "Increases collagen extensibility",
      "Enhances drug delivery (phonophoresis)",
      "Decreases pain and muscle spasm"
    ],
    procedure: [
      "Apply ultrasound gel to treatment area",
      "Select frequency: 3MHz (superficial) or 1MHz (deep)",
      "Set intensity: 0.5-2.0 W/cm² based on tissue depth",
      "Move transducer continuously in circular pattern",
      "Treat area for 5-10 minutes",
      "Clean skin and monitor for any adverse reactions"
    ],
    duration: "5-10 minutes per area",
    frequency: "3-5 times per week",
    precautions: ["Growth plates in children", "Recent fracture", "Impaired sensation"],
    contraindications: ["Pregnancy (over abdomen)", "Tumors", "Infection", "DVT", "Metal implants"],
    equipment: ["Ultrasound machine", "Coupling gel", "Towels"]
  },
  {
    id: "respiratory-breathing-exercises",
    name: "Diaphragmatic Breathing Training",
    category: "Respiratory Physiotherapy",
    bodyPart: ["Chest", "Abdomen", "Respiratory System"],
    description: "Techniques to optimize breathing patterns, strengthen respiratory muscles, and improve oxygen exchange. Emphasizes deep abdominal breathing over shallow chest breathing.",
    benefits: [
      "Increases lung capacity",
      "Reduces respiratory rate and effort",
      "Improves oxygen saturation",
      "Decreases anxiety and stress",
      "Strengthens diaphragm muscle"
    ],
    procedure: [
      "Position patient semi-reclined or seated",
      "Place one hand on chest, one on abdomen",
      "Inhale slowly through nose (4-6 seconds)",
      "Feel abdomen rise while chest remains still",
      "Exhale slowly through pursed lips (6-8 seconds)",
      "Repeat for 5-10 minutes",
      "Practice several times daily"
    ],
    duration: "10-15 minutes",
    frequency: "3-4 times daily",
    precautions: ["Dizziness", "Hyperventilation", "Rib fractures"],
    contraindications: ["Pneumothorax", "Severe COPD exacerbation", "Hemodynamic instability"],
    equipment: ["Pillows for positioning", "Incentive spirometer (optional)"]
  },
  {
    id: "respiratory-chest-physio",
    name: "Chest Percussion and Postural Drainage",
    category: "Respiratory Physiotherapy",
    bodyPart: ["Lungs", "Chest", "Airways"],
    description: "Mechanical techniques combining positioning and rhythmic percussion to mobilize secretions from lungs. Used for conditions causing mucus accumulation like cystic fibrosis, pneumonia, bronchiectasis.",
    benefits: [
      "Clears airway secretions",
      "Improves ventilation",
      "Reduces infection risk",
      "Enhances gas exchange",
      "Decreases work of breathing"
    ],
    procedure: [
      "Position patient to drain specific lung segments",
      "Use cupped hands to percuss chest wall rhythmically",
      "Apply vibration during exhalation",
      "Maintain position for 3-5 minutes per segment",
      "Encourage coughing to expectorate secretions",
      "Monitor oxygen saturation throughout",
      "Provide rest breaks as needed"
    ],
    duration: "20-30 minutes",
    frequency: "1-3 times daily",
    precautions: ["Rib fractures", "Osteoporosis", "Hemoptysis", "Recent surgery"],
    contraindications: ["Pulmonary embolism", "Untreated pneumothorax", "Active hemorrhage"],
    equipment: ["Percussion cup", "Pillows for positioning", "Tissues", "Suction equipment if needed"]
  },
  {
    id: "sports-plyometrics",
    name: "Plyometric Training",
    category: "Sports Rehabilitation",
    bodyPart: ["Lower Extremity", "Full Body"],
    description: "High-intensity exercises using stretch-shortening cycle to develop explosive power and reactive strength. Involves jumping, hopping, and bounding movements for athletic performance.",
    benefits: [
      "Develops explosive power",
      "Improves vertical jump height",
      "Enhances speed and agility",
      "Increases bone density",
      "Prepares for sports-specific demands"
    ],
    procedure: [
      "Complete thorough warm-up (15 minutes)",
      "Start with low-intensity jumps (double-leg)",
      "Progress to single-leg and multi-directional",
      "Focus on quick ground contact time",
      "Perform 3-5 sets of 5-10 repetitions",
      "Ensure adequate rest between sets (2-3 min)",
      "Land softly with proper mechanics"
    ],
    duration: "30-45 minutes",
    frequency: "2-3 times per week",
    precautions: ["Joint pain", "Inadequate strength base", "Poor landing mechanics"],
    contraindications: ["Acute injuries", "Uncontrolled joint instability", "Growth plate injuries"],
    equipment: ["Plyometric boxes", "Hurdles", "Agility ladder", "Cones"]
  },
  {
    id: "sports-agility-training",
    name: "Agility and Speed Training",
    category: "Sports Rehabilitation",
    bodyPart: ["Lower Extremity", "Full Body", "Cardiovascular"],
    description: "Sport-specific drills to improve change of direction, acceleration, deceleration, and reaction time. Integrates cognitive challenges with movement patterns.",
    benefits: [
      "Improves change of direction speed",
      "Enhances reaction time",
      "Develops sport-specific movement patterns",
      "Reduces injury risk through neuromuscular control",
      "Builds confidence in athletic movements"
    ],
    procedure: [
      "Set up agility course with cones/markers",
      "Demonstrate proper cutting technique",
      "Start at 50-75% speed focusing on form",
      "Progress to full speed with timing",
      "Add reactive elements (visual/auditory cues)",
      "Incorporate sport-specific patterns",
      "Monitor fatigue and maintain quality"
    ],
    duration: "30-45 minutes",
    frequency: "2-3 times per week",
    precautions: ["Recent lower extremity injury", "Poor movement mechanics", "Fatigue"],
    contraindications: ["Acute ankle sprains", "Unhealed fractures", "Severe joint effusion"],
    equipment: ["Cones", "Agility ladder", "Speed chute", "Resistance bands"]
  },
  {
    id: "postural-ergonomic",
    name: "Ergonomic Assessment and Postural Correction",
    category: "Postural Rehabilitation",
    bodyPart: ["Spine", "Neck", "Shoulders", "Full Body"],
    description: "Comprehensive evaluation and correction of workplace setup, daily postures, and movement patterns to reduce strain and prevent musculoskeletal disorders.",
    benefits: [
      "Reduces neck and back pain",
      "Prevents repetitive strain injuries",
      "Improves work efficiency",
      "Decreases fatigue",
      "Enhances long-term spinal health"
    ],
    procedure: [
      "Assess current workstation setup and postures",
      "Identify ergonomic risk factors",
      "Adjust chair height, monitor position, keyboard placement",
      "Teach neutral spine positioning",
      "Implement micro-break schedule (every 30-60 min)",
      "Provide strengthening exercises for postural muscles",
      "Follow up to ensure compliance and refinement"
    ],
    duration: "Initial: 45-60 min, Follow-up: 30 min",
    frequency: "Initial assessment, then as needed",
    precautions: ["Existing spinal conditions", "Recent surgery"],
    contraindications: ["None specific"],
    equipment: ["Ergonomic chair", "Monitor stand", "Keyboard tray", "Footrest", "Lumbar support"]
  },
  {
    id: "postural-core-stability",
    name: "Core Stabilization Training",
    category: "Postural Rehabilitation",
    bodyPart: ["Core", "Spine", "Pelvis"],
    description: "Progressive exercises targeting deep spinal stabilizers (transversus abdominis, multifidus, pelvic floor) to improve spinal control, reduce pain, and enhance functional performance.",
    benefits: [
      "Improves spinal stability",
      "Reduces low back pain",
      "Enhances athletic performance",
      "Prevents injury recurrence",
      "Improves balance and coordination"
    ],
    procedure: [
      "Teach abdominal bracing technique",
      "Start with static holds in neutral spine",
      "Progress to dynamic movements maintaining control",
      "Add unstable surfaces (Swiss ball, foam)",
      "Incorporate functional movement patterns",
      "Challenge with resistance and multi-planar movements",
      "Ensure proper breathing throughout"
    ],
    duration: "20-30 minutes",
    frequency: "3-5 times per week",
    precautions: ["Acute back pain", "Pregnancy (modify exercises)", "Herniated disc"],
    contraindications: ["Unstable spinal fracture", "Cauda equina syndrome"],
    equipment: ["Swiss ball", "Foam roller", "Resistance bands", "Yoga mat"]
  },
  {
    id: "pain-dry-needling",
    name: "Dry Needling for Trigger Points",
    category: "Pain Management",
    bodyPart: ["Muscles", "Full Body"],
    description: "Insertion of fine needles into myofascial trigger points to release muscle tension, improve blood flow, and reduce pain. Based on Western anatomical and neurophysiological principles.",
    benefits: [
      "Rapid pain relief",
      "Releases muscle trigger points",
      "Improves range of motion",
      "Reduces muscle tension",
      "Enhances tissue healing"
    ],
    procedure: [
      "Identify trigger points through palpation",
      "Clean skin with alcohol swab",
      "Insert sterile needle into trigger point",
      "Elicit local twitch response",
      "May use pistoning technique",
      "Remove needle and apply pressure",
      "Stretch treated muscle afterward"
    ],
    duration: "15-30 minutes",
    frequency: "1-2 times per week",
    precautions: ["Needle phobia", "Bleeding disorders", "Immunocompromised"],
    contraindications: ["Pregnancy (certain points)", "Local infection", "Uncontrolled bleeding disorder"],
    equipment: ["Sterile needles", "Alcohol swabs", "Gloves", "Sharps container"]
  },
  {
    id: "pain-heat-therapy",
    name: "Thermotherapy (Heat Application)",
    category: "Pain Management",
    bodyPart: ["Full Body", "Muscles", "Joints"],
    description: "Application of therapeutic heat to increase tissue temperature, improve blood flow, reduce muscle spasm, and prepare tissues for exercise or manual therapy.",
    benefits: [
      "Reduces muscle spasm and stiffness",
      "Increases tissue extensibility",
      "Improves blood flow",
      "Promotes relaxation",
      "Decreases pain perception"
    ],
    procedure: [
      "Check skin integrity and sensation",
      "Select heat modality: hot pack, heating pad, paraffin",
      "Apply towel barrier to prevent burns",
      "Position comfortably with heat on affected area",
      "Apply for 15-20 minutes",
      "Monitor skin every 5 minutes",
      "Remove heat and check for redness"
    ],
    duration: "15-20 minutes",
    frequency: "1-3 times daily",
    precautions: ["Impaired sensation", "Compromised circulation", "Recent injury (first 48 hours)"],
    contraindications: ["Acute inflammation", "Infection", "Bleeding", "Tumors", "DVT"],
    equipment: ["Hot packs", "Heating pad", "Paraffin bath", "Towels"]
  },
  {
    id: "pain-cold-therapy",
    name: "Cryotherapy (Cold Application)",
    category: "Pain Management",
    bodyPart: ["Full Body", "Acute Injuries", "Joints"],
    description: "Therapeutic use of cold to reduce inflammation, decrease pain, and limit tissue damage following acute injury. Most effective in first 48-72 hours post-injury.",
    benefits: [
      "Reduces inflammation and swelling",
      "Decreases acute pain",
      "Limits tissue damage",
      "Reduces muscle spasm",
      "Decreases metabolic rate"
    ],
    procedure: [
      "Apply ice within first 48 hours of injury",
      "Use ice pack, gel pack, or ice massage",
      "Place towel barrier between ice and skin",
      "Apply for 15-20 minutes",
      "Remove and allow skin to rewarm",
      "Repeat every 2-3 hours as needed",
      "Elevate area if possible"
    ],
    duration: "15-20 minutes",
    frequency: "Every 2-3 hours for first 48-72 hours",
    precautions: ["Raynaud's disease", "Cold allergy", "Impaired sensation"],
    contraindications: ["Cold urticaria", "Cryoglobulinemia", "Peripheral vascular disease"],
    equipment: ["Ice packs", "Gel packs", "Ice", "Towels", "Compression wrap"]
  },
  {
    id: "geriatric-fall-prevention",
    name: "Fall Prevention Program",
    category: "Geriatric Physiotherapy",
    bodyPart: ["Full Body", "Lower Extremity"],
    description: "Comprehensive multimodal intervention addressing strength, balance, gait, environmental hazards, and medication review to reduce fall risk in older adults.",
    benefits: [
      "Reduces fall incidence by 30-40%",
      "Improves confidence and independence",
      "Enhances quality of life",
      "Decreases fracture risk",
      "Maintains functional capacity"
    ],
    procedure: [
      "Conduct comprehensive fall risk assessment",
      "Implement progressive strength training",
      "Practice balance and gait training",
      "Perform home safety evaluation",
      "Review medications with healthcare team",
      "Provide assistive devices if needed",
      "Educate patient and family on fall prevention"
    ],
    duration: "45-60 minutes per session",
    frequency: "2-3 times per week for 12+ weeks",
    precautions: ["Cognitive impairment", "Fear of falling", "Multiple comorbidities"],
    contraindications: ["Severe cardiopulmonary instability", "Uncontrolled pain"],
    equipment: ["Parallel bars", "Gait belt", "Assistive devices", "Balance equipment"]
  },
  {
    id: "pediatric-developmental",
    name: "Pediatric Developmental Facilitation",
    category: "Pediatric Physiotherapy",
    bodyPart: ["Full Body", "Neuromuscular System"],
    description: "Age-appropriate interventions to promote motor development, strengthen muscles, and improve coordination in children with developmental delays or neurological conditions.",
    benefits: [
      "Promotes milestone achievement",
      "Improves gross motor skills",
      "Enhances coordination and balance",
      "Builds strength and endurance",
      "Supports functional independence"
    ],
    procedure: [
      "Assess current developmental level",
      "Set age-appropriate goals with family",
      "Use play-based activities",
      "Facilitate movement patterns through handling",
      "Progress activities as skills develop",
      "Educate caregivers on home program",
      "Monitor progress and adjust interventions"
    ],
    duration: "30-45 minutes",
    frequency: "1-3 times per week",
    precautions: ["Seizure disorders", "Brittle bone disease", "Cardiac conditions"],
    contraindications: ["Acute illness", "Unhealed fractures", "Severe autonomic instability"],
    equipment: ["Therapy balls", "Mats", "Age-appropriate toys", "Bolsters", "Positioning aids"]
  },
  {
    id: "women-pelvic-floor",
    name: "Pelvic Floor Rehabilitation",
    category: "Women's Health",
    bodyPart: ["Pelvic Floor", "Core"],
    description: "Specialized exercises and techniques to strengthen or relax pelvic floor muscles for treatment of incontinence, prolapse, and pelvic pain conditions.",
    benefits: [
      "Reduces urinary incontinence",
      "Improves pelvic organ support",
      "Decreases pelvic pain",
      "Enhances sexual function",
      "Supports postpartum recovery"
    ],
    procedure: [
      "Perform internal/external pelvic floor assessment",
      "Teach proper pelvic floor muscle contraction",
      "Practice Kegel exercises with correct technique",
      "Use biofeedback if available for learning",
      "Progress from isolated contractions to functional",
      "Address breathing and posture patterns",
      "Provide home exercise program"
    ],
    duration: "30-45 minutes",
    frequency: "Initially weekly, then bi-weekly",
    precautions: ["Pelvic infections", "Recent surgery", "Pregnancy complications"],
    contraindications: ["Active infection", "Severe prolapse requiring surgery"],
    equipment: ["Biofeedback unit (optional)", "Pillow", "Mirror for visual feedback"]
  },
  {
    id: "sports-bicep-tendon-rehab",
    name: "Bicep Tendon Tear Rehabilitation",
    category: "Sports Rehabilitation",
    bodyPart: ["Biceps", "Shoulder", "Elbow", "Upper Extremity"],
    description: "Evidence-based 4-phase rehabilitation protocol for bicep tendon tears (surgical or non-surgical). Progresses from protection through return to sport while maintaining overall athletic performance.",
    videoUrl: "https://www.youtube.com/embed/VGN-RNolqMc",
    benefits: [
      "Promotes proper tendon healing",
      "Maintains cardiovascular fitness during recovery",
      "Restores full range of motion and strength",
      "Reduces re-injury risk through progressive loading",
      "Enables safe return to athletic activities"
    ],
    procedure: [
      "Phase 1 (Weeks 0-4): Protection & early motion - Pendulum exercises, scapular squeezes, light wrist curls, gentle hydrotherapy in warm water (33-35°C)",
      "Phase 2 (Weeks 4-8): Range of motion & early strengthening - Light dumbbell hammer curls, band rotations, water-based bicep curls with noodle assistance",
      "Phase 3 (Weeks 8-12): Progressive strengthening - Incline dumbbell curls, medicine ball chest passes, resistance paddle work in pool, eccentric loading (3s lowering)",
      "Phase 4 (Weeks 12-24+): Advanced strengthening & sport return - Progressive loading to 50-75% (weeks 12-16), then 75-90% (weeks 16-20), sport-specific movements",
      "Key progressions: Increase resistance by ≤5% weekly, maintain pain <3/10, achieve full passive ROM before advancing",
      "Critical: Never skip eccentric training, maintain scapular control, use hydrotherapy for active recovery"
    ],
    duration: "30-45 minutes per session",
    frequency: "2-4 times per week (phase-dependent)",
    precautions: [
      "Do not advance phases without surgeon clearance",
      "Never push through sharp pain (mild discomfort <3/10 acceptable)",
      "Distal repairs require 4-6 months, proximal repairs progress faster",
      "Monitor for excessive swelling 24h post-exercise",
      "Ensure 80% strength of uninjured side before sport return"
    ],
    contraindications: [
      "Acute post-surgical complications",
      "Signs of infection at surgical site",
      "Severe pain during rest (>5/10)",
      "Uncontrolled inflammation or swelling",
      "Lack of surgical/medical clearance for phase progression"
    ],
    equipment: [
      "Resistance bands (light to heavy)",
      "Dumbbells (1-20lb progressive)",
      "Pool noodles & resistance paddles",
      "Medicine ball",
      "Cable machine",
      "Sling (Phase 1)"
    ]
  },
  {
    id: "sports-shoulder-rotator-cuff-labral",
    name: "Supraspinatus & Labral Tear Rehabilitation",
    category: "Sports Rehabilitation",
    bodyPart: ["Shoulder", "Rotator Cuff", "Labrum", "Scapula"],
    description: "Specialized 4-phase protocol for dual shoulder pathology: high-grade partial supraspinatus tear with large labral tear. This 'double instability' requires precise sequencing to restore both dynamic (rotator cuff) and static (labral) shoulder stability.",
    videoUrl: "https://www.youtube.com/embed/zsmeXwHu6W0",
    benefits: [
      "Addresses both dynamic and static shoulder instability",
      "Prevents progression to full-thickness rotator cuff tear",
      "Restores scapular mechanics and shoulder stability",
      "Reduces instability episodes and apprehension",
      "Safe progression for conservative or post-surgical management"
    ],
    procedure: [
      "Phase 1 (Weeks 0-6): Protection & pain modulation - Pendulum exercises, scapular clock (posterior tilt focus), isometric holds at 'balloon pressure' level, limit abduction to 45°, avoid external rotation beyond 30°",
      "Phase 2 (Weeks 6-12): Controlled ROM & early activation - Side-lying 'empty can' (0-30° elevation), banded external rotation at 45° abduction, wall slides with scapular control, quadruped weight shifts, warm water noodle exercises. OPTIONAL PROGRESSION (weeks 10-12, for confident users with adequate strength AND therapist clearance only): Overhead stick press (3x8-10, PVC pipe or light bar) OR Smith machine press (3x8, minimal load 10-20lb) - only if pain-free throughout range, ≤2/10 pain at rest, and cleared by physical therapist",
      "Phase 3 (Weeks 12-20): Progressive strengthening - Incline external rotation, eccentric 'full can' (2s up, 4s down), scapular plane abduction (15-45°), single-arm landmine press, resistance paddle work in pool",
      "Phase 4 (Weeks 20-32+): Advanced strengthening & return to activity - Eccentric-focused external rotation (3s eccentric), medicine ball rotational throws, plyometric push-ups (modified), sport-specific banded movements",
      "Critical Constraints: External rotation load reduced to 50% of standard protocol, abduction limited to 70° until Phase 3, eccentric loading delayed until Week 12, plyometrics delayed until Week 24",
      "STOP IMMEDIATELY if: Increased pain >2hrs post-exercise, apprehension/instability sensations, decreased ROM, night pain returning, clicking/catching sensations"
    ],
    duration: "30-45 minutes per session",
    frequency: "Daily mobility + 2-4x/week strength (phase-dependent)",
    precautions: [
      "Avoid ALL overhead activities in Phase 1",
      "No external rotation beyond 30° with arm at side (Phases 1-2)",
      "No sudden pulling motions or active abduction against resistance",
      "Pain must be ≤2/10 at rest before advancing phases",
      "Requires ≥85% strength of uninjured side before return to sport",
      "Sleep positioning: Avoid lying on affected side",
      "Surgical consultation recommended for this dual pathology"
    ],
    contraindications: [
      "Active instability episodes or subluxation",
      "Night pain persisting beyond 6 weeks",
      "Progressive weakness despite conservative treatment",
      "Failed 3-month conservative trial",
      "Severe pain during rest (>5/10)",
      "Uncontrolled inflammation or apprehension during testing"
    ],
    equipment: [
      "Sling (Phase 1)",
      "Resistance bands (progressive)",
      "Light dumbbells (1-5lb)",
      "Cable/pulley system",
      "Pool noodles & resistance paddles",
      "Medicine ball",
      "Wand for ROM exercises",
      "PVC pipe or light bar (optional Phase 2 progression)",
      "Smith machine (optional Phase 2 progression)"
    ]
  }
];

const CATEGORIES = [
  "All",
  "Manual Therapy",
  "Therapeutic Exercise",
  "Neurological Rehabilitation",
  "Electrotherapy",
  "Respiratory Physiotherapy",
  "Sports Rehabilitation",
  "Postural Rehabilitation",
  "Pain Management",
  "Geriatric Physiotherapy",
  "Pediatric Physiotherapy",
  "Women's Health"
];

export default function Physiotherapy() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTechnique, setSelectedTechnique] = useState<PhysioTechnique | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      setSpeechSupported(true);
    }
  }, []);

  const filteredTechniques = PHYSIOTHERAPY_LIBRARY.filter((technique) => {
    const matchesSearch = technique.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         technique.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         technique.bodyPart.some(part => part.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "All" || technique.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const speakText = (text: string, id: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(id);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
  };

  const speakTechniqueDetails = (technique: PhysioTechnique) => {
    const fullText = `
      ${technique.name}. 
      Category: ${technique.category}.
      ${technique.description}.
      Benefits: ${technique.benefits.join('. ')}.
      Procedure: ${technique.procedure.join('. ')}.
      Duration: ${technique.duration}.
      Frequency: ${technique.frequency}.
      Precautions: ${technique.precautions.join('. ')}.
    `;
    speakText(fullText, technique.id);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold" data-testid="heading-physiotherapy">Physiotherapy Library</h1>
            <p className="text-muted-foreground mt-1">
              Comprehensive techniques, exercises, and evidence-based protocols
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-2">
              <Activity className="h-3 w-3" />
              {PHYSIOTHERAPY_LIBRARY.length} Techniques
            </Badge>
            {speechSupported && (
              <Badge variant="outline" className="gap-2">
                <Volume2 className="h-3 w-3" />
                TTS Enabled
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search techniques, body parts, conditions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-physiotherapy"
            />
          </div>
        </div>

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <ScrollArea className="w-full">
            <TabsList className="inline-flex w-max">
              {CATEGORIES.map((category) => (
                <TabsTrigger
                  key={category}
                  value={category}
                  data-testid={`tab-${category.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </ScrollArea>

          <TabsContent value={selectedCategory} className="mt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTechniques.map((technique) => (
                <Card
                  key={technique.id}
                  className="hover-elevate cursor-pointer"
                  onClick={() => setSelectedTechnique(technique)}
                  data-testid={`card-technique-${technique.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg">{technique.name}</CardTitle>
                      {speechSupported && speakingId !== technique.id && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakTechniqueDetails(technique);
                          }}
                          data-testid={`button-speak-${technique.id}`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </Button>
                      )}
                      {speakingId === technique.id && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            stopSpeaking();
                          }}
                          data-testid="button-stop-speaking"
                        >
                          <VolumeX className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <CardDescription>{technique.category}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                      {technique.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {technique.bodyPart.slice(0, 3).map((part) => (
                        <Badge key={part} variant="secondary" className="text-xs">
                          {part}
                        </Badge>
                      ))}
                      {technique.bodyPart.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{technique.bodyPart.length - 3}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredTechniques.length === 0 && (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <h3 className="text-lg font-semibold mb-1">No techniques found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or category filter
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        <Dialog open={!!selectedTechnique} onOpenChange={() => setSelectedTechnique(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-technique-details">
            {selectedTechnique && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl mb-2">{selectedTechnique.name}</DialogTitle>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge variant="default">{selectedTechnique.category}</Badge>
                    {selectedTechnique.bodyPart.map((part) => (
                      <Badge key={part} variant="outline">
                        {part}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-base text-muted-foreground mt-3">
                    {selectedTechnique.description}
                  </p>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                  {selectedTechnique.videoUrl && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <Zap className="h-5 w-5 text-primary" />
                        Video Demonstration
                      </h3>
                      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                        <iframe
                          src={selectedTechnique.videoUrl}
                          title={`${selectedTechnique.name} demonstration`}
                          className="absolute inset-0 w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          data-testid="video-demonstration"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                      <Heart className="h-5 w-5 text-primary" />
                      Benefits
                    </h3>
                    <ul className="space-y-1 ml-7">
                      {selectedTechnique.benefits.map((benefit, idx) => (
                        <li key={idx} className="text-sm list-disc">
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      Procedure
                    </h3>
                    <ol className="space-y-2 ml-7">
                      {selectedTechnique.procedure.map((step, idx) => (
                        <li key={idx} className="text-sm list-decimal">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Timer className="h-4 w-4 text-primary" />
                        Duration & Frequency
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        <strong>Duration:</strong> {selectedTechnique.duration}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <strong>Frequency:</strong> {selectedTechnique.frequency}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Zap className="h-4 w-4 text-primary" />
                        Equipment Needed
                      </h3>
                      <div className="flex flex-wrap gap-1">
                        {selectedTechnique.equipment.map((item, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                    <h3 className="font-semibold mb-2 text-yellow-700 dark:text-yellow-400">
                      ⚠️ Precautions
                    </h3>
                    <ul className="space-y-1 ml-5">
                      {selectedTechnique.precautions.map((precaution, idx) => (
                        <li key={idx} className="text-sm list-disc text-yellow-700 dark:text-yellow-400">
                          {precaution}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                    <h3 className="font-semibold mb-2 text-red-700 dark:text-red-400">
                      🚫 Contraindications
                    </h3>
                    <ul className="space-y-1 ml-5">
                      {selectedTechnique.contraindications.map((contraindication, idx) => (
                        <li key={idx} className="text-sm list-disc text-red-700 dark:text-red-400">
                          {contraindication}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {speechSupported && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => speakTechniqueDetails(selectedTechnique)}
                        disabled={speakingId === selectedTechnique.id}
                        data-testid="button-read-aloud"
                      >
                        <Volume2 className="h-4 w-4 mr-2" />
                        Read Aloud
                      </Button>
                      {speakingId === selectedTechnique.id && (
                        <Button
                          variant="outline"
                          onClick={stopSpeaking}
                          data-testid="button-stop-reading"
                        >
                          <VolumeX className="h-4 w-4 mr-2" />
                          Stop
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
