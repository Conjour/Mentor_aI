import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/lib/theme-provider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { VoiceControl } from "@/components/VoiceControl";
import { GlobalVoiceControl } from "@/components/GlobalVoiceControl";
import { EmailVerificationBanner } from "@/components/EmailVerificationBanner";
import { QuickNoteDialog } from "@/components/QuickNoteDialog";
import { useNotifications } from "@/hooks/useNotifications";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Mic, StickyNote } from "lucide-react";
import { useState } from "react";
import Dashboard from "@/pages/Dashboard";
import Nutrition from "@/pages/Nutrition";
import WorkoutPlans from "@/pages/WorkoutPlans";
import WorkoutHistory from "@/pages/WorkoutHistory";
import Track from "@/pages/Track";
import Challenges from "@/pages/Challenges";
import Planner from "@/pages/Planner";
import Calendar from "@/pages/Calendar";
import Tips from "@/pages/Tips";
import WellnessTips from "@/pages/WellnessTips";
import Reflection from "@/pages/Reflection";
import Profile from "@/pages/Profile";
import Steps from "@/pages/Steps";
import Notes from "@/pages/Notes";
import TemplateLibrary from "@/pages/TemplateLibrary";
import Habits from "@/pages/Habits";
import Reminders from "@/pages/Reminders";
import MoodInsights from "@/pages/MoodInsights";
import MoodTracker from "@/pages/MoodTracker";
import CycleTracking from "@/pages/CycleTracking";
import SteroidsInfo from "@/pages/SteroidsInfo";
import Settings from "@/pages/Settings";
import PantryFridge from "@/pages/PantryFridge";
import DrugLibrary from "@/pages/DrugLibrary";
import SkinConditions from "@/pages/SkinConditions";
import RespiratoryHealth from "@/pages/RespiratoryHealth";
import SleepScience from "@/pages/SleepScience";
import HydrationScience from "@/pages/HydrationScience";
import NutritionFundamentals from "@/pages/NutritionFundamentals";
import SupplementationGuide from "@/pages/SupplementationGuide";
import RecoveryScience from "@/pages/RecoveryScience";
import TrainingPrinciples from "@/pages/TrainingPrinciples";
import InjuryPrevention from "@/pages/InjuryPrevention";
import CardiovascularHealth from "@/pages/CardiovascularHealth";
import MobilityFlexibility from "@/pages/MobilityFlexibility";
import MentalPerformance from "@/pages/MentalPerformance";
import HormoneOptimization from "@/pages/HormoneOptimization";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ChooseUsername from "@/pages/ChooseUsername";
import Leaderboards from "@/pages/Leaderboards";
import AccountabilityPartners from "@/pages/AccountabilityPartners";
import Crews from "@/pages/Crews";
import PersonalExperiments from "@/pages/PersonalExperiments";
import RecipeBuilder from "@/pages/RecipeBuilder";
import RecipeLibrary from "@/pages/RecipeLibrary";
import RunningCircuits from "@/pages/RunningCircuits";
import TrailDiscovery from "@/pages/TrailDiscovery";
import Whoop from "@/pages/Whoop";
import WhoopLive from "@/pages/WhoopLive";
import Terra from "@/pages/Terra";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import ExerciseLibrary from "@/pages/ExerciseLibrary";
import Tutorial from "@/pages/Tutorial";
import WorkoutTracking from "@/pages/WorkoutTracking";
import Strava from "@/pages/Strava";
import TrainingLoad from "@/pages/TrainingLoad";
import NutritionTracker from "@/pages/NutritionTracker";
import NotificationSettings from "@/pages/NotificationSettings";
import Analytics from "@/pages/Analytics";
import FastingTracker from "@/pages/FastingTracker";
import TherapyLogger from "@/pages/TherapyLogger";
import BiomarkerTracking from "@/pages/BiomarkerTracking";
import BiohackingInsights from "@/pages/BiohackingInsights";
import AdvancedAnalytics from "@/pages/AdvancedAnalytics";
import AIWorkoutGenerator from "@/pages/AIWorkoutGenerator";
import AIMealPlanner from "@/pages/AIMealPlanner";
import InjuryPreventionAlerts from "@/pages/InjuryPreventionAlerts";
import Subscription from "@/pages/Subscription";
import ComingSoon from "@/pages/ComingSoon";
import Physiotherapy from "@/pages/Physiotherapy";
import Hydrotherapy from "@/pages/Hydrotherapy";
import SocialFeed from "@/pages/SocialFeed";
import BlockedUsers from "@/pages/BlockedUsers";
import CoachesDashboard from "@/pages/CoachesDashboard";
import Coaches from "@/pages/Coaches";
import ClientCheckIns from "@/pages/ClientCheckIns";
import CoachCheckInReview from "@/pages/CoachCheckInReview";
import BodyComposition from "@/pages/BodyComposition";
import BugReport from "@/pages/BugReport";
import VerifyEmail from "@/pages/VerifyEmail";
import ProgressReports from "@/pages/ProgressReports";


