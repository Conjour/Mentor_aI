import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Info, Heart, Clock, AlertCircle } from "lucide-react";

interface NutritionItem {
  name: string;
  category: string;
  benefits: string[];
  timing: string;
  dosage: string;
  scientificBasis: string;
  precautions?: string;
}

const nutritionRecommendations: NutritionItem[] = [
  {
    name: "Collagen Protein Drink",
    category: "Protein Supplement",
    benefits: [
      "Supports tissue repair and wound healing after delivery",
      "Improves skin elasticity and may reduce stretch marks",
      "Strengthens joints and connective tissue",
      "Aids in pelvic floor recovery",
      "Supports hair and nail health postpartum"
    ],
    timing: "Daily, ideally consumed in the morning or post-workout",
    dosage: "10-20g collagen peptides per day, mixed in water, smoothies, or coffee",
    scientificBasis: "Research shows collagen supplementation improves skin hydration and elasticity. Type I and III collagen are most beneficial for postpartum recovery as they support skin, tendons, and ligaments.",
    precautions: "Choose hydrolyzed collagen peptides for better absorption. Look for grass-fed, marine, or bovine sources. Safe during breastfeeding."
  },
  {
    name: "DHA/Omega-3 Fatty Acids",
    category: "Essential Fatty Acids",
    benefits: [
      "Supports infant brain and eye development through breast milk",
      "Reduces postpartum depression risk",
      "Anti-inflammatory properties aid recovery",
      "Supports cardiovascular health",
      "Improves mood and cognitive function"
    ],
    timing: "Daily with meals for optimal absorption",
    dosage: "300-600mg DHA per day from fish oil or algae-based supplements",
    scientificBasis: "The American Pregnancy Association recommends 300mg DHA daily for breastfeeding mothers. Studies show omega-3s reduce postpartum depression by 30-50% and are critical for infant neurodevelopment.",
    precautions: "Choose high-quality, purified fish oil tested for mercury and contaminants. Algae-based options available for vegetarians."
  },
  {
    name: "Iron Supplement",
    category: "Mineral",
    benefits: [
      "Prevents postpartum anemia from blood loss during delivery",
      "Increases energy levels and reduces fatigue",
      "Supports oxygen transport to healing tissues",
      "Improves exercise tolerance and recovery",
      "Essential for breastmilk quality"
    ],
    timing: "Take on an empty stomach or with vitamin C for better absorption, avoid with calcium",
    dosage: "18-27mg elemental iron daily, or as prescribed by healthcare provider",
    scientificBasis: "Up to 50% of postpartum women experience iron deficiency anemia. Iron supplementation significantly improves energy, mood, and cognitive function in the first 6 months postpartum.",
    precautions: "May cause constipation - increase fiber and water intake. Take with vitamin C (orange juice) for enhanced absorption. Get blood levels checked by your doctor."
  },
  {
    name: "Vitamin D3",
    category: "Vitamin",
    benefits: [
      "Supports bone health and calcium absorption",
      "Reduces postpartum depression risk",
      "Boosts immune system function",
      "Improves muscle strength and recovery",
      "Critical for infant bone development via breast milk"
    ],
    timing: "Take with fatty meals for optimal absorption",
    dosage: "1000-2000 IU daily, or higher if deficient (consult doctor)",
    scientificBasis: "Vitamin D deficiency is common postpartum, affecting up to 40% of new mothers. Adequate levels reduce depression risk and support musculoskeletal recovery. Breastfed infants rely on maternal vitamin D status.",
    precautions: "Blood test recommended to determine optimal dosage. Safe during breastfeeding. Pair with vitamin K2 for bone health."
  },
  {
    name: "Magnesium",
    category: "Mineral",
    benefits: [
      "Relieves muscle cramps and tension",
      "Improves sleep quality",
      "Reduces stress and anxiety",
      "Supports energy production",
      "Aids in constipation relief"
    ],
    timing: "Evening dose promotes better sleep, can be split throughout day",
    dosage: "300-400mg daily, magnesium glycinate or citrate forms preferred",
    scientificBasis: "Magnesium deficiency is common postpartum due to increased demands. Supplementation improves sleep, reduces leg cramps, and supports stress management during the challenging postpartum period.",
    precautions: "Start with lower dose and increase gradually to avoid digestive upset. Magnesium citrate has mild laxative effect. Safe during breastfeeding."
  },
  {
    name: "Probiotic",
    category: "Gut Health",
    benefits: [
      "Restores gut health after antibiotics or C-section",
      "Reduces infant colic when passed through breast milk",
      "Supports immune system",
      "Improves digestive health and regularity",
      "May reduce postpartum anxiety"
    ],
    timing: "Daily with or without food, consistency is key",
    dosage: "10-50 billion CFU with multiple strains including Lactobacillus and Bifidobacterium",
    scientificBasis: "Probiotics improve maternal gut health and may reduce infant colic by 50%. They support immune function and mental health through the gut-brain axis.",
    precautions: "Choose refrigerated, high-quality brands with clinically studied strains. Safe during breastfeeding."
  },
  {
    name: "B-Complex Vitamins",
    category: "Vitamin",
    benefits: [
      "Boosts energy and reduces fatigue",
      "Supports nervous system health",
      "Improves mood and reduces postpartum blues",
      "Essential for milk production",
      "Aids in metabolism and cell repair"
    ],
    timing: "Take with breakfast for energy throughout the day",
    dosage: "Complete B-complex with 100% DV of B6, B12, and folate",
    scientificBasis: "B vitamins are depleted during pregnancy and breastfeeding. Supplementation improves energy, mood, and supports lactation. B6 particularly beneficial for postpartum mood.",
    precautions: "Look for methylated forms (methylfolate, methylcobalamin) for better absorption. Safe during breastfeeding."
  },
  {
    name: "Protein-Rich Whole Foods",
    category: "Dietary Foundation",
    benefits: [
      "Supports tissue repair and wound healing",
      "Maintains muscle mass during recovery",
      "Provides sustained energy",
      "Essential amino acids for milk production",
      "Stabilizes blood sugar and reduces cravings"
    ],
    timing: "Spread across all meals, aim for 20-30g protein per meal",
    dosage: "0.8-1.2g protein per kg body weight (higher if breastfeeding or exercising)",
    scientificBasis: "Protein needs increase during breastfeeding (65g/day minimum). Adequate intake supports healing, lactation, and energy levels. Quality protein sources improve postpartum recovery outcomes.",
    precautions: "Choose lean meats, fish, eggs, dairy, legumes, and plant proteins. Aim for variety to ensure complete amino acid profile."
  }
];

