import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Activity, Pill, AlertTriangle, 
  Shield, Search, Sparkles, Info, Heart, Scissors, Leaf
} from "lucide-react";
import { SkinCondition } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SpeakButton } from "@/components/SpeakButton";

export default function SkinConditionsLibrary() {
  const [selectedCondition, setSelectedCondition] = useState<SkinCondition | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const queryUrl = searchQuery 
    ? `/api/skin-conditions?search=${encodeURIComponent(searchQuery)}`
    : "/api/skin-conditions";

  const { data: allConditions = [], isLoading } = useQuery<SkinCondition[]>({
    queryKey: [queryUrl],
  });

  const filteredConditions = activeTab === "all" 
    ? allConditions 
    : allConditions.filter(c => c.category === activeTab);

  const getCurabilityColor = (curability: string | null) => {
    if (!curability) return "bg-gray-500";
    const lower = curability.toLowerCase();
    if (lower.includes("curable")) return "bg-green-500";
    if (lower.includes("manageable")) return "bg-blue-500";
    return "bg-yellow-500";
  };

  const TreatmentSection = ({ 
    icon: Icon, 
    title, 
    treatments 
  }: { 
    icon: any; 
    title: string; 
    treatments: string[] | null;
  }) => {
    if (!treatments || treatments.length === 0) return null;
    
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-primary" />
          <h4 className="font-semibold">{title}</h4>
        </div>
        <div className="pl-7 space-y-1">
          {treatments.map((treatment, idx) => (
            <div key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>{treatment}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const ConditionCard = ({ condition }: { condition: SkinCondition }) => (
    <Card 
      className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
      onClick={() => setSelectedCondition(condition)}
      data-testid={`card-condition-${condition.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: condition.iconColor || "#6B7280" }}
            />
            <h3 className="font-semibold text-lg">{condition.name}</h3>
          </div>
          
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {condition.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant="outline" className="text-xs">
              {condition.category}
            </Badge>
            {condition.severityLevels && condition.severityLevels.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {condition.severityLevels.length} severity levels
              </Badge>
            )}
          </div>

          <div className="flex gap-3 flex-wrap">
            {condition.curability && (
              <div className="flex items-center gap-1">
                <div className={`h-2 w-2 rounded-full ${getCurabilityColor(condition.curability)}`} />
                <span className="text-xs text-muted-foreground">
                  {condition.curability}
                </span>
              </div>
            )}
            {condition.permanentSolutions && condition.permanentSolutions.length > 0 && (
              <div className="flex items-center gap-1">
                <Sparkles className="h-4 w-4 text-green-500" />
                <span className="text-xs text-muted-foreground">
                  Permanent solutions available
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h1 className="text-3xl font-bold">Skin Conditions Library</h1>
          <SpeakButton 
            text="Skin Conditions Library. Comprehensive information about skin conditions, treatments, and management strategies. This information is for educational purposes only. Always consult a licensed dermatologist or healthcare professional for diagnosis and treatment."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Comprehensive information about skin conditions, treatments, and management strategies
        </p>
      </div>

      <div className="space-y-4 mb-6">
        <Alert data-testid="alert-medical-disclaimer">
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Medical Information:</strong> This information is for educational purposes only. 
            Always consult a licensed dermatologist or healthcare professional for diagnosis and treatment. 
            Treatment plans should be personalized to your specific condition.
          </AlertDescription>
        </Alert>

        <Alert className="border-orange-500 bg-orange-500/5">
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Prevention & Safety:</strong> Many skin conditions can be triggered or worsened by environmental factors, allergens, stress, certain foods, or harsh products. 
            Identify your personal triggers by keeping a symptom diary. Always patch test new products and avoid known irritants to prevent flare-ups.
          </AlertDescription>
        </Alert>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search skin conditions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-conditions"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
          <TabsTrigger value="autoimmune" data-testid="tab-autoimmune">Autoimmune</TabsTrigger>
          <TabsTrigger value="inflammatory" data-testid="tab-inflammatory">Inflammatory</TabsTrigger>
          <TabsTrigger value="allergic" data-testid="tab-allergic">Allergic</TabsTrigger>
          <TabsTrigger value="infectious" data-testid="tab-infectious">Infectious</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {isLoading ? (
            <Card className="p-6">
              <p className="text-center text-muted-foreground">Loading skin conditions...</p>
            </Card>
          ) : filteredConditions.length === 0 ? (
            <Card className="p-6">
              <p className="text-center text-muted-foreground">No skin conditions found</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredConditions.map((condition) => (
                <ConditionCard key={condition.id} condition={condition} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={!!selectedCondition} onOpenChange={() => setSelectedCondition(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedCondition && (
                <>
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: selectedCondition.iconColor || "#6B7280" }}
                  />
                  {selectedCondition.name}
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {selectedCondition?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedCondition && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                {/* Quick Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <div className="text-sm font-semibold mb-1">Category</div>
                    <Badge variant="outline">{selectedCondition.category}</Badge>
                  </Card>
                  <Card className="p-4">
                    <div className="text-sm font-semibold mb-1">Curability</div>
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${getCurabilityColor(selectedCondition.curability)}`} />
                      <span className="text-sm">{selectedCondition.curability}</span>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="text-sm font-semibold mb-1">Prognosis</div>
                    <p className="text-sm text-muted-foreground">{selectedCondition.prognosis}</p>
                  </Card>
                </div>

                {/* Severity Levels */}
                {selectedCondition.severityLevels && selectedCondition.severityLevels.length > 0 && (
                  <Card className="p-4">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Activity className="h-5 w-5 text-primary" />
                      Severity Levels
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {selectedCondition.severityLevels.map((level, idx) => (
                        <div key={idx} className="p-3 bg-muted rounded-lg">
                          <div className="font-medium text-sm mb-1">{level}</div>
                          {selectedCondition.severityIndicators && selectedCondition.severityIndicators[idx] && (
                            <p className="text-xs text-muted-foreground">{selectedCondition.severityIndicators[idx]}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Permanent Solutions */}
                {selectedCondition.permanentSolutions && selectedCondition.permanentSolutions.length > 0 && (
                  <Card className="p-4 border-green-500 bg-green-500/5">
                    <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-700 dark:text-green-400">
                      <Sparkles className="h-5 w-5" />
                      Permanent Solutions
                    </h3>
                    <ul className="space-y-2">
                      {selectedCondition.permanentSolutions.map((solution, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <span className="text-green-600 mt-1">✓</span>
                          <span>{solution}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}

                {/* Treatment Options */}
                <Card className="p-4">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Pill className="h-5 w-5 text-primary" />
                    Treatment Options
                  </h3>
                  <div className="space-y-4">
                    <TreatmentSection 
                      icon={Leaf} 
                      title="Topical Treatments" 
                      treatments={selectedCondition.topicalTreatments} 
                    />
                    <TreatmentSection 
                      icon={Pill} 
                      title="Oral Medications" 
                      treatments={selectedCondition.oralMedications} 
                    />
                    <TreatmentSection 
                      icon={Activity} 
                      title="Biologic Treatments" 
                      treatments={selectedCondition.biologicTreatments} 
                    />
                    <TreatmentSection 
                      icon={Scissors} 
                      title="Procedural Treatments" 
                      treatments={selectedCondition.proceduralTreatments} 
                    />
                  </div>
                </Card>

                {/* Severity Control */}
                {selectedCondition.severityControlMeds && selectedCondition.severityControlMeds.length > 0 && (
                  <Card className="p-4">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Shield className="h-5 w-5 text-primary" />
                      Medications to Control Severity
                    </h3>
                    <ul className="space-y-2">
                      {selectedCondition.severityControlMeds.map((med, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{med}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}

                {/* Lifestyle & Management */}
                <Card className="p-4">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Heart className="h-5 w-5 text-primary" />
                    Lifestyle & Management
                  </h3>
                  <div className="space-y-4">
                    <TreatmentSection 
                      icon={Activity} 
                      title="Lifestyle Modifications" 
                      treatments={selectedCondition.lifestyleModifications} 
                    />
                    <TreatmentSection 
                      icon={Leaf} 
                      title="Dietary Recommendations" 
                      treatments={selectedCondition.dietaryRecommendations} 
                    />
                    <TreatmentSection 
                      icon={Sparkles} 
                      title="Skin Care Routine" 
                      treatments={selectedCondition.skinCareRoutine} 
                    />
                  </div>
                </Card>

                {/* When to See Dermatologist */}
                {selectedCondition.whenToSeeDermatologist && selectedCondition.whenToSeeDermatologist.length > 0 && (
                  <Card className="p-4 border-orange-500 bg-orange-500/5">
                    <h3 className="font-semibold mb-3 flex items-center gap-2 text-orange-700 dark:text-orange-400">
                      <AlertTriangle className="h-5 w-5" />
                      When to See a Dermatologist
                    </h3>
                    <ul className="space-y-2">
                      {selectedCondition.whenToSeeDermatologist.map((sign, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <span className="text-orange-600 mt-1">!</span>
                          <span>{sign}</span>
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
