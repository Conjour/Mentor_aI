import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, Heart, Activity, Pill, AlertTriangle, 
  Shield, Clock, TrendingUp, Info
} from "lucide-react";
import { DrugLibrary as DrugLibraryType } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { SpeakButton } from "@/components/SpeakButton";

export default function DrugLibrary() {
  const [selectedDrug, setSelectedDrug] = useState<DrugLibraryType | null>(null);
  const [activeTab, setActiveTab] = useState("recreational");

  const { data: allDrugs = [], isLoading, error } = useQuery<DrugLibraryType[]>({
    queryKey: ["/api/drug-library"],
  });

  console.log('Drug Library Debug:', { 
    allDrugs, 
    count: allDrugs.length, 
    isLoading, 
    error,
    sample: allDrugs[0] 
  });

  const recreationalDrugs = allDrugs.filter(d => d.drugType === "recreational");
  const prescriptionDrugs = allDrugs.filter(d => d.drugType === "prescription");
  
  console.log('Filtered drugs:', { 
    recreational: recreationalDrugs.length, 
    prescription: prescriptionDrugs.length 
  });

  const getRiskColor = (risk: string | null) => {
    if (!risk) return "bg-gray-500";
    const riskLower = risk.toLowerCase();
    if (riskLower.includes("severe") || riskLower.includes("very high")) return "bg-red-600";
    if (riskLower.includes("high")) return "bg-orange-500";
    if (riskLower.includes("moderate")) return "bg-yellow-500";
    return "bg-green-500";
  };

  const BodySystemCard = ({ 
    icon: Icon, 
    title, 
    effects 
  }: { 
    icon: any; 
    title: string; 
    effects: string[] | null;
  }) => {
    if (!effects || effects.length === 0) return null;
    
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Icon className="h-5 w-5 text-primary" />
          <h4 className="font-semibold">{title}</h4>
        </div>
        <ul className="space-y-1">
          {effects.map((effect, idx) => (
            <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>{effect}</span>
            </li>
          ))}
        </ul>
      </Card>
    );
  };

  const DrugCard = ({ drug }: { drug: DrugLibraryType }) => (
    <Card 
      className="p-4 cursor-pointer hover-elevate active-elevate-2 transition-all"
      onClick={() => setSelectedDrug(drug)}
      data-testid={`card-drug-${drug.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: drug.iconColor || "#6B7280" }}
            />
            <h3 className="font-semibold text-lg">{drug.name}</h3>
          </div>
          
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {drug.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant="outline" className="text-xs">
              {drug.category.replace(/_/g, " ")}
            </Badge>
            {drug.commonNames && drug.commonNames.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {drug.commonNames[0]}
              </Badge>
            )}
          </div>

          <div className="flex gap-3">
            {drug.addictionPotential && (
              <div className="flex items-center gap-1">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <span className="text-xs text-muted-foreground">
                  {drug.addictionPotential} addiction
                </span>
              </div>
            )}
            {drug.overdoseRisk && (
              <div className="flex items-center gap-1">
                <Shield className={`h-4 w-4`} style={{ color: drug.iconColor || "#6B7280" }} />
                <span className="text-xs text-muted-foreground">
                  {drug.overdoseRisk} overdose risk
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
          <h1 className="text-3xl font-bold">Drug & Medication Library</h1>
          <SpeakButton 
            text="Drug and Medication Library. Educational resource about how substances affect the body. This information is for educational purposes only. Always consult a licensed healthcare professional before using any substance or medication."
            data-testid="button-speak-page-intro"
          />
        </div>
        <p className="text-muted-foreground">
          Educational resource about how substances affect the body
        </p>
      </div>

      <Alert variant="destructive" className="mb-6" data-testid="alert-medical-disclaimer">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Medical Disclaimer:</strong> This information is for educational purposes only. 
          Always consult a licensed healthcare professional before using any substance or medication. 
          Recreational drug use is dangerous and often illegal. This library does not promote or endorse drug use.
        </AlertDescription>
      </Alert>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="recreational" data-testid="tab-recreational">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Recreational Drugs
          </TabsTrigger>
          <TabsTrigger value="prescription" data-testid="tab-prescription">
            <Pill className="h-4 w-4 mr-2" />
            Prescription Medications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recreational" className="space-y-4">
          <p className="text-muted-foreground">
            Information about recreational drugs and their effects on the body
          </p>
          {isLoading ? (
            <Card className="p-6">
              <p className="text-center text-muted-foreground">Loading drug information...</p>
            </Card>
          ) : recreationalDrugs.length === 0 ? (
            <Card className="p-6">
              <p className="text-center text-muted-foreground">No recreational drugs found</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recreationalDrugs.map((drug) => (
                <DrugCard key={drug.id} drug={drug} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="prescription" className="space-y-4">
          <p className="text-muted-foreground">
            Information about prescription medications and their effects on the body
          </p>
          {isLoading ? (
            <Card className="p-6">
              <p className="text-center text-muted-foreground">Loading medication information...</p>
            </Card>
          ) : prescriptionDrugs.length === 0 ? (
            <Card className="p-6">
              <p className="text-center text-muted-foreground">No prescription medications found</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prescriptionDrugs.map((drug) => (
                <DrugCard key={drug.id} drug={drug} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedDrug} onOpenChange={() => setSelectedDrug(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-drug-details">
          {selectedDrug && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: selectedDrug.iconColor || "#6B7280" }}
                    />
                    <DialogTitle className="text-2xl">{selectedDrug.name}</DialogTitle>
                  </div>
                  <SpeakButton 
                    text={`${selectedDrug.name}. ${selectedDrug.description}. ${selectedDrug.brainEffects ? `Brain effects: ${selectedDrug.brainEffects.join(', ')}` : ''} ${selectedDrug.heartEffects ? `Heart effects: ${selectedDrug.heartEffects.join(', ')}` : ''}`}
                    data-testid={`button-speak-drug-${selectedDrug.id}`}
                  />
                </div>
                <DialogDescription>{selectedDrug.description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {selectedDrug.commonNames && selectedDrug.commonNames.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      Common Names
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedDrug.commonNames.map((name, idx) => (
                        <Badge key={idx} variant="secondary">{name}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedDrug.addictionPotential && (
                    <Card className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="h-5 w-5 text-orange-500" />
                        <h4 className="font-semibold">Addiction Potential</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`h-2 flex-1 rounded-full ${getRiskColor(selectedDrug.addictionPotential)}`} />
                        <span className="text-sm font-medium capitalize">{selectedDrug.addictionPotential}</span>
                      </div>
                    </Card>
                  )}

                  {selectedDrug.overdoseRisk && (
                    <Card className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="h-5 w-5 text-red-500" />
                        <h4 className="font-semibold">Overdose Risk</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`h-2 flex-1 rounded-full ${getRiskColor(selectedDrug.overdoseRisk)}`} />
                        <span className="text-sm font-medium capitalize">{selectedDrug.overdoseRisk}</span>
                      </div>
                    </Card>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Body System Effects
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <BodySystemCard icon={Brain} title="Brain & Nervous System" effects={selectedDrug.brainEffects} />
                    <BodySystemCard icon={Heart} title="Heart & Cardiovascular" effects={selectedDrug.heartEffects} />
                    <BodySystemCard icon={Activity} title="Liver" effects={selectedDrug.liverEffects} />
                    <BodySystemCard icon={Activity} title="Lungs & Respiratory" effects={selectedDrug.lungEffects} />
                    <BodySystemCard icon={Activity} title="Kidneys" effects={selectedDrug.kidneyEffects} />
                    <BodySystemCard icon={Activity} title="Digestive System" effects={selectedDrug.digestiveEffects} />
                  </div>
                </div>

                {selectedDrug.shortTermEffects && selectedDrug.shortTermEffects.length > 0 && (
                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="h-5 w-5 text-blue-500" />
                      <h4 className="font-semibold">Short-Term Effects</h4>
                    </div>
                    <ul className="space-y-1">
                      {selectedDrug.shortTermEffects.map((effect, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{effect}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}

                {selectedDrug.longTermEffects && selectedDrug.longTermEffects.length > 0 && (
                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="h-5 w-5 text-orange-500" />
                      <h4 className="font-semibold">Long-Term Effects</h4>
                    </div>
                    <ul className="space-y-1">
                      {selectedDrug.longTermEffects.map((effect, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{effect}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}

                {selectedDrug.withdrawalSymptoms && selectedDrug.withdrawalSymptoms.length > 0 && (
                  <Card className="p-4 border-orange-500/50">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                      <h4 className="font-semibold">Withdrawal Symptoms</h4>
                    </div>
                    <ul className="space-y-1">
                      {selectedDrug.withdrawalSymptoms.map((symptom, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-orange-500 mt-1">•</span>
                          <span>{symptom}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}

                {selectedDrug.medicalUses && selectedDrug.medicalUses.length > 0 && (
                  <Card className="p-4 bg-green-500/10 border-green-500/50">
                    <div className="flex items-center gap-2 mb-3">
                      <Pill className="h-5 w-5 text-green-600" />
                      <h4 className="font-semibold">Medical Uses</h4>
                    </div>
                    <ul className="space-y-1">
                      {selectedDrug.medicalUses.map((use, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-green-600 mt-1">•</span>
                          <span>{use}</span>
                        </li>
                      ))}
                    </ul>
                    {selectedDrug.commonDosage && (
                      <p className="mt-3 text-sm">
                        <strong>Typical Dosage:</strong> {selectedDrug.commonDosage}
                      </p>
                    )}
                  </Card>
                )}

                {selectedDrug.interactions && selectedDrug.interactions.length > 0 && (
                  <Card className="p-4 bg-red-500/10 border-red-500/50">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <h4 className="font-semibold">Drug Interactions & Warnings</h4>
                    </div>
                    <ul className="space-y-1">
                      {selectedDrug.interactions.map((interaction, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-red-600 mt-1">•</span>
                          <span>{interaction}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Alert className="mt-6" data-testid="alert-bottom-disclaimer">
        <Info className="h-4 w-4" />
        <AlertDescription>
          This educational resource is not a substitute for professional medical advice. 
          If you or someone you know is struggling with substance use, please seek help from a qualified healthcare provider or contact a helpline.
        </AlertDescription>
      </Alert>
    </div>
  );
}
