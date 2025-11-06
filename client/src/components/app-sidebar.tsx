import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Home, UtensilsCrossed, ListTodo, Zap, User, Activity, Lightbulb, Calendar, CalendarDays, TrendingUp, MessageSquare, Dumbbell, Footprints, StickyNote, Repeat, Bell, SmilePlus, Heart, Settings, AlertTriangle, ChefHat, Pill, Users, Users2, Beaker, Mountain, Wallet, Watch, Radio, BookOpen, Bike, BarChart3, ScanBarcode, Sparkles, Book, Flame, Snowflake, Droplet, Crown, Trophy, Wind, Moon, ShieldAlert, Brain, Move, Coins, ShoppingCart, Stethoscope, Waves, LineChart, Share2, Ban } from "lucide-react";
import { Link, useLocation } from "wouter";
// N+ICE Token features disabled - marked as "coming soon"
// import { CurrencyDisplay } from "./CurrencyDisplay";
import { useAuth } from "@/lib/auth-context";
import { useQuery } from "@tanstack/react-query";
import type { UserStats } from "@shared/schema";
import { useRecentTools } from "@/hooks/useRecentTools";

const mainItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Challenges", url: "/challenges", icon: Zap },
];

const healthTools = [
  { title: "Injury Prevention Alerts", url: "/injury-prevention-alerts", icon: AlertTriangle },
  { title: "Track", url: "/track", icon: Activity },
  { title: "Women's Health", url: "/cycle-tracking", icon: Heart },
  { title: "Training Load Analysis", url: "/training-load", icon: BarChart3 },
  { title: "Cardiovascular Health", url: "/cardiovascular-health", icon: Heart },
  { title: "Respiratory Health", url: "/respiratory-health", icon: Wind },
  { title: "Sleep Science", url: "/sleep-science", icon: Moon },
  { title: "Hydration Science", url: "/hydration-science", icon: Droplet },
  { title: "Recovery Science", url: "/recovery-science", icon: Heart },
  { title: "Injury Prevention", url: "/injury-prevention", icon: ShieldAlert },
  { title: "Physiotherapy Library", url: "/physiotherapy", icon: Stethoscope },
  { title: "Hydrotherapy Library", url: "/hydrotherapy", icon: Waves },
  { title: "Hormone Optimization", url: "/hormone-optimization", icon: Zap },
  { title: "Drug Library", url: "/drug-library", icon: Pill },
  { title: "Skin Conditions", url: "/skin-conditions", icon: Sparkles },
  { title: "Steroids & PEDs Info", url: "/steroids-info", icon: AlertTriangle },
];

const integrationsTools = [
  { title: "WHOOP Integration", url: "/whoop", icon: Watch },
  { title: "WHOOP Live Data", url: "/whoop-live", icon: Radio },
  { title: "Strava Integration", url: "/strava", icon: Bike },
  { title: "Terra Integration", url: "/terra", icon: Activity },
];

const mentalTools = [
  { title: "Mood Tracker", url: "/mood-tracker", icon: SmilePlus },
  { title: "Mood Insights", url: "/mood-insights", icon: SmilePlus },
  { title: "Mental Performance", url: "/mental-performance", icon: Brain },
  { title: "Weekly Reflection", url: "/reflection", icon: Calendar },
  { title: "Wellness Tips", url: "/tips", icon: Lightbulb },
];

const nutritionTools = [
  { title: "AI Meal Planner", url: "/ai-meal-planner", icon: Sparkles },
  { title: "Nutrition", url: "/nutrition", icon: UtensilsCrossed },
  { title: "Nutrition Tracker", url: "/nutrition-tracker", icon: ScanBarcode },
  { title: "Nutrition Fundamentals", url: "/nutrition-fundamentals", icon: UtensilsCrossed },
  { title: "Supplementation Guide", url: "/supplementation-guide", icon: Pill },
  { title: "Pantry & Fridge", url: "/pantry-fridge", icon: ChefHat },
  { title: "Recipe Library", url: "/recipe-library", icon: Book },
  { title: "Recipe Builder", url: "/recipe-builder", icon: ChefHat },
];

const fitnessTools = [
  { title: "AI Workout Generator", url: "/ai-workout-generator", icon: Sparkles },
  { title: "Workout Plans", url: "/workout", icon: Dumbbell },
  { title: "Exercise Library", url: "/exercise-library", icon: Dumbbell },
  { title: "Training Principles", url: "/training-principles", icon: TrendingUp },
  { title: "Mobility & Flexibility", url: "/mobility-flexibility", icon: Move },
  { title: "Running Circuits", url: "/running-circuits", icon: Activity },
  { title: "Trail Discovery", url: "/trails", icon: Mountain },
];

const planningTools = [
  { title: "Daily Planner", url: "/planner", icon: ListTodo },
  { title: "Monthly Calendar", url: "/calendar", icon: CalendarDays },
  { title: "Smart Reminders", url: "/reminders", icon: Bell },
  { title: "Notes", url: "/notes", icon: StickyNote },
];

const trackingTools = [
  { title: "Habit Tracker", url: "/habits", icon: Repeat },
  { title: "Step Counter", url: "/steps", icon: Footprints },
  { title: "N-of-1 Experiments", url: "/experiments", icon: Beaker },
];

