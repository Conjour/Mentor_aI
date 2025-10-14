import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { 
  Book, 
  Dumbbell, 
  Calendar, 
  Apple, 
  Activity, 
  Settings, 
  TrendingUp,
  Heart,
  Sparkles,
  CheckCircle2
} from "lucide-react";

export default function Tutorial() {
  return (
    <div className="h-full overflow-y-auto p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Welcome to MentoraI</h1>
        <p className="text-muted-foreground text-lg">
          Your complete holistic wellness intelligence platform
        </p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="getting-started" data-testid="tab-getting-started">Get Started</TabsTrigger>
          <TabsTrigger value="workouts" data-testid="tab-workouts">Workouts</TabsTrigger>
          <TabsTrigger value="nutrition" data-testid="tab-nutrition">Nutrition</TabsTrigger>
          <TabsTrigger value="tracking" data-testid="tab-tracking">Tracking</TabsTrigger>
          <TabsTrigger value="integrations" data-testid="tab-integrations">Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                What is MentoraI?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                MentoraI is your all-in-one wellness companion that combines fitness tracking, 
                nutrition management, health monitoring, and AI-powered guidance to help you 
                achieve your wellness goals.
              </p>
              
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Dumbbell className="h-4 w-4 text-primary" />
                    Fitness & Workouts
                  </h3>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                    <li>• Pre-built workout programs</li>
                    <li>• Custom workout creation</li>
                    <li>• Exercise video library</li>
                    <li>• Calendar scheduling with rest days</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Apple className="h-4 w-4 text-primary" />
                    Nutrition & Wellness
                  </h3>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                    <li>• Meal tracking with barcode scanner</li>
                    <li>• Recipe library with macro tracking</li>
                    <li>• Supplement management</li>
                    <li>• Water intake tracking</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    Health Monitoring
                  </h3>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                    <li>• WHOOP integration for recovery & sleep</li>
                    <li>• Health metrics tracking</li>
                    <li>• Menstrual cycle monitoring</li>
                    <li>• Daily challenges & habits</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    AI & Tools
                  </h3>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                    <li>• AI-powered meal & workout plans</li>
                    <li>• Drug information library</li>
                    <li>• Financial journal</li>
                    <li>• Personal experiments tracking</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="getting-started" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Start Guide</CardTitle>
              <CardDescription>Get up and running in minutes</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="step-1">
                  <AccordionTrigger data-testid="accordion-step-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">1</Badge>
                      <span>Set Up Your Profile</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 pt-2">
                      <p className="text-sm text-muted-foreground">
                        Navigate to <strong>Settings</strong> from the sidebar to configure your profile:
                      </p>
                      <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                        <li>• <strong>Personal Info:</strong> Add your height, weight, age, and fitness goals</li>
                        <li>• <strong>Preferences:</strong> Set your language preference (English/Spanish for exercises)</li>
                        <li>• <strong>Accessibility:</strong> Enable text-to-speech or other accessibility features</li>
                        <li>• <strong>Theme:</strong> Choose between light and dark mode</li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="step-2">
                  <AccordionTrigger data-testid="accordion-step-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">2</Badge>
                      <span>Connect WHOOP (Optional)</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 pt-2">
                      <p className="text-sm text-muted-foreground">
                        Connect your WHOOP device to automatically sync recovery, sleep, and workout data:
                      </p>
                      <ol className="text-sm text-muted-foreground space-y-2 ml-4">
                        <li>1. Go to <strong>WHOOP</strong> page from the sidebar</li>
                        <li>2. Click <strong>"Connect WHOOP"</strong></li>
                        <li>3. Log in with your WHOOP credentials</li>
                        <li>4. Authorize MentoraI to access your data</li>
                        <li>5. Your data will sync automatically on the Dashboard</li>
                      </ol>
                      <div className="bg-muted p-3 rounded-md mt-3">
                        <p className="text-sm font-medium">What syncs from WHOOP:</p>
                        <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                          <li>• Recovery score & HRV</li>
                          <li>• Sleep performance & duration</li>
                          <li>• Workout activities & strain</li>
                          <li>• Body measurements</li>
                        </ul>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="step-3">
                  <AccordionTrigger data-testid="accordion-step-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">3</Badge>
                      <span>Explore Your Dashboard</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 pt-2">
                      <p className="text-sm text-muted-foreground">
                        Your Dashboard is your wellness command center:
                      </p>
                      <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                        <li>• <strong>Health Metrics:</strong> View WHOOP recovery, sleep, and recent workouts</li>
                        <li>• <strong>Quick Stats:</strong> See your daily water intake, steps, and nutrition</li>
                        <li>• <strong>Today's Challenges:</strong> Complete daily wellness challenges</li>
                        <li>• <strong>Recent Activity:</strong> Track your latest meals, workouts, and notes</li>
                        <li>• <strong>Weather:</strong> Get location-based weather for outdoor activities</li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="step-4">
                  <AccordionTrigger data-testid="accordion-step-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">4</Badge>
                      <span>Start Tracking</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 pt-2">
                      <p className="text-sm text-muted-foreground">
                        Begin your wellness journey by tracking key metrics:
                      </p>
                      <div className="grid gap-3 mt-3">
                        <div className="bg-muted p-3 rounded-md">
                          <p className="font-medium text-sm">🍎 Log Your First Meal</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Go to Nutrition → Scan barcode or search foods → Track calories & macros
                          </p>
                        </div>
                        <div className="bg-muted p-3 rounded-md">
                          <p className="font-medium text-sm">💪 Schedule a Workout</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Visit Workout Plans → Pick a program → Schedule to Calendar with rest days
                          </p>
                        </div>
                        <div className="bg-muted p-3 rounded-md">
                          <p className="font-medium text-sm">💧 Track Water Intake</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Use Water Tracker → Log glasses throughout the day → Hit your daily goal
                          </p>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workouts" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5 text-primary" />
                Workout Planning & Scheduling
              </CardTitle>
              <CardDescription>Complete guide to fitness features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold">Pre-Built Workout Programs</h3>
                <p className="text-sm text-muted-foreground">
                  MentoraI includes professionally designed workout programs for various goals:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• <strong>Intense Shred:</strong> 5-day high-intensity fat burning program</li>
                  <li>• <strong>Strength Builder:</strong> Progressive strength training</li>
                  <li>• <strong>Endurance Focus:</strong> Cardio and stamina building</li>
                  <li>• Each program includes detailed exercises with video demonstrations</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Scheduling Workouts to Calendar</h3>
                <div className="bg-muted p-4 rounded-md space-y-3">
                  <p className="text-sm font-medium">Step-by-step:</p>
                  <ol className="text-sm text-muted-foreground space-y-2 ml-4">
                    <li>1. Go to <strong>Workout Plans</strong> page</li>
                    <li>2. Browse programs organized by tabs (Full Programs, Upper Body, Lower Body, etc.)</li>
                    <li>3. Select a program and click <strong>"Schedule to Calendar"</strong></li>
                    <li>4. Choose your <strong>start date</strong> (e.g., next Monday)</li>
                    <li>5. Select <strong>rest days</strong> using the 7-day selector (weekends selected by default)</li>
                    <li>6. Click <strong>"Schedule X Workouts"</strong></li>
                    <li>7. All workouts appear in your calendar, automatically skipping rest days!</li>
                  </ol>
                  
                  <div className="bg-background p-3 rounded-md mt-3">
                    <p className="text-sm font-medium">Example:</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Schedule "Intense Shred" (5 days) starting Monday with Sat/Sun rest → 
                      Workouts scheduled Mon-Fri, automatically skips weekend
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Exercise Library</h3>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• <strong>1,500+ exercises</strong> with video demonstrations</li>
                  <li>• Filter by muscle group, equipment, or difficulty</li>
                  <li>• <strong>Language preference:</strong> English (auto-translated) or Spanish (original)</li>
                  <li>• Add exercises to custom workouts</li>
                  <li>• Track completion and progress</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Workout Execution</h3>
                <p className="text-sm text-muted-foreground">
                  During workouts, you can:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• View exercise videos and instructions</li>
                  <li>• Track sets, reps, and weight</li>
                  <li>• Mark exercises as complete</li>
                  <li>• Add notes for future reference</li>
                  <li>• Monitor total workout duration</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nutrition" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Apple className="h-5 w-5 text-primary" />
                Nutrition & Meal Tracking
              </CardTitle>
              <CardDescription>Track what you eat and optimize your nutrition</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold">Barcode Scanner</h3>
                <p className="text-sm text-muted-foreground">
                  Quickly log meals by scanning product barcodes:
                </p>
                <ol className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>1. Go to <strong>Nutrition</strong> page</li>
                  <li>2. Click <strong>"Scan Barcode"</strong></li>
                  <li>3. Point your camera at the product barcode</li>
                  <li>4. Nutrition info loads automatically from Open Food Facts database</li>
                  <li>5. Confirm serving size and log to your diary</li>
                </ol>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Recipe Library</h3>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• Browse healthy recipes with complete macro breakdowns</li>
                  <li>• AI-verified calorie and macro calculations</li>
                  <li>• Save favorites for quick access</li>
                  <li>• Create your own custom recipes</li>
                  <li>• Filter by dietary preferences (vegan, keto, etc.)</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Supplement Tracking</h3>
                <p className="text-sm text-muted-foreground">
                  Manage your supplement routine:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• Log daily supplement intake</li>
                  <li>• Set reminders for timing</li>
                  <li>• Track consistency over time</li>
                  <li>• Note effects and benefits</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Water Tracking</h3>
                <p className="text-sm text-muted-foreground">
                  Stay hydrated throughout the day:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• Quick log glasses or custom amounts</li>
                  <li>• Visual progress toward daily goal</li>
                  <li>• Hydration reminders (coming soon)</li>
                  <li>• Track patterns over weeks</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tracking" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Calendar & Planning
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold">Unified Calendar</h3>
                <p className="text-sm text-muted-foreground">
                  Your wellness calendar shows everything in one place:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• <strong className="text-green-500">Workouts:</strong> Scheduled training sessions</li>
                  <li>• <strong className="text-blue-500">Events:</strong> Appointments and activities</li>
                  <li>• <strong className="text-purple-500">Challenges:</strong> Daily wellness tasks</li>
                  <li>• <strong className="text-pink-500">Cycle Tracking:</strong> Menstrual cycle phases</li>
                  <li>• Mark items complete, add notes, reschedule easily</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Daily Planner</h3>
                <p className="text-sm text-muted-foreground">
                  Organize your day with the built-in planner:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• Create tasks and to-dos</li>
                  <li>• Set priorities and deadlines</li>
                  <li>• Track completion</li>
                  <li>• Review daily accomplishments</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                Health Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold">Track Key Health Data</h3>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• <strong>Weight & Body Composition:</strong> Track changes over time</li>
                  <li>• <strong>Blood Pressure:</strong> Monitor cardiovascular health</li>
                  <li>• <strong>Heart Rate:</strong> Resting and active HR</li>
                  <li>• <strong>Sleep Quality:</strong> Manual or WHOOP auto-sync</li>
                  <li>• <strong>Energy Levels:</strong> Daily energy tracking</li>
                  <li>• <strong>Mood:</strong> Emotional wellness monitoring</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Menstrual Cycle Tracking</h3>
                <p className="text-sm text-muted-foreground">
                  Optimize training around your cycle:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• Log cycle start dates</li>
                  <li>• Track symptoms and energy levels</li>
                  <li>• See cycle phases in calendar</li>
                  <li>• Adjust workouts based on hormonal phases</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                WHOOP Integration
              </CardTitle>
              <CardDescription>Sync your recovery, sleep, and workout data automatically</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold">What Gets Synced</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="font-medium text-sm">Recovery & Sleep</p>
                    <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                      <li>• Recovery score (0-100%)</li>
                      <li>• HRV (Heart Rate Variability)</li>
                      <li>• Resting heart rate</li>
                      <li>• Sleep performance & duration</li>
                      <li>• Sleep stages breakdown</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium text-sm">Workouts & Activity</p>
                    <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                      <li>• Workout activities (85+ sport types)</li>
                      <li>• Strain scores & intensity levels</li>
                      <li>• Workout duration</li>
                      <li>• Average heart rate</li>
                      <li>• Calories burned</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">How to Connect</h3>
                <div className="bg-muted p-4 rounded-md space-y-2">
                  <ol className="text-sm text-muted-foreground space-y-2 ml-4">
                    <li>1. Navigate to <strong>WHOOP</strong> from the sidebar</li>
                    <li>2. Click the <strong>"Connect WHOOP"</strong> button</li>
                    <li>3. You'll be redirected to WHOOP's authorization page</li>
                    <li>4. Log in with your WHOOP account credentials</li>
                    <li>5. Authorize MentoraI to access your data</li>
                    <li>6. You'll be redirected back - connection complete!</li>
                  </ol>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Using WHOOP Data</h3>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• <strong>Dashboard:</strong> See latest recovery, sleep, and workout at a glance</li>
                  <li>• <strong>Auto-sync:</strong> Data refreshes automatically when you open the Dashboard</li>
                  <li>• <strong>Manual sync:</strong> Click "Sync WHOOP Data" button anytime</li>
                  <li>• <strong>Workout intensity:</strong> Activities show intensity levels (Light, Moderate, High)</li>
                  <li>• <strong>Sport names:</strong> 85+ sport types displayed in readable format</li>
                </ul>
              </div>

              <div className="bg-muted p-4 rounded-md">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Pro Tip</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Use your WHOOP recovery score to inform your workout intensity. 
                      Green (70%+) = Full intensity, Yellow (33-69%) = Moderate, Red (&lt;33%) = Active recovery
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Other Integrations & Tools
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold">Drug Information Library</h3>
                <p className="text-sm text-muted-foreground">
                  Research medications and supplements with comprehensive drug information database
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Financial Journal</h3>
                <p className="text-sm text-muted-foreground">
                  Track health-related expenses, supplement costs, and wellness investments
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">AI Chat Assistant</h3>
                <p className="text-sm text-muted-foreground">
                  Get personalized guidance on workouts, nutrition, and wellness goals using AI
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Trail & Park Discovery</h3>
                <p className="text-sm text-muted-foreground">
                  Find nearby trails and parks using the National Park Service database for outdoor activities
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Book className="h-5 w-5 text-primary" />
            Need More Help?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            If you have questions or need assistance:
          </p>
          <ul className="text-sm text-muted-foreground space-y-2 ml-4">
            <li>• Try the <strong>AI Chat</strong> for personalized guidance</li>
            <li>• Check the <strong>Settings</strong> page for customization options</li>
            <li>• Explore each feature hands-on - the interface is intuitive!</li>
            <li>• Most features have tooltips and helpful descriptions</li>
          </ul>
          
          <div className="bg-primary/10 border-l-4 border-primary p-4 rounded-r-md mt-4">
            <p className="text-sm font-medium">Welcome to Your Wellness Journey!</p>
            <p className="text-xs text-muted-foreground mt-1">
              MentoraI is designed to adapt to your unique needs. Start with the basics, 
              then explore advanced features as you grow. Your holistic transformation begins now! 🌱
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
