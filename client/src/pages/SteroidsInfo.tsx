import { Card } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, BookOpen, Shield, Syringe } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SpeakButton } from "@/components/SpeakButton";

export default function SteroidsInfo() {
  return (
    <div className="h-full overflow-auto p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
            <h1 className="text-3xl font-bold">Steroids & Performance Enhancing Drugs</h1>
            <SpeakButton 
              text="Steroids and Performance Enhancing Drugs. Educational Information Only. Always consult a licensed physician before taking any steroids or performance-enhancing drugs."
              data-testid="button-speak-page-intro"
            />
          </div>
          <p className="text-muted-foreground">Educational Information Only</p>
        </div>

        <Alert variant="destructive" className="border-2" data-testid="alert-medical-disclaimer">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle className="text-lg font-bold">MEDICAL DISCLAIMER</AlertTitle>
          <AlertDescription className="space-y-2 mt-2">
            <p className="font-semibold">
              ALWAYS CONSULT A LICENSED PHYSICIAN BEFORE TAKING ANY STEROIDS OR PERFORMANCE-ENHANCING DRUGS
            </p>
            <p>
              This information is provided for <strong>educational purposes only</strong>. We do NOT promote, endorse, 
              or recommend the use of anabolic steroids or performance-enhancing drugs without proper medical supervision.
            </p>
            <p>
              The use of these substances without medical guidance can result in serious health complications, 
              legal consequences, and permanent physiological damage.
            </p>
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <BookOpen className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="types" data-testid="tab-types">
              <Syringe className="w-4 h-4 mr-2" />
              Types
            </TabsTrigger>
            <TabsTrigger value="risks" data-testid="tab-risks">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Risks
            </TabsTrigger>
            <TabsTrigger value="alternatives" data-testid="tab-alternatives">
              <Shield className="w-4 h-4 mr-2" />
              Alternatives
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">What Are Anabolic Steroids?</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Anabolic-androgenic steroids (AAS) are synthetic derivatives of testosterone, the primary male sex hormone. 
                  They were originally developed for legitimate medical purposes including treating hormonal deficiencies, 
                  muscle wasting diseases, and delayed puberty.
                </p>
                <p>
                  The term "anabolic" refers to muscle-building properties, while "androgenic" refers to the development 
                  of male sexual characteristics.
                </p>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Legal Status</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  In most countries, anabolic steroids are controlled substances. In the United States, they are classified 
                  as Schedule III controlled substances under the Anabolic Steroid Control Act.
                </p>
                <p className="font-semibold text-destructive">
                  Possession without a valid prescription, distribution, or manufacturing of anabolic steroids can result 
                  in federal criminal charges, fines, and imprisonment.
                </p>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Medical Uses</h2>
              <div className="space-y-2 text-muted-foreground">
                <p>Legitimate medical applications include:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Hormone replacement therapy for hypogonadism (low testosterone)</li>
                  <li>Treatment of muscle wasting in HIV/AIDS patients</li>
                  <li>Delayed puberty in adolescents</li>
                  <li>Certain types of anemia</li>
                  <li>Breast cancer in women</li>
                  <li>Severe burn recovery</li>
                </ul>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="types" className="space-y-4">
            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Common Anabolic Steroids</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Information provided for educational awareness only. Not a recommendation for use.
              </p>
              
              <div className="space-y-6">
                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Testosterone (Various Esters)</h3>
                  <p className="text-muted-foreground">
                    The foundational anabolic steroid. Medical use for hormone replacement therapy. 
                    Esters include enanthate, cypionate, propionate, and undecanoate.
                  </p>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Nandrolone (Deca-Durabolin)</h3>
                  <p className="text-muted-foreground">
                    Used medically for anemia and osteoporosis. Known for joint relief properties but carries 
                    significant side effect risks.
                  </p>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Stanozolol (Winstrol)</h3>
                  <p className="text-muted-foreground">
                    An oral and injectable steroid. Medically used for hereditary angioedema. Known for 
                    particularly harsh effects on liver and lipid profiles.
                  </p>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Oxandrolone (Anavar)</h3>
                  <p className="text-muted-foreground">
                    Used medically for muscle wasting and weight gain after surgery or chronic infection. 
                    Considered "milder" but still carries significant risks.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Other Performance Enhancing Drugs</h2>
              <div className="space-y-4">
                <div className="border-l-4 border-accent pl-4">
                  <h3 className="font-semibold text-lg">Human Growth Hormone (HGH)</h3>
                  <p className="text-muted-foreground">
                    Medically prescribed for growth hormone deficiency. Abuse can lead to acromegaly, 
                    diabetes, and cardiovascular issues.
                  </p>
                </div>

                <div className="border-l-4 border-accent pl-4">
                  <h3 className="font-semibold text-lg">Insulin</h3>
                  <p className="text-muted-foreground">
                    Life-saving medication for diabetics. Misuse for bodybuilding can cause hypoglycemia, 
                    coma, and death.
                  </p>
                </div>

                <div className="border-l-4 border-accent pl-4">
                  <h3 className="font-semibold text-lg">Clenbuterol</h3>
                  <p className="text-muted-foreground">
                    Not approved for human use in many countries. Can cause severe cardiac issues, 
                    tremors, and anxiety.
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="risks" className="space-y-4">
            <Card className="p-6 border-destructive">
              <h2 className="text-2xl font-semibold mb-4 text-destructive">Serious Health Risks</h2>
              <p className="text-muted-foreground mb-4">
                The following risks are well-documented in medical literature and can occur even with "proper" use:
              </p>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Cardiovascular System</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                    <li>Left ventricular hypertrophy (enlarged heart)</li>
                    <li>Increased risk of heart attack and stroke</li>
                    <li>Severely impaired lipid profile (low HDL, high LDL)</li>
                    <li>Hypertension (high blood pressure)</li>
                    <li>Increased risk of blood clots</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">Endocrine System</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                    <li>Testicular atrophy and reduced sperm production (potentially permanent)</li>
                    <li>Gynecomastia (male breast development)</li>
                    <li>Shutdown of natural testosterone production</li>
                    <li>Insulin resistance and increased diabetes risk</li>
                    <li>Thyroid dysfunction</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">Liver Damage</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                    <li>Hepatotoxicity (especially with oral steroids)</li>
                    <li>Liver tumors and cysts</li>
                    <li>Peliosis hepatis (blood-filled cysts)</li>
                    <li>Elevated liver enzymes</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">Psychological Effects</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                    <li>Increased aggression and irritability ("roid rage")</li>
                    <li>Depression and suicidal ideation (especially during withdrawal)</li>
                    <li>Anxiety and paranoia</li>
                    <li>Body dysmorphia and addiction</li>
                    <li>Sleep disturbances</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">Gender-Specific Risks</h3>
                  <div className="space-y-3 ml-4">
                    <div>
                      <p className="font-semibold">In Men:</p>
                      <ul className="list-disc list-inside text-muted-foreground">
                        <li>Erectile dysfunction</li>
                        <li>Testicular shrinkage</li>
                        <li>Infertility (possibly permanent)</li>
                        <li>Prostate enlargement</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold">In Women:</p>
                      <ul className="list-disc list-inside text-muted-foreground">
                        <li>Deepening of voice (irreversible)</li>
                        <li>Facial hair growth (irreversible)</li>
                        <li>Clitoral enlargement (irreversible)</li>
                        <li>Menstrual irregularities</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">Other Serious Risks</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                    <li>Severe acne and skin infections</li>
                    <li>Hair loss (male pattern baldness)</li>
                    <li>Tendon ruptures and joint damage</li>
                    <li>Weakened immune system</li>
                    <li>Kidney damage</li>
                    <li>Increased risk of infections (if injecting)</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-destructive">
              <h2 className="text-2xl font-semibold mb-4">Long-Term Consequences</h2>
              <div className="space-y-4 text-muted-foreground">
                <p className="font-semibold">
                  Many side effects can persist even after discontinuing steroid use:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Permanent cardiovascular damage and increased lifetime risk of heart disease</li>
                  <li>Irreversible changes to secondary sexual characteristics</li>
                  <li>Lasting fertility issues</li>
                  <li>Chronic hormonal imbalances requiring lifetime treatment</li>
                  <li>Psychological dependence and withdrawal symptoms</li>
                </ul>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="alternatives" className="space-y-4">
            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Natural Performance Enhancement</h2>
              <p className="text-muted-foreground mb-4">
                Significant improvements in physique and performance can be achieved through evidence-based natural methods:
              </p>

              <div className="space-y-6">
                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Optimized Training</h3>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                    <li>Progressive overload with proper programming</li>
                    <li>Adequate recovery between sessions</li>
                    <li>Periodization and structured training cycles</li>
                    <li>Working with qualified coaches and trainers</li>
                  </ul>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Nutrition Optimization</h3>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                    <li>Adequate protein intake (1.6-2.2g per kg bodyweight)</li>
                    <li>Caloric surplus for muscle gain or deficit for fat loss</li>
                    <li>Micronutrient-dense whole foods</li>
                    <li>Proper meal timing and frequency</li>
                  </ul>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Sleep & Recovery</h3>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                    <li>7-9 hours of quality sleep nightly</li>
                    <li>Stress management techniques</li>
                    <li>Active recovery and deload weeks</li>
                    <li>Adequate rest between training sessions</li>
                  </ul>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Legal Supplements (Evidence-Based)</h3>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                    <li>Creatine monohydrate (extensively researched, safe, effective)</li>
                    <li>Protein powder for convenience</li>
                    <li>Caffeine for performance enhancement</li>
                    <li>Vitamin D if deficient</li>
                    <li>Omega-3 fatty acids for overall health</li>
                  </ul>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg">Lifestyle Factors</h3>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                    <li>Minimize alcohol consumption</li>
                    <li>Avoid smoking and recreational drugs</li>
                    <li>Manage stress through meditation or therapy</li>
                    <li>Maintain healthy body composition year-round</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Medical Consultation</h2>
              <div className="space-y-4 text-muted-foreground">
                <p className="font-semibold">
                  If you believe you have a legitimate medical need, consult an endocrinologist or sports medicine physician:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Get comprehensive hormone panels and health screenings</li>
                  <li>Discuss symptoms and health goals honestly</li>
                  <li>Explore all legal, evidence-based treatment options</li>
                  <li>Receive proper monitoring if hormone therapy is prescribed</li>
                  <li>Work with registered dietitians and certified trainers</li>
                </ul>
              </div>
            </Card>

            <Alert className="border-primary">
              <Shield className="h-5 w-5" />
              <AlertTitle>The Truth About Natural Limits</AlertTitle>
              <AlertDescription>
                Most people never reach their natural genetic potential due to inconsistent training, suboptimal nutrition, 
                and poor recovery. Before considering any performance-enhancing substances, ensure you've maximized natural 
                methods for at least 3-5 years with consistent, intelligent effort.
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>

        <Alert variant="destructive" className="border-2">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle className="text-lg font-bold">FINAL WARNING</AlertTitle>
          <AlertDescription className="space-y-2 mt-2">
            <p className="font-semibold">
              If you are considering using anabolic steroids or performance-enhancing drugs:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Consult a licensed physician FIRST</li>
              <li>Get comprehensive bloodwork and health screenings</li>
              <li>Understand that benefits are temporary, but risks can be permanent</li>
              <li>Be aware of legal consequences in your jurisdiction</li>
              <li>Consider the ethical implications in sports and competition</li>
              <li>Exhaust all natural methods before considering any substances</li>
            </ul>
            <p className="font-semibold mt-4">
              This platform provides education, not endorsement. Your health and safety are paramount.
            </p>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