const activitiesTools = [
  // N+ICE Token features disabled - marked as "coming soon"
  // { title: "N+ICE Wallet", url: "/crypto-wallet", icon: Coins },
  // { title: "Token Marketplace", url: "/marketplace", icon: ShoppingCart },
  { title: "Financial Journal", url: "/financial-journal", icon: Wallet },
  { title: "Financial Transactions", url: "/financial-transactions", icon: TrendingUp },
  { title: "Life bill", url: "/lifetime-credits", icon: Trophy },
  { title: "Crypto Markets", url: "/markets", icon: TrendingUp },
];

const socialTools = [
  { title: "Coach Dashboard", url: "/coach/dashboard", icon: Users },
  { title: "Coaches", url: "/coaches", icon: Crown },
  { title: "Social Feed", url: "/social-feed", icon: Share2 },
  { title: "Blocked Users", url: "/blocked-users", icon: Ban },
  { title: "Leaderboards", url: "/leaderboards", icon: TrendingUp },
  { title: "Accountability Partners", url: "/accountability", icon: Users },
  { title: "Crews", url: "/crews", icon: Users2 },
];

const biohackingTools = [
  { title: "Advanced Analytics", url: "/advanced-analytics", icon: LineChart },
  { title: "Fasting Tracker", url: "/fasting", icon: Flame },
  { title: "Cold/Heat Therapy", url: "/therapy", icon: Snowflake },
  { title: "Biomarker Tracking", url: "/biomarkers", icon: Droplet },
  { title: "Biohacking Insights", url: "/biohacking-insights", icon: TrendingUp },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { addRecentTool } = useRecentTools();

  const { data: stats } = useQuery<UserStats>({
    queryKey: ['/api/users', user?.id, 'stats'],
    enabled: !!user?.id,
  });

  const iconNameMap: Record<string, string> = {
    'Dashboard': 'Home',
    'Nutrition': 'UtensilsCrossed',
    'Nutrition Tracker': 'ScanBarcode',
    'Workout Plans': 'Dumbbell',
    'Women\'s Health': 'Heart',
    'Track': 'Activity',
    'Challenges': 'Zap',
    'Daily Planner': 'ListTodo',
    'Monthly Calendar': 'CalendarDays',
    'Pantry & Fridge': 'ChefHat',
    'Habit Tracker': 'Repeat',
    'Smart Reminders': 'Bell',
    'Mood Tracker': 'SmilePlus',
    'Mood Insights': 'SmilePlus',
    'Step Counter': 'Footprints',
    'Notes': 'StickyNote',
    'N-of-1 Experiments': 'Beaker',
    'Crypto Markets': 'TrendingUp',
    'Tips': 'Lightbulb',
    'Wellness Tips': 'Lightbulb',
    'Drug Library': 'Pill',
    'Steroids & PEDs Info': 'AlertTriangle',
    'Weekly Reflection': 'Calendar',
    'Profile': 'User',
    'Leaderboards': 'TrendingUp',
    'Accountability Partners': 'Users',
    'Crews': 'Users2',
    'Recipe Library': 'Book',
    'Recipe Builder': 'ChefHat',
    'Running Circuits': 'Activity',
    'Trail Discovery': 'Mountain',
    'N+ICE Wallet': 'Coins',
    'Financial Journal': 'Wallet',
    'End of Life Credits': 'Trophy',
    'WHOOP Integration': 'Watch',
    'WHOOP Live Data': 'Radio',
    'Strava Integration': 'Bike',
    'Training Load Analysis': 'BarChart3',
    'Exercise Library': 'Dumbbell',
    'Tutorial': 'BookOpen',
    'Fasting Tracker': 'Flame',
    'Cold/Heat Therapy': 'Snowflake',
    'Biomarker Tracking': 'Droplet',
    'Biohacking Insights': 'TrendingUp',
    'Physiotherapy Library': 'Stethoscope',
    'Hydrotherapy Library': 'Waves'
  };

  const handleToolClick = (title: string, url: string, category: 'main' | 'tools') => {
    const iconName = iconNameMap[title] || 'Home';
    addRecentTool({ title, url, icon: iconName, category });
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="font-serif font-bold text-lg">MentoraI</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url} 
                      onClick={() => handleToolClick(item.title, item.url, 'main')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Health</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {healthTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Mental</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mentalTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Nutrition</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {nutritionTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Fitness</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {fitnessTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        <SidebarGroup>
          <SidebarGroupLabel>Planning</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {planningTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Tracking</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {trackingTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Activities</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {activitiesTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Social</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {socialTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Biohacking</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {biohackingTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Integrations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {integrationsTools.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url}
                      onClick={() => handleToolClick(item.title, item.url, 'tools')}
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={location === "/profile"}>
              <Link 
                href="/profile" 
                onClick={() => handleToolClick('Profile', '/profile', 'main')}
                data-testid="link-profile"
              >
                <User />
                <span>Profile</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={location === "/tutorial"}>
              <Link 
                href="/tutorial" 
                onClick={() => handleToolClick('Tutorial', '/tutorial', 'main')}
                data-testid="link-tutorial"
              >
                <BookOpen />
                <span>Tutorial</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={location === "/subscription"}>
              <Link 
                href="/subscription" 
                onClick={() => handleToolClick('Subscription', '/subscription', 'main')}
                data-testid="link-subscription"
              >
                <Crown />
                <span>Subscription</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={location === "/settings"}>
              <Link 
                href="/settings" 
                onClick={() => handleToolClick('Settings', '/settings', 'main')}
                data-testid="link-settings"
              >
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {/* N+ICE Token features disabled - marked as "coming soon" */}
        {/* <div className="mt-4">
          <CurrencyDisplay />
        </div> */}
      </SidebarFooter>
    </Sidebar>
  );
}