const recoveryTimeline = [
  {
    phase: "Weeks 1-2",
    focus: "Gentle Nutrition",
    recommendations: [
      "Focus on hydration (10-12 glasses water daily)",
      "Iron-rich foods and supplements to replenish blood loss",
      "Easily digestible, nutrient-dense meals",
      "Start collagen supplement if cleared by doctor"
    ]
  },
  {
    phase: "Weeks 3-6",
    focus: "Building Strength",
    recommendations: [
      "Increase protein intake to 80-100g daily",
      "Continue iron and vitamin D supplementation",
      "Add omega-3s for mood and milk quality",
      "Focus on fiber to prevent constipation"
    ]
  },
  {
    phase: "Weeks 7-12",
    focus: "Sustained Energy",
    recommendations: [
      "Balance macros: protein, complex carbs, healthy fats",
      "Continue all core supplements (iron, D3, omega-3s)",
      "Emphasize colorful vegetables and fruits",
      "Maintain hydration for milk supply"
    ]
  },
  {
    phase: "3+ Months",
    focus: "Long-Term Wellness",
    recommendations: [
      "Transition to maintenance supplement regimen",
      "Focus on whole food nutrition",
      "Monitor energy levels and adjust intake",
      "Consider reducing iron if levels normalized"
    ]
  }
];

