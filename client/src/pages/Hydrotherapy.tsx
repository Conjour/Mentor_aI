import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Volume2, VolumeX, Droplets, Thermometer, Heart, Timer, AlertCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

type HydroTherapy = {
  id: string;
  name: string;
  category: string;
  waterTemp: string;
  tempRange: string;
  description: string;
  benefits: string[];
  procedure: string[];
  duration: string;
  frequency: string;
  indications: string[];
  contraindications: string[];
  equipment: string[];
  physiologicalEffects: string[];
  videoUrl?: string;
};

const HYDROTHERAPY_LIBRARY: HydroTherapy[] = [
  {
    id: "contrast-bath",
    name: "Contrast Bath Therapy",
    category: "Temperature Contrast",
    waterTemp: "Hot & Cold Alternating",
    tempRange: "Hot: 38-44°C, Cold: 10-18°C",
    description: "Alternating immersion between hot and cold water to create a vascular pumping action. Promotes circulation, reduces inflammation, and accelerates healing through thermal contrast.",
    videoUrl: "https://www.youtube.com/embed/aQUlA8Hcv4s",
    benefits: [
      "Enhances circulation through vasodilation and vasoconstriction",
      "Reduces swelling and edema",
      "Decreases pain and muscle soreness",
      "Accelerates metabolic waste removal",
      "Improves tissue healing",
      "Reduces chronic inflammation"
    ],
    procedure: [
      "Prepare two containers: hot water (38-44°C) and cold (10-18°C)",
      "Begin with hot immersion for 3-4 minutes",
      "Switch to cold immersion for 30-60 seconds",
      "Repeat cycle 3-5 times",
      "Always end with cold immersion",
      "Dry and elevate affected area",
      "Monitor skin response throughout"
    ],
    duration: "15-20 minutes total",
    frequency: "1-2 times daily",
    indications: [
      "Chronic inflammation",
      "Sports injuries (after acute phase)",
      "Arthritis",
      "Muscle soreness",
      "Peripheral vascular disease (with caution)",
      "Post-exercise recovery"
    ],
    contraindications: [
      "Acute inflammation (first 48 hours)",
      "Open wounds",
      "Severe peripheral vascular disease",
      "Raynaud's disease",
      "Cold sensitivity",
      "Impaired sensation"
    ],
    equipment: ["Two large basins or tubs", "Thermometer", "Timer", "Towels"],
    physiologicalEffects: [
      "Alternating vasodilation and vasoconstriction",
      "Enhanced local circulation",
      "Reduced inflammatory mediators",
      "Pain gate mechanism activation",
      "Metabolic rate increase"
    ]
  },
  {
    id: "whirlpool-therapy",
    name: "Whirlpool Bath",
    category: "Hydrotherapy with Agitation",
    waterTemp: "Warm to Hot",
    tempRange: "35-40°C",
    description: "Immersion in agitated warm water using mechanical jets. Combines thermal effects with massage-like mechanical stimulation to relax muscles, improve circulation, and facilitate movement.",
    benefits: [
      "Provides gentle mechanical massage",
      "Reduces muscle tension and spasms",
      "Improves joint range of motion",
      "Enhances tissue extensibility",
      "Promotes relaxation and pain relief",
      "Facilitates underwater exercise"
    ],
    procedure: [
      "Fill whirlpool to appropriate depth",
      "Adjust water temperature (35-40°C)",
      "Set agitation intensity (start low)",
      "Immerse affected area or whole body",
      "Position comfortably with adequate support",
      "Monitor patient tolerance and vital signs",
      "Session typically 15-20 minutes",
      "Assist patient out safely and dry thoroughly"
    ],
    duration: "15-20 minutes",
    frequency: "3-5 times per week",
    indications: [
      "Chronic muscle tension",
      "Joint stiffness",
      "Arthritis",
      "Post-surgical rehabilitation",
      "Wound healing (clean wounds)",
      "Chronic pain conditions"
    ],
    contraindications: [
      "Acute inflammation",
      "Fever",
      "Incontinence",
      "Unhealed wounds or infections",
      "Severe cardiovascular disease",
      "Pregnancy (hot temperatures)"
    ],
    equipment: ["Whirlpool tub", "Thermometer", "Timer", "Step stool", "Towels", "Cleaning supplies"],
    physiologicalEffects: [
      "Thermal vasodilation",
      "Mechanical stimulation of sensory nerves",
      "Muscle relaxation via heat",
      "Buoyancy reduces weight-bearing stress",
      "Hydrostatic pressure reduces edema"
    ]
  },
  {
    id: "aquatic-therapy",
    name: "Aquatic Exercise Therapy",
    category: "Active Hydrotherapy",
    waterTemp: "Neutral to Warm",
    tempRange: "32-35°C",
    description: "Therapeutic exercises performed in water, utilizing buoyancy, resistance, and hydrostatic pressure. Ideal for patients with weight-bearing limitations, balance issues, or those requiring gentle progression.",
    benefits: [
      "Reduces joint stress through buoyancy",
      "Provides 360-degree resistance",
      "Improves cardiovascular fitness",
      "Enhances balance and coordination",
      "Increases strength and flexibility",
      "Safe environment for fall-risk patients"
    ],
    procedure: [
      "Assess patient swimming ability and water confidence",
      "Begin in shallow water progressing to deeper",
      "Start with gentle warm-up exercises",
      "Perform prescribed exercises using water resistance",
      "Use buoyancy aids if needed",
      "Progress intensity gradually",
      "Cool down with gentle movements",
      "Monitor fatigue and vital signs"
    ],
    duration: "30-45 minutes",
    frequency: "2-3 times per week",
    indications: [
      "Arthritis (osteoarthritis, rheumatoid)",
      "Post-joint replacement",
      "Chronic back pain",
      "Fibromyalgia",
      "Multiple sclerosis",
      "Parkinson's disease",
      "Obesity-related joint stress"
    ],
    contraindications: [
      "Open wounds or infections",
      "Uncontrolled epilepsy",
      "Severe cardiac conditions",
      "Incontinence",
      "Fear of water (aquaphobia)",
      "Chlorine allergy"
    ],
    equipment: ["Pool (heated)", "Flotation devices", "Water dumbbells", "Pool noodles", "Kickboards", "Ankle weights"],
    physiologicalEffects: [
      "Buoyancy offloads body weight (up to 90% in neck-deep water)",
      "Hydrostatic pressure improves venous return",
      "Water resistance strengthens muscles",
      "Warmth promotes muscle relaxation",
      "Proprioceptive challenge enhances balance"
    ]
  },
  {
    id: "cold-plunge",
    videoUrl: "https://www.youtube.com/embed/OpToucGjK-4",
    name: "Cold Water Immersion (Ice Bath)",
    category: "Cryotherapy",
    waterTemp: "Very Cold",
    tempRange: "10-15°C",
    description: "Full or partial body immersion in very cold water to reduce inflammation, muscle soreness, and accelerate recovery after intense exercise. Popular among athletes for post-training recovery.",
    benefits: [
      "Reduces delayed onset muscle soreness (DOMS)",
      "Decreases inflammation and swelling",
      "Accelerates recovery after intense exercise",
      "Reduces metabolic activity and tissue damage",
      "Provides analgesic effect",
      "May enhance subsequent performance"
    ],
    procedure: [
      "Prepare ice bath (10-15°C) using ice and water",
      "Wear appropriate clothing (shorts for lower body immersion)",
      "Enter gradually and sit in water",
      "Immerse affected areas or body up to waist",
      "Stay for 10-15 minutes maximum",
      "Monitor for excessive shivering or discomfort",
      "Exit carefully and warm up gradually",
      "Dry off and put on warm clothing"
    ],
    duration: "10-15 minutes",
    frequency: "Post-training or competition",
    indications: [
      "Post-exercise recovery",
      "Acute soft tissue injuries (after activity)",
      "Delayed onset muscle soreness",
      "Athletic training recovery",
      "Heat-related fatigue"
    ],
    contraindications: [
      "Raynaud's disease",
      "Cold urticaria or allergy",
      "Cardiovascular disease",
      "Hypertension",
      "Peripheral neuropathy",
      "Open wounds"
    ],
    equipment: ["Large tub or ice bath", "Ice", "Thermometer", "Timer", "Towels", "Warm blanket"],
    physiologicalEffects: [
      "Vasoconstriction reduces blood flow",
      "Decreased nerve conduction velocity (pain reduction)",
      "Reduced metabolic rate",
      "Decreased inflammation cascade",
      "Post-immersion reactive hyperemia"
    ]
  },
  {
    id: "hot-bath-therapy",
    videoUrl: "https://www.youtube.com/embed/mQBLg2jWkM8",
    name: "Hot Bath Immersion",
    category: "Thermotherapy",
    waterTemp: "Hot",
    tempRange: "38-42°C",
    description: "Immersion in hot water to promote relaxation, reduce muscle tension, and improve circulation. Often used before bedtime or for chronic pain management.",
    benefits: [
      "Deep muscle relaxation",
      "Improved sleep quality",
      "Reduced chronic pain",
      "Enhanced circulation",
      "Stress and anxiety relief",
      "Improved tissue extensibility"
    ],
    procedure: [
      "Fill bath with hot water (38-42°C)",
      "Test temperature before entry",
      "Enter slowly and sit comfortably",
      "Immerse body up to shoulders",
      "Relax for 15-20 minutes",
      "Stay hydrated (drink water before/after)",
      "Exit slowly to avoid dizziness",
      "Cool down gradually"
    ],
    duration: "15-20 minutes",
    frequency: "Daily or as needed",
    indications: [
      "Chronic muscle tension",
      "Insomnia",
      "Stress and anxiety",
      "Fibromyalgia",
      "Chronic back pain",
      "General relaxation"
    ],
    contraindications: [
      "Pregnancy",
      "Cardiovascular disease",
      "Hypotension",
      "Fever or acute infection",
      "Diabetes with neuropathy",
      "Multiple sclerosis (heat sensitivity)"
    ],
    equipment: ["Bathtub", "Thermometer", "Non-slip mat", "Towels", "Water"],
    physiologicalEffects: [
      "Vasodilation increases blood flow",
      "Reduced muscle spindle activity",
      "Decreased pain perception",
      "Activation of heat shock proteins",
      "Parasympathetic nervous system activation"
    ]
  },
  {
    id: "sitz-bath",
    name: "Sitz Bath",
    category: "Localized Hydrotherapy",
    waterTemp: "Warm",
    tempRange: "37-40°C",
    description: "Shallow bath for hips and buttocks, used to relieve pain and inflammation in the pelvic and perineal regions. Commonly prescribed for postpartum healing, hemorrhoids, and pelvic floor conditions.",
    benefits: [
      "Reduces perineal pain and swelling",
      "Promotes healing after childbirth or surgery",
      "Relieves hemorrhoid discomfort",
      "Cleanses perineal area gently",
      "Improves blood flow to pelvic region",
      "Provides soothing relief"
    ],
    procedure: [
      "Fill sitz bath basin or shallow tub (37-40°C)",
      "Add any prescribed additives (Epsom salt, etc.)",
      "Position basin over toilet or use bathtub",
      "Sit so water covers hips and buttocks",
      "Soak for 15-20 minutes",
      "Pat dry gently (don't rub)",
      "Repeat 2-4 times daily as prescribed"
    ],
    duration: "15-20 minutes",
    frequency: "2-4 times daily",
    indications: [
      "Postpartum perineal healing",
      "Hemorrhoids",
      "Anal fissures",
      "Pelvic floor dysfunction",
      "Post-surgical healing (perineal, rectal)",
      "Prostatitis"
    ],
    contraindications: [
      "Severe bleeding",
      "Unhealed surgical wounds (early post-op)",
      "Active infection (severe)",
      "Extreme pain requiring medical evaluation"
    ],
    equipment: ["Sitz bath basin", "Thermometer", "Towels", "Optional: Epsom salt"],
    physiologicalEffects: [
      "Local vasodilation",
      "Reduced muscle spasm",
      "Enhanced tissue healing",
      "Gentle cleansing action",
      "Pain gate activation"
    ]
  },
  {
    id: "hubbard-tank",
    name: "Hubbard Tank Therapy",
    category: "Full Body Immersion",
    waterTemp: "Neutral to Warm",
    tempRange: "33-37°C",
    description: "Large tank allowing full body immersion with turbine agitation. Used for extensive wounds, burns, or when full-body hydrotherapy is needed. Allows for underwater exercise and wound care.",
    benefits: [
      "Facilitates wound debridement",
      "Reduces pain during wound care",
      "Allows full body exercise with minimal stress",
      "Provides comprehensive hydrotherapy",
      "Enhances circulation to large areas",
      "Supports rehabilitation of multiple body regions"
    ],
    procedure: [
      "Fill tank to appropriate level (33-37°C)",
      "Ensure water quality and cleanliness",
      "Assist patient into tank safely",
      "Activate turbines at appropriate level",
      "Perform wound care or exercises as prescribed",
      "Monitor patient comfort and vital signs",
      "Complete session (20-30 minutes typically)",
      "Assist patient out and dry thoroughly"
    ],
    duration: "20-30 minutes",
    frequency: "3-5 times per week",
    indications: [
      "Extensive burn wounds",
      "Multiple traumatic injuries",
      "Severe arthritis affecting multiple joints",
      "Extensive skin conditions",
      "Comprehensive rehabilitation needs"
    ],
    contraindications: [
      "Uncontrolled infection",
      "Severe cardiovascular instability",
      "Incontinence",
      "Fear of water",
      "Severe open wounds (if water quality cannot be maintained)"
    ],
    equipment: ["Hubbard tank", "Turbine system", "Lift or transfer equipment", "Thermometer", "Water treatment system"],
    physiologicalEffects: [
      "Full body buoyancy support",
      "Comprehensive thermal effects",
      "Mechanical stimulation via turbulence",
      "Hydrostatic pressure benefits",
      "Facilitated movement and exercise"
    ]
  },
  {
    id: "steam-therapy",
    name: "Steam Bath / Sauna Therapy",
    category: "Heat and Humidity",
    waterTemp: "Hot Humid Air",
    tempRange: "40-50°C with high humidity",
    description: "Exposure to hot, humid air to promote sweating, improve circulation, and provide deep heat penetration. Combines thermal and humidity effects for muscle relaxation and detoxification.",
    benefits: [
      "Deep muscle relaxation",
      "Improved cardiovascular function",
      "Enhanced detoxification through sweating",
      "Respiratory benefits (opens airways)",
      "Stress reduction",
      "Improved skin health"
    ],
    procedure: [
      "Shower before entering steam room",
      "Enter steam room and find comfortable position",
      "Start with 10-15 minutes for first session",
      "Stay hydrated (drink water before/after)",
      "Exit if feeling dizzy or uncomfortable",
      "Cool down gradually with lukewarm shower",
      "Rehydrate with water or electrolyte drink",
      "Rest for 15-30 minutes post-session"
    ],
    duration: "10-20 minutes",
    frequency: "2-3 times per week",
    indications: [
      "Chronic muscle tension",
      "Arthritis pain",
      "Stress and anxiety",
      "Respiratory congestion (mild)",
      "General wellness and recovery",
      "Improved circulation"
    ],
    contraindications: [
      "Cardiovascular disease",
      "Pregnancy",
      "Hypotension",
      "Fever or acute infection",
      "Dehydration",
      "Recent alcohol consumption"
    ],
    equipment: ["Steam room", "Towels", "Water for hydration", "Timer"],
    physiologicalEffects: [
      "Profuse sweating and detoxification",
      "Increased heart rate and cardiac output",
      "Vasodilation and improved circulation",
      "Respiratory tract moisture and clearance",
      "Heat shock protein activation"
    ]
  },
  {
    id: "water-walking",
    name: "Underwater Treadmill Therapy",
    category: "Active Hydrotherapy",
    waterTemp: "Neutral",
    tempRange: "32-34°C",
    description: "Walking or running on a treadmill while partially submerged in water. Combines benefits of land-based exercise with buoyancy support, ideal for weight-bearing rehabilitation and gait training.",
    benefits: [
      "Reduces joint loading during gait",
      "Improves walking pattern and mechanics",
      "Builds cardiovascular endurance safely",
      "Strengthens lower extremity muscles",
      "Enhances proprioception and balance",
      "Allows earlier return to walking post-injury"
    ],
    procedure: [
      "Fill tank to desired depth (typically waist to chest)",
      "Adjust water temperature (32-34°C)",
      "Patient enters tank and positions on treadmill",
      "Start treadmill at slow speed",
      "Gradually increase speed as tolerated",
      "Monitor gait pattern and quality",
      "Session typically 15-30 minutes",
      "Cool down and exit safely"
    ],
    duration: "15-30 minutes",
    frequency: "3-5 times per week",
    indications: [
      "Post-joint replacement rehabilitation",
      "Fracture recovery (weight-bearing progression)",
      "Gait abnormalities",
      "Arthritis with pain on land walking",
      "Obesity with joint stress",
      "Athletic conditioning and recovery"
    ],
    contraindications: [
      "Open wounds",
      "Uncontrolled cardiac conditions",
      "Severe balance deficits",
      "Incontinence",
      "Fear of water"
    ],
    equipment: ["Underwater treadmill tank", "Safety harness", "Depth adjustment system", "Speed controls"],
    physiologicalEffects: [
      "Buoyancy reduces effective body weight",
      "Water resistance increases muscle activation",
      "Hydrostatic pressure reduces edema",
      "Cardiovascular challenge without impact",
      "Proprioceptive training"
    ]
  },
  {
    id: "watsu-therapy",
    name: "Watsu (Water Shiatsu)",
    category: "Passive Aquatic Therapy",
    waterTemp: "Warm",
    tempRange: "34-36°C",
    description: "Gentle, passive aquatic bodywork combining elements of massage, joint mobilization, and stretching while being supported in warm water. Promotes deep relaxation and releases muscle tension.",
    benefits: [
      "Profound relaxation and stress relief",
      "Releases chronic muscle tension",
      "Improves flexibility and joint mobility",
      "Reduces pain perception",
      "Emotional release and mindfulness",
      "Enhances body awareness"
    ],
    procedure: [
      "Pool heated to 34-36°C for comfort",
      "Patient supported by trained practitioner",
      "Gentle rocking, stretching, and massage movements",
      "Continuous support ensures safety and relaxation",
      "Focus on breathing and present moment awareness",
      "Session flows through various positions and movements",
      "Gradual return to standing and awareness",
      "Rest period post-session"
    ],
    duration: "45-60 minutes",
    frequency: "Weekly or bi-weekly",
    indications: [
      "Chronic pain syndromes",
      "Fibromyalgia",
      "Stress and anxiety disorders",
      "PTSD",
      "Muscle tension and spasm",
      "Limited mobility"
    ],
    contraindications: [
      "Fear of water",
      "Uncontrolled epilepsy",
      "Incontinence",
      "Severe psychiatric conditions",
      "Infectious diseases",
      "Pregnancy (first trimester)"
    ],
    equipment: ["Heated pool", "Trained Watsu practitioner", "Quiet environment", "Nose clips (optional)"],
    physiologicalEffects: [
      "Parasympathetic nervous system activation",
      "Reduced cortisol levels",
      "Muscle relaxation via warmth and support",
      "Enhanced proprioceptive awareness",
      "Meditative state induction"
    ]
  },
  {
    id: "halliwick-method",
    name: "Halliwick Aquatic Therapy",
    category: "Neurological Aquatic Rehabilitation",
    waterTemp: "Neutral to Warm",
    tempRange: "32-34°C",
    description: "Specialized aquatic therapy approach focusing on independence, balance, and swimming skills for individuals with physical disabilities, particularly neurological conditions.",
    benefits: [
      "Develops water confidence and independence",
      "Improves trunk control and balance",
      "Enhances motor learning and coordination",
      "Builds cardiovascular fitness",
      "Social participation and enjoyment",
      "Functional independence in water"
    ],
    procedure: [
      "Assess patient's water comfort and abilities",
      "Teach mental adjustment to water environment",
      "Progress through 10-point program systematically",
      "Focus on sagittal, transverse, and longitudinal rotation control",
      "Reduce therapist support as balance improves",
      "Encourage independent movement and swimming",
      "Incorporate play and social interaction",
      "Celebrate achievements and progress"
    ],
    duration: "30-45 minutes",
    frequency: "2-3 times per week",
    indications: [
      "Cerebral palsy",
      "Stroke",
      "Multiple sclerosis",
      "Spinal cord injury",
      "Developmental delays",
      "Balance and coordination disorders"
    ],
    contraindications: [
      "Severe aquaphobia",
      "Uncontrolled seizures",
      "Tracheostomy without appropriate seal",
      "Open wounds or infections",
      "Severe behavioral issues compromising safety"
    ],
    equipment: ["Pool (ideally with varying depths)", "Flotation devices (minimal)", "Pool toys for engagement"],
    physiologicalEffects: [
      "Enhanced vestibular input and integration",
      "Improved postural control through buoyancy challenges",
      "Neuromuscular re-education in supportive environment",
      "Cardiovascular and respiratory training",
      "Increased self-efficacy and confidence"
    ]
  },
  {
    id: "ai-chi",
    name: "Ai Chi Aquatic Therapy",
    category: "Mind-Body Aquatic Practice",
    waterTemp: "Warm",
    tempRange: "33-35°C",
    description: "Tai Chi-inspired aquatic exercise combining slow, flowing movements with deep breathing and mindfulness. Promotes balance, flexibility, and mental-physical integration in warm water.",
    benefits: [
      "Improves balance and coordination",
      "Enhances flexibility and range of motion",
      "Reduces stress and promotes relaxation",
      "Strengthens core and extremities",
      "Improves breathing patterns",
      "Mind-body integration"
    ],
    procedure: [
      "Begin in chest-deep warm water (33-35°C)",
      "Start with centering breath work",
      "Progress through series of named movements",
      "Coordinate movement with breathing",
      "Move slowly and mindfully through each posture",
      "Maintain awareness of body position and balance",
      "End with integration and relaxation",
      "Exit mindfully with awareness"
    ],
    duration: "30-45 minutes",
    frequency: "2-4 times per week",
    indications: [
      "Chronic pain conditions",
      "Balance deficits",
      "Stress and anxiety",
      "Arthritis",
      "Parkinson's disease",
      "General wellness"
    ],
    contraindications: [
      "Severe balance deficits requiring constant support",
      "Acute injuries",
      "Uncontrolled medical conditions",
      "Incontinence"
    ],
    equipment: ["Warm pool", "Quiet environment", "Optional: soft music"],
    physiologicalEffects: [
      "Parasympathetic activation through slow movement",
      "Enhanced proprioception and kinesthesia",
      "Core muscle activation in unstable environment",
      "Respiratory muscle strengthening",
      "Mental focus and present-moment awareness"
    ]
  },
  {
    id: "epsom-salt-bath",
    name: "Epsom Salt (Magnesium Sulfate) Bath",
    category: "Mineral Bath Therapy",
    waterTemp: "Warm",
    tempRange: "37-40°C",
    description: "Immersion in warm water with dissolved Epsom salt (magnesium sulfate) to promote muscle relaxation, reduce inflammation, and potentially increase magnesium absorption through skin.",
    benefits: [
      "Reduces muscle soreness and tension",
      "May increase magnesium levels",
      "Promotes relaxation and sleep",
      "Draws out toxins and reduces inflammation",
      "Softens skin",
      "Relieves joint and arthritis pain"
    ],
    procedure: [
      "Fill bathtub with warm water (37-40°C)",
      "Add 1-2 cups of Epsom salt and dissolve",
      "Enter bath and immerse body",
      "Soak for 15-20 minutes",
      "Relax and allow salt to absorb",
      "Rinse off with fresh water after",
      "Stay hydrated",
      "Pat dry and rest"
    ],
    duration: "15-20 minutes",
    frequency: "2-3 times per week",
    indications: [
      "Muscle soreness and tension",
      "Magnesium deficiency",
      "Insomnia and poor sleep",
      "Arthritis pain",
      "Sports recovery",
      "General relaxation"
    ],
    contraindications: [
      "Pregnancy (consult physician)",
      "Cardiovascular disease",
      "Diabetes with open wounds",
      "Severe kidney disease",
      "Dehydration"
    ],
    equipment: ["Bathtub", "Epsom salt (magnesium sulfate)", "Thermometer", "Towels"],
    physiologicalEffects: [
      "Possible transdermal magnesium absorption",
      "Osmotic effect may reduce swelling",
      "Thermal relaxation effects",
      "Mineral-skin interaction",
      "Placebo effect may enhance relaxation"
    ]
  }
];