function PublicRouteWrapper({ component: Component }: { component: React.ComponentType}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (user) {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function ProtectedRouteWrapper({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login">
        <PublicRouteWrapper component={Login} />
      </Route>
      <Route path="/register">
        <PublicRouteWrapper component={Register} />
      </Route>
      <Route path="/choose-username" component={ChooseUsername} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/">
        <ProtectedRouteWrapper component={Dashboard} />
      </Route>
      <Route path="/nutrition">
        <ProtectedRouteWrapper component={Nutrition} />
      </Route>
      <Route path="/nutrition-tracker">
        <ProtectedRouteWrapper component={NutritionTracker} />
      </Route>
      <Route path="/workout">
        <ProtectedRouteWrapper component={WorkoutPlans} />
      </Route>
      <Route path="/workout-tracking">
        <ProtectedRouteWrapper component={WorkoutTracking} />
      </Route>
      <Route path="/workout-history">
        <ProtectedRouteWrapper component={WorkoutHistory} />
      </Route>
      <Route path="/track">
        <ProtectedRouteWrapper component={Track} />
      </Route>
      <Route path="/body-composition">
        <ProtectedRouteWrapper component={BodyComposition} />
      </Route>
      <Route path="/challenges">
        <ProtectedRouteWrapper component={Challenges} />
      </Route>
      <Route path="/planner">
        <ProtectedRouteWrapper component={Planner} />
      </Route>
      <Route path="/calendar">
        <ProtectedRouteWrapper component={Calendar} />
      </Route>
      <Route path="/crypto-wallet">
        <ProtectedRouteWrapper component={() => <ComingSoon title="N+ICE Wallet" description="The N+ICE Token wallet feature is coming soon! You'll be able to view your balance, earn rewards, and manage your tokens here." />} />
      </Route>
      <Route path="/marketplace">
        <ProtectedRouteWrapper component={() => <ComingSoon title="Token Marketplace" description="The Token Marketplace is coming soon! Redeem your N+ICE tokens for premium features, wellness courses, and exclusive content." />} />
      </Route>
      <Route path="/tips">
        <ProtectedRouteWrapper component={Tips} />
      </Route>
      <Route path="/wellness-tips">
        <ProtectedRouteWrapper component={WellnessTips} />
      </Route>
      <Route path="/reflection">
        <ProtectedRouteWrapper component={Reflection} />
      </Route>
      <Route path="/profile">
        <ProtectedRouteWrapper component={Profile} />
      </Route>
      <Route path="/steps">
        <ProtectedRouteWrapper component={Steps} />
      </Route>
      <Route path="/notes">
        <ProtectedRouteWrapper component={Notes} />
      </Route>
      <Route path="/templates">
        <ProtectedRouteWrapper component={TemplateLibrary} />
      </Route>
      <Route path="/habits">
        <ProtectedRouteWrapper component={Habits} />
      </Route>
      <Route path="/reminders">
        <ProtectedRouteWrapper component={Reminders} />
      </Route>
      <Route path="/mood-insights">
        <ProtectedRouteWrapper component={MoodInsights} />
      </Route>
      <Route path="/mood-tracker">
        <ProtectedRouteWrapper component={MoodTracker} />
      </Route>
      <Route path="/cycle-tracking">
        <ProtectedRouteWrapper component={CycleTracking} />
      </Route>
      <Route path="/steroids-info">
        <ProtectedRouteWrapper component={SteroidsInfo} />
      </Route>
      <Route path="/pantry-fridge">
        <ProtectedRouteWrapper component={PantryFridge} />
      </Route>
      <Route path="/drug-library">
        <ProtectedRouteWrapper component={DrugLibrary} />
      </Route>
      <Route path="/skin-conditions">
        <ProtectedRouteWrapper component={SkinConditions} />
      </Route>
      <Route path="/respiratory-health">
        <ProtectedRouteWrapper component={RespiratoryHealth} />
      </Route>
      <Route path="/sleep-science">
        <ProtectedRouteWrapper component={SleepScience} />
      </Route>
      <Route path="/hydration-science">
        <ProtectedRouteWrapper component={HydrationScience} />
      </Route>
      <Route path="/nutrition-fundamentals">
        <ProtectedRouteWrapper component={NutritionFundamentals} />
      </Route>
      <Route path="/supplementation-guide">
        <ProtectedRouteWrapper component={SupplementationGuide} />
      </Route>
      <Route path="/recovery-science">
        <ProtectedRouteWrapper component={RecoveryScience} />
      </Route>
      <Route path="/training-principles">
        <ProtectedRouteWrapper component={TrainingPrinciples} />
      </Route>
      <Route path="/injury-prevention">
        <ProtectedRouteWrapper component={InjuryPrevention} />
      </Route>
      <Route path="/cardiovascular-health">
        <ProtectedRouteWrapper component={CardiovascularHealth} />
      </Route>
      <Route path="/mobility-flexibility">
        <ProtectedRouteWrapper component={MobilityFlexibility} />
      </Route>
      <Route path="/mental-performance">
        <ProtectedRouteWrapper component={MentalPerformance} />
      </Route>
      <Route path="/hormone-optimization">
        <ProtectedRouteWrapper component={HormoneOptimization} />
      </Route>
      <Route path="/physiotherapy">
        <ProtectedRouteWrapper component={Physiotherapy} />
      </Route>
      <Route path="/hydrotherapy">
        <ProtectedRouteWrapper component={Hydrotherapy} />
      </Route>
      <Route path="/leaderboards">
        <ProtectedRouteWrapper component={Leaderboards} />
      </Route>
      <Route path="/accountability">
        <ProtectedRouteWrapper component={AccountabilityPartners} />
      </Route>
      <Route path="/crews">
        <ProtectedRouteWrapper component={Crews} />
      </Route>
      <Route path="/social-feed">
        <ProtectedRouteWrapper component={SocialFeed} />
      </Route>
      <Route path="/blocked-users">
        <ProtectedRouteWrapper component={BlockedUsers} />
      </Route>
      <Route path="/coach/dashboard">
        <ProtectedRouteWrapper component={CoachesDashboard} />
      </Route>
      <Route path="/coach/check-ins">
        <ProtectedRouteWrapper component={CoachCheckInReview} />
      </Route>
      <Route path="/coaches">
        <ProtectedRouteWrapper component={Coaches} />
      </Route>
      <Route path="/check-ins">
        <ProtectedRouteWrapper component={ClientCheckIns} />
      </Route>
      <Route path="/experiments">
        <ProtectedRouteWrapper component={PersonalExperiments} />
      </Route>
      <Route path="/recipe-builder">
        <ProtectedRouteWrapper component={RecipeBuilder} />
      </Route>
      <Route path="/recipe-library">
        <ProtectedRouteWrapper component={RecipeLibrary} />
      </Route>
      <Route path="/running-circuits">
        <ProtectedRouteWrapper component={RunningCircuits} />
      </Route>
      <Route path="/trails">
        <ProtectedRouteWrapper component={TrailDiscovery} />
      </Route>
      <Route path="/whoop">
        <ProtectedRouteWrapper component={Whoop} />
      </Route>
      <Route path="/whoop-live">
        <ProtectedRouteWrapper component={WhoopLive} />
      </Route>
      <Route path="/strava">
        <ProtectedRouteWrapper component={Strava} />
      </Route>
      <Route path="/terra">
        <ProtectedRouteWrapper component={Terra} />
      </Route>
      <Route path="/training-load">
        <ProtectedRouteWrapper component={TrainingLoad} />
      </Route>
      <Route path="/exercise-library">
        <ProtectedRouteWrapper component={ExerciseLibrary} />
      </Route>
      <Route path="/tutorial">
        <ProtectedRouteWrapper component={Tutorial} />
      </Route>
      <Route path="/settings">
        <ProtectedRouteWrapper component={Settings} />
      </Route>
      <Route path="/subscription">
        <ProtectedRouteWrapper component={Subscription} />
      </Route>
      <Route path="/notification-settings">
        <ProtectedRouteWrapper component={NotificationSettings} />
      </Route>
      <Route path="/analytics">
        <ProtectedRouteWrapper component={Analytics} />
      </Route>
      <Route path="/fasting">
        <ProtectedRouteWrapper component={FastingTracker} />
      </Route>
      <Route path="/therapy">
        <ProtectedRouteWrapper component={TherapyLogger} />
      </Route>
      <Route path="/biomarkers">
        <ProtectedRouteWrapper component={BiomarkerTracking} />
      </Route>
      <Route path="/biohacking-insights">
        <ProtectedRouteWrapper component={BiohackingInsights} />
      </Route>
      <Route path="/advanced-analytics">
        <ProtectedRouteWrapper component={AdvancedAnalytics} />
      </Route>
      <Route path="/progress-reports">
        <ProtectedRouteWrapper component={ProgressReports} />
      </Route>
      <Route path="/ai-workout-generator">
        <ProtectedRouteWrapper component={AIWorkoutGenerator} />
      </Route>
      <Route path="/ai-meal-planner">
        <ProtectedRouteWrapper component={AIMealPlanner} />
      </Route>
      <Route path="/injury-prevention-alerts">
        <ProtectedRouteWrapper component={InjuryPreventionAlerts} />
      </Route>
      <Route path="/bug-report" component={BugReport} />
    </Switch>
  );
}

function AppContent() {
  const { user } = useAuth();
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  if (!user) {
    return <Router />;
  }

  return <AuthenticatedApp isVoiceOpen={isVoiceOpen} setIsVoiceOpen={setIsVoiceOpen} style={style} />;
}

function AuthenticatedApp({ isVoiceOpen, setIsVoiceOpen, style }: { 
  isVoiceOpen: boolean; 
  setIsVoiceOpen: (open: boolean) => void; 
  style: Record<string, string>; 
}) {
  useNotifications(); // Enable browser notifications for reminders
  const [showFloatingVoice, setShowFloatingVoice] = useState(true);
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b gap-2">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <div className="flex items-center gap-2">
              <Button 
                size="icon" 
                variant="ghost"
                onClick={() => setQuickNoteOpen(true)}
                title="Quick Note (Ctrl+N)"
                data-testid="button-quick-note"
              >
                <StickyNote className="w-4 h-4" />
              </Button>
              <Popover open={isVoiceOpen} onOpenChange={setIsVoiceOpen}>
                <PopoverTrigger asChild>
                  <Button size="icon" variant="ghost" data-testid="button-voice-control">
                    <Mic className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80" align="end" data-testid="popover-voice-control">
                  <VoiceControl onClose={() => setIsVoiceOpen(false)} />
                </PopoverContent>
              </Popover>
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6">
            <EmailVerificationBanner />
            <Router />
          </main>
        </div>
        {showFloatingVoice && <GlobalVoiceControl />}
        <QuickNoteDialog open={quickNoteOpen} onOpenChange={setQuickNoteOpen} />
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <ThemeProvider defaultTheme="dark">
            <AppContent />
            <Toaster />
          </ThemeProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