export function PostpartumNutritionGuide() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-nutrition-guide">
          <Heart className="h-4 w-4 mr-2" />
          Nutrition Guide
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Postpartum Nutrition & Recovery Guide</DialogTitle>
          <DialogDescription>
            Evidence-based nutrition recommendations to support your postpartum recovery, healing, and energy during this transformative time.
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="h-[calc(90vh-120px)] pr-4">
          <div className="space-y-6">
            
            {/* Important Note */}
            <Card className="p-4 border-l-4 border-l-primary">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-sm">Important Medical Disclaimer</p>
                  <p className="text-sm text-muted-foreground">
                    Always consult your healthcare provider before starting any supplement regimen, especially if you had complications during delivery, are on medications, or have medical conditions. These are general guidelines and individual needs vary.
                  </p>
                </div>
              </div>
            </Card>

            {/* Recovery Timeline */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Recovery Timeline
              </h3>
              <div className="grid gap-3">
                {recoveryTimeline.map((phase, index) => (
                  <Card key={index} className="p-4" data-testid={`recovery-phase-${index}`}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{phase.phase}</h4>
                        <Badge variant="outline">{phase.focus}</Badge>
                      </div>
                      <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                        {phase.recommendations.map((rec, i) => (
                          <li key={i} className="list-disc">{rec}</li>
                        ))}
                      </ul>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Nutrition Recommendations */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                Evidence-Based Recommendations
              </h3>
              <div className="grid gap-4">
                {nutritionRecommendations.map((item, index) => (
                  <Card key={index} className="p-4" data-testid={`nutrition-item-${index}`}>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-base">{item.name}</h4>
                          <Badge variant="secondary" className="mt-1">
                            {item.category}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <p className="text-sm font-medium mb-1">Key Benefits:</p>
                          <ul className="text-sm text-muted-foreground space-y-0.5 ml-4">
                            {item.benefits.map((benefit, i) => (
                              <li key={i} className="list-disc">{benefit}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="font-medium">Timing:</p>
                            <p className="text-muted-foreground">{item.timing}</p>
                          </div>
                          <div>
                            <p className="font-medium">Dosage:</p>
                            <p className="text-muted-foreground">{item.dosage}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-1">Scientific Basis:</p>
                          <p className="text-sm text-muted-foreground">{item.scientificBasis}</p>
                        </div>

                        {item.precautions && (
                          <div className="bg-muted/50 p-3 rounded-md">
                            <p className="text-sm font-medium mb-1">Precautions:</p>
                            <p className="text-sm text-muted-foreground">{item.precautions}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Hydration Note */}
            <Card className="p-4 bg-primary/5">
              <div className="space-y-2">
                <h4 className="font-semibold">Hydration is Critical</h4>
                <p className="text-sm text-muted-foreground">
                  Aim for 10-12 glasses (80-96 oz) of water daily, especially if breastfeeding. Dehydration affects milk supply, energy, healing, and recovery. Keep a water bottle nearby at all times.
                </p>
              </div>
            </Card>

            {/* Sample Day */}
            <Card className="p-4">
              <h4 className="font-semibold mb-3">Sample Daily Routine</h4>
              <div className="space-y-2 text-sm">
                <div className="flex gap-2">
                  <span className="font-medium min-w-[100px]">Morning:</span>
                  <span className="text-muted-foreground">Vitamin D3, B-complex, probiotic with breakfast</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-medium min-w-[100px]">Mid-Morning:</span>
                  <span className="text-muted-foreground">Collagen drink (in coffee or smoothie)</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-medium min-w-[100px]">Lunch:</span>
                  <span className="text-muted-foreground">Omega-3 supplement with meal</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-medium min-w-[100px]">Afternoon:</span>
                  <span className="text-muted-foreground">Iron supplement (away from calcium sources)</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-medium min-w-[100px]">Evening:</span>
                  <span className="text-muted-foreground">Magnesium before bed for better sleep</span>
                </div>
              </div>
            </Card>

          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