const CATEGORIES = [
  "All",
  "Temperature Contrast",
  "Hydrotherapy with Agitation",
  "Active Hydrotherapy",
  "Cryotherapy",
  "Thermotherapy",
  "Localized Hydrotherapy",
  "Full Body Immersion",
  "Heat and Humidity",
  "Passive Aquatic Therapy",
  "Neurological Aquatic Rehabilitation",
  "Mind-Body Aquatic Practice",
  "Mineral Bath Therapy"
];

export default function Hydrotherapy() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTherapy, setSelectedTherapy] = useState<HydroTherapy | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      setSpeechSupported(true);
    }
  }, []);

  const filteredTherapies = HYDROTHERAPY_LIBRARY.filter((therapy) => {
    const matchesSearch = therapy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         therapy.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         therapy.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || therapy.category === selectedCategory;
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

  const speakTherapyDetails = (therapy: HydroTherapy) => {
    const fullText = `
      ${therapy.name}. 
      Category: ${therapy.category}.
      Water temperature: ${therapy.waterTemp}, ${therapy.tempRange}.
      ${therapy.description}.
      Benefits: ${therapy.benefits.join('. ')}.
      Procedure: ${therapy.procedure.join('. ')}.
      Duration: ${therapy.duration}.
      Frequency: ${therapy.frequency}.
      Indications: ${therapy.indications.join('. ')}.
      Contraindications: ${therapy.contraindications.join('. ')}.
    `;
    speakText(fullText, therapy.id);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold" data-testid="heading-hydrotherapy">Hydrotherapy Library</h1>
            <p className="text-muted-foreground mt-1">
              Water-based therapeutic protocols and evidence-based aquatic interventions
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-2">
              <Droplets className="h-3 w-3" />
              {HYDROTHERAPY_LIBRARY.length} Therapies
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
              placeholder="Search therapies, temperature, conditions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-hydrotherapy"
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
              {filteredTherapies.map((therapy) => (
                <Card
                  key={therapy.id}
                  className="hover-elevate cursor-pointer"
                  onClick={() => setSelectedTherapy(therapy)}
                  data-testid={`card-therapy-${therapy.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{therapy.name}</CardTitle>
                        <div className="flex items-center gap-2 mb-1">
                          <Thermometer className="h-3 w-3 text-primary" />
                          <span className="text-xs text-muted-foreground">{therapy.waterTemp}</span>
                        </div>
                      </div>
                      {speechSupported && speakingId !== therapy.id && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakTherapyDetails(therapy);
                          }}
                          data-testid={`button-speak-${therapy.id}`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </Button>
                      )}
                      {speakingId === therapy.id && (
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
                    <CardDescription>{therapy.category}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {therapy.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredTherapies.length === 0 && (
              <div className="text-center py-12">
                <Droplets className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <h3 className="text-lg font-semibold mb-1">No therapies found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or category filter
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {selectedTherapy && (
          <Card className="border-primary/50">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <CardTitle className="text-2xl mb-2">{selectedTherapy.name}</CardTitle>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge variant="default">{selectedTherapy.category}</Badge>
                    <Badge variant="outline" className="gap-1">
                      <Thermometer className="h-3 w-3" />
                      {selectedTherapy.tempRange}
                    </Badge>
                  </div>
                  <CardDescription className="text-base">
                    {selectedTherapy.description}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedTherapy(null)}
                  data-testid="button-close-detail"
                >
                  Close
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {selectedTherapy.videoUrl && (
                <div>
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <Droplets className="h-5 w-5 text-primary" />
                    Video Demonstration
                  </h3>
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                    <iframe
                      src={selectedTherapy.videoUrl}
                      title={`${selectedTherapy.name} demonstration`}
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
                  {selectedTherapy.benefits.map((benefit, idx) => (
                    <li key={idx} className="text-sm list-disc">
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                  <Droplets className="h-5 w-5 text-primary" />
                  Procedure
                </h3>
                <ol className="space-y-2 ml-7">
                  {selectedTherapy.procedure.map((step, idx) => (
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
                    <strong>Duration:</strong> {selectedTherapy.duration}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Frequency:</strong> {selectedTherapy.frequency}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-primary" />
                    Equipment Needed
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {selectedTherapy.equipment.map((item, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <h3 className="font-semibold mb-2 text-primary">
                  Physiological Effects
                </h3>
                <ul className="space-y-1 ml-5">
                  {selectedTherapy.physiologicalEffects.map((effect, idx) => (
                    <li key={idx} className="text-sm list-disc">
                      {effect}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <h3 className="font-semibold mb-2 text-green-700 dark:text-green-400">
                  ✓ Indications
                </h3>
                <ul className="space-y-1 ml-5">
                  {selectedTherapy.indications.map((indication, idx) => (
                    <li key={idx} className="text-sm list-disc text-green-700 dark:text-green-400">
                      {indication}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                <h3 className="font-semibold mb-2 text-red-700 dark:text-red-400">
                  🚫 Contraindications
                </h3>
                <ul className="space-y-1 ml-5">
                  {selectedTherapy.contraindications.map((contraindication, idx) => (
                    <li key={idx} className="text-sm list-disc text-red-700 dark:text-red-400">
                      {contraindication}
                    </li>
                  ))}
                </ul>
              </div>

              {speechSupported && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => speakTherapyDetails(selectedTherapy)}
                    disabled={speakingId === selectedTherapy.id}
                    data-testid="button-read-aloud"
                  >
                    <Volume2 className="h-4 w-4 mr-2" />
                    Read Aloud
                  </Button>
                  {speakingId === selectedTherapy.id && (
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
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
