import { db } from "./db";
import { drugLibrary, skinConditions } from "@shared/schema";

export async function seedEducationalLibraries() {
  console.log("Seeding educational libraries...");

  // Seed Drug Library
  const drugs = [
  {
    "id": "228a3aeb-8222-4ea7-8c80-ae7d2cca155b",
    "name": "Alcohol",
    "drug_type": "recreational",
    "category": "depressant",
    "description": "A widely consumed depressant that impairs judgment, coordination, and causes organ damage with long-term use. Highly addictive with severe withdrawal symptoms. AUTISM: High addiction risk due to temporary anxiety relief, but worsens underlying issues. BIPOLAR: Dangerous - triggers depression and interferes with all psychiatric medications.",
    "common_names": [
      "booze",
      "liquor",
      "beer",
      "wine"
    ],
    "brain_effects": [
      "Sedation",
      "Impaired judgment",
      "Memory blackouts",
      "Reduced inhibitions",
      "Slurred speech",
      "Depression",
      "AUTISM: Masks social difficulties temporarily",
      "AUTISM: Severe sensory confusion and coordination loss",
      "AUTISM: High risk of addiction due to anxiety relief",
      "BIPOLAR: DANGEROUS - triggers severe depression",
      "BIPOLAR: Worsens mood cycling and impulsivity",
      "BIPOLAR: Can trigger manic or mixed episodes"
    ],
    "heart_effects": [
      "Increased heart rate",
      "High blood pressure",
      "Irregular heartbeat",
      "Weakened heart muscle"
    ],
    "liver_effects": [
      "Fatty liver disease",
      "Alcoholic hepatitis",
      "Cirrhosis",
      "Liver failure"
    ],
    "lung_effects": [
      "No direct lung damage from consumption",
      "May worsen sleep apnea"
    ],
    "kidney_effects": [
      "Minimal direct effects"
    ],
    "digestive_effects": [
      "Nausea",
      "Gastritis",
      "Ulcers",
      "Acid reflux"
    ],
    "short_term_effects": [
      "Euphoria",
      "Relaxation",
      "Drowsiness",
      "Impaired coordination",
      "Slurred speech",
      "Poor judgment"
    ],
    "long_term_effects": [
      "Liver disease",
      "Heart disease",
      "Brain damage",
      "Severe addiction",
      "Cancer risk",
      "Pancreatitis",
      "AUTISM: Social isolation despite initial \"help\"",
      "AUTISM: Worsening executive function",
      "AUTISM: Higher risk of severe alcoholism",
      "BIPOLAR: Rapid cycling acceleration",
      "BIPOLAR: Increased suicide risk",
      "BIPOLAR: Treatment resistance and medication interference"
    ],
    "addiction_potential": "high",
    "overdose_risk": "high",
    "withdrawal_symptoms": [
      "Tremors",
      "Anxiety",
      "Sweating",
      "Seizures",
      "Hallucinations",
      "Delirium tremens"
    ],
    "medical_uses": [
      "AUTISM: NOT RECOMMENDED - High addiction risk, masks real issues",
      "BIPOLAR: CONTRAINDICATED - Worsens mood instability"
    ],
    "common_dosage": null,
    "interactions": [
      "Dangerous with benzodiazepines",
      "Respiratory depression with opioids",
      "Liver damage with acetaminophen",
      "AUTISM: Dangerous with anxiety medications commonly prescribed",
      "BIPOLAR: SEVERE interaction with mood stabilizers",
      "BIPOLAR: Reduces effectiveness of lithium and antipsychotics",
      "BIPOLAR: Life-threatening with certain antidepressants"
    ],
    "icon_color": "#F59E0B",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:07:45.932437"
  },
  {
    "id": "5b69e895-4033-4b97-9d4a-eb5b1220bc64",
    "name": "Amoxicillin",
    "drug_type": "prescription",
    "category": "prescription_antibiotic",
    "description": "A common penicillin antibiotic used to treat bacterial infections. Generally safe and well-tolerated. AUTISM: Safe to use - treating infections may actually improve behavior and functioning. BIPOLAR: Safe with psychiatric medications.",
    "common_names": [
      "Amoxil",
      "Trimox"
    ],
    "brain_effects": [
      "No direct brain effects",
      "AUTISM: No autism-specific effects",
      "AUTISM: Treating infections may improve behavior",
      "BIPOLAR: No mood effects"
    ],
    "heart_effects": [
      "Minimal direct effects"
    ],
    "liver_effects": [
      "Rare liver enzyme elevation"
    ],
    "lung_effects": [
      "Minimal direct effects"
    ],
    "kidney_effects": [
      "Minimal direct effects"
    ],
    "digestive_effects": [
      "Diarrhea",
      "Nausea",
      "Vomiting",
      "Yeast infections"
    ],
    "short_term_effects": [
      "Infection resolution",
      "Diarrhea",
      "Nausea",
      "Allergic rash"
    ],
    "long_term_effects": [
      "Antibiotic resistance (overuse)",
      "Gut microbiome changes",
      "Allergic reactions possible",
      "AUTISM: Standard precautions apply",
      "AUTISM: Watch for behavioral changes from gut changes",
      "BIPOLAR: Generally safe long-term if needed"
    ],
    "addiction_potential": "low",
    "overdose_risk": "low",
    "withdrawal_symptoms": null,
    "medical_uses": [
      "Bacterial infections",
      "Ear infections",
      "Respiratory infections",
      "Skin infections",
      "AUTISM: Safe and effective for infections",
      "AUTISM: Treating illness may improve overall functioning",
      "BIPOLAR: Safe to use for bacterial infections"
    ],
    "common_dosage": "250-500mg every 8 hours",
    "interactions": [
      "Reduces oral contraceptive effectiveness",
      "Minimal psychiatric medication interactions",
      "AUTISM: Safe with most psychiatric medications",
      "BIPOLAR: No significant interactions with mood stabilizers"
    ],
    "icon_color": "#14B8A6",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:11:18.881806"
  },
  {
    "id": "1cd8fb86-6443-4140-9f82-3cd66a81d68d",
    "name": "Anabolic Steroids (AAS)",
    "drug_type": "recreational",
    "category": "performance_enhancing",
    "description": "Synthetic testosterone derivatives used to build muscle mass, but with severe health risks including heart disease, aggression, and hormonal imbalance. AUTISM: High risk - amplifies aggression and emotional dysregulation significantly. BIPOLAR: Extremely dangerous - triggers severe mania and psychosis.",
    "common_names": [
      "Juice",
      "Roids",
      "Gear",
      "Stackers",
      "Anabolics"
    ],
    "brain_effects": [
      "Aggression (\"roid rage\")",
      "Mood swings",
      "Euphoria",
      "Irritability",
      "Paranoia",
      "Cognitive impairment",
      "AUTISM: Amplifies aggression and meltdowns severely",
      "AUTISM: Worsens emotional regulation issues",
      "AUTISM: Increases repetitive/obsessive behaviors",
      "BIPOLAR: EXTREMELY DANGEROUS - triggers severe mania",
      "BIPOLAR: Rapid cycling and mixed episodes",
      "BIPOLAR: Psychotic symptoms and paranoia"
    ],
    "heart_effects": [
      "Increased blood pressure (+12.4 mmHg systolic, +8.1 mmHg diastolic average)",
      "Harmful cholesterol changes (increased LDL, decreased HDL)",
      "Left ventricular hypertrophy",
      "Increased risk of heart attack and stroke",
      "Blood clots",
      "Arrhythmias"
    ],
    "liver_effects": [
      "Hepatotoxicity and liver damage (especially oral forms)",
      "Liver tumors",
      "Elevated liver enzymes",
      "Jaundice",
      "Peliosis hepatis"
    ],
    "lung_effects": null,
    "kidney_effects": [
      "Kidney damage",
      "Increased risk of renal failure",
      "Elevated creatinine levels"
    ],
    "digestive_effects": null,
    "short_term_effects": [
      "Rapid muscle mass gain",
      "Increased strength",
      "Enhanced athletic performance",
      "Severe acne and oily skin",
      "Fluid retention",
      "Increased aggression",
      "Enhanced recovery from exercise"
    ],
    "long_term_effects": [
      "Heart disease",
      "Liver damage",
      "Infertility",
      "Gynecomastia (males)",
      "Acne and hair loss",
      "Aggression",
      "AUTISM: Severe aggression becoming uncontrollable",
      "AUTISM: Complete loss of emotional regulation",
      "AUTISM: High risk of violent behavior",
      "BIPOLAR: Permanent mood destabilization",
      "BIPOLAR: Treatment-resistant rapid cycling",
      "BIPOLAR: Chronic psychotic symptoms"
    ],
    "addiction_potential": "high",
    "overdose_risk": "moderate",
    "withdrawal_symptoms": [
      "Fatigue and tiredness",
      "Depression",
      "Loss of appetite",
      "Restlessness and insomnia",
      "Mood swings",
      "Decreased libido",
      "Muscle and joint pain",
      "Natural testosterone takes up to 4 months to restore"
    ],
    "medical_uses": [
      "Testosterone replacement (medical)",
      "Muscle wasting diseases",
      "AUTISM: NOT RECOMMENDED - Aggression and mood risks too high",
      "BIPOLAR: CONTRAINDICATED - Severe mania and psychosis risk"
    ],
    "common_dosage": "Medical doses: 10-100 times lower than performance-enhancing doses. Misuse patterns: Cycling (periods on/off), Stacking (multiple types), Pyramiding (gradual increase then taper)",
    "interactions": [
      "Dangerous with blood thinners",
      "Insulin resistance",
      "Liver stress with alcohol",
      "AUTISM: Dangerous with stimulant ADHD medications",
      "BIPOLAR: SEVERE interaction with mood stabilizers",
      "BIPOLAR: Triggers mania even on treatment"
    ],
    "icon_color": "#FF6B6B",
    "created_at": "2025-10-13T00:16:09.211191",
    "updated_at": "2025-10-20T05:08:22.507149"
  },
  {
    "id": "639efead-e8d8-422b-b881-35534a7ab041",
    "name": "Aripiprazole (Abilify)",
    "drug_type": "prescription",
    "category": "autism_treatment",
    "description": "An atypical antipsychotic that works as a dopamine system stabilizer. AUTISM: FDA-approved and highly effective for irritability, aggression, and self-injury in autism - often life-changing. BIPOLAR: Excellent FDA-approved treatment for mania and maintenance with good tolerability.",
    "common_names": [
      "Abilify",
      "Abilify Maintena",
      "Aripiprazole"
    ],
    "brain_effects": [
      "Dopamine modulation",
      "Reduced psychotic symptoms",
      "Mood stabilization",
      "Reduced agitation",
      "Improved focus (some cases)",
      "AUTISM: FDA-APPROVED for irritability in autism",
      "AUTISM: Very effective for aggression and self-injury",
      "AUTISM: Can improve social functioning",
      "BIPOLAR: EXCELLENT for acute mania",
      "BIPOLAR: Good maintenance therapy",
      "BIPOLAR: Helps with mixed episodes"
    ],
    "heart_effects": [
      "Minimal cardiovascular effects",
      "Low risk of orthostatic hypotension",
      "Generally does not affect heart rate or blood pressure significantly",
      "Safer cardiac profile than many antipsychotics"
    ],
    "liver_effects": [
      "Minimal liver effects",
      "Rare cases of elevated liver enzymes",
      "No routine liver monitoring required",
      "Safe hepatic profile"
    ],
    "lung_effects": [
      "No respiratory effects",
      "Safe for patients with lung conditions",
      "Does not cause respiratory depression"
    ],
    "kidney_effects": [
      "Renally eliminated",
      "No significant kidney effects",
      "Generally safe for kidney function"
    ],
    "digestive_effects": [
      "Generally well-tolerated gastrointestinally",
      "May cause nausea or vomiting initially",
      "Constipation is possible",
      "Less weight gain than risperidone but still occurs"
    ],
    "short_term_effects": [
      "Fatigue and drowsiness",
      "Vomiting (especially in first weeks)",
      "Somnolence (sleepiness)",
      "Tremor",
      "Headache",
      "Weight gain (less pronounced than risperidone)",
      "Akathisia (restlessness)",
      "Drooling"
    ],
    "long_term_effects": [
      "Weight gain",
      "Metabolic changes",
      "Restlessness (akathisia)",
      "Tardive dyskinesia (rare)",
      "AUTISM: Generally well-tolerated in children",
      "AUTISM: Weight monitoring essential",
      "AUTISM: Benefits often dramatic for severe cases",
      "BIPOLAR: Effective long-term with monitoring",
      "BIPOLAR: Metabolic side effects need tracking",
      "BIPOLAR: One of the better-tolerated antipsychotics"
    ],
    "addiction_potential": "Low - not physically addictive",
    "overdose_risk": "Low - generally safe even in overdose",
    "withdrawal_symptoms": [
      "Anxiety",
      "Agitation",
      "Insomnia",
      "Nausea",
      "Return of irritability symptoms",
      "Akathisia may worsen temporarily",
      "Must taper gradually under medical supervision"
    ],
    "medical_uses": [
      "Schizophrenia",
      "Bipolar mania",
      "Depression (adjunct)",
      "AUTISM: FDA-approved for irritability in children/teens",
      "AUTISM: Reduces aggression and tantrums significantly",
      "AUTISM: Can improve quality of life substantially",
      "BIPOLAR: FDA-approved for acute mania",
      "BIPOLAR: Effective for maintenance therapy",
      "BIPOLAR: Works well for mixed episodes"
    ],
    "common_dosage": "For autism (ages 6-17): Start 2 mg/day. May increase to 5 mg/day after 1 week if needed. Typical range: 5-10 mg/day. Maximum: 15 mg/day. Given once daily, preferably in morning. Can take with or without food. Lower doses for patients <15 kg.",
    "interactions": [
      "CYP2D6 interactions with many drugs",
      "Blood pressure effects",
      "QT prolongation risk",
      "AUTISM: Generally safe with other autism medications",
      "AUTISM: Monitor with ADHD stimulants",
      "BIPOLAR: Safe with mood stabilizers",
      "BIPOLAR: Avoid with alcohol or recreational drugs"
    ],
    "icon_color": "hsl(220, 70%, 58%)",
    "created_at": "2025-10-13T02:04:02.641904",
    "updated_at": "2025-10-20T05:09:38.109664"
  },
  {
    "id": "aa591373-8cf9-4dd5-91d9-132d2ac8c5af",
    "name": "CBD (Cannabidiol)",
    "drug_type": "prescription",
    "category": "prescription_supplement",
    "description": "Non-psychoactive compound from cannabis with potential therapeutic benefits. Does NOT produce a \"high.\" Research shows CBD causes minimal to NO cognitive impairment in healthy adults. Unlike THC, CBD does not bind strongly to CB1/CB2 receptors and may offer neuroprotective benefits. FDA-approved Epidiolex contains CBD for seizure treatment.",
    "common_names": [
      "cannabidiol",
      "CBD oil",
      "hemp extract",
      "non-psychoactive cannabis"
    ],
    "brain_effects": [
      "MINIMAL TO NO COGNITIVE IMPAIRMENT in meta-analyses",
      "May IMPROVE attention in psychomotor vigilance tests",
      "Enhanced hippocampal blood flow in some studies",
      "Improved fronto-striatal connectivity",
      "Long-term CBD improved sustained attention in schizophrenia patients",
      "NEUROPROTECTIVE effects in Alzheimer's and Parkinson's research models",
      "Does NOT bind strongly to CB1/CB2 receptors (unlike THC)",
      "Increases anandamide levels by blocking breakdown",
      "Interacts with serotonin receptors (5-HT1A)",
      "Anti-inflammatory properties in brain tissue",
      "Anxiolytic (anti-anxiety) effects without impairment",
      "Antioxidant properties protect neurons",
      "May COUNTERACT some THC effects when combined (ratio-dependent)",
      "No acute performance deficits vs placebo in controlled studies",
      "Generally well-tolerated cognitively across age groups"
    ],
    "heart_effects": [
      "Generally minimal cardiovascular effects",
      "May have cardioprotective properties",
      "Does not increase heart rate like THC",
      "Well-tolerated in cardiovascular patients"
    ],
    "liver_effects": [
      "Metabolism primarily through liver (CYP450 enzymes)",
      "May interact with medications metabolized by CYP3A4 and CYP2C19",
      "Generally well-tolerated hepatically",
      "High doses may affect liver enzymes (monitor in chronic use)"
    ],
    "lung_effects": [
      "Minimal lung effects",
      "Often taken orally (oils, capsules) avoiding lung exposure",
      "Vaporization less harmful than smoking",
      "No chronic bronchitis risk (not typically smoked)"
    ],
    "kidney_effects": [
      "Minimal direct kidney effects",
      "Generally well-tolerated renally"
    ],
    "digestive_effects": [
      "May reduce nausea",
      "Well-tolerated gastrointestinally",
      "Possible mild appetite changes (less than THC)",
      "May help with inflammatory bowel conditions (research ongoing)"
    ],
    "short_term_effects": [
      "Relaxation WITHOUT euphoria or intoxication",
      "Reduced anxiety in many users",
      "NO impairment of motor skills or coordination",
      "NO memory impairment (distinguishes it from THC)",
      "May improve sleep quality",
      "Alertness generally maintained",
      "No \"high\" or altered consciousness",
      "Possible mild drowsiness at high doses",
      "Generally clear-headed",
      "May reduce pain perception"
    ],
    "long_term_effects": [
      "Potential long-term neuroprotective benefits (research ongoing)",
      "NO evidence of cognitive decline with chronic use",
      "May support brain health in aging (preliminary research)",
      "Well-tolerated in long-term medical use",
      "NO addiction or dependence in clinical studies",
      "Safe cognitive profile for chronic conditions",
      "Anti-inflammatory effects may benefit neurodegenerative diseases",
      "Research ongoing for Alzheimer's, Parkinson's, epilepsy",
      "May improve quality of life without cognitive trade-offs",
      "Sustained attention improvements in some populations"
    ],
    "addiction_potential": "very low",
    "overdose_risk": "very low",
    "withdrawal_symptoms": [
      "Generally NO withdrawal syndrome",
      "Minimal to no dependence potential",
      "Safe discontinuation profile",
      "Non-addictive properties well-established"
    ],
    "medical_uses": [
      "Seizure control (FDA-approved Epidiolex for Dravet and Lennox-Gastaut syndromes)",
      "Anxiety disorders (research ongoing)",
      "Chronic pain management",
      "Inflammation reduction",
      "Sleep disorders (insomnia, sleep quality)",
      "PTSD symptom relief (preliminary evidence)",
      "Neuropathic pain",
      "Multiple Sclerosis spasticity (combined with THC in Sativex)",
      "Potential for neurodegenerative disease protection",
      "Autism spectrum: anxiety and sleep (limited evidence)",
      "Anti-seizure properties (refractory epilepsy)",
      "May reduce THC-induced anxiety when combined properly"
    ],
    "common_dosage": "10-100mg daily for therapeutic use, highly variable depending on condition. Start low (5-10mg) and increase gradually. Epidiolex uses much higher doses (10-20mg/kg/day for seizures)",
    "interactions": [
      "CYP450 enzyme interactions: Affects metabolism of many medications",
      "May increase blood levels of: warfarin, clobazam, valproate, macrolides",
      "Grapefruit warning applies: CBD uses same enzyme pathway",
      "May reduce effectiveness of some medications by enzyme induction",
      "Generally safe with most medications but consult physician",
      "Combined THC:CBD products: Ratio matters for cognitive effects",
      "Sedatives: May enhance sedative effects (use caution)",
      "Blood thinners: Monitor INR levels",
      "Immunosuppressants: May alter drug levels"
    ],
    "icon_color": "#10B981",
    "created_at": "2025-10-26T01:01:57.273365",
    "updated_at": "2025-10-26T01:01:57.273365"
  },
  {
    "id": "8c7db919-42f2-43ce-838e-59e4df051ec9",
    "name": "Cannabis & Autism Spectrum Disorder (ASD)",
    "drug_type": "recreational",
    "category": "mental_health_interaction",
    "description": "MIXED EVIDENCE: Cannabis for autism shows both potential benefits (anxiety, sleep, sensory issues) and significant risks (social withdrawal, dependency, developmental concerns). Research is limited and inconclusive. CBD shows more promise than THC, but long-term safety in ASD population is unknown. Use only under medical supervision.",
    "common_names": [
      "marijuana autism",
      "CBD autism treatment",
      "cannabis ASD"
    ],
    "brain_effects": [
      "POTENTIAL BENEFITS (preliminary evidence):",
      "May reduce anxiety in some individuals with ASD",
      "Can improve sleep quality and reduce night wakings",
      "May help with sensory processing and sensory overload",
      "Reduction in self-injurious behaviors in some cases",
      "Decreased frequency and intensity of meltdowns",
      "May improve social interaction in select individuals (low-dose CBD)",
      "Calming effect on hyperarousal and overstimulation",
      "",
      "SIGNIFICANT RISKS AND CONCERNS:",
      "Risk of INCREASED SOCIAL WITHDRAWAL at higher doses",
      "May mask underlying issues requiring behavioral therapy",
      "Potential for dependency, especially for emotional regulation",
      "Cognitive effects on already-vulnerable developing brains",
      "Limited research in pediatric/adolescent ASD populations",
      "THC may worsen executive function deficits common in autism",
      "Memory impairment problematic for learning and skill acquisition",
      "May interfere with ABA therapy and other interventions",
      "Social communication challenges may worsen with chronic use",
      "Motivation reduction counterproductive for skill development",
      "Individual responses highly variable in ASD population",
      "Difficulty with self-reporting effects (communication challenges)",
      "May become crutch for coping rather than developing adaptive skills",
      "",
      "CBD vs THC in Autism:",
      "CBD-dominant products show more promise than THC",
      "THC more likely to cause withdrawal, anxiety, cognitive issues",
      "Ratios matter: Prefer 20:1 or higher CBD:THC for ASD",
      "Medical-grade CBD (like Epidiolex) studied for seizures in some ASD patients"
    ],
    "heart_effects": [
      "Heart rate changes may cause anxiety in ASD individuals",
      "Cardiovascular effects generally tolerable",
      "Monitor in individuals with co-occurring cardiac conditions"
    ],
    "liver_effects": [
      "Liver metabolism similar to general population",
      "May interact with seizure medications common in ASD (30-40% have epilepsy)",
      "Monitor liver enzymes with concurrent medications"
    ],
    "lung_effects": [
      "Respiratory concerns if smoked",
      "Sensory sensitivities may make smoking/vaping intolerable",
      "Edibles or oils preferred route for ASD population"
    ],
    "kidney_effects": [
      "Generally minimal kidney concerns"
    ],
    "digestive_effects": [
      "May improve appetite in restrictive eaters",
      "Could worsen sensory food aversions in some cases",
      "Gastrointestinal issues common in ASD - monitor interactions",
      "May help with GI inflammation (preliminary research)"
    ],
    "short_term_effects": [
      "Anxiety reduction (variable - works for some, worsens for others)",
      "Improved sleep onset and quality",
      "Reduced sensory overwhelm and overstimulation",
      "Calming during meltdowns or high-stress situations",
      "Decreased repetitive behaviors in some individuals",
      "Reduced aggression and irritability (case reports)",
      "May improve tolerance for social situations",
      "Pain relief (helpful for co-occurring chronic pain)",
      "Decreased self-injurious behavior episodes",
      "",
      "NEGATIVE SHORT-TERM EFFECTS:",
      "Increased social withdrawal in some individuals",
      "Communication difficulties may worsen temporarily",
      "Coordination issues problematic for already-challenged motor skills",
      "Anxiety or paranoia (especially with THC)",
      "Unpredictable responses due to neurological differences",
      "Difficulty articulating subjective effects"
    ],
    "long_term_effects": [
      "LONG-TERM BENEFITS (limited evidence):",
      "Sustained improvements in sleep patterns",
      "Reduced overall anxiety levels",
      "Better quality of life for some families",
      "Decreased need for multiple pharmaceutical interventions",
      "",
      "LONG-TERM RISKS:",
      "Potential dependency for emotional/sensory regulation",
      "May prevent development of adaptive coping skills",
      "Cognitive effects on learning and skill acquisition over time",
      "Social skill development may plateau or decline",
      "Behavioral therapy effectiveness may be compromised",
      "Unknown effects on neurodevelopment in young ASD individuals",
      "Cannabis Use Disorder risk in vulnerable population",
      "Family dynamics: Over-reliance on substance rather than therapeutic interventions",
      "Transition to adulthood challenges if dependent on cannabis",
      "Limited longitudinal research in ASD population",
      "Executive function deficits may worsen with chronic THC use",
      "Motivation for goal-directed behavior may decrease",
      "Increased isolation if used as primary coping mechanism",
      "",
      "DEVELOPMENTAL CONSIDERATIONS:",
      "Brain still developing in children/adolescents with ASD",
      "Earlier use may have more profound lasting effects",
      "Risk-benefit ratio unclear for pediatric population",
      "More research needed for informed decision-making"
    ],
    "addiction_potential": "moderate to high",
    "overdose_risk": "low",
    "withdrawal_symptoms": [
      "Sleep disruption after discontinuation",
      "Increased anxiety and meltdowns during withdrawal",
      "Sensory sensitivities may intensify",
      "Irritability and agitation",
      "Return of baseline symptoms (potentially worse)",
      "Difficulty in ASD individuals to articulate withdrawal symptoms",
      "May require gradual tapering under medical supervision"
    ],
    "medical_uses": [
      "Anxiety reduction (some individuals - highly variable)",
      "Sleep improvement for insomnia common in ASD",
      "Sensory processing support (preliminary evidence)",
      "Seizure control (subset with co-occurring epilepsy - CBD)",
      "Aggression and irritability management",
      "Self-injurious behavior reduction",
      "NOT FDA-approved specifically for autism symptoms",
      "Limited clinical trial data in ASD population",
      "Case reports and observational studies show promise",
      "Medical cannabis programs: Some states allow for ASD",
      "",
      "RECOMMENDATIONS:",
      "Use only under specialist supervision (developmental pediatrician/psychiatrist)",
      "Prefer CBD-dominant products (minimal THC)",
      "Start with lowest effective dose",
      "Monitor closely for behavioral changes",
      "Combine with evidence-based therapies (ABA, OT, speech)",
      "Do not use as substitute for behavioral interventions",
      "Consider only after other treatments have been tried",
      "Regular reassessment of benefit vs risk",
      "Involve entire care team in decision-making"
    ],
    "common_dosage": "Medical supervision required. CBD-dominant: Start 1mg/kg/day CBD, gradually increase to 5-10mg/kg/day maximum. THC should be minimal (<1mg) or avoided entirely. Divide into 2-3 doses daily. Titrate slowly over weeks.",
    "interactions": [
      "SSRIs (common in ASD for anxiety/OCD): Potential interaction, monitor serotonin syndrome risk",
      "Anti-anxiety medications: Additive sedation",
      "Antipsychotics (for severe behaviors): May amplify side effects",
      "Seizure medications (30-40% of ASD have epilepsy): CBD affects levels of many anticonvulsants",
      "Risperidone (FDA-approved for ASD irritability): Interaction potential",
      "Aripiprazole (FDA-approved for ASD irritability): Metabolic interactions",
      "Melatonin (commonly used for sleep in ASD): Additive sedation - use cautiously",
      "Stimulants (for co-occurring ADHD): May counteract or interact",
      "GI medications: Common in ASD, monitor interactions",
      "CYP450 enzyme interactions: Affects many medications",
      "Immune modulators: Some families try these - interaction risk",
      "Always inform ALL providers (pediatrician, psychiatrist, therapist) about cannabis use"
    ],
    "icon_color": "#3B82F6",
    "created_at": "2025-10-26T01:07:26.480206",
    "updated_at": "2025-10-26T01:07:26.480206"
  },
  {
    "id": "5a68ec3c-2eec-49de-bc40-64a770b7a894",
    "name": "Cannabis & Bipolar Disorder",
    "drug_type": "recreational",
    "category": "mental_health_interaction",
    "description": "CRITICAL WARNING: Cannabis use in bipolar disorder is GENERALLY NOT RECOMMENDED by psychiatrists due to high risk of triggering manic episodes, worsening mood instability, and inducing psychosis. Research shows significantly worse outcomes for bipolar patients who use cannabis compared to those who abstain.",
    "common_names": [
      "marijuana and bipolar",
      "cannabis bipolar interaction",
      "weed mania risk"
    ],
    "brain_effects": [
      "HIGH RISK: Cannabis can trigger MANIC EPISODES in bipolar patients",
      "May worsen MOOD INSTABILITY and increase rapid cycling between states",
      "Significantly increased PSYCHOSIS risk in bipolar individuals",
      "Interferes with mood stabilization and medication effectiveness",
      "THC disrupts dopamine and serotonin systems already dysregulated in bipolar",
      "Can precipitate MIXED EPISODES (simultaneous mania and depression)",
      "May unmask latent bipolar disorder in predisposed individuals",
      "Worsens executive function deficits already present in bipolar",
      "Impairs judgment during manic phases (dangerous combination)",
      "May reduce insight into illness (anosognosia)",
      "Disrupts sleep-wake cycles critical for bipolar stability",
      "Can trigger first manic episode in young adults with family history",
      "Higher relapse rates: Bipolar patients who use cannabis have more frequent mood episodes",
      "Treatment resistance: Cannabis use associated with poorer medication response",
      "Cognitive impairment additive to bipolar-related deficits",
      "May mask medication side effects leading to non-compliance",
      "Persistent psychotic symptoms more common with cannabis use",
      "CBD-only products: Limited evidence, still requires psychiatric supervision"
    ],
    "heart_effects": [
      "Heart rate increases dangerous during manic episodes",
      "Cardiovascular stress during mixed states",
      "May interact with mood stabilizer cardiac effects",
      "Risk compounded in agitated or manic states"
    ],
    "liver_effects": [
      "Interacts with liver metabolism of mood stabilizers",
      "May alter therapeutic drug levels of psychiatric medications",
      "Valproate interaction risk",
      "Carbamazepine enzyme interactions"
    ],
    "lung_effects": [
      "Respiratory effects same as general population if smoked",
      "Not primary concern in bipolar interaction"
    ],
    "kidney_effects": [
      "Lithium levels may be affected",
      "Kidney function monitoring critical with lithium use"
    ],
    "digestive_effects": [
      "May increase appetite during depressive episodes",
      "Gastrointestinal effects of mood stabilizers may be altered"
    ],
    "short_term_effects": [
      "ACUTE MANIA RISK: Cannabis can rapidly trigger manic symptoms",
      "Increased energy, racing thoughts, grandiosity (mania induction)",
      "Paranoia and psychotic symptoms more likely than in general population",
      "Impaired judgment compounded by existing bipolar impulsivity",
      "Sleep disruption triggering mood episodes",
      "Mixed states: Simultaneous activation and depression",
      "Rapid mood shifts within hours",
      "Increased risk-taking behavior during intoxication",
      "May feel temporarily better but destabilizes long-term",
      "Anxiety or agitation (especially high-THC products)",
      "Memory impairment worse than general population",
      "Decision-making severely compromised"
    ],
    "long_term_effects": [
      "SIGNIFICANTLY WORSE LONG-TERM OUTCOMES compared to non-users",
      "More frequent mood episodes (both manic and depressive)",
      "Rapid cycling: Shorter time between mood episodes",
      "Increased hospitalization rates",
      "Higher suicide risk: Cannabis use associated with increased suicidality in bipolar",
      "Treatment-resistant illness: Poorer response to mood stabilizers",
      "Persistent psychotic symptoms even between mood episodes",
      "Cognitive decline accelerated beyond typical bipolar course",
      "Cannabis Use Disorder highly prevalent in bipolar population (up to 60%)",
      "Dual diagnosis complications: Harder to treat both conditions",
      "Social and occupational functioning severely impaired",
      "Medication non-adherence more common",
      "Earlier onset of bipolar symptoms with adolescent cannabis use",
      "Progressive brain changes in prefrontal cortex",
      "Family/relationship problems magnified",
      "Financial instability due to impulsive spending during mania + substance costs",
      "Legal problems from manic behavior while intoxicated",
      "Increased risk of developing cannabis-induced psychotic disorder"
    ],
    "addiction_potential": "high",
    "overdose_risk": "moderate",
    "withdrawal_symptoms": [
      "Withdrawal can trigger DEPRESSIVE EPISODES",
      "Irritability worsening mood instability",
      "Sleep disruption triggering mood episodes",
      "Anxiety potentially triggering mixed states",
      "Cravings interfering with psychiatric treatment",
      "Withdrawal symptoms may be mistaken for mood episode"
    ],
    "medical_uses": [
      "NO APPROVED MEDICAL USE for bipolar disorder",
      "NOT RECOMMENDED by psychiatric guidelines",
      "May worsen all core bipolar symptoms",
      "Self-medication dangerous and counterproductive",
      "If patient insists: CBD-only under strict psychiatric supervision (limited evidence)",
      "Harm reduction: If using despite advice, choose lowest THC possible, avoid during mood episodes",
      "Better alternatives: Evidence-based mood stabilizers, therapy, lifestyle interventions",
      "Sleep issues: Address with appropriate psychiatric medications, not cannabis",
      "Anxiety: Use evidence-based treatments (SSRIs, therapy), not cannabis"
    ],
    "common_dosage": "AVOID COMPLETELY if possible. If using despite medical advice: CBD-dominant products only (>20:1 CBD:THC ratio), under psychiatrist supervision, with frequent monitoring. Any THC use should be discussed with treating physician.",
    "interactions": [
      "LITHIUM + CANNABIS: DANGEROUS - Risk of delirium and neurotoxicity",
      "Mood stabilizers (valproate, carbamazepine, lamotrigine): Reduced effectiveness",
      "Antipsychotics (quetiapine, olanzapine, risperidone): Amplified side effects, reduced efficacy",
      "Benzodiazepines: Additive CNS depression, increased fall risk",
      "Antidepressants: May trigger mania when combined with cannabis",
      "ALL BIPOLAR MEDICATIONS: Cannabis may reduce effectiveness and compliance",
      "Sedatives: Dangerous potentiation",
      "Alcohol: EXTREMELY DANGEROUS combination in bipolar",
      "Other substances: Polysubstance use very high risk in bipolar population",
      "CYP450 interactions affecting psychiatric medication levels"
    ],
    "icon_color": "#DC2626",
    "created_at": "2025-10-26T01:06:35.255265",
    "updated_at": "2025-10-26T01:06:35.255265"
  },
  {
    "id": "018be9ca-05db-44f0-8d95-7869c99f6f7c",
    "name": "Cannabis (Marijuana)",
    "drug_type": "recreational",
    "category": "hallucinogen",
    "description": "Psychoactive plant containing over 100 cannabinoids, primarily THC and CBD. CRITICAL 2025 FINDING: Study of 1,000+ users found 63-68% of heavy cannabis users showed reduced brain activity during memory tasks. Effects depend heavily on THC:CBD ratio - higher THC = more cognitive impairment. Brain development continues until age 25; earlier use causes worse outcomes.",
    "common_names": [
      "weed",
      "pot",
      "grass",
      "marijuana",
      "ganja",
      "herb"
    ],
    "brain_effects": [
      "LATEST RESEARCH (2025): 1,000+ participant brain imaging study",
      "63% of heavy lifetime users showed reduced brain activity during working memory",
      "68% of recent users showed similar impairment patterns",
      "Affected regions: dorsolateral prefrontal cortex, dorsomedial prefrontal cortex, anterior insula",
      "Working memory MOST AFFECTED: retaining and using information for tasks",
      "Other functions less affected: motor skills, language, reward processing",
      "THC:CBD RATIO MATTERS MORE than strain type (sativa/indica)",
      "Higher THC alone = greater memory impairment, anxiety, depression",
      "CBD can counteract some THC effects (ratio-dependent)",
      "Adolescent use (under 25): Lasting structural changes, synaptic pruning abnormalities",
      "Earlier onset of use = worse long-term cognitive outcomes",
      "Some recovery with abstinence: verbal memory improves in first week",
      "Attention/working memory may improve after 28-35 days abstinence",
      "Individual genetic factors influence susceptibility to effects"
    ],
    "heart_effects": [
      "Increased heart rate",
      "Blood pressure changes",
      "Increased stroke risk (heavy use)"
    ],
    "liver_effects": [
      "Limited direct effects",
      "May affect drug metabolism"
    ],
    "lung_effects": [
      "Chronic bronchitis (if smoked)",
      "Lung irritation",
      "Reduced lung function"
    ],
    "kidney_effects": [
      "Minimal direct effects"
    ],
    "digestive_effects": [
      "Increased appetite",
      "Dry mouth",
      "Nausea relief"
    ],
    "short_term_effects": [
      "Euphoria and relaxation",
      "WORKING MEMORY IMPAIRMENT (primary acute effect)",
      "Impaired attention and concentration",
      "Altered time perception",
      "Increased appetite (munchies)",
      "Red/bloodshot eyes",
      "Dry mouth (cottonmouth)",
      "Impaired coordination and motor skills",
      "Slower reaction times",
      "Effects vary by THC:CBD ratio",
      "High-THC products: More impairment",
      "Balanced THC:CBD: Reduced negative effects",
      "Dose-dependent effects"
    ],
    "long_term_effects": [
      "Persistent working memory deficits (especially with chronic heavy use)",
      "Reduced prefrontal cortex function (decision-making, planning)",
      "Attention and psychomotor speed decrements",
      "Memory problems (encoding, recall, recognition)",
      "Reduced motivation in some users (amotivational syndrome)",
      "Respiratory issues if smoked (chronic bronchitis)",
      "Mental health issues in predisposed individuals",
      "Increased psychosis risk with very high THC use",
      "Cannabis Use Disorder (CUD): 9% of all users, 17% of adolescent-onset users",
      "ADOLESCENT USERS: Epigenetic modifications, lasting brain changes",
      "Age-related vulnerability: Brain develops until ~25 years old",
      "Recovery possible: Some cognitive function returns with abstinence",
      "Long-term abstinence studies show brain plasticity and improvement",
      "Earlier age of first use = higher risk of lasting deficits"
    ],
    "addiction_potential": "moderate",
    "overdose_risk": "low",
    "withdrawal_symptoms": [
      "Irritability",
      "Sleep problems",
      "Decreased appetite",
      "Anxiety",
      "Mood changes"
    ],
    "medical_uses": [
      "Pain management (chronic pain, neuropathic pain)",
      "Nausea and vomiting control (chemotherapy-induced)",
      "Appetite stimulation (cancer cachexia, AIDS wasting syndrome)",
      "Seizure control (epilepsy - FDA-approved CBD for certain types)",
      "Multiple Sclerosis spasticity reduction",
      "Glaucoma (intraocular pressure reduction)",
      "PTSD symptom management (preliminary evidence)",
      "Sleep disorders",
      "Anxiety reduction (low-dose CBD, but high THC may worsen)",
      "Medical marijuana programs in many jurisdictions",
      "Sativex (THC:CBD ~1:1): Mixed cognitive results in clinical trials",
      "AUTISM: May help anxiety/sleep but risks include social withdrawal",
      "BIPOLAR: Generally NOT RECOMMENDED due to mania/psychosis risk",
      "Choose higher CBD:THC ratios to minimize cognitive impairment"
    ],
    "common_dosage": "Highly variable. Medical: 2.5-20mg THC per dose. Recreational users often exceed medical doses. Edibles: delayed onset (1-3 hours), longer duration. Smoking/vaping: rapid onset (minutes), shorter duration. CBD-dominant products: 10-100mg CBD daily. For cognitive protection: Choose lower THC, higher CBD ratios.",
    "interactions": [
      "Sedatives/benzodiazepines: DANGEROUS potentiation of CNS depression",
      "Blood thinners (warfarin): Increased bleeding risk",
      "Cytochrome P450 enzyme system: Affects many medication metabolisms",
      "Immunosuppressants: May reduce effectiveness",
      "AUTISM: May interact with SSRIs and anti-anxiety medications",
      "BIPOLAR: DANGEROUS with lithium - risk of delirium",
      "BIPOLAR: Reduces mood stabilizer effectiveness",
      "BIPOLAR: Triggers mania or psychosis in susceptible individuals",
      "Alcohol: Additive cognitive and motor impairment",
      "Antipsychotics: May amplify side effects",
      "CYP3A4 and CYP2C19 substrates: Drug level changes",
      "THC + CBD combinations: Ratio determines interaction profile"
    ],
    "icon_color": "#10B981",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T04:56:36.858734"
  },
  {
    "id": "a0856a3f-8cb2-4af8-9c90-9995ff78882b",
    "name": "Cannabis Strains: Sativa vs Indica",
    "drug_type": "recreational",
    "category": "hallucinogen",
    "description": "SCIENTIFIC REALITY: The sativa/indica distinction is largely OVERSIMPLIFIED and not well-supported by research. Modern science shows that THC:CBD ratio and terpene profiles matter FAR MORE than genetic classification. Most commercial strains are hybrids. Effects depend on cannabinoid content, not plant morphology.",
    "common_names": [
      "sativa",
      "indica",
      "hybrid strains",
      "cannabis varieties"
    ],
    "brain_effects": [
      "CRITICAL FINDING: LIMITED DIRECT RESEARCH comparing sativa to indica cognitive effects",
      "Traditional claims are MOSTLY ANECDOTAL and not scientifically validated",
      "THC:CBD RATIO determines cognitive effects MORE than strain classification",
      "Terpene profiles (aromatic compounds) contribute to effects but are under-researched",
      "Modern strains vary widely in cannabinoid content regardless of classification",
      "SATIVA TRADITIONAL CLAIMS (anecdotal): Energy, cerebral effects, focus, creativity, daytime use",
      "INDICA TRADITIONAL CLAIMS (anecdotal): Sedation, body effects, relaxation, nighttime use",
      "SCIENTIFIC EVIDENCE: Current research suggests classification is oversimplified",
      "Most \"sativa\" and \"indica\" sold today are actually hybrid combinations",
      "Commercial products rarely match genetic/botanical definitions",
      "Effects likely depend on: THC content, CBD content, terpene profile, individual physiology",
      "High THC (any strain) = More cognitive impairment (memory, attention, executive function)",
      "High CBD relative to THC = Less cognitive impairment",
      "Sedative effects of \"indica\" may impair attention/concentration for cognitive tasks",
      "Stimulating effects of \"sativa\" claims not consistently demonstrated in research",
      "Individual variation in responses larger than strain variation",
      "Placebo and expectation effects play significant role",
      "Product labeling often unreliable or inconsistent with chemical analysis"
    ],
    "heart_effects": [
      "Heart effects depend on THC content, not strain type",
      "Both \"types\" can increase heart rate if high in THC",
      "No consistent cardiovascular differences between classifications",
      "Individual products vary more than strain categories"
    ],
    "liver_effects": [
      "Liver metabolism same regardless of strain classification",
      "CYP450 enzyme interactions based on cannabinoid content",
      "No distinct hepatic effects between sativa/indica"
    ],
    "lung_effects": [
      "Smoking any cannabis irritates lungs regardless of strain",
      "Lung effects depend on consumption method, not genetics",
      "Chronic bronchitis risk equal for both types if smoked",
      "Vaporization/edibles avoid lung exposure for both"
    ],
    "kidney_effects": [
      "No distinct kidney effects between strain types"
    ],
    "digestive_effects": [
      "Appetite stimulation (\"munchies\") depends on THC content, not strain",
      "Both types can increase appetite with sufficient THC",
      "Digestive effects similar across strain classifications"
    ],
    "short_term_effects": [
      "CLAIMED Sativa effects: Energy, focus, creativity, cerebral stimulation, reduced fatigue",
      "CLAIMED Indica effects: Sedation, body relaxation, sleep promotion, muscle relaxation, couch-lock",
      "REALITY: Effects vary more by product than by classification",
      "High THC (any type): Memory impairment, coordination issues, altered perception",
      "Balanced THC:CBD (any type): More moderate effects, less impairment",
      "Pure CBD products (any type): No intoxication, potential calm without sedation",
      "Terpenes contribute: Myrcene (sedating), Limonene (uplifting), Pinene (alertness)",
      "Set and setting influence effects as much as strain type",
      "Expectations and placebo effect significant",
      "Individual responses highly variable",
      "Time of day and context matter for subjective experience"
    ],
    "long_term_effects": [
      "Long-term effects depend on: Total THC consumption, frequency, age of onset",
      "NO EVIDENCE that sativa vs indica produces different long-term cognitive outcomes",
      "Chronic heavy use of either type: Working memory deficits, attention problems",
      "Adolescent use of any high-THC product: Lasting brain development changes",
      "Cannabis Use Disorder risk similar regardless of strain classification",
      "Choose LOWER THC, HIGHER CBD products to minimize long-term cognitive risk",
      "Respiratory issues only if smoked (method, not strain)",
      "Mental health risks associated with THC content, not strain type",
      "Recovery with abstinence similar for all strain types",
      "Product quality and purity matter more than sativa/indica label"
    ],
    "addiction_potential": "moderate",
    "overdose_risk": "low",
    "withdrawal_symptoms": [
      "Withdrawal symptoms depend on THC dependence, not strain type",
      "Heavy users of either type may experience: irritability, sleep problems, anxiety",
      "Severity based on frequency/amount of use, not classification",
      "Both types can lead to psychological dependence with chronic heavy use"
    ],
    "medical_uses": [
      "Medical cannabis effectiveness depends on cannabinoid profile, not strain type",
      "Some patients prefer sativa-labeled products for daytime symptom management",
      "Some patients prefer indica-labeled products for nighttime/sleep issues",
      "Scientific evidence does NOT strongly support strain-specific medical benefits",
      "Choose products based on THC:CBD ratio and terpene content, not just label",
      "Pain management: Both types used, individual response varies",
      "Anxiety: LOW-THC, HIGH-CBD products recommended (label matters less)",
      "Sleep: May respond to sedating terpenes (myrcene) more than strain classification",
      "Appetite: THC content matters more than sativa/indica distinction",
      "Consult with medical cannabis specialist for proper product selection"
    ],
    "common_dosage": "Varies by product. Focus on cannabinoid ratios: For cognitive protection choose THC:CBD ratios of 1:1 or higher CBD. For sleep, look for myrcene-rich products regardless of label. Start low (2.5-5mg THC) and go slow.",
    "interactions": [
      "Drug interactions depend on cannabinoid content (THC/CBD), not strain type",
      "Both classifications can interact with: Sedatives, blood thinners, CYP450-metabolized drugs",
      "CBD-rich products (any type): CYP450 enzyme interactions",
      "THC-dominant products (any type): CNS depressant potentiation",
      "Alcohol combined with either type: Additive impairment",
      "Consult healthcare provider regardless of strain classification",
      "Product testing/COA (Certificate of Analysis) more important than label",
      "Focus on ACTUAL cannabinoid content, not marketing claims"
    ],
    "icon_color": "#8B5CF6",
    "created_at": "2025-10-26T01:03:21.14986",
    "updated_at": "2025-10-26T01:03:21.14986"
  },
  {
    "id": "e2b66725-a8c0-4c46-9581-30bbc9b5c90c",
    "name": "Cocaine",
    "drug_type": "recreational",
    "category": "stimulant",
    "description": "A powerful stimulant that produces intense euphoria but carries severe health risks including addiction, heart problems, and psychosis. AUTISM: EXTREMELY DANGEROUS - causes severe sensory overload and violent meltdowns. BIPOLAR: NEVER USE - triggers severe mania, psychosis, and rapid cycling.",
    "common_names": [
      "coke",
      "blow",
      "snow",
      "crack",
      "rock"
    ],
    "brain_effects": [
      "Intense euphoria",
      "Increased alertness",
      "Paranoia",
      "Anxiety",
      "Aggression",
      "Dopamine surge",
      "AUTISM: Severe sensory overload - extremely dangerous",
      "AUTISM: High risk of meltdowns and violent behavior",
      "AUTISM: Amplifies social anxiety and withdrawal",
      "BIPOLAR: EXTREMELY DANGEROUS - triggers severe mania",
      "BIPOLAR: High risk of psychotic episodes",
      "BIPOLAR: Causes rapid cycling and mood instability"
    ],
    "heart_effects": [
      "Rapid heart rate",
      "High blood pressure",
      "Heart attack risk",
      "Arrhythmias",
      "Heart damage"
    ],
    "liver_effects": [
      "Reduced blood flow",
      "Potential liver damage"
    ],
    "lung_effects": [
      "Nasal damage (snorting)",
      "Respiratory failure (smoking)",
      "Lung damage"
    ],
    "kidney_effects": [
      "Reduced blood flow",
      "Kidney damage",
      "Kidney failure"
    ],
    "digestive_effects": [
      "Nausea",
      "Abdominal pain",
      "Bowel decay"
    ],
    "short_term_effects": [
      "Intense euphoria",
      "Increased energy",
      "Hypersensitivity",
      "Paranoia",
      "Restlessness",
      "Dilated pupils"
    ],
    "long_term_effects": [
      "Nasal damage (snorting)",
      "Heart disease",
      "Stroke risk",
      "Severe addiction",
      "Psychosis",
      "Cognitive impairment",
      "AUTISM: Permanent sensory processing damage",
      "AUTISM: Worsening of repetitive behaviors",
      "BIPOLAR: Treatment-resistant rapid cycling",
      "BIPOLAR: Permanent cognitive decline",
      "BIPOLAR: Chronic psychotic symptoms"
    ],
    "addiction_potential": "very high",
    "overdose_risk": "severe",
    "withdrawal_symptoms": [
      "Depression",
      "Fatigue",
      "Increased appetite",
      "Nightmares",
      "Slowed thinking"
    ],
    "medical_uses": [
      "AUTISM: NEVER RECOMMENDED - Dangerous sensory amplification",
      "BIPOLAR: NEVER RECOMMENDED - Triggers severe mania and psychosis"
    ],
    "common_dosage": null,
    "interactions": [
      "Dangerous with alcohol",
      "Amplifies stimulant medications",
      "Risk with MAO inhibitors",
      "AUTISM: Dangerous with ADHD medications",
      "BIPOLAR: LETHAL risk with mood stabilizers",
      "BIPOLAR: Triggers serotonin syndrome with antidepressants"
    ],
    "icon_color": "#EF4444",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:06:46.967357"
  },
  {
    "id": "4031937f-fcf3-4cd0-94e8-25b8c2ae2fa8",
    "name": "EPO (Erythropoietin)",
    "drug_type": "recreational",
    "category": "performance_enhancing",
    "description": "A hormone that increases red blood cell production, used medically for anemia but abused by athletes for endurance. Carries severe cardiovascular risks. AUTISM: Relatively safe but may increase anxiety. BIPOLAR: Moderate risk - energy boost can trigger hypomania.",
    "common_names": [
      "Epoetin",
      "Procrit",
      "Epogen",
      "Blood doping"
    ],
    "brain_effects": [
      "Increased focus",
      "Enhanced endurance perception",
      "Potential mood changes",
      "Headaches",
      "AUTISM: Minimal direct brain effects",
      "AUTISM: Stress from increased physical capacity",
      "BIPOLAR: Can trigger mild hypomania",
      "BIPOLAR: Energy increase may destabilize mood"
    ],
    "heart_effects": [
      "Blood becomes dangerously thick",
      "Severe risk of blood clots",
      "Deep vein thrombosis (DVT)",
      "Pulmonary embolism (lung clots)",
      "Stroke",
      "Heart attack",
      "Multiple deaths reported in athletes",
      "Hypertension"
    ],
    "liver_effects": null,
    "lung_effects": null,
    "kidney_effects": null,
    "digestive_effects": null,
    "short_term_effects": [
      "Increased red blood cell count",
      "Enhanced oxygen delivery to muscles",
      "Improved endurance performance",
      "Increased hematocrit",
      "Hypertension",
      "Flu-like symptoms"
    ],
    "long_term_effects": [
      "Blood clots",
      "Stroke",
      "Heart attack",
      "Hypertension",
      "Cancer risk",
      "AUTISM: Increased anxiety from health complications",
      "BIPOLAR: Mood destabilization from health stress"
    ],
    "addiction_potential": "moderate",
    "overdose_risk": "severe",
    "withdrawal_symptoms": [
      "Decreased red blood cell production",
      "Fatigue",
      "Reduced endurance",
      "Anemia symptoms"
    ],
    "medical_uses": [
      "Anemia treatment",
      "Kidney disease",
      "AUTISM: Generally safe if medically needed for anemia",
      "BIPOLAR: Use with caution - monitor mood closely"
    ],
    "common_dosage": "Medical doses for anemia: 50-100 units/kg 3x weekly. Performance abuse uses higher doses. Requires prescription and regular blood monitoring",
    "interactions": [
      "Dangerous with blood thinners",
      "Increases blood pressure medications needs",
      "AUTISM: Generally safe with most psychiatric medications",
      "BIPOLAR: Monitor closely with all medications"
    ],
    "icon_color": "#C0392B",
    "created_at": "2025-10-13T00:16:09.211191",
    "updated_at": "2025-10-20T05:08:29.400316"
  },
  {
    "id": "d205dddb-6b8a-4c67-a3b6-b8d3b0651540",
    "name": "Heroin",
    "drug_type": "recreational",
    "category": "opioid",
    "description": "An extremely dangerous and addictive opioid with very high overdose death risk. No medical use outside supervised hospital settings. AUTISM: CATASTROPHIC - near-certain severe addiction and death. BIPOLAR: LIFE-THREATENING - rapid addiction, impossible to treat, very high overdose risk.",
    "common_names": [
      "smack",
      "dope",
      "horse",
      "junk",
      "brown sugar"
    ],
    "brain_effects": [
      "Intense euphoria",
      "Pain relief",
      "Sedation",
      "Respiratory depression",
      "Nausea",
      "Confusion",
      "AUTISM: Extreme escape from sensory overload",
      "AUTISM: Rapid severe addiction due to relief seeking",
      "AUTISM: Complete cognitive and executive function collapse",
      "BIPOLAR: Brief mood stabilization followed by severe depression",
      "BIPOLAR: Rapid addiction in depressive phases",
      "BIPOLAR: Psychotic episodes during withdrawal"
    ],
    "heart_effects": [
      "Slowed heart rate",
      "Low blood pressure",
      "Heart valve infections",
      "Collapsed veins"
    ],
    "liver_effects": [
      "Liver disease (especially with contaminants)"
    ],
    "lung_effects": [
      "Respiratory depression",
      "Stopped breathing",
      "Pulmonary complications"
    ],
    "kidney_effects": [
      "Kidney disease",
      "Kidney failure"
    ],
    "digestive_effects": [
      "Severe constipation",
      "Nausea",
      "Vomiting"
    ],
    "short_term_effects": [
      "Intense euphoria",
      "Drowsiness",
      "Nausea",
      "Slowed breathing",
      "Clouded thinking",
      "Warm flushing"
    ],
    "long_term_effects": [
      "Severe addiction",
      "Overdose death risk",
      "Collapsed veins",
      "Infectious disease risk",
      "Organ failure",
      "Cognitive decline",
      "AUTISM: Complete social withdrawal",
      "AUTISM: Loss of all adaptive functioning",
      "AUTISM: Near-certain overdose death",
      "BIPOLAR: Permanent mood dysregulation",
      "BIPOLAR: Treatment becomes impossible",
      "BIPOLAR: Very high suicide and overdose risk"
    ],
    "addiction_potential": "very high",
    "overdose_risk": "severe",
    "withdrawal_symptoms": [
      "Severe muscle aches",
      "Insomnia",
      "Diarrhea",
      "Vomiting",
      "Cold flashes",
      "Intense cravings"
    ],
    "medical_uses": [
      "AUTISM: NEVER - Catastrophic addiction risk",
      "BIPOLAR: NEVER - Severe mood destabilization and addiction"
    ],
    "common_dosage": null,
    "interactions": [
      "LETHAL with alcohol",
      "LETHAL with benzodiazepines",
      "Respiratory failure with sedatives",
      "AUTISM: LETHAL with any psychiatric medication",
      "BIPOLAR: LETHAL with all psychiatric medications",
      "BIPOLAR: Immediate death risk with benzodiazepines or alcohol"
    ],
    "icon_color": "#7C2D12",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:07:54.798127"
  },
  {
    "id": "2a98ad36-7cb7-4057-8616-d07e3c03b5e3",
    "name": "Human Growth Hormone (HGH)",
    "drug_type": "recreational",
    "category": "performance_enhancing",
    "description": "A hormone naturally produced by the pituitary gland that regulates growth and metabolism. Used medically for deficiency but abused for anti-aging and performance. AUTISM: Moderate benefit with close monitoring. BIPOLAR: Moderate to high risk - can trigger mood episodes.",
    "common_names": [
      "Somatropin",
      "Growth Hormone",
      "GH",
      "HGH"
    ],
    "brain_effects": [
      "Improved mood",
      "Enhanced cognitive function",
      "Better sleep quality",
      "Potential mood instability",
      "AUTISM: May improve sleep patterns",
      "AUTISM: Can help with executive function",
      "AUTISM: Risk of repetitive behavior increase",
      "BIPOLAR: MODERATE RISK - can trigger hypomania",
      "BIPOLAR: May improve sleep but destabilize mood",
      "BIPOLAR: Requires close monitoring"
    ],
    "heart_effects": [
      "Cardiomegaly (enlarged heart)",
      "Increased risk of heart disease",
      "Hypertension",
      "Cardiovascular complications"
    ],
    "liver_effects": null,
    "lung_effects": null,
    "kidney_effects": null,
    "digestive_effects": [
      "Insulin resistance",
      "Joint pain and swelling"
    ],
    "short_term_effects": [
      "Increased muscle mass",
      "Faster recovery from injuries",
      "Enhanced athletic performance",
      "Joint and muscle pain",
      "Swelling (edema)",
      "Carpal tunnel syndrome"
    ],
    "long_term_effects": [
      "Diabetes risk",
      "Joint pain",
      "Carpal tunnel syndrome",
      "Cancer risk",
      "Heart enlargement",
      "AUTISM: Potential worsening of repetitive behaviors",
      "AUTISM: May improve quality of life if monitored",
      "BIPOLAR: Risk of sustained hypomania",
      "BIPOLAR: Mood cycling complications"
    ],
    "addiction_potential": "moderate",
    "overdose_risk": "moderate",
    "withdrawal_symptoms": [
      "Muscle weakness",
      "Fatigue",
      "Decreased exercise capacity",
      "Mood changes",
      "Joint pain"
    ],
    "medical_uses": [
      "Growth hormone deficiency",
      "Aging-related decline",
      "AUTISM: May help with some developmental delays (limited evidence)",
      "BIPOLAR: Use only under strict psychiatric supervision"
    ],
    "common_dosage": "Medical doses for deficiency: 0.004-0.016 mg/kg/day. Performance-enhancing abuse: often 10-25x higher. Requires prescription and medical supervision",
    "interactions": [
      "Insulin resistance",
      "Thyroid medication adjustments needed",
      "AUTISM: Monitor with all psychiatric medications",
      "BIPOLAR: Potentially dangerous with mood stabilizers",
      "BIPOLAR: Requires dosage adjustments of psychiatric meds"
    ],
    "icon_color": "#E74C3C",
    "created_at": "2025-10-13T00:16:09.211191",
    "updated_at": "2025-10-20T05:08:37.112893"
  },
  {
    "id": "1511302d-3ffd-4a00-9280-3077c3229f39",
    "name": "Ibuprofen",
    "drug_type": "prescription",
    "category": "prescription_nsaid",
    "description": "A common over-the-counter pain reliever and anti-inflammatory medication. Generally safe but can cause stomach issues and kidney problems with long-term use. AUTISM: Safe to use for pain and fever. BIPOLAR: CAUTION - significantly increases lithium levels and can cause dangerous toxicity.",
    "common_names": [
      "Advil",
      "Motrin",
      "Nurofen"
    ],
    "brain_effects": [
      "Minimal direct brain effects",
      "Pain relief may improve mood",
      "AUTISM: No direct autism-specific effects",
      "AUTISM: May reduce irritability by treating pain",
      "BIPOLAR: No direct mood effects",
      "BIPOLAR: Safe to use with psychiatric medications"
    ],
    "heart_effects": [
      "May increase blood pressure",
      "Heart attack risk (long-term high doses)"
    ],
    "liver_effects": [
      "Liver damage (rare, high doses)"
    ],
    "lung_effects": [
      "Minimal direct effects"
    ],
    "kidney_effects": [
      "Kidney damage (long-term use)",
      "Reduced kidney function"
    ],
    "digestive_effects": [
      "Stomach ulcers",
      "Gastrointestinal bleeding",
      "Heartburn",
      "Nausea"
    ],
    "short_term_effects": [
      "Pain relief",
      "Reduced fever",
      "Decreased inflammation",
      "Mild drowsiness"
    ],
    "long_term_effects": [
      "Stomach ulcers",
      "Kidney damage",
      "Heart attack risk (high doses)",
      "AUTISM: Standard precautions apply",
      "AUTISM: Monitor for stomach issues",
      "BIPOLAR: Kidney monitoring if on lithium",
      "BIPOLAR: Can dangerously increase lithium levels"
    ],
    "addiction_potential": "low",
    "overdose_risk": "moderate",
    "withdrawal_symptoms": null,
    "medical_uses": [
      "Pain relief",
      "Inflammation reduction",
      "Fever reduction",
      "AUTISM: Safe for pain and fever",
      "AUTISM: May reduce irritability from physical discomfort",
      "BIPOLAR: Generally safe for pain management",
      "BIPOLAR: CAUTION with lithium - can increase lithium levels"
    ],
    "common_dosage": "200-800mg every 6-8 hours",
    "interactions": [
      "Blood thinner interactions",
      "Increases lithium levels - DANGEROUS",
      "Kidney stress with other NSAIDs",
      "AUTISM: Generally safe with psychiatric medications",
      "BIPOLAR: DANGEROUS with lithium - requires monitoring",
      "BIPOLAR: Can cause lithium toxicity"
    ],
    "icon_color": "#3B82F6",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:11:16.807475"
  },
  {
    "id": "17a7a1cc-1ff4-43c6-a66a-58289c3e5299",
    "name": "Lamotrigine (Lamictal)",
    "drug_type": "prescription",
    "category": "mood_stabilizer",
    "description": "An anticonvulsant used as a mood stabilizer, particularly effective for bipolar depression. Generally well-tolerated with less monitoring needed than lithium. AUTISM: Sometimes used off-label for mood stability - well-tolerated option. BIPOLAR: FDA-approved maintenance therapy - excellent for preventing depressive episodes and rapid cycling.",
    "common_names": [
      "Lamictal",
      "Lamictal XR",
      "LTG"
    ],
    "brain_effects": [
      "Mood stabilization",
      "Reduces depression",
      "Prevents mood cycling",
      "Neuroprotective effects",
      "Improved emotional regulation",
      "AUTISM: Sometimes used for mood instability",
      "AUTISM: Generally well-tolerated",
      "AUTISM: Can help with emotional regulation",
      "BIPOLAR: EXCELLENT for bipolar depression",
      "BIPOLAR: Prevents depressive episodes effectively",
      "BIPOLAR: Less effective for mania than lithium",
      "BIPOLAR: Good for rapid cycling"
    ],
    "heart_effects": [
      "Minimal cardiovascular effects",
      "Generally well-tolerated in patients with heart conditions",
      "No significant effect on heart rate or blood pressure",
      "Safe cardiac profile"
    ],
    "liver_effects": [
      "Minimal liver effects in most patients",
      "Rare cases of hepatotoxicity reported",
      "No routine liver monitoring required unless symptoms develop",
      "Generally safe hepatic profile"
    ],
    "lung_effects": [
      "No significant respiratory effects",
      "Safe for patients with lung conditions",
      "Does not cause respiratory depression"
    ],
    "kidney_effects": [
      "Primarily eliminated through kidneys",
      "Generally safe for kidney function",
      "Dose adjustment needed in severe renal impairment",
      "No significant nephrotoxicity"
    ],
    "digestive_effects": [
      "Generally well-tolerated gastrointestinally",
      "May cause nausea initially",
      "No significant digestive system effects",
      "Better GI profile than many mood stabilizers"
    ],
    "short_term_effects": [
      "Headache",
      "Dizziness",
      "Nausea",
      "Blurred or double vision",
      "Insomnia or drowsiness",
      "Coordination problems",
      "Benign skin rash (10% of patients)"
    ],
    "long_term_effects": [
      "Generally well-tolerated",
      "Rare but serious rash (Stevens-Johnson syndrome)",
      "Hormonal changes",
      "Headaches",
      "AUTISM: Generally safe for long-term use",
      "AUTISM: Better side effect profile than lithium",
      "AUTISM: Watch for rash especially in first 8 weeks",
      "BIPOLAR: Excellent long-term safety profile",
      "BIPOLAR: Very effective for prevention",
      "BIPOLAR: Less monitoring needed than lithium",
      "BIPOLAR: Birth defects risk - careful with pregnancy"
    ],
    "addiction_potential": "Low - not addictive or habit-forming",
    "overdose_risk": "Low - generally safe even in overdose",
    "withdrawal_symptoms": [
      "Anxiety",
      "Agitation",
      "Insomnia",
      "Headache",
      "Must taper slowly to avoid seizure risk (even in non-epileptic patients)",
      "Mood instability if discontinued too quickly"
    ],
    "medical_uses": [
      "Bipolar disorder",
      "Epilepsy",
      "Migraine prevention",
      "AUTISM: Off-label for mood regulation",
      "AUTISM: Better tolerated than lithium",
      "AUTISM: Can improve emotional stability",
      "BIPOLAR: FDA-approved for maintenance therapy",
      "BIPOLAR: Best for preventing depressive episodes",
      "BIPOLAR: Good for bipolar II and rapid cycling",
      "BIPOLAR: Often combined with other medications"
    ],
    "common_dosage": "Start low and titrate slowly to avoid serious rash. Initial: 25 mg daily for 2 weeks, then 50 mg daily for 2 weeks. Target: 200-400 mg/day (can go up to 200 mg twice daily). CRITICAL: Slower titration required if taking valproate (half the dose). Faster titration allowed with carbamazepine or other enzyme-inducing drugs.",
    "interactions": [
      "Oral contraceptives reduce effectiveness",
      "Some antibiotics interact",
      "Valproic acid increases risk of serious rash",
      "AUTISM: Generally safe with other medications",
      "AUTISM: Watch for interactions with hormonal medications",
      "BIPOLAR: Safe with most psychiatric medications",
      "BIPOLAR: Oral contraceptives may require dose adjustment",
      "BIPOLAR: Avoid alcohol - reduces effectiveness"
    ],
    "icon_color": "hsl(280, 65%, 55%)",
    "created_at": "2025-10-13T02:03:08.495606",
    "updated_at": "2025-10-20T05:10:43.46546"
  },
  {
    "id": "500a66d2-ef80-4d01-b673-7c9135e7ae3b",
    "name": "Lithium",
    "drug_type": "prescription",
    "category": "mood_stabilizer",
    "description": "A naturally occurring salt that is the gold standard treatment for bipolar disorder. Highly effective at preventing both manic and depressive episodes and reducing suicide risk. Requires regular blood monitoring. AUTISM: Sometimes used off-label for severe mood issues - requires extensive monitoring. BIPOLAR: First-line treatment - most effective mood stabilizer available.",
    "common_names": [
      "Lithobid",
      "Eskalith",
      "Lithium Carbonate",
      "Lithium Citrate"
    ],
    "brain_effects": [
      "Mood stabilization",
      "Reduces manic episodes",
      "Reduces depressive episodes",
      "Neuroprotective effects",
      "Reduces impulsivity",
      "AUTISM: Sometimes used for severe mood swings",
      "AUTISM: Can reduce aggression in some cases",
      "AUTISM: Requires careful monitoring due to narrow therapeutic range",
      "BIPOLAR: GOLD STANDARD treatment",
      "BIPOLAR: Most effective mood stabilizer",
      "BIPOLAR: Prevents both mania and depression",
      "BIPOLAR: Reduces suicide risk significantly"
    ],
    "heart_effects": [
      "Generally safe for heart but requires monitoring in patients with heart disease",
      "Can cause ECG changes (T-wave flattening)",
      "May worsen sinus node dysfunction",
      "Maintain adequate hydration to prevent toxicity"
    ],
    "liver_effects": [
      "Minimal direct liver effects",
      "Liver function generally not affected",
      "No significant hepatotoxicity reported",
      "Safe in patients with liver disease when properly monitored"
    ],
    "lung_effects": [
      "No significant direct effects on lungs",
      "Respiratory function not typically impaired",
      "Safe for patients with respiratory conditions"
    ],
    "kidney_effects": [
      "Excreted through kidneys - requires monitoring of kidney function",
      "Long-term use may cause nephrogenic diabetes insipidus (increased urination)",
      "Can cause chronic kidney disease with prolonged use",
      "Regular kidney function tests essential"
    ],
    "digestive_effects": [
      "Common side effects include nausea, diarrhea, and increased thirst",
      "May cause weight gain in some patients",
      "Can affect thyroid function leading to hypothyroidism",
      "Increased urination is common"
    ],
    "short_term_effects": [
      "Nausea",
      "Diarrhea",
      "Hand tremor",
      "Increased thirst and urination",
      "Weight gain",
      "Mild cognitive effects"
    ],
    "long_term_effects": [
      "Thyroid dysfunction",
      "Kidney problems",
      "Weight gain",
      "Tremor",
      "Requires regular blood monitoring",
      "AUTISM: Long-term use requires extensive monitoring",
      "AUTISM: Kidney and thyroid checks essential",
      "AUTISM: Benefits must clearly outweigh monitoring burden",
      "BIPOLAR: Excellent long-term effectiveness",
      "BIPOLAR: Regular blood work required",
      "BIPOLAR: Kidney monitoring essential",
      "BIPOLAR: Most people stay on it for life successfully"
    ],
    "addiction_potential": "Low - not addictive or habit-forming",
    "overdose_risk": "High - narrow therapeutic window between effective dose and toxic dose",
    "withdrawal_symptoms": [
      "Tremor worsening",
      "Anxiety",
      "Mood instability",
      "Nausea",
      "Diarrhea",
      "Generally safe to discontinue gradually under medical supervision"
    ],
    "medical_uses": [
      "Bipolar disorder",
      "Treatment-resistant depression (augmentation)",
      "Cluster headaches",
      "AUTISM: Off-label for severe mood instability",
      "AUTISM: Used when other treatments fail",
      "AUTISM: Requires very close monitoring",
      "BIPOLAR: FDA-approved and first-line treatment",
      "BIPOLAR: Prevents manic and depressive episodes",
      "BIPOLAR: Reduces suicide risk by 80%",
      "BIPOLAR: Most studied and effective mood stabilizer"
    ],
    "common_dosage": "Therapeutic blood level: 0.6-1.2 mEq/L. Typical dose: 900-1200 mg/day in divided doses. Start low (300 mg 2-3x daily) and titrate based on blood levels. Blood tests required every 3-6 months. Check levels 12 hours after last dose.",
    "interactions": [
      "Dangerous with NSAIDs - increases lithium levels",
      "Diuretics increase lithium levels",
      "Dehydration increases toxicity",
      "DANGEROUS with cannabis - risk of delirium",
      "AUTISM: Monitor carefully with all medications",
      "AUTISM: NSAIDs can cause dangerous lithium buildup",
      "BIPOLAR: Safe with most psychiatric medications",
      "BIPOLAR: NEVER combine with NSAIDs without monitoring",
      "BIPOLAR: LETHAL with cocaine or methamphetamine",
      "BIPOLAR: Avoid alcohol - increases side effects"
    ],
    "icon_color": "hsl(200, 70%, 50%)",
    "created_at": "2025-10-13T02:02:23.316949",
    "updated_at": "2025-10-20T05:10:33.281675"
  },
  {
    "id": "2b448560-3aa1-4dfc-9919-253bba41542c",
    "name": "MDMA (Ecstasy)",
    "drug_type": "recreational",
    "category": "stimulant",
    "description": "A synthetic stimulant and empathogen that increases serotonin release. Creates feelings of empathy and connection but carries serious risks of neurotoxicity and psychological harm. AUTISM: High risk due to sensory amplification and severe comedown. BIPOLAR: Contraindicated - triggers mania and severe depression.",
    "common_names": [
      "ecstasy",
      "molly",
      "E",
      "XTC"
    ],
    "brain_effects": [
      "Euphoria",
      "Increased empathy",
      "Altered perception",
      "Serotonin release",
      "Anxiety (comedown)",
      "Depression (comedown)",
      "AUTISM: Dangerous sensory amplification",
      "AUTISM: Social overstimulation and exhaustion",
      "AUTISM: Severe comedown with deep depression",
      "BIPOLAR: High risk of triggering mania",
      "BIPOLAR: Severe depressive episodes after use",
      "BIPOLAR: Worsens mood cycling"
    ],
    "heart_effects": [
      "Increased heart rate",
      "High blood pressure",
      "Heart arrhythmias"
    ],
    "liver_effects": [
      "Liver damage",
      "Hepatotoxicity"
    ],
    "lung_effects": [
      "Respiratory issues"
    ],
    "kidney_effects": [
      "Kidney failure",
      "Dehydration"
    ],
    "digestive_effects": [
      "Nausea",
      "Loss of appetite"
    ],
    "short_term_effects": [
      "Euphoria",
      "Increased energy",
      "Emotional warmth",
      "Distorted sensory perception",
      "Teeth clenching",
      "Hyperthermia"
    ],
    "long_term_effects": [
      "Serotonin depletion",
      "Memory problems",
      "Depression",
      "Anxiety disorders",
      "Sleep disturbances",
      "AUTISM: Worsening social withdrawal after initial openness",
      "AUTISM: Chronic sensory sensitivity increase",
      "BIPOLAR: Accelerated mood cycling",
      "BIPOLAR: Treatment-resistant depression",
      "BIPOLAR: Increased suicide risk"
    ],
    "addiction_potential": "high",
    "overdose_risk": "high",
    "withdrawal_symptoms": [
      "Depression",
      "Fatigue",
      "Loss of appetite",
      "Trouble concentrating",
      "Anxiety"
    ],
    "medical_uses": [
      "PTSD therapy (experimental, supervised)",
      "AUTISM: NOT RECOMMENDED - Sensory risks outweigh benefits",
      "BIPOLAR: CONTRAINDICATED - Triggers mood episodes"
    ],
    "common_dosage": null,
    "interactions": [
      "Dangerous with SSRIs - serotonin syndrome",
      "Risk with MAO inhibitors",
      "Amplifies effects of other stimulants",
      "AUTISM: Dangerous with SSRIs commonly prescribed for autism",
      "BIPOLAR: DANGEROUS with antidepressants - mania trigger",
      "BIPOLAR: Severe reactions with mood stabilizers"
    ],
    "icon_color": "#EC4899",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:07:04.037083"
  },
  {
    "id": "55ec0f85-a3e6-4ff5-bc5e-098a2dbb9bba",
    "name": "Metformin",
    "drug_type": "prescription",
    "category": "prescription_diabetes",
    "description": "First-line medication for type 2 diabetes that improves insulin sensitivity. AUTISM: Safe for diabetes - may be needed to manage weight gain from psychiatric medications. BIPOLAR: Commonly prescribed alongside atypical antipsychotics to prevent metabolic syndrome.",
    "common_names": [
      "Glucophage",
      "Fortamet"
    ],
    "brain_effects": [
      "Minimal direct brain effects",
      "May improve cognitive function via glucose control",
      "AUTISM: No direct autism effects",
      "AUTISM: Blood sugar stability may improve mood",
      "BIPOLAR: No direct mood effects",
      "BIPOLAR: Atypical antipsychotics may require metformin"
    ],
    "heart_effects": [
      "Minimal direct effects"
    ],
    "liver_effects": [
      "Rare lactic acidosis",
      "Contraindicated in liver disease"
    ],
    "lung_effects": [
      "Minimal direct effects"
    ],
    "kidney_effects": [
      "Contraindicated in kidney disease",
      "Lactic acidosis risk"
    ],
    "digestive_effects": [
      "Diarrhea",
      "Nausea",
      "Stomach upset",
      "Metallic taste"
    ],
    "short_term_effects": [
      "Lowered blood sugar",
      "Diarrhea",
      "Nausea",
      "Stomach upset"
    ],
    "long_term_effects": [
      "Vitamin B12 deficiency",
      "Digestive issues",
      "Lactic acidosis (rare)",
      "AUTISM: Generally well-tolerated",
      "AUTISM: B12 monitoring recommended",
      "BIPOLAR: Safe for long-term use",
      "BIPOLAR: Often necessary due to antipsychotic weight gain"
    ],
    "addiction_potential": "low",
    "overdose_risk": "moderate",
    "withdrawal_symptoms": null,
    "medical_uses": [
      "Type 2 diabetes",
      "Prediabetes",
      "PCOS",
      "Metabolic syndrome prevention",
      "AUTISM: Safe for diabetes management",
      "AUTISM: May be needed for medication-induced weight gain",
      "BIPOLAR: Often prescribed with atypical antipsychotics",
      "BIPOLAR: Helps manage medication-induced metabolic issues"
    ],
    "common_dosage": "500-2000mg daily with meals",
    "interactions": [
      "Alcohol increases lactic acidosis risk",
      "Contrast dye interactions",
      "No major psychiatric medication interactions",
      "AUTISM: Safe with autism medications",
      "BIPOLAR: Safe and often necessary with antipsychotics"
    ],
    "icon_color": "#059669",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:11:26.335885"
  },
  {
    "id": "cf2811c8-9b12-4f5c-952a-877f01c79bdd",
    "name": "Methamphetamine",
    "drug_type": "recreational",
    "category": "stimulant",
    "description": "An extremely potent and addictive stimulant with severe health consequences including psychosis, organ damage, and death. AUTISM: ABSOLUTELY AVOID - causes catastrophic sensory overload and permanent brain damage. BIPOLAR: LIFE-THREATENING - causes severe prolonged mania and permanent psychosis.",
    "common_names": [
      "meth",
      "crystal",
      "ice",
      "speed",
      "crank"
    ],
    "brain_effects": [
      "Extreme euphoria",
      "Hyperfocus",
      "Psychosis",
      "Severe paranoia",
      "Aggression",
      "Neurotoxicity",
      "AUTISM: Catastrophic sensory overload",
      "AUTISM: Extreme aggression and self-injury risk",
      "AUTISM: Permanent brain damage more likely",
      "BIPOLAR: CATASTROPHIC - severe prolonged mania",
      "BIPOLAR: Psychotic breaks common",
      "BIPOLAR: Permanent mood dysregulation"
    ],
    "heart_effects": [
      "Rapid heart rate",
      "Irregular heartbeat",
      "High blood pressure",
      "Heart failure"
    ],
    "liver_effects": [
      "Severe liver damage",
      "Hepatitis"
    ],
    "lung_effects": [
      "Respiratory damage",
      "Pulmonary hypertension"
    ],
    "kidney_effects": [
      "Kidney failure",
      "Rhabdomyolysis"
    ],
    "digestive_effects": [
      "Severe appetite suppression",
      "Malnutrition"
    ],
    "short_term_effects": [
      "Extreme euphoria",
      "Increased energy",
      "Decreased appetite",
      "Hyperthermia",
      "Rapid breathing",
      "Irregular heartbeat"
    ],
    "long_term_effects": [
      "Severe dental damage",
      "Malnutrition",
      "Psychosis",
      "Heart failure",
      "Brain damage",
      "Severe addiction",
      "AUTISM: Irreversible cognitive decline",
      "AUTISM: Complete social withdrawal",
      "BIPOLAR: Permanent psychosis risk",
      "BIPOLAR: Total treatment resistance",
      "BIPOLAR: Severe cognitive impairment"
    ],
    "addiction_potential": "very high",
    "overdose_risk": "severe",
    "withdrawal_symptoms": [
      "Severe depression",
      "Psychosis",
      "Extreme fatigue",
      "Intense cravings",
      "Suicidal thoughts"
    ],
    "medical_uses": [
      "ADHD (rare, under strict supervision)",
      "AUTISM: NEVER RECOMMENDED - Catastrophic outcomes",
      "BIPOLAR: ABSOLUTELY CONTRAINDICATED - Life-threatening"
    ],
    "common_dosage": "5-25mg (medical)",
    "interactions": [
      "Lethal with MAO inhibitors",
      "Dangerous cardiovascular effects with stimulants",
      "Serotonin syndrome risk",
      "AUTISM: Potentially fatal with any psychiatric medication",
      "BIPOLAR: LETHAL with lithium or other mood stabilizers",
      "BIPOLAR: Heart failure risk with antipsychotics"
    ],
    "icon_color": "#DC2626",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:06:54.396797"
  },
  {
    "id": "8e081336-025f-4186-aa31-d8430110b40b",
    "name": "Oxycodone",
    "drug_type": "prescription",
    "category": "prescription_opioid",
    "description": "A prescription opioid pain medication with high addiction potential. Should only be used short-term for severe pain. AUTISM: Very high addiction risk - use only when absolutely necessary and monitor closely. BIPOLAR: Extremely dangerous - high addiction risk during depressive phases, worsens depression long-term.",
    "common_names": [
      "OxyContin",
      "Percocet",
      "Roxicodone"
    ],
    "brain_effects": [
      "Euphoria",
      "Pain relief",
      "Sedation",
      "Respiratory depression",
      "Confusion",
      "AUTISM: HIGH ADDICTION RISK due to anxiety relief",
      "AUTISM: May be used for escape from sensory overload",
      "AUTISM: Impairs already-challenged executive function",
      "BIPOLAR: HIGH RISK - used to self-medicate depression",
      "BIPOLAR: Rapid addiction during depressive phases",
      "BIPOLAR: Severe mood destabilization"
    ],
    "heart_effects": [
      "Slowed heart rate",
      "Low blood pressure"
    ],
    "liver_effects": [
      "Minimal direct effects"
    ],
    "lung_effects": [
      "Respiratory depression",
      "Stopped breathing"
    ],
    "kidney_effects": [
      "Minimal direct effects"
    ],
    "digestive_effects": [
      "Severe constipation",
      "Nausea",
      "Vomiting"
    ],
    "short_term_effects": [
      "Pain relief",
      "Euphoria",
      "Drowsiness",
      "Constipation",
      "Nausea",
      "Slowed breathing"
    ],
    "long_term_effects": [
      "Severe addiction",
      "Tolerance",
      "Overdose risk",
      "Constipation",
      "Hormonal changes",
      "AUTISM: Very high addiction risk",
      "AUTISM: Functional impairment",
      "AUTISM: Social withdrawal worsens",
      "BIPOLAR: Severe mood destabilization",
      "BIPOLAR: Depression worsens",
      "BIPOLAR: Very high overdose risk"
    ],
    "addiction_potential": "very high",
    "overdose_risk": "severe",
    "withdrawal_symptoms": [
      "Severe muscle aches",
      "Insomnia",
      "Diarrhea",
      "Vomiting",
      "Cold flashes",
      "Intense cravings"
    ],
    "medical_uses": [
      "Moderate to severe pain",
      "Post-surgical pain",
      "AUTISM: Use only when absolutely necessary",
      "AUTISM: Very short-term use only - high addiction risk",
      "AUTISM: Monitor extremely closely",
      "BIPOLAR: Use with extreme caution",
      "BIPOLAR: High risk of addiction during depression",
      "BIPOLAR: Shortest duration possible"
    ],
    "common_dosage": "5-80mg every 12 hours (varies)",
    "interactions": [
      "LETHAL with alcohol",
      "LETHAL with benzodiazepines",
      "Dangerous with other sedatives",
      "AUTISM: Dangerous with any psychiatric medication",
      "BIPOLAR: DANGEROUS with all psychiatric medications",
      "BIPOLAR: Respiratory depression risk with antipsychotics"
    ],
    "icon_color": "#B91C1C",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:11:36.040128"
  },
  {
    "id": "b47d3c5d-6143-4a8f-bf39-a21af2d3bd57",
    "name": "Prednisone",
    "drug_type": "prescription",
    "category": "prescription_steroid",
    "description": "A powerful corticosteroid used for inflammation and autoimmune conditions. Has significant effects on mood and behavior. AUTISM: Use when necessary but watch for increased irritability and anxiety. BIPOLAR: Significant risk of triggering mania - coordinate with psychiatrist.",
    "common_names": [
      "Deltasone",
      "Predone"
    ],
    "brain_effects": [
      "Mood changes",
      "Irritability",
      "Euphoria (some people)",
      "Anxiety",
      "Insomnia",
      "AUTISM: May worsen irritability and meltdowns",
      "AUTISM: Can increase anxiety significantly",
      "AUTISM: Sleep disruption common",
      "BIPOLAR: Can trigger mania or hypomania",
      "BIPOLAR: Worsens mood instability",
      "BIPOLAR: May cause psychotic symptoms"
    ],
    "heart_effects": [
      "High blood pressure",
      "Fluid retention",
      "Increased heart disease risk"
    ],
    "liver_effects": [
      "Liver enzyme elevation"
    ],
    "lung_effects": [
      "Minimal direct effects"
    ],
    "kidney_effects": [
      "Minimal direct effects"
    ],
    "digestive_effects": [
      "Increased appetite",
      "Stomach irritation",
      "Ulcers",
      "Weight gain"
    ],
    "short_term_effects": [
      "Inflammation reduction",
      "Immune suppression",
      "Increased energy",
      "Mood elevation",
      "Insomnia"
    ],
    "long_term_effects": [
      "Weight gain",
      "Diabetes risk",
      "Osteoporosis",
      "Immune suppression",
      "Adrenal suppression",
      "AUTISM: Behavioral changes may persist",
      "AUTISM: Weight and mood monitoring needed",
      "BIPOLAR: Mood destabilization risk",
      "BIPOLAR: May require medication adjustments",
      "BIPOLAR: Taper carefully to avoid mood crash"
    ],
    "addiction_potential": "moderate",
    "overdose_risk": "low",
    "withdrawal_symptoms": [
      "Adrenal insufficiency",
      "Fatigue",
      "Joint pain",
      "Muscle weakness",
      "Mood changes"
    ],
    "medical_uses": [
      "Inflammation",
      "Autoimmune conditions",
      "Severe allergic reactions",
      "Asthma",
      "AUTISM: Use when medically necessary",
      "AUTISM: Watch for behavioral changes",
      "AUTISM: Shortest duration possible",
      "BIPOLAR: Use with caution - mood monitoring essential",
      "BIPOLAR: May trigger manic episodes",
      "BIPOLAR: Coordinate with psychiatrist"
    ],
    "common_dosage": "5-60mg daily (varies widely)",
    "interactions": [
      "Immune system effects",
      "Blood sugar changes",
      "Infection risk",
      "AUTISM: Monitor mood and behavior closely",
      "AUTISM: May need behavioral support during use",
      "BIPOLAR: May trigger mania even on mood stabilizers",
      "BIPOLAR: Close psychiatric monitoring required"
    ],
    "icon_color": "#F59E0B",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:11:44.62363"
  },
  {
    "id": "2fe298d1-110a-4b0b-a0e6-98f9a5382bf2",
    "name": "Quetiapine (Seroquel)",
    "drug_type": "prescription",
    "category": "atypical_antipsychotic",
    "description": "An atypical antipsychotic used for bipolar disorder and schizophrenia. Also prescribed for severe insomnia. AUTISM: Used off-label for severe irritability - effective but sedation can impair functioning. BIPOLAR: Highly effective FDA-approved treatment for mania and maintenance.",
    "common_names": [
      "Seroquel",
      "Seroquel XR",
      "Quetiapine Fumarate"
    ],
    "brain_effects": [
      "Sedation",
      "Mood stabilization",
      "Reduced psychotic symptoms",
      "Reduced anxiety",
      "Cognitive slowing",
      "AUTISM: Sometimes prescribed for severe irritability",
      "AUTISM: Can reduce aggression and self-injury",
      "AUTISM: Heavy sedation may impair functioning",
      "BIPOLAR: EXCELLENT for acute mania",
      "BIPOLAR: Good for maintenance therapy",
      "BIPOLAR: Helps with sleep in manic phases"
    ],
    "heart_effects": [
      "May cause orthostatic hypotension (sudden drop in blood pressure when standing)",
      "Can increase heart rate",
      "Rare risk of QTc prolongation on ECG",
      "Monitor blood pressure, especially when starting",
      "Risk of syncope (fainting) in elderly"
    ],
    "liver_effects": [
      "Generally minimal liver effects but can cause elevated liver enzymes in some patients",
      "Monitor liver function if history of liver disease",
      "Rare cases of hepatotoxicity",
      "Usually safe hepatic profile"
    ],
    "lung_effects": [
      "No significant direct effects on lung function",
      "Safe for patients with respiratory conditions",
      "Does not cause respiratory depression except in overdose"
    ],
    "kidney_effects": [
      "Renally eliminated",
      "Generally safe for kidney function",
      "Dose adjustment may be needed in severe renal impairment",
      "No significant nephrotoxicity reported"
    ],
    "digestive_effects": [
      "Common side effects include dry mouth and constipation",
      "May cause nausea initially",
      "Can increase appetite leading to weight gain",
      "Minimal effects on digestive motility"
    ],
    "short_term_effects": [
      "Sedation and drowsiness (very common)",
      "Dizziness and orthostatic hypotension",
      "Dry mouth",
      "Increased appetite",
      "Weight gain",
      "Constipation",
      "Blurred vision"
    ],
    "long_term_effects": [
      "Weight gain (significant)",
      "Diabetes risk",
      "Metabolic syndrome",
      "Tardive dyskinesia (rare)",
      "Sedation",
      "AUTISM: Weight and metabolic monitoring essential",
      "AUTISM: May impair cognitive development if over-sedating",
      "AUTISM: Benefits may outweigh risks for severe cases",
      "BIPOLAR: Effective long-term maintenance",
      "BIPOLAR: Requires regular metabolic monitoring",
      "BIPOLAR: Weight gain is major side effect"
    ],
    "addiction_potential": "Low - not physically addictive but can cause psychological dependence for sleep",
    "overdose_risk": "Moderate - generally safe in overdose but can cause severe sedation and cardiovascular effects",
    "withdrawal_symptoms": [
      "Insomnia and rebound anxiety",
      "Nausea",
      "Vomiting",
      "Dizziness",
      "Irritability",
      "Headache",
      "Must taper gradually to avoid withdrawal symptoms"
    ],
    "medical_uses": [
      "Bipolar disorder",
      "Schizophrenia",
      "Severe insomnia",
      "AUTISM: Off-label for severe irritability and aggression",
      "AUTISM: Use with caution - sedation may impair learning",
      "AUTISM: Reserve for severe behavioral issues",
      "BIPOLAR: FDA-approved for mania and maintenance",
      "BIPOLAR: Effective for rapid cycling",
      "BIPOLAR: Helps with mixed episodes"
    ],
    "common_dosage": "For bipolar depression: Start 50 mg at bedtime, increase to 300 mg by day 4. Therapeutic range: 300-600 mg/day. XR formulation: 300 mg once daily, can increase to 600 mg. Take at bedtime due to sedation. Lower doses for elderly or hepatic impairment.",
    "interactions": [
      "Dangerous with alcohol - severe sedation",
      "Risk with other sedatives",
      "Blood pressure changes",
      "AUTISM: Monitor with other psychiatric medications",
      "AUTISM: Avoid with other sedating medications",
      "BIPOLAR: Safe to combine with mood stabilizers",
      "BIPOLAR: Dangerous with alcohol or recreational drugs"
    ],
    "icon_color": "hsl(260, 60%, 50%)",
    "created_at": "2025-10-13T02:03:08.495606",
    "updated_at": "2025-10-20T05:09:30.042207"
  },
  {
    "id": "bda5f2f7-7229-46c7-b0bb-5814c8b00a4a",
    "name": "Risperidone (Risperdal)",
    "drug_type": "prescription",
    "category": "autism_treatment",
    "description": "An atypical antipsychotic used for schizophrenia and severe behavioral issues. AUTISM: FDA-approved for irritability - very effective for severe aggression but weight gain is significant concern. BIPOLAR: Effective for acute mania and psychotic features but weight gain often limits use.",
    "common_names": [
      "Risperdal",
      "Risperdal Consta",
      "Risperidone"
    ],
    "brain_effects": [
      "Reduced psychotic symptoms",
      "Mood stabilization",
      "Reduced aggression",
      "Sedation",
      "Cognitive effects",
      "AUTISM: FDA-APPROVED for irritability in autism",
      "AUTISM: Highly effective for aggression and tantrums",
      "AUTISM: Can reduce self-injurious behavior",
      "BIPOLAR: Effective for acute mania",
      "BIPOLAR: Good for psychotic symptoms",
      "BIPOLAR: Helps control severe agitation"
    ],
    "heart_effects": [
      "Generally safe for cardiovascular system",
      "May cause orthostatic hypotension (drop in blood pressure when standing)",
      "Can cause mild increase in heart rate",
      "Monitor blood pressure in elderly patients",
      "Low risk of QTc prolongation compared to older antipsychotics"
    ],
    "liver_effects": [
      "Minimal direct liver effects",
      "Rare cases of elevated liver enzymes",
      "Generally safe hepatic profile",
      "No routine liver monitoring required in most cases"
    ],
    "lung_effects": [
      "No significant respiratory effects",
      "Safe for patients with asthma or other lung conditions",
      "Does not cause respiratory depression"
    ],
    "kidney_effects": [
      "Renally eliminated - generally safe",
      "No significant kidney toxicity",
      "Dose adjustment may be needed in severe renal impairment"
    ],
    "digestive_effects": [
      "Common side effects include increased appetite",
      "May cause constipation",
      "Can cause nausea (usually mild)",
      "Weight gain is common"
    ],
    "short_term_effects": [
      "Sedation and drowsiness",
      "Increased appetite and weight gain",
      "Drooling (particularly in children)",
      "Headache",
      "Fatigue",
      "Tremor or stiffness (extrapyramidal symptoms in up to 27.5%)",
      "Dizziness"
    ],
    "long_term_effects": [
      "Significant weight gain",
      "Metabolic syndrome",
      "Diabetes risk",
      "Prolactin elevation",
      "Tardive dyskinesia risk",
      "AUTISM: Weight gain is major concern",
      "AUTISM: Regular metabolic monitoring required",
      "AUTISM: Benefits often outweigh risks for severe cases",
      "BIPOLAR: Effective but weight gain problematic",
      "BIPOLAR: Requires careful metabolic monitoring",
      "BIPOLAR: May switch to other agents due to weight issues"
    ],
    "addiction_potential": "Low - not physically addictive",
    "overdose_risk": "Low to moderate - generally safe in overdose but can cause severe sedation",
    "withdrawal_symptoms": [
      "Insomnia",
      "Nausea",
      "Agitation",
      "Anxiety",
      "Return of irritability symptoms",
      "Movement disorders may worsen",
      "Must taper gradually under medical supervision"
    ],
    "medical_uses": [
      "Schizophrenia",
      "Bipolar disorder",
      "Severe behavioral issues",
      "AUTISM: FDA-approved for irritability in children/adolescents",
      "AUTISM: Very effective for severe aggression",
      "AUTISM: Reduces repetitive behaviors in some cases",
      "BIPOLAR: Used for acute mania",
      "BIPOLAR: Effective for psychotic features",
      "BIPOLAR: Sometimes used for maintenance"
    ],
    "common_dosage": "For autism (ages 5-16): Start 0.25-0.5 mg/day. Titrate slowly based on weight. Weight <20 kg: max 1 mg/day. Weight >20 kg: typical range 0.5-3 mg/day. Clinical trials used 5-7.5 mg/day for some patients. Given once daily or divided twice daily. Take with or without food.",
    "interactions": [
      "Dangerous with alcohol",
      "Risk with other sedatives",
      "Blood pressure effects",
      "AUTISM: Monitor with all other medications",
      "AUTISM: Avoid combining with other sedating drugs",
      "BIPOLAR: Safe with mood stabilizers",
      "BIPOLAR: Never combine with recreational drugs"
    ],
    "icon_color": "hsl(240, 65%, 55%)",
    "created_at": "2025-10-13T02:04:02.641904",
    "updated_at": "2025-10-20T05:09:45.686319"
  },
  {
    "id": "af6b453e-c020-43a5-adc1-d5b05ce4435a",
    "name": "SARMs (Selective Androgen Receptor Modulators)",
    "drug_type": "recreational",
    "category": "performance_enhancing",
    "description": "Newer synthetic compounds that selectively target androgen receptors for muscle growth with supposedly fewer side effects than steroids. Long-term safety unknown. AUTISM: Not recommended - worsens emotional regulation. BIPOLAR: Moderate risk - can trigger mood episodes.",
    "common_names": [
      "Ostarine",
      "Ligandrol",
      "RAD140",
      "Testolone",
      "Andarine",
      "S-4",
      "MK-2866",
      "LGD-4033"
    ],
    "brain_effects": [
      "Aggression (milder than AAS)",
      "Mood changes",
      "Irritability",
      "Anxiety",
      "AUTISM: May worsen emotional regulation",
      "AUTISM: Increased irritability and meltdowns",
      "AUTISM: Obsessive behaviors may intensify",
      "BIPOLAR: Can trigger hypomanic episodes",
      "BIPOLAR: Mood instability and irritability",
      "BIPOLAR: Lower risk than steroids but still concerning"
    ],
    "heart_effects": [
      "Increased heart attack risk (FDA warning)",
      "Stroke risk (FDA warning)",
      "Cardiotoxicity (case reports)",
      "Unknown long-term cardiovascular effects"
    ],
    "liver_effects": [
      "Drug-induced liver injury (DILI) - most common adverse effect",
      "Elevated liver enzymes (AST/ALT)",
      "Hepatotoxicity appears dose-dependent",
      "15+ case reports of severe liver injury",
      "Liver damage can be severe and require hospitalization"
    ],
    "lung_effects": null,
    "kidney_effects": [
      "Nephrotoxicity (case reports)",
      "Unknown long-term kidney effects"
    ],
    "digestive_effects": null,
    "short_term_effects": [
      "Increased muscle mass",
      "Enhanced strength",
      "Improved physical performance",
      "Faster recovery",
      "Mild to moderate adverse effects common"
    ],
    "long_term_effects": [
      "Liver toxicity",
      "Testosterone suppression",
      "Heart problems",
      "Vision problems",
      "Long-term effects not fully known",
      "AUTISM: Worsening behavioral regulation",
      "AUTISM: Increased aggression over time",
      "BIPOLAR: Sustained mood instability",
      "BIPOLAR: Possible rapid cycling induction"
    ],
    "addiction_potential": "moderate",
    "overdose_risk": "moderate",
    "withdrawal_symptoms": [
      "Testosterone suppression effects",
      "Hormonal imbalance symptoms",
      "Fatigue",
      "Mood changes",
      "Recovery time variable and unknown"
    ],
    "medical_uses": [
      "Muscle wasting (experimental)",
      "Osteoporosis (research)",
      "AUTISM: NOT RECOMMENDED - Mood and behavior risks",
      "BIPOLAR: Use with extreme caution - mood destabilization risk"
    ],
    "common_dosage": "NO established safe dosage - all products are illegal and unapproved. Black market products contain unknown doses and contaminants",
    "interactions": [
      "Dangerous with other hormonal drugs",
      "Liver stress with medications",
      "Unknown interactions (newer drug class)",
      "AUTISM: Unknown interactions with psychiatric meds",
      "BIPOLAR: Potentially dangerous with mood stabilizers",
      "BIPOLAR: May interfere with psychiatric treatment"
    ],
    "icon_color": "#9B59B6",
    "created_at": "2025-10-13T00:16:09.211191",
    "updated_at": "2025-10-20T05:08:45.205831"
  },
  {
    "id": "a9276ab0-b186-4aa0-a8a7-b24b80e3653c",
    "name": "Sertraline (Zoloft)",
    "drug_type": "prescription",
    "category": "prescription_antidepressant",
    "description": "An SSRI antidepressant that increases serotonin levels to treat depression, anxiety, and OCD. AUTISM: Commonly prescribed and often helpful for anxiety and repetitive behaviors. BIPOLAR: Can be beneficial for depression when combined with mood stabilizer, but dangerous if used alone (triggers mania).",
    "common_names": [
      "Zoloft"
    ],
    "brain_effects": [
      "Serotonin level increase",
      "Mood stabilization",
      "Reduced anxiety",
      "Emotional regulation",
      "Reduced obsessive thoughts",
      "AUTISM: COMMONLY PRESCRIBED - helps with anxiety and repetitive behaviors",
      "AUTISM: May improve emotional regulation",
      "AUTISM: Can reduce meltdowns in some individuals",
      "BIPOLAR: CAUTION - can trigger mania if used alone",
      "BIPOLAR: Must be paired with mood stabilizer",
      "BIPOLAR: Helps with bipolar depression when properly managed"
    ],
    "heart_effects": [
      "Minimal direct effects",
      "Rare QT prolongation"
    ],
    "liver_effects": [
      "Minimal direct effects"
    ],
    "lung_effects": [
      "Minimal direct effects"
    ],
    "kidney_effects": [
      "Minimal direct effects"
    ],
    "digestive_effects": [
      "Nausea",
      "Diarrhea",
      "Dry mouth",
      "Loss of appetite"
    ],
    "short_term_effects": [
      "Nausea",
      "Drowsiness",
      "Insomnia",
      "Sexual dysfunction",
      "Headache"
    ],
    "long_term_effects": [
      "Sexual dysfunction",
      "Weight changes",
      "Sleep changes",
      "Emotional blunting (some cases)",
      "AUTISM: Generally well-tolerated long-term",
      "AUTISM: May need dosage adjustments over time",
      "AUTISM: Benefits often outweigh side effects",
      "BIPOLAR: Long-term use requires monitoring",
      "BIPOLAR: Risk of switching to mania if mood stabilizer discontinued"
    ],
    "addiction_potential": "low",
    "overdose_risk": "low",
    "withdrawal_symptoms": [
      "Anxiety",
      "Insomnia",
      "Nausea",
      "Headache",
      "Dizziness",
      "Irritability"
    ],
    "medical_uses": [
      "Depression",
      "Anxiety disorders",
      "OCD",
      "PTSD",
      "AUTISM: FDA-approved for anxiety and OCD in autism",
      "AUTISM: Helps reduce repetitive behaviors",
      "AUTISM: Improves emotional regulation",
      "BIPOLAR: Used for bipolar depression WITH mood stabilizer",
      "BIPOLAR: NEVER use alone - requires combination therapy"
    ],
    "common_dosage": "50-200mg daily",
    "interactions": [
      "Serotonin syndrome with MAOIs",
      "Dangerous with other SSRIs",
      "Risk with tramadol and certain pain meds",
      "AUTISM: Generally safe with other autism medications",
      "AUTISM: Monitor when combined with ADHD stimulants",
      "BIPOLAR: Must combine with lithium or other mood stabilizers",
      "BIPOLAR: Never combine with recreational drugs"
    ],
    "icon_color": "#8B5CF6",
    "created_at": "2025-10-12T04:42:26.934196",
    "updated_at": "2025-10-20T05:09:20.442967"
  },
  {
    "id": "9d820d7a-689c-4e5f-91ce-c443e04c79bf",
    "name": "THC (Tetrahydrocannabinol)",
    "drug_type": "recreational",
    "category": "hallucinogen",
    "description": "The primary psychoactive compound in cannabis that produces the \"high.\" Major 2025 study of 1,000+ young adults found 63-68% of heavy THC users showed reduced brain activity during working memory tasks. THC binds directly to CB1 receptors in the brain, causing significant cognitive impairment, especially with chronic use.",
    "common_names": [
      "delta-9-THC",
      "tetrahydrocannabinol",
      "psychoactive cannabis compound"
    ],
    "brain_effects": [
      "WORKING MEMORY MOST AFFECTED: Impairs ability to hold and use information for tasks",
      "Reduced brain activity in dorsolateral prefrontal cortex (decision-making, planning)",
      "Reduced activity in dorsomedial prefrontal cortex (cognitive control)",
      "Reduced anterior insula activity (attention, emotional processing)",
      "Hippocampus disruption causes SHORT-TERM MEMORY DEFICITS",
      "Impaired executive function: planning, reasoning, problem-solving",
      "Impaired attention and concentration (dose-dependent)",
      "Verbal learning impairments: encoding, recall, recognition",
      "Slower reaction times and impaired decision-making",
      "Dopamine pathway disruption affects reward/motivation",
      "ADOLESCENT USE (under age 25): Lasting structural/functional brain changes",
      "Earlier age of onset = worse long-term outcomes",
      "Synaptic pruning abnormalities during development",
      "Epigenetic modifications with long-term consequences"
    ],
    "heart_effects": [
      "Increased heart rate (dose-dependent)",
      "Blood pressure fluctuations",
      "Increased stroke risk with heavy chronic use",
      "Cardiovascular stress in susceptible individuals"
    ],
    "liver_effects": [
      "Affects drug metabolism (CYP450 enzyme system)",
      "May alter medication clearance rates",
      "Generally less toxic to liver than alcohol"
    ],
    "lung_effects": [
      "Chronic bronchitis if smoked",
      "Lung irritation and inflammation",
      "Reduced lung function with long-term smoking",
      "NOT applicable to edibles/vaporizers"
    ],
    "kidney_effects": [
      "Minimal direct effects on kidney function"
    ],
    "digestive_effects": [
      "Increased appetite (\"munchies\" effect)",
      "Dry mouth (cottonmouth)",
      "May provide nausea relief",
      "Altered taste perception"
    ],
    "short_term_effects": [
      "Euphoria and altered mood",
      "Impaired short-term memory (immediate effect)",
      "Impaired working memory during intoxication",
      "Slowed psychomotor speed",
      "Difficulty concentrating on tasks",
      "Altered time perception",
      "Red/bloodshot eyes",
      "Increased heart rate",
      "Impaired coordination and motor skills",
      "In some: anxiety or paranoia (dose-dependent)",
      "Enhanced sensory perception",
      "Reduced inhibition"
    ],
    "long_term_effects": [
      "PERSISTENT WORKING MEMORY DEFICITS even with abstinence",
      "Chronic attention and concentration problems",
      "Reduced psychomotor speed",
      "Persistent executive function deficits (planning, problem-solving)",
      "Motivation reduction (amotivational syndrome)",
      "Mental health issues in predisposed individuals",
      "Increased risk of psychosis with heavy use",
      "Cannabis Use Disorder (CUD) in 9% of users, 17% of adolescent users",
      "Respiratory issues if smoked chronically",
      "ADOLESCENT USERS: Lasting prefrontal cortex dysfunction",
      "Some cognitive recovery possible with abstinence (brain plasticity)",
      "Verbal memory may improve within 1 week of stopping",
      "Attention/working memory may improve after 28-35 days abstinence"
    ],
    "addiction_potential": "moderate",
    "overdose_risk": "low",
    "withdrawal_symptoms": [
      "Irritability",
      "Sleep disturbances and insomnia",
      "Decreased appetite",
      "Anxiety and restlessness",
      "Mood changes and depression",
      "Difficulty concentrating (withdrawal paradox)",
      "Physical symptoms: headaches, sweating",
      "Cravings",
      "Vivid dreams (REM rebound)"
    ],
    "medical_uses": [
      "Pain management (chronic pain, neuropathic pain)",
      "Nausea and vomiting control (chemotherapy)",
      "Appetite stimulation (cancer, AIDS wasting)",
      "Seizure control (certain epilepsy types)",
      "Muscle spasticity (Multiple Sclerosis)",
      "Medical marijuana programs in many jurisdictions",
      "Sativex (1:1 THC:CBD): Mixed results on cognition in studies"
    ],
    "common_dosage": "Highly variable: 5-30mg THC typical dose (edibles), smoking provides faster effects but harder to dose",
    "interactions": [
      "DANGEROUS with sedatives/benzodiazepines: Potentiation of CNS depression",
      "Blood thinner interactions (warfarin): Increased bleeding risk",
      "Cytochrome P450 interactions: Affects many medication metabolisms",
      "May reduce effectiveness of immunosuppressants",
      "AUTISM: May interact with SSRIs and anti-anxiety medications",
      "BIPOLAR: DANGEROUS with lithium - risk of delirium and neurotoxicity",
      "BIPOLAR: Reduces mood stabilizer effectiveness",
      "BIPOLAR: High risk of triggering mania or psychosis",
      "Alcohol: Additive impairment, increased risk",
      "Antipsychotics: May amplify side effects"
    ],
    "icon_color": "#F59E0B",
    "created_at": "2025-10-26T01:01:19.892384",
    "updated_at": "2025-10-26T01:01:19.892384"
  },
  {
    "id": "8918af52-a70e-4368-a581-a337a1b4dd07",
    "name": "Testosterone Replacement Therapy (TRT)",
    "drug_type": "prescription",
    "category": "hormone_therapy",
    "description": "Hormone replacement therapy for men with clinically low testosterone levels. Improves energy, mood, and quality of life when used appropriately. AUTISM: May help if testosterone is low - improves mood and energy but monitor aggression. BIPOLAR: Moderate risk - can trigger hypomania, requires psychiatric coordination.",
    "common_names": [
      "AndroGel",
      "Testim",
      "Axiron",
      "Depo-Testosterone",
      "Aveed",
      "Delatestryl",
      "Androderm",
      "Testopel"
    ],
    "brain_effects": [
      "Improved mood",
      "Increased confidence",
      "Better focus",
      "Reduced anxiety",
      "Improved sleep (if deficient)",
      "AUTISM: May help with low energy and motivation",
      "AUTISM: Can improve mood if testosterone is low",
      "AUTISM: May increase aggression if levels get too high",
      "BIPOLAR: MODERATE RISK - can trigger hypomania",
      "BIPOLAR: Improved mood may destabilize",
      "BIPOLAR: Requires close monitoring"
    ],
    "heart_effects": [
      "FDA warnings about potential increased risk of heart attack",
      "Potential stroke risk",
      "Cardiovascular death risk (evidence conflicting across studies)",
      "Increased hematocrit/red blood cells",
      "Potential for blood clots"
    ],
    "liver_effects": [
      "Liver toxicity (rare with modern formulations)",
      "Oral forms more hepatotoxic than transdermal/injectable",
      "Generally safer than anabolic steroid abuse"
    ],
    "lung_effects": null,
    "kidney_effects": null,
    "digestive_effects": null,
    "short_term_effects": [
      "Increased libido and improved sexual function",
      "Increased muscle mass and strength",
      "Improved bone density",
      "Increased red blood cell production",
      "Enhanced energy levels",
      "Better recovery from exercise",
      "Acne and oily skin",
      "Fluid retention and edema"
    ],
    "long_term_effects": [
      "Cardiovascular risks",
      "Prostate changes",
      "Fertility impacts",
      "Sleep apnea",
      "Requires monitoring",
      "AUTISM: Generally safe if monitored",
      "AUTISM: Watch for increased aggression",
      "AUTISM: May improve quality of life if deficient",
      "BIPOLAR: Mood monitoring essential",
      "BIPOLAR: May require medication adjustments",
      "BIPOLAR: Can improve depression but risk hypomania"
    ],
    "addiction_potential": "low",
    "overdose_risk": "low",
    "withdrawal_symptoms": [
      "Return of hypogonadism symptoms",
      "Fatigue",
      "Decreased libido",
      "Depression",
      "Loss of muscle mass",
      "Body may take months to resume natural testosterone production"
    ],
    "medical_uses": [
      "Hypogonadism",
      "Low testosterone",
      "Aging-related decline",
      "AUTISM: May help if testosterone is genuinely low",
      "AUTISM: Monitor mood and aggression carefully",
      "AUTISM: Not for \"performance enhancement\"",
      "BIPOLAR: Use only for true deficiency",
      "BIPOLAR: Risk of triggering hypomanic episodes",
      "BIPOLAR: Coordinate with psychiatrist"
    ],
    "common_dosage": "Target range: 400-700 ng/dL serum testosterone. Forms: Daily topical gels (1-2%), weekly/biweekly injections, 3-4 month pellets, twice-daily buccal tablets, 3x daily nasal gel. Requires two morning blood tests showing low testosterone before starting",
    "interactions": [
      "Blood thinner interactions",
      "Diabetes medication adjustments",
      "Blood pressure changes",
      "AUTISM: Monitor with all psychiatric medications",
      "AUTISM: May affect ADHD medication needs",
      "BIPOLAR: May reduce need for antidepressants",
      "BIPOLAR: Can interfere with mood stabilization"
    ],
    "icon_color": "#3498DB",
    "created_at": "2025-10-13T00:16:09.211191",
    "updated_at": "2025-10-20T05:11:54.951899"
  }
];

  for (const drug of drugs) {
    await db.insert(drugLibrary).values({
      id: drug.id,
      name: drug.name,
      drugType: drug.drug_type,
      category: drug.category,
      description: drug.description,
      commonNames: drug.common_names,
      brainEffects: drug.brain_effects,
      heartEffects: drug.heart_effects,
      liverEffects: drug.liver_effects,
      lungEffects: drug.lung_effects,
      kidneyEffects: drug.kidney_effects,
      digestiveEffects: drug.digestive_effects,
      shortTermEffects: drug.short_term_effects,
      longTermEffects: drug.long_term_effects,
      addictionPotential: drug.addiction_potential,
      overdoseRisk: drug.overdose_risk,
      withdrawalSymptoms: drug.withdrawal_symptoms,
      medicalUses: drug.medical_uses,
      commonDosage: drug.common_dosage,
      interactions: drug.interactions,
      iconColor: drug.icon_color,
    });
  }

  // Seed Skin Conditions
  const conditions = [
  {
    "id": "3a80af1d-8be1-4450-b5a4-e33b01198c0b",
    "name": "Atopic Dermatitis (Eczema)",
    "category": "inflammatory",
    "description": "A chronic inflammatory skin condition that causes dry, itchy, and inflamed skin. Most common in children but can persist into adulthood.",
    "common_names": [
      "Eczema",
      "Atopic Eczema"
    ],
    "severity_levels": [
      "Mild",
      "Moderate",
      "Severe"
    ],
    "severity_indicators": [
      "Mild: Occasional itching, small dry patches",
      "Moderate: Frequent itching, larger affected areas, some sleep disruption",
      "Severe: Constant itching, widespread inflammation, severe sleep disruption, secondary infection"
    ],
    "symptoms": [
      "Intense itching",
      "Red to brownish-gray patches",
      "Small raised bumps",
      "Thickened, cracked, scaly skin",
      "Raw, sensitive skin from scratching",
      "Oozing or crusting"
    ],
    "affected_areas": [
      "Face",
      "Hands",
      "Feet",
      "Inner elbows",
      "Behind knees",
      "Scalp",
      "Neck"
    ],
    "triggers": [
      "Dry skin",
      "Irritants (soaps, detergents, fragrances)",
      "Stress",
      "Sweating",
      "Food allergens",
      "Dust mites",
      "Pet dander",
      "Temperature changes"
    ],
    "topical_treatments": [
      "Moisturizers (thick creams and ointments)",
      "Topical corticosteroids",
      "Calcineurin inhibitors (Tacrolimus, Pimecrolimus)",
      "PDE4 inhibitors (Crisaborole)",
      "Coal tar"
    ],
    "oral_medications": [
      "Antihistamines (for itching)",
      "Antibiotics (if infected)",
      "Oral corticosteroids (short-term for severe flares)",
      "Immunosuppressants (Cyclosporine, Methotrexate)"
    ],
    "biologic_treatments": [
      "Dupilumab (Dupixent) - blocks IL-4 and IL-13",
      "Tralokinumab (Adbry)",
      "JAK inhibitors (Upadacitinib, Abrocitinib)"
    ],
    "procedural_treatments": [
      "Phototherapy (UV light treatment)",
      "Wet wrap therapy"
    ],
    "permanent_solutions": [
      "No permanent cure, but can be managed to near-complete clearance",
      "Many children outgrow it by adulthood",
      "Combination of biologics and lifestyle changes can provide long-term control"
    ],
    "severity_control_meds": [
      "Dupilumab (Dupixent) - significantly reduces flares",
      "JAK inhibitors - rapid itch relief and inflammation control",
      "Regular moisturization - prevents flares",
      "Topical steroids - controls acute flares"
    ],
    "lifestyle_modifications": [
      "Daily moisturizing routine",
      "Identify and avoid triggers",
      "Keep nails short to minimize scratch damage",
      "Wear soft, breathable fabrics (cotton)",
      "Use fragrance-free products",
      "Manage stress",
      "Maintain cool environment"
    ],
    "dietary_recommendations": [
      "Avoid trigger foods (dairy, eggs, nuts, wheat if allergic)",
      "Consider probiotics",
      "Omega-3 fatty acids",
      "Vitamin D supplementation",
      "Anti-inflammatory foods"
    ],
    "skin_care_routine": [
      "Lukewarm baths with gentle cleansers",
      "Apply moisturizer within 3 minutes of bathing",
      "Use fragrance-free products",
      "Pat skin dry, don't rub",
      "Apply prescribed medications as directed"
    ],
    "prevention_strategies": [
      "Early and aggressive moisturization",
      "Avoid known triggers",
      "Address allergies",
      "Keep home environment optimal (cool, not too dry)",
      "Regular dermatology follow-up"
    ],
    "prognosis": "Variable - many children improve with age. Adults may have chronic course but can achieve good control with modern treatments including biologics.",
    "curability": "manageable",
    "complications": [
      "Skin infections (staph, herpes)",
      "Sleep disturbance",
      "Asthma and allergies",
      "Depression and anxiety",
      "Permanent skin changes"
    ],
    "when_to_see_dermatologist": [
      "Not responding to over-the-counter treatments",
      "Severe itching disrupting sleep",
      "Signs of infection (increased pain, pus, fever)",
      "Spreading rapidly",
      "Significantly impacting quality of life"
    ],
    "related_conditions": [
      "Allergic rhinitis (hay fever)",
      "Asthma",
      "Food allergies",
      "Contact dermatitis"
    ],
    "icon_color": "#FFB6C1",
    "created_at": "2025-10-17T09:50:15.136512",
    "updated_at": "2025-10-17T09:50:15.136512"
  },
  {
    "id": "19f4b223-86c1-41d7-aab8-cb4ef693f3e2",
    "name": "Contact Dermatitis",
    "category": "allergic",
    "description": "An inflammatory reaction of the skin caused by direct contact with an irritant or allergen.",
    "common_names": [
      "Allergic Contact Dermatitis",
      "Irritant Contact Dermatitis"
    ],
    "severity_levels": [
      "Mild",
      "Moderate",
      "Severe"
    ],
    "severity_indicators": [
      "Small localized reaction (Mild)",
      "Larger area with blistering (Moderate)",
      "Widespread reaction, severe blistering, secondary infection (Severe)"
    ],
    "symptoms": [
      "Red rash",
      "Itching",
      "Dry, cracked skin",
      "Blisters and bumps",
      "Swelling",
      "Burning or tenderness",
      "Oozing or crusting"
    ],
    "affected_areas": [
      "Hands",
      "Face",
      "Neck",
      "Areas in direct contact with allergen/irritant"
    ],
    "triggers": [
      "Nickel (jewelry, belt buckles)",
      "Fragrances",
      "Preservatives in cosmetics",
      "Latex",
      "Plants (poison ivy, oak)",
      "Chemicals (cleaning products)",
      "Medications"
    ],
    "topical_treatments": [
      "Topical corticosteroids",
      "Calamine lotion",
      "Cooling creams with menthol",
      "Barrier creams"
    ],
    "oral_medications": [
      "Oral antihistamines",
      "Oral corticosteroids (for severe cases)",
      "Antibiotics (if infected)"
    ],
    "biologic_treatments": [
      "Not typically used for contact dermatitis"
    ],
    "procedural_treatments": [
      "Patch testing to identify allergens"
    ],
    "permanent_solutions": [
      "Complete avoidance of identified allergen = permanent solution",
      "Protective measures for occupational exposures"
    ],
    "severity_control_meds": [
      "Avoidance of triggers (most effective)",
      "Barrier creams for prevention",
      "Antihistamines for symptom relief",
      "Topical steroids for acute flares"
    ],
    "lifestyle_modifications": [
      "Identify and avoid allergens/irritants",
      "Wear protective gloves when needed",
      "Use fragrance-free products",
      "Read product labels carefully",
      "Rinse skin after potential exposures"
    ],
    "dietary_recommendations": [
      "No specific dietary changes needed",
      "Stay hydrated",
      "Consider anti-inflammatory foods during flares"
    ],
    "skin_care_routine": [
      "Use mild, fragrance-free cleansers",
      "Moisturize regularly",
      "Avoid hot water",
      "Pat dry gently",
      "Apply barrier creams before exposures"
    ],
    "prevention_strategies": [
      "Patch testing to identify allergens",
      "Avoid known triggers",
      "Wear hypoallergenic jewelry",
      "Use protective equipment at work",
      "Choose fragrance-free products"
    ],
    "prognosis": "Excellent with allergen avoidance. Once trigger is identified and avoided, condition typically resolves completely.",
    "curability": "curable",
    "complications": [
      "Secondary bacterial infection",
      "Chronic hand dermatitis (occupational)",
      "Post-inflammatory pigmentation changes"
    ],
    "when_to_see_dermatologist": [
      "Severe or widespread rash",
      "Not improving with avoidance and OTC treatments",
      "Signs of infection",
      "Occupational exposure concerns",
      "Need for patch testing"
    ],
    "related_conditions": [
      "Atopic dermatitis",
      "Dyshidrotic eczema",
      "Occupational dermatitis"
    ],
    "icon_color": "#98D8C8",
    "created_at": "2025-10-17T09:51:13.371919",
    "updated_at": "2025-10-17T09:51:13.371919"
  },
  {
    "id": "ac927cf5-4879-4a62-ab22-4b255e72df06",
    "name": "Hidradenitis Suppurativa (HS)",
    "category": "autoimmune",
    "description": "A chronic skin condition that causes painful lumps to form under the skin, often in areas where skin rubs together like armpits, groin, buttocks, and under breasts.",
    "common_names": [
      "HS",
      "Acne Inversa",
      "Hydradenitis"
    ],
    "severity_levels": [
      "Mild (Hurley Stage I)",
      "Moderate (Hurley Stage II)",
      "Severe (Hurley Stage III)"
    ],
    "severity_indicators": [
      "Single/few abscesses without scarring (Mild)",
      "Recurrent abscesses with tract formation and scarring (Moderate)",
      "Multiple interconnected tracts and abscesses across entire area (Severe)"
    ],
    "symptoms": [
      "Painful lumps under skin",
      "Boil-like lesions",
      "Blackheads",
      "Tunneling under skin (sinus tracts)",
      "Scarring",
      "Leaking pus or foul-smelling drainage",
      "Itching or burning before breakout"
    ],
    "affected_areas": [
      "Armpits",
      "Groin",
      "Under breasts",
      "Buttocks",
      "Inner thighs",
      "Back of neck"
    ],
    "triggers": [
      "Friction from clothing",
      "Sweating",
      "Stress",
      "Hormonal changes",
      "Smoking",
      "Obesity",
      "Tight clothing"
    ],
    "topical_treatments": [
      "Benzoyl peroxide wash",
      "Chlorhexidine wash",
      "Zinc pyrithione",
      "Triclosan",
      "Resorcinol cream"
    ],
    "oral_medications": [
      "Antibiotics (Doxycycline, Clindamycin)",
      "Hormonal therapy (Spironolactone for women)",
      "Retinoids (Acitretin)",
      "Metformin",
      "Pain management (NSAIDs)"
    ],
    "biologic_treatments": [
      "Adalimumab (Humira) - FDA approved",
      "Infliximab (Remicade)",
      "Secukinumab (Cosentyx)",
      "Bimekizumab (Bimzelx)"
    ],
    "procedural_treatments": [
      "Surgical excision of affected areas",
      "Laser hair removal",
      "Incision and drainage (temporary relief)",
      "CO2 laser treatment",
      "Deroofing procedure"
    ],
    "permanent_solutions": [
      "Surgical excision (wide local excision removes affected tissue - most effective permanent solution)",
      "Biologic medications can provide long-term remission in many cases",
      "Lifestyle changes can prevent new lesions from forming"
    ],
    "severity_control_meds": [
      "Adalimumab (Humira) - Reduces flare frequency and severity",
      "Antibiotics (long-term suppression)",
      "Hormonal medications (for hormone-triggered HS)",
      "Zinc supplements",
      "Pain medications during flares"
    ],
    "lifestyle_modifications": [
      "Weight management (reduces friction and inflammation)",
      "Quit smoking (major trigger)",
      "Wear loose, breathable clothing",
      "Keep affected areas clean and dry",
      "Use gentle, fragrance-free products",
      "Apply warm compresses during flares",
      "Avoid shaving affected areas"
    ],
    "dietary_recommendations": [
      "Anti-inflammatory diet (reduce sugar, dairy, nightshades)",
      "Increase omega-3 fatty acids",
      "Consider elimination diet to identify triggers",
      "Reduce refined carbohydrates",
      "Some find help with zinc-rich foods",
      "Avoid yeast and brewer's yeast"
    ],
    "skin_care_routine": [
      "Daily gentle cleansing with antibacterial wash",
      "Keep skin dry after washing",
      "Use zinc-based deodorants",
      "Avoid harsh scrubbing",
      "Apply prescribed topical treatments",
      "Use barrier creams to reduce friction"
    ],
    "prevention_strategies": [
      "Maintain healthy weight",
      "Avoid smoking",
      "Manage stress",
      "Wear appropriate clothing",
      "Practice good hygiene",
      "Identify and avoid personal triggers"
    ],
    "prognosis": "With proper treatment, most people can achieve significant improvement and even remission. Early intervention leads to better outcomes. Severity can be controlled with biologics and lifestyle modifications.",
    "curability": "manageable",
    "complications": [
      "Restricted mobility",
      "Severe scarring",
      "Cellulitis and sepsis",
      "Depression and anxiety",
      "Lymphedema",
      "Squamous cell carcinoma (rare, in chronic cases)"
    ],
    "when_to_see_dermatologist": [
      "Recurrent painful lumps",
      "Tunneling or sinus tracts forming",
      "Spreading to new areas",
      "Drainage or infection signs",
      "Not responding to over-the-counter treatments",
      "Significantly affecting quality of life"
    ],
    "related_conditions": [
      "Acne conglobata",
      "Pilonidal cysts",
      "Inflammatory bowel disease",
      "Metabolic syndrome",
      "Pyoderma gangrenosum"
    ],
    "icon_color": "#8B4513",
    "created_at": "2025-10-17T09:50:15.136512",
    "updated_at": "2025-10-17T09:50:15.136512"
  },
  {
    "id": "d3fa6722-2afe-4024-9826-a16b5a348105",
    "name": "Psoriasis",
    "category": "autoimmune",
    "description": "An autoimmune condition that causes skin cells to multiply too quickly, resulting in thick, scaly patches of skin.",
    "common_names": [
      "Plaque Psoriasis",
      "Scalp Psoriasis",
      "Guttate Psoriasis"
    ],
    "severity_levels": [
      "Mild (< 3% body surface)",
      "Moderate (3-10% body surface)",
      "Severe (>10% body surface)"
    ],
    "severity_indicators": [
      "Few small patches (Mild)",
      "Several patches, some joint pain possible (Moderate)",
      "Widespread patches, significant joint involvement, nail changes (Severe)"
    ],
    "symptoms": [
      "Red patches covered with thick silvery scales",
      "Dry, cracked skin that may bleed",
      "Itching or burning",
      "Thickened or ridged nails",
      "Swollen and stiff joints (psoriatic arthritis)"
    ],
    "affected_areas": [
      "Elbows",
      "Knees",
      "Scalp",
      "Lower back",
      "Face",
      "Palms and soles",
      "Nails"
    ],
    "triggers": [
      "Stress",
      "Skin injury (Koebner phenomenon)",
      "Infections (strep throat)",
      "Cold weather",
      "Smoking",
      "Alcohol",
      "Certain medications (beta-blockers, lithium)"
    ],
    "topical_treatments": [
      "Corticosteroids",
      "Vitamin D analogues (Calcipotriene)",
      "Retinoids (Tazarotene)",
      "Calcineurin inhibitors",
      "Salicylic acid",
      "Coal tar"
    ],
    "oral_medications": [
      "Methotrexate",
      "Cyclosporine",
      "Acitretin (retinoid)",
      "Apremilast (Otezla) - PDE4 inhibitor"
    ],
    "biologic_treatments": [
      "TNF-alpha inhibitors (Humira, Enbrel, Remicade)",
      "IL-17 inhibitors (Cosentyx, Taltz, Siliq)",
      "IL-23 inhibitors (Tremfya, Skyrizi, Ilumya)",
      "IL-12/23 inhibitor (Stelara)"
    ],
    "procedural_treatments": [
      "Phototherapy (UVB, PUVA)",
      "Excimer laser for localized areas"
    ],
    "permanent_solutions": [
      "No permanent cure exists",
      "Biologics can provide long-term remission",
      "Combination therapy often most effective for sustained control"
    ],
    "severity_control_meds": [
      "Biologic medications - can provide 75-100% clearance",
      "Methotrexate - systemic control",
      "Phototherapy - ongoing maintenance",
      "Topical steroids - for acute flares"
    ],
    "lifestyle_modifications": [
      "Manage stress effectively",
      "Avoid skin trauma",
      "Moisturize daily",
      "Limit alcohol",
      "Quit smoking",
      "Maintain healthy weight"
    ],
    "dietary_recommendations": [
      "Anti-inflammatory diet",
      "Omega-3 fatty acids",
      "Limit alcohol",
      "Some find gluten-free helpful",
      "Reduce processed foods and sugar"
    ],
    "skin_care_routine": [
      "Gentle cleansing",
      "Thick moisturizers after bathing",
      "Avoid harsh soaps",
      "Remove scales gently",
      "Medicated shampoos for scalp"
    ],
    "prevention_strategies": [
      "Avoid known triggers",
      "Manage stress",
      "Protect skin from injury",
      "Keep skin moisturized",
      "Treat infections promptly"
    ],
    "prognosis": "Chronic but very manageable with modern treatments. Biologics have revolutionized outcomes. Many achieve clear or nearly clear skin.",
    "curability": "manageable",
    "complications": [
      "Psoriatic arthritis (30% of cases)",
      "Eye conditions (uveitis)",
      "Cardiovascular disease",
      "Metabolic syndrome",
      "Depression and anxiety"
    ],
    "when_to_see_dermatologist": [
      "Severe symptoms affecting quality of life",
      "Joint pain developing",
      "Not responding to topical treatments",
      "Covering large body areas",
      "Spreading rapidly"
    ],
    "related_conditions": [
      "Psoriatic arthritis",
      "Crohn's disease",
      "Metabolic syndrome",
      "Cardiovascular disease"
    ],
    "icon_color": "#DC143C",
    "created_at": "2025-10-17T09:51:13.371919",
    "updated_at": "2025-10-17T09:51:13.371919"
  },
  {
    "id": "567d5e0f-7334-460a-8b11-a48992053fe5",
    "name": "Seborrheic Dermatitis",
    "category": "inflammatory",
    "description": "A chronic inflammatory condition causing scaly, flaky, itchy skin, often on the scalp and face.",
    "common_names": [
      "Dandruff (mild scalp form)",
      "Cradle Cap (in infants)"
    ],
    "severity_levels": [
      "Mild",
      "Moderate",
      "Severe"
    ],
    "severity_indicators": [
      "Light flaking, minimal redness (Mild)",
      "Noticeable scaling and redness (Moderate)",
      "Thick crusts, inflammation, widespread (Severe)"
    ],
    "symptoms": [
      "Scaly patches",
      "Red skin",
      "Stubborn dandruff",
      "Itching",
      "Greasy, yellowish scales",
      "Crusty patches"
    ],
    "affected_areas": [
      "Scalp",
      "Sides of nose",
      "Eyebrows",
      "Ears",
      "Eyelids",
      "Chest",
      "Armpits",
      "Groin"
    ],
    "triggers": [
      "Malassezia yeast overgrowth",
      "Stress",
      "Cold, dry weather",
      "Oily skin",
      "Neurological conditions (Parkinson's)",
      "Weakened immune system",
      "HIV/AIDS"
    ],
    "topical_treatments": [
      "Ketoconazole cream/shampoo",
      "Selenium sulfide shampoo",
      "Zinc pyrithione shampoo",
      "Topical corticosteroids",
      "Calcineurin inhibitors",
      "Ciclopirox"
    ],
    "oral_medications": [
      "Oral antifungals (severe cases)",
      "Biotin supplements (may help some)",
      "Itraconazole or terbinafine (refractory cases)"
    ],
    "biologic_treatments": [
      "Not typically used for seborrheic dermatitis"
    ],
    "procedural_treatments": [
      "Phototherapy for severe cases"
    ],
    "permanent_solutions": [
      "No permanent cure, but excellent long-term control possible",
      "Regular use of medicated shampoos can keep it in remission",
      "Tends to wax and wane throughout life"
    ],
    "severity_control_meds": [
      "Medicated shampoos (ketoconazole, selenium sulfide) 2-3x weekly",
      "Topical antifungals for face/body",
      "Low-potency steroids for flares",
      "Ongoing scalp hygiene"
    ],
    "lifestyle_modifications": [
      "Regular shampooing with medicated products",
      "Manage stress",
      "Get adequate sleep",
      "Spend time outdoors (sunlight helps)",
      "Keep affected areas clean and dry"
    ],
    "dietary_recommendations": [
      "Reduce sugar and processed foods (feeds yeast)",
      "Increase omega-3 fatty acids",
      "Probiotics may help some",
      "Limit alcohol",
      "B-vitamins may be beneficial"
    ],
    "skin_care_routine": [
      "Wash affected areas daily with medicated products",
      "Gentle cleansing",
      "Don't pick or scratch scales",
      "Use oil to soften thick crusts before washing",
      "Rotate medicated products to prevent resistance"
    ],
    "prevention_strategies": [
      "Regular use of medicated shampoos",
      "Manage stress",
      "Good sleep hygiene",
      "Regular sun exposure (moderate)",
      "Address underlying health conditions"
    ],
    "prognosis": "Chronic condition with excellent symptom control possible. Tends to recur but responds well to treatment. Often improves in summer, worsens in winter.",
    "curability": "manageable",
    "complications": [
      "Secondary bacterial/fungal infections",
      "Eyelid inflammation (blepharitis)",
      "Temporary hair loss from scratching",
      "Social/psychological impact"
    ],
    "when_to_see_dermatologist": [
      "Not responding to OTC treatments",
      "Severe inflammation or infection signs",
      "Hair loss",
      "Affecting eyelids",
      "Widespread distribution"
    ],
    "related_conditions": [
      "Atopic dermatitis",
      "Psoriasis",
      "Rosacea",
      "Fungal infections"
    ],
    "icon_color": "#F4A460",
    "created_at": "2025-10-17T09:51:13.371919",
    "updated_at": "2025-10-17T09:51:13.371919"
  }
];

  for (const condition of conditions) {
    await db.insert(skinConditions).values({
      id: condition.id,
      name: condition.name,
      category: condition.category,
      description: condition.description,
      commonNames: condition.common_names,
      severityLevels: condition.severity_levels,
      severityIndicators: condition.severity_indicators,
      symptoms: condition.symptoms,
      affectedAreas: condition.affected_areas,
      triggers: condition.triggers,
      topicalTreatments: condition.topical_treatments,
      oralMedications: condition.oral_medications,
      biologicTreatments: condition.biologic_treatments,
      proceduralTreatments: condition.procedural_treatments,
      permanentSolutions: condition.permanent_solutions,
      severityControlMeds: condition.severity_control_meds,
      lifestyleModifications: condition.lifestyle_modifications,
      dietaryRecommendations: condition.dietary_recommendations,
      skinCareRoutine: condition.skin_care_routine,
      preventionStrategies: condition.prevention_strategies,
      prognosis: condition.prognosis,
      curability: condition.curability,
      complications: condition.complications,
      whenToSeeDermatologist: condition.when_to_see_dermatologist,
      relatedConditions: condition.related_conditions,
      iconColor: condition.icon_color,
    });
  }

  console.log(`Seeded ${drugs.length} drugs and ${conditions.length} skin conditions`);
}
