import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, Dumbbell, Timer, Activity, AlertTriangle, Plus, Library, X, Info, Play, Video, Calendar, TrendingUp, ChevronRight, ChevronLeft, HelpCircle, Target, CheckCircle2, Lightbulb, RotateCcw } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTemplateNavigation } from "@/lib/template-service";
import type { WorkoutPlan, HealthMetrics, ExerciseLibrary, ExerciseCompletion, UserPreferences } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { SpeakButton } from "@/components/SpeakButton";
import { PerformanceLogDialog } from "@/components/PerformanceLogDialog";
import { PerformanceHistoryDialog } from "@/components/PerformanceHistoryDialog";
import { WorkoutSession } from "@/components/WorkoutSession";
import { CalendarDropZone } from "@/components/CalendarDropZone";
import { PostpartumNutritionGuide } from "@/components/PostpartumNutritionGuide";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

interface Exercise {
  name: string;
  description: string;
  sets: number;
  reps: string;
  muscleGroups: string[];
  muscleSubcategories?: string[];
  movementPattern: string;
  difficulty: string;
  restTime: string;
  equipment: string;
}

interface CustomExercise {
  exercise: ExerciseLibrary;
  sets: number;
  reps: string;
}

interface ExerciseDBExercise {
  exerciseId: string;
  name: string;
  gifUrl: string;
  equipments: string[];
  bodyParts: string[];
  targetMuscles: string[];
  secondaryMuscles?: string[];
  instructions: string[];
  overview?: string;
}

const EXERCISE_API_BASE = "https://exercisedb-api-teal.vercel.app/api/v1";
const MEDIA_BASE = "https://exercisedb.github.io/exercisedb-api/media";

export default function WorkoutPlans() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { getPendingTemplate, clearPendingTemplate } = useTemplateNavigation();
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(null);
  const [currentPlanIndex, setCurrentPlanIndex] = useState(0);
  const [customWorkoutOpen, setCustomWorkoutOpen] = useState(false);
  const [selectedExercises, setSelectedExercises] = useState<CustomExercise[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [selectedExercise, setSelectedExercise] = useState<ExerciseLibrary | null>(null);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);
  const [selectedExerciseForVideo, setSelectedExerciseForVideo] = useState<string>("");
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState(new Date().toISOString().split('T')[0]);
  const [restDays, setRestDays] = useState<number[]>([0, 6]); // Default: Sunday (0) and Saturday (6)
  const [performanceLogOpen, setPerformanceLogOpen] = useState(false);
  const [selectedExerciseForPerformance, setSelectedExerciseForPerformance] = useState<{ name: string; workoutPlanId: string; sets?: number; reps?: number } | null>(null);
  const [performanceHistoryOpen, setPerformanceHistoryOpen] = useState(false);
  const [selectedExerciseForHistory, setSelectedExerciseForHistory] = useState<{ name: string; reps?: number } | null>(null);
  const [workoutSessionOpen, setWorkoutSessionOpen] = useState(false);
  const [calendarDropZoneOpen, setCalendarDropZoneOpen] = useState(false);
  const [draggedWorkout, setDraggedWorkout] = useState<{ id: string; title: string } | null>(null);
  const currentDate = new Date().toISOString().split('T')[0];
  
  // Guided workout builder wizard state
  const [wizardStep, setWizardStep] = useState(0);
  const [workoutGoal, setWorkoutGoal] = useState<string>("");
  const [workoutDifficulty, setWorkoutDifficulty] = useState<string>("beginner");
  const [workoutTitle, setWorkoutTitle] = useState<string>("");

  // Fetch user preferences to get language setting
  const { data: preferences, isLoading: preferencesLoading } = useQuery<UserPreferences | null>({
    queryKey: ['/api/users', user?.id, 'preferences'],
    enabled: !!user?.id,
  });

  const userLanguage = preferences?.language || 'en';

  // Check for pending template on mount
  useEffect(() => {
    const pendingTemplate = getPendingTemplate();
    if (pendingTemplate && pendingTemplate.category === 'workout_log') {
      // Template content should be an object or array of exercises
      const content = pendingTemplate.content;
      
      // Open the custom workout dialog
      setCustomWorkoutOpen(true);
      
      // Parse template content and populate workout builder
      let exercises: any[] = [];
      let title = pendingTemplate.name;
      
      // Handle different content formats
      if (Array.isArray(content)) {
        // Content is directly an array of exercises
        exercises = content;
      } else if (content && typeof content === 'object') {
        // Content is an object with exercises property
        if (content.exercises && Array.isArray(content.exercises)) {
          exercises = content.exercises;
        }
        if (content.title) {
          title = content.title;
        }
      } else if (typeof content === 'string') {
        // Plain text template - use as title
        title = content;
      }
      
      // Convert template exercises to CustomExercise format
      const customExercises: CustomExercise[] = exercises.map((ex: any) => ({
        exercise: {
          id: `template-${Math.random()}`, // Temporary ID
          name: ex.name || ex.exerciseName || 'Exercise',
          description: ex.description || '',
          muscleGroups: Array.isArray(ex.muscleGroups) ? ex.muscleGroups : ['Full Body'],
          muscleSubcategories: ex.muscleSubcategories || [],
          movementPattern: ex.movementPattern || 'compound',
          difficulty: ex.difficulty || 'intermediate',
          equipment: ex.equipment || 'bodyweight',
          videoUrl: ex.videoUrl || null,
          createdAt: null,
        } as ExerciseLibrary,
        sets: typeof ex.sets === 'number' ? ex.sets : 3,
        reps: ex.reps ? String(ex.reps) : '10-12',
      }));
      
      // Populate form state
      if (customExercises.length > 0) {
        setSelectedExercises(customExercises);
        setWizardStep(2); // Skip to review step
      }
      
      setWorkoutTitle(title);
      setAppliedTemplateId(pendingTemplate.id);
      clearPendingTemplate();
      
      toast({
        title: "Template Applied",
        description: `Loaded "${pendingTemplate.name}" with ${customExercises.length} exercise${customExercises.length === 1 ? '' : 's'}`,
      });
    }
  }, []); // Run only on mount

  // Fetch exercise video from ExerciseDB (API limit is 100) and translate to English if needed
  const { data: exerciseVideo, isLoading: videoLoading } = useQuery<ExerciseDBExercise | null>({
    queryKey: ['exercisedb-search', selectedExerciseForVideo, userLanguage],
    queryFn: async () => {
      if (!selectedExerciseForVideo) return null;
      
      // Fetch exercises from ExerciseDB
      const response = await fetch(`${EXERCISE_API_BASE}/exercises?limit=100`);
      if (!response.ok) return null;
      
      const json = await response.json();
      const spanishExercises: ExerciseDBExercise[] = json.data || [];
      
      let exercises = spanishExercises;

      // Only translate to English if user preference is 'en'
      if (userLanguage === 'en') {
        const translationResponse = await fetch('/api/exercises/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ exercises: spanishExercises }),
          credentials: 'include',
        });

        if (translationResponse.ok) {
          const { exercises: translatedExercises } = await translationResponse.json();
          exercises = translatedExercises;
        }
      }
      
      // Improved search for matching exercise by name with equipment variations
      const normalizeExerciseName = (name: string): string => {
        // Remove common equipment and modifier words to get core exercise name
        const equipmentWords = [
          'barbell', 'dumbbell', 'cable', 'smith machine', 'machine', 
          'on', 'using', 'with', 'band', 'kettlebell', 'ez bar', 'trap bar',
          'bodyweight', 'assisted', 'weighted', 'resistance', 'incline', 
          'decline', 'flat', 'seated', 'standing', 'lying', 'single arm',
          'alternating', 'unilateral', 'bilateral', 'de', 'con', 'en', 'el', 'la'
        ];
        
        let normalized = name.toLowerCase().trim();
        
        // Remove equipment words
        equipmentWords.forEach(word => {
          const regex = new RegExp(`\\b${word}\\b`, 'gi');
          normalized = normalized.replace(regex, '').trim();
        });
        
        // Clean up multiple spaces
        normalized = normalized.replace(/\s+/g, ' ').trim();
        
        return normalized;
      };

      const searchTerm = selectedExerciseForVideo.toLowerCase().trim();
      const normalizedSearch = normalizeExerciseName(selectedExerciseForVideo);
      
      // Try multiple matching strategies in order of precision
      let match = null;
      
      // 1. Exact match (case-insensitive)
      match = exercises.find(ex => ex.name.toLowerCase() === searchTerm);
      if (match) return match;
      
      // 2. Normalized core exercise name match
      match = exercises.find(ex => {
        const normalizedEx = normalizeExerciseName(ex.name);
        return normalizedEx === normalizedSearch || 
               (normalizedEx && normalizedSearch && normalizedEx.includes(normalizedSearch)) ||
               (normalizedEx && normalizedSearch && normalizedSearch.includes(normalizedEx));
      });
      if (match) return match;
      
      // 3. Word-based partial match (all words from search must appear in exercise name)
      const searchWords = searchTerm.split(' ').filter(w => w.length > 2); // Skip short words
      match = exercises.find(ex => {
        const exName = ex.name.toLowerCase();
        return searchWords.every(word => exName.includes(word));
      });
      if (match) return match;
      
      // 4. Original partial match fallback
      match = exercises.find(ex => 
        ex.name.toLowerCase().includes(searchTerm) || 
        searchTerm.includes(ex.name.toLowerCase())
      );
      
      return match || null;
    },
    enabled: videoDialogOpen && !!selectedExerciseForVideo && !preferencesLoading, // Wait for preferences to load
    staleTime: 1000 * 60 * 60 * 24, // Cache for 24 hours (translations are expensive)
  });

  const { data: plans, isLoading: plansLoading } = useQuery<WorkoutPlan[]>({
    queryKey: [`/api/users/${user?.id}/workout-plans`],
    enabled: !!user,
  });

  const { data: healthMetrics } = useQuery<HealthMetrics>({
    queryKey: [`/api/users/${user?.id}/health-metrics`],
    enabled: !!user,
  });

  const { data: exerciseLibrary = [], isLoading: libraryLoading } = useQuery<ExerciseLibrary[]>({
    queryKey: [
      '/api/exercise-library',
      categoryFilter === 'all' ? undefined : categoryFilter,
      difficultyFilter === 'all' ? undefined : difficultyFilter
    ],
    enabled: !!user && customWorkoutOpen,
  });

  const seedLibraryMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/exercise-library/seed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exercise-library'] });
      toast({
        title: "Exercise Library Seeded",
        description: "Exercise library has been populated with common exercises.",
      });
    },
  });

  const createCustomWorkoutMutation = useMutation({
    mutationFn: async (exercises: CustomExercise[]) => {
      const workoutExercises = exercises.map(({ exercise, sets, reps }) => ({
        name: exercise.name,
        description: exercise.description,
        sets,
        reps,
        muscleGroups: exercise.muscleGroups,
        muscleSubcategories: exercise.muscleSubcategories || [],
        movementPattern: exercise.movementPattern,
        difficulty: exercise.difficulty,
        restTime: "60 seconds",
        equipment: exercise.equipment
      }));

      return await apiRequest('POST', `/api/users/${user?.id}/workout-plans`, {
        exercises: workoutExercises,
        totalDuration: exercises.length * 5,
        difficulty: "custom",
        focus: "custom workout"
      });
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      
      // If a template was applied, increment its usage count AFTER successful save
      if (appliedTemplateId) {
        try {
          await apiRequest('POST', `/api/templates/${appliedTemplateId}/use`, {});
          queryClient.invalidateQueries({ queryKey: [`/api/templates`] });
        } catch (error) {
          console.error('Failed to update template usage:', error);
        }
        setAppliedTemplateId(null); // Clear after successful save
      }
      
      setCustomWorkoutOpen(false);
      setSelectedExercises([]);
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: "Custom workout created!",
      });
    },
  });

  const generatePlanMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/generate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: "New workout plan generated!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate workout plan. Please complete your profile first.",
        variant: "destructive",
      });
    },
  });

  const loadRockHardMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/seed-rock-hard`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: `Loaded ${data.count} professional workout routines from Rock Hard Training Program!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load Rock Hard workouts",
        variant: "destructive",
      });
    },
  });

  const loadHomeworkMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/seed-homework`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: "Loaded Homework Program with weights in lbs and kg!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load Homework workout",
        variant: "destructive",
      });
    },
  });

  const loadAdvancedProgramMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/advanced-program`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: `Loaded ${data.count} workouts from 3-Day Advanced Program!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load Advanced Program",
        variant: "destructive",
      });
    },
  });

  const loadIntenseShredMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/intense-shred`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: `Loaded ${data.count} workouts from Intense Shred 5-Day Program!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load Intense Shred Program",
        variant: "destructive",
      });
    },
  });

  const loadPushPullLegsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/push-pull-legs`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: `Loaded ${data.count} workouts from Push/Pull/Legs Program!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load Push/Pull/Legs Program",
        variant: "destructive",
      });
    },
  });

  const loadForTheLadiesMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/for-the-ladies`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: `Loaded ${data.count} workouts from For The Ladies 5-Day Program!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load For The Ladies Program",
        variant: "destructive",
      });
    },
  });

  const loadForTheLadiesAdvancedMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/for-the-ladies-advanced`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: `Loaded ${data.count} workouts from For The Ladies - Advanced 5-Day Program!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load For The Ladies Advanced Program",
        variant: "destructive",
      });
    },
  });

  const loadShoulderRehabMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/shoulder-rehab`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: `Loaded ${data.count} workouts from Shoulder Rehabilitation Program!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load Shoulder Rehab Program",
        variant: "destructive",
      });
    },
  });

  const loadPostpartumRecoveryMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/workout-plans/postpartum-recovery`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/workout-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: `Loaded ${data.count} workouts from Postpartum Recovery Program!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load Postpartum Recovery Program",
        variant: "destructive",
      });
    },
  });

  const currentPlan = plans && plans.length > 0 ? plans[currentPlanIndex] : null;
  const exercises = currentPlan?.exercises as Exercise[] | undefined;

  // Fetch exercise completions for current workout plan
  const { data: exerciseCompletions = [] } = useQuery<ExerciseCompletion[]>({
    queryKey: [`/api/users/${user?.id}/workout-plans/${currentPlan?.id}/completions`, currentDate],
    enabled: !!user && !!currentPlan,
  });

  // Toggle exercise completion
  const toggleCompletionMutation = useMutation({
    mutationFn: async ({ workoutPlanId, exerciseName }: { workoutPlanId: string; exerciseName: string }) => {
      return await apiRequest('POST', `/api/users/${user?.id}/workout-plans/${workoutPlanId}/completions/toggle`, {
        exerciseName,
        date: currentDate
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [`/api/users/${user?.id}/workout-plans/${variables.workoutPlanId}/completions`, currentDate] 
      });
    },
  });

  // Log exercise performance
  const logPerformanceMutation = useMutation({
    mutationFn: async (performance: {
      workoutPlanId: string;
      exerciseName: string;
      date: string;
      sets: Array<{ setNumber: number; reps: number; weight: number }>;
      difficultyRating: number;
      notes: string;
    }) => {
      // Log each set as a separate performance entry
      const promises = performance.sets.map(set => 
        apiRequest('POST', `/api/users/${user?.id}/exercise-performance`, {
          workoutPlanId: performance.workoutPlanId,
          exerciseName: performance.exerciseName,
          date: performance.date,
          setNumber: set.setNumber,
          repsCompleted: set.reps,
          weightUsed: set.weight,
          difficultyRating: performance.difficultyRating,
          notes: performance.notes
        })
      );
      return await Promise.all(promises);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Exercise performance logged!",
      });
      setPerformanceLogOpen(false);
      setSelectedExerciseForPerformance(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to log performance",
        variant: "destructive",
      });
    },
  });

  // Schedule workout to calendar
  const scheduleToCalendarMutation = useMutation({
    mutationFn: async ({ programName, startDate, restDays }: { programName: string; startDate: string; restDays: number[] }) => {
      return await apiRequest('POST', `/api/users/${user?.id}/workout-plans/schedule-program`, {
        programName,
        startDate,
        restDays
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ 
        predicate: (query) => 
          query.queryKey[0] === '/api/users' && 
          query.queryKey[1] === user?.id && 
          query.queryKey[2] === 'calendar-events'
      });
      setScheduleDialogOpen(false);
      toast({
        title: "Success",
        description: `${data.count} workout${data.count > 1 ? 's' : ''} scheduled to calendar`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to schedule workout",
        variant: "destructive",
      });
    },
  });

  // Schedule single workout to specific date (for drag and drop)
  const scheduleSingleWorkoutMutation = useMutation({
    mutationFn: async ({ workoutPlanId, date }: { workoutPlanId: string; date: string }) => {
      return await apiRequest('POST', `/api/users/${user?.id}/calendar-events`, {
        title: draggedWorkout?.title || 'Workout',
        date,
        eventType: 'workout',
        workoutPlanId,
        color: '#3B82F6'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        predicate: (query) => 
          query.queryKey[0] === '/api/users' && 
          query.queryKey[1] === user?.id && 
          query.queryKey[2] === 'calendar-events'
      });
      toast({ 
        title: "Scheduled", 
        description: `${draggedWorkout?.title || 'Workout'} added to your calendar` 
      });
      setCalendarDropZoneOpen(false);
      setDraggedWorkout(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to schedule workout",
        variant: "destructive",
      });
    },
  });

  // Drag handlers
  const handleDragStart = (workoutId: string, workoutTitle: string, e: React.DragEvent) => {
    e.stopPropagation();
    setDraggedWorkout({ id: workoutId, title: workoutTitle });
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/html', e.currentTarget.innerHTML);
    
    // Open calendar drop zone after a short delay
    setTimeout(() => {
      setCalendarDropZoneOpen(true);
    }, 100);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    // If no drop occurred (drag was cancelled), close the calendar
    if (e.dataTransfer.dropEffect === 'none') {
      setTimeout(() => {
        setCalendarDropZoneOpen(false);
        setDraggedWorkout(null);
      }, 100);
    }
  };

  const handleCalendarDrop = (date: string) => {
    if (draggedWorkout) {
      // Capture title before state clears
      const workoutTitle = draggedWorkout.title;
      scheduleSingleWorkoutMutation.mutate({
        workoutPlanId: draggedWorkout.id,
        date
      });
    }
  };

  // Check if an exercise is completed
  const isExerciseCompleted = (exerciseName: string) => {
    return exerciseCompletions.some(
      (completion) => completion.exerciseName === exerciseName
    );
  };

  // Group workout plans by program (e.g., "Intense Shred", "Full-Body Blast", etc.)
  const groupedPlans = plans?.reduce((acc, plan) => {
    // Extract program name from title, handling hyphenated names correctly
    // Uses greedy matching to capture full program name including hyphens
    // "Intense Shred - Day 1: Chest & Abs" -> "Intense Shred"
    // "Full-Body Blast - Day 2: Arms" -> "Full-Body Blast"
    const title = (plan as any).title || plan.focus || 'Custom Workout';
    
    // Greedy match (.+) captures everything up to the last " - Day X" or " - [Pattern]"
    const dayMatch = title.match(/^(.+)\s+-\s+Day\s+\d+/i);
    const otherMatch = title.match(/^(.+)\s+-\s+([A-Z][A-Za-z\s]+(?:Protocol|Session|Cardio))/i);
    
    const programName = (dayMatch ? dayMatch[1] : (otherMatch ? otherMatch[1] : title)).trim();
    
    if (!acc[programName]) {
      acc[programName] = [];
    }
    acc[programName].push(plan);
    return acc;
  }, {} as Record<string, WorkoutPlan[]>) || {};

  // Check if current plan is part of a multi-day program
  const currentProgramName = Object.keys(groupedPlans).find(key => 
    groupedPlans[key].includes(currentPlan!)
  );
  const currentProgram = currentProgramName ? groupedPlans[currentProgramName] : [currentPlan].filter(Boolean);
  const isMultiDayProgram = currentProgram.length > 1;
  
  // Extract day number from title for sorting
  const getDayNumber = (plan: WorkoutPlan | null) => {
    if (!plan) return 999;
    const title = (plan as any).title || plan.focus || '';
    const match = title.match(/Day\s*(\d+)/i);
    return match ? parseInt(match[1]) : 999; // Non-day workouts (like HIIT) go last
  };
  
  // Sort current program by day number and deduplicate by title
  const sortedCurrentProgram = [...currentProgram]
    .filter((p): p is WorkoutPlan => p !== null)
    .reduce((acc, plan) => {
      const title = (plan as any).title || plan.focus || '';
      if (!acc.some(p => ((p as any).title || p.focus || '') === title)) {
        acc.push(plan);
      }
      return acc;
    }, [] as WorkoutPlan[])
    .sort((a, b) => getDayNumber(a) - getDayNumber(b));

  const handleShuffle = () => {
    if (plans && plans.length > 1) {
      setCurrentPlanIndex((prev) => (prev + 1) % plans.length);
      toast({
        title: "Shuffled",
        description: "Showing a different workout plan",
      });
    } else {
      toast({
        title: "No other plans",
        description: "Generate more plans to shuffle between them",
      });
    }
  };

  const difficultyColors = {
    beginner: "bg-green-500/20 text-green-700 dark:text-green-400",
    intermediate: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",
    advanced: "bg-red-500/20 text-red-700 dark:text-red-400",
  };

  // Workout templates for guided builder
  const workoutTemplates = {
    "full-body": {
      name: "Full Body",
      description: "Train all major muscle groups in one session - perfect for beginners or 2-3 days per week",
      muscleGroups: ["chest", "back", "legs", "shoulders", "arms"],
      exerciseCount: "5-7 exercises",
      recommended: ["beginner", "intermediate"],
      suggestedCategories: ["chest", "back", "legs", "shoulders"],
    },
    "upper-lower": {
      name: "Upper/Lower Split",
      description: "Separate upper body and lower body training - ideal for 4 days per week",
      muscleGroups: ["chest", "back", "shoulders", "arms", "legs"],
      exerciseCount: "6-8 exercises per day",
      recommended: ["intermediate", "advanced"],
      suggestedCategories: ["chest", "back", "shoulders", "arms", "legs"],
    },
    "push-pull-legs": {
      name: "Push/Pull/Legs",
      description: "Push (chest/shoulders/triceps), Pull (back/biceps), Legs - classic 3 or 6-day split",
      muscleGroups: ["chest", "shoulders", "back", "arms", "legs"],
      exerciseCount: "5-7 exercises per day",
      recommended: ["intermediate", "advanced"],
      suggestedCategories: ["chest", "shoulders", "back", "arms", "legs"],
    },
    "rehabilitation": {
      name: "Rehabilitation",
      description: "Gentle, controlled movements for injury recovery and mobility work",
      muscleGroups: ["targeted area"],
      exerciseCount: "4-6 exercises",
      recommended: ["beginner"],
      suggestedCategories: ["legs", "shoulders", "core"],
    },
    "custom": {
      name: "Custom",
      description: "Start from scratch and hand-pick every exercise",
      muscleGroups: [],
      exerciseCount: "Your choice",
      recommended: ["all"],
      suggestedCategories: [],
    }
  };

  // Track if exercises need auto-population
  const [needsAutoPopulation, setNeedsAutoPopulation] = useState(false);

  // Auto-populate exercises when library loads and user is on step 2
  useEffect(() => {
    if (
      needsAutoPopulation &&
      wizardStep === 1 &&
      workoutGoal &&
      workoutGoal !== "custom" &&
      exerciseLibrary.length > 0 &&
      selectedExercises.length === 0 // Only auto-populate if no exercises selected yet
    ) {
      const template = workoutTemplates[workoutGoal as keyof typeof workoutTemplates];
      if (template && template.suggestedCategories) {
        // Get one exercise from each suggested category
        const selectedExs: CustomExercise[] = [];
        template.suggestedCategories.forEach((category) => {
          const exercise = exerciseLibrary.find(ex => 
            ex.category.toLowerCase() === category.toLowerCase() &&
            !selectedExs.some(se => se.exercise.id === ex.id)
          );
          if (exercise) {
            selectedExs.push({
              exercise,
              sets: 3,
              reps: "10-12",
            });
          }
        });
        
        if (selectedExs.length > 0) {
          setSelectedExercises(selectedExs);
          toast({
            title: "Exercises Pre-selected",
            description: `Added ${selectedExs.length} exercises based on ${template.name} template`,
          });
        }
      }
      setNeedsAutoPopulation(false);
    }
  }, [needsAutoPopulation, wizardStep, workoutGoal, exerciseLibrary, selectedExercises.length]);

  // Calculate muscle group balance
  const getMuscleGroupBalance = (exercises: CustomExercise[]) => {
    const groups: Record<string, number> = {
      chest: 0,
      back: 0,
      legs: 0,
      shoulders: 0,
      arms: 0,
      core: 0,
    };
    
    exercises.forEach(({ exercise }) => {
      const category = exercise.category.toLowerCase();
      if (groups[category] !== undefined) {
        groups[category] += 1;
      }
    });
    
    return groups;
  };

  // Get balance recommendations
  const getBalanceRecommendations = (balance: Record<string, number>) => {
    const recommendations: string[] = [];
    const total = Object.values(balance).reduce((a, b) => a + b, 0);
    
    if (total === 0) return ["Add exercises to start building your workout"];
    
    // Check for missing major groups
    if (workoutGoal === "full-body") {
      if (balance.chest === 0) recommendations.push("Add at least 1 chest exercise");
      if (balance.back === 0) recommendations.push("Add at least 1 back exercise");
      if (balance.legs === 0) recommendations.push("Add at least 1 leg exercise");
    }
    
    // Check for imbalances
    if (balance.chest > 0 && balance.back === 0) {
      recommendations.push("Balance pushing with pulling exercises (add back work)");
    }
    if (balance.back > 0 && balance.chest === 0 && workoutGoal === "full-body") {
      recommendations.push("Add chest exercises to balance pulling movements");
    }
    
    if (recommendations.length === 0) {
      recommendations.push("Great balance! Feel free to add more exercises or proceed to create your workout");
    }
    
    return recommendations;
  };

  // Reset wizard state
  const resetWizard = () => {
    setWizardStep(0);
    setWorkoutGoal("");
    setWorkoutDifficulty("beginner");
    setWorkoutTitle("");
    setSelectedExercises([]);
    setCategoryFilter("all");
    setDifficultyFilter("all");
  };

  // Authentication guard - prevent rendering if not logged in
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="p-6 max-w-md text-center">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground mb-4">
            Please log in to access workout plans
          </p>
          <Button onClick={() => window.location.href = "/login"} data-testid="button-login">
            Go to Login
          </Button>
        </Card>
      </div>
    );
  }

  if (plansLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold">Workout Plans</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">AI-powered personalized training</p>
            <p className="mt-3 text-xs sm:text-sm text-orange-600 dark:text-orange-400 font-medium flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Always stretch the muscle groups you intend to train to reduce chance of injury and get proper range of motion</span>
            </p>
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold" data-testid="heading-workout-plans">Workout Plans</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base" data-testid="text-subtitle">Pre-built programs and custom workouts</p>
          <div className="mt-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3" data-testid="text-safety-reminder">
            <p className="text-xs sm:text-sm text-orange-800 dark:text-orange-200 font-medium flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span className="break-words">Always stretch the muscle groups you intend to train to reduce chance of injury and get proper range of motion</span>
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap gap-2 w-full md:w-auto">
          <Button 
            variant="outline"
            onClick={() => loadRockHardMutation.mutate()}
            disabled={loadRockHardMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-rock-hard"
          >
            <Dumbbell className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadRockHardMutation.isPending ? "Loading..." : "Rock Hard"}</span>
          </Button>
          <Button 
            variant="outline"
            onClick={() => loadHomeworkMutation.mutate()}
            disabled={loadHomeworkMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-homework"
          >
            <Activity className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadHomeworkMutation.isPending ? "Loading..." : "Homework"}</span>
          </Button>
          <Button 
            variant="outline"
            onClick={() => loadAdvancedProgramMutation.mutate()}
            disabled={loadAdvancedProgramMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-advanced-program"
          >
            <Dumbbell className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadAdvancedProgramMutation.isPending ? "Loading..." : "3-Day Advanced"}</span>
          </Button>
          <Button 
            variant="outline"
            onClick={() => loadIntenseShredMutation.mutate()}
            disabled={loadIntenseShredMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-intense-shred"
          >
            <Activity className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadIntenseShredMutation.isPending ? "Loading..." : "Intense Shred"}</span>
          </Button>
          <Button 
            variant="outline"
            onClick={() => loadPushPullLegsMutation.mutate()}
            disabled={loadPushPullLegsMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-push-pull-legs"
          >
            <Dumbbell className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadPushPullLegsMutation.isPending ? "Loading..." : "Push/Pull/Legs"}</span>
          </Button>
          <Button 
            variant="outline"
            onClick={() => loadForTheLadiesMutation.mutate()}
            disabled={loadForTheLadiesMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-for-the-ladies"
          >
            <Activity className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadForTheLadiesMutation.isPending ? "Loading..." : "For The Ladies"}</span>
          </Button>
          <Button 
            variant="outline"
            onClick={() => loadForTheLadiesAdvancedMutation.mutate()}
            disabled={loadForTheLadiesAdvancedMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-for-the-ladies-advanced"
          >
            <Activity className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadForTheLadiesAdvancedMutation.isPending ? "Loading..." : "Ladies Advanced"}</span>
          </Button>
          <Button 
            variant="outline"
            onClick={() => loadShoulderRehabMutation.mutate()}
            disabled={loadShoulderRehabMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-shoulder-rehab"
          >
            <Activity className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadShoulderRehabMutation.isPending ? "Loading..." : "Shoulder Rehab"}</span>
          </Button>
          <Button 
            variant="outline"
            onClick={() => loadPostpartumRecoveryMutation.mutate()}
            disabled={loadPostpartumRecoveryMutation.isPending}
            className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3"
            data-testid="button-load-postpartum-recovery"
          >
            <Activity className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
            <span className="break-words text-left">{loadPostpartumRecoveryMutation.isPending ? "Loading..." : "Core Restoration"}</span>
          </Button>
          <Dialog open={customWorkoutOpen} onOpenChange={(open) => {
            setCustomWorkoutOpen(open);
            if (!open) resetWizard();
          }}>
            <DialogTrigger asChild>
              <Button variant="outline" className="text-xs sm:text-sm whitespace-normal h-auto py-2 px-3" data-testid="button-create-custom-workout">
                <Target className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="break-words text-left">Build Custom</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[90vh]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Guided Workout Builder
                </DialogTitle>
                <DialogDescription>
                  Step-by-step workout creation with expert guidance and templates
                </DialogDescription>
              </DialogHeader>
              
              {/* Progress indicator */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Step {wizardStep + 1} of 3</span>
                  <span>{wizardStep === 0 ? "Choose Goal" : wizardStep === 1 ? "Select Exercises" : "Review & Create"}</span>
                </div>
                <Progress value={((wizardStep + 1) / 3) * 100} className="h-2" />
              </div>
              
              <div className="space-y-4">
                {/* Step 1: Choose Workout Goal & Template */}
                {wizardStep === 0 && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <Lightbulb className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Start with a Template</h4>
                          <p className="text-sm text-blue-700 dark:text-blue-300">
                            Templates provide a proven structure for your workout. Choose one that matches your goals and experience level.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-base font-semibold">Choose Your Workout Type</Label>
                      <div className="grid gap-3 md:grid-cols-2">
                        {Object.entries(workoutTemplates).map(([key, template]) => (
                          <Card
                            key={key}
                            className={`p-4 cursor-pointer transition-all hover-elevate active-elevate-2 ${
                              workoutGoal === key ? "ring-2 ring-primary" : ""
                            }`}
                            onClick={() => setWorkoutGoal(key)}
                            data-testid={`card-template-${key}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h4 className="font-semibold">{template.name}</h4>
                                  {workoutGoal === key && (
                                    <CheckCircle2 className="h-4 w-4 text-primary" />
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mb-3">{template.description}</p>
                                <div className="space-y-1">
                                  <div className="text-xs flex items-center gap-2">
                                    <span className="text-muted-foreground">Exercises:</span>
                                    <span className="font-medium">{template.exerciseCount}</span>
                                  </div>
                                  <div className="flex gap-1 flex-wrap">
                                    {template.recommended.map((level) => (
                                      <Badge key={level} variant="secondary" className="text-xs">
                                        {level}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="workout-title" className="text-base font-semibold">
                        Workout Title (Optional)
                      </Label>
                      <Input
                        id="workout-title"
                        placeholder="e.g., Monday Upper Body, Leg Day, etc."
                        value={workoutTitle}
                        onChange={(e) => setWorkoutTitle(e.target.value)}
                        data-testid="input-workout-title"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label className="text-base font-semibold">Your Experience Level</Label>
                      <Select value={workoutDifficulty} onValueChange={setWorkoutDifficulty}>
                        <SelectTrigger data-testid="select-workout-difficulty">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner - New to training</SelectItem>
                          <SelectItem value="intermediate">Intermediate - 6+ months experience</SelectItem>
                          <SelectItem value="advanced">Advanced - 2+ years experience</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Step 2: Select Exercises */}
                {wizardStep === 1 && (
                  <div className="space-y-4">
                    {/* Educational tip */}
                    <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <HelpCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">Exercise Selection Tips</h4>
                          <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
                            <li>• <strong>Sets:</strong> 3-4 sets for muscle building, 2-3 for endurance</li>
                            <li>• <strong>Reps:</strong> 6-8 for strength, 8-12 for muscle, 12-15 for endurance</li>
                            <li>• <strong>Balance:</strong> Match push/pull exercises to prevent imbalances</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Filters */}
                    <div className="flex gap-4 flex-wrap">
                      <div className="flex-1 min-w-[200px]">
                        <Label>Category</Label>
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                          <SelectTrigger data-testid="select-category-filter">
                            <SelectValue placeholder="All categories" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All categories</SelectItem>
                            <SelectItem value="chest">Chest</SelectItem>
                            <SelectItem value="back">Back</SelectItem>
                            <SelectItem value="legs">Legs</SelectItem>
                            <SelectItem value="shoulders">Shoulders</SelectItem>
                            <SelectItem value="arms">Arms</SelectItem>
                            <SelectItem value="core">Core</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex-1 min-w-[200px]">
                        <Label>Difficulty</Label>
                        <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                          <SelectTrigger data-testid="select-difficulty-filter">
                            <SelectValue placeholder="All levels" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All levels</SelectItem>
                            <SelectItem value="beginner">Beginner</SelectItem>
                            <SelectItem value="intermediate">Intermediate</SelectItem>
                            <SelectItem value="advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {exerciseLibrary.length === 0 && !libraryLoading && (
                        <Button 
                          onClick={() => seedLibraryMutation.mutate()} 
                          disabled={seedLibraryMutation.isPending}
                          data-testid="button-seed-library"
                        >
                          {seedLibraryMutation.isPending ? "Seeding..." : "Seed Library"}
                        </Button>
                      )}
                    </div>

                {/* Exercise Library */}
                <ScrollArea className="h-[300px] border rounded-md p-4">
                  {libraryLoading ? (
                    <div className="space-y-2">
                      {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
                    </div>
                  ) : exerciseLibrary.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <Library className="h-12 w-12 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No exercises in library. Click "Seed Library" to add exercises.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {exerciseLibrary.map((exercise) => (
                        <Card key={exercise.id} className="p-3 hover-elevate active-elevate-2" data-testid={`card-exercise-${exercise.id}`}>
                          <div className="flex items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-semibold text-sm sm:text-base break-words">{exercise.name}</h4>
                                  <p className="text-xs text-muted-foreground mt-1 break-words">{exercise.description}</p>
                                </div>
                                <div className="flex gap-1 flex-shrink-0">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setSelectedExercise(exercise)}
                                    data-testid={`button-view-exercise-${exercise.id}`}
                                  >
                                    <Info className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      const exists = selectedExercises.find(e => e.exercise.id === exercise.id);
                                      if (!exists) {
                                        setSelectedExercises([...selectedExercises, { exercise, sets: 3, reps: "10-12" }]);
                                        toast({
                                          title: "Added",
                                          description: `${exercise.name} added to workout`,
                                        });
                                      }
                                    }}
                                    disabled={selectedExercises.some(e => e.exercise.id === exercise.id)}
                                    data-testid={`button-add-exercise-${exercise.id}`}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                              <div className="flex gap-1 sm:gap-2 mt-2 flex-wrap">
                                <Badge variant="outline" className="text-xs">{exercise.category}</Badge>
                                <Badge variant="outline" className="text-xs">{exercise.difficulty}</Badge>
                                <Badge variant="outline" className="text-xs">{exercise.equipment}</Badge>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </ScrollArea>

                {/* Selected Exercises */}
                {selectedExercises.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">Selected Exercises ({selectedExercises.length})</h4>
                      {workoutGoal && workoutGoal !== "custom" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (window.confirm(`Reset to ${workoutTemplates[workoutGoal as keyof typeof workoutTemplates]?.name} template defaults? This will clear your current selections.`)) {
                              setSelectedExercises([]);
                              setNeedsAutoPopulation(true);
                              toast({
                                title: "Reset",
                                description: "Resetting to template defaults...",
                              });
                            }
                          }}
                          data-testid="button-reset-template"
                        >
                          <RotateCcw className="h-3 w-3 mr-2" />
                          Reset to Template
                        </Button>
                      )}
                    </div>
                    <ScrollArea className="h-[150px] border rounded-md p-4">
                      <div className="space-y-2">
                        {selectedExercises.map((item, index) => (
                          <Card key={index} className="p-3" data-testid={`card-selected-exercise-${index}`}>
                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                <h5 className="font-medium text-sm">{item.exercise.name}</h5>
                              </div>
                              <div className="flex gap-2 items-center">
                                <div className="w-20">
                                  <Input
                                    type="number"
                                    value={item.sets}
                                    onChange={(e) => {
                                      const newSelected = [...selectedExercises];
                                      newSelected[index].sets = parseInt(e.target.value) || 3;
                                      setSelectedExercises(newSelected);
                                    }}
                                    placeholder="Sets"
                                    className="h-8 text-xs"
                                    data-testid={`input-sets-${index}`}
                                  />
                                </div>
                                <div className="w-24">
                                  <Input
                                    value={item.reps}
                                    onChange={(e) => {
                                      const newSelected = [...selectedExercises];
                                      newSelected[index].reps = e.target.value;
                                      setSelectedExercises(newSelected);
                                    }}
                                    placeholder="Reps"
                                    className="h-8 text-xs"
                                    data-testid={`input-reps-${index}`}
                                  />
                                </div>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => {
                                    setSelectedExercises(selectedExercises.filter((_, i) => i !== index));
                                  }}
                                  data-testid={`button-remove-exercise-${index}`}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {/* Muscle Balance Feedback */}
                {selectedExercises.length > 0 && (
                  <Card className="p-4 bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      Muscle Group Balance
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                      {Object.entries(getMuscleGroupBalance(selectedExercises)).map(([muscle, count]) => (
                        count > 0 ? (
                          <div key={muscle} className="flex items-center justify-between p-2 bg-white dark:bg-gray-900 rounded">
                            <span className="text-sm capitalize">{muscle}</span>
                            <Badge variant="secondary">{count}</Badge>
                          </div>
                        ) : null
                      ))}
                    </div>
                    <div className="space-y-1">
                      {getBalanceRecommendations(getMuscleGroupBalance(selectedExercises)).map((rec, i) => (
                        <p key={i} className="text-xs text-green-700 dark:text-green-300 flex items-start gap-2">
                          <span className="mt-0.5">•</span>
                          <span>{rec}</span>
                        </p>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            )}

                {/* Step 3: Review & Create */}
                {wizardStep === 2 && (
                  <div className="space-y-4">
                    <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-semibold text-green-900 dark:text-green-100 mb-1">Review Your Workout</h4>
                          <p className="text-sm text-green-700 dark:text-green-300">
                            Double-check your exercise selection and adjust sets/reps if needed before creating your workout.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm text-muted-foreground">Workout Type</Label>
                        <p className="font-medium capitalize">{workoutTemplates[workoutGoal as keyof typeof workoutTemplates]?.name || "Custom"}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Title</Label>
                        <p className="font-medium">{workoutTitle || "Untitled Workout"}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Difficulty</Label>
                        <Badge className={difficultyColors[workoutDifficulty as keyof typeof difficultyColors]}>{workoutDifficulty}</Badge>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Selected Exercises ({selectedExercises.length})</h4>
                      <ScrollArea className="h-[250px] border rounded-md p-4">
                        <div className="space-y-2">
                          {selectedExercises.map((item, index) => (
                            <Card key={index} className="p-3">
                              <div className="space-y-2">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <h5 className="font-medium">{index + 1}. {item.exercise.name}</h5>
                                    <p className="text-xs text-muted-foreground mt-1">{item.exercise.description}</p>
                                  </div>
                                </div>
                                <div className="flex gap-4 text-sm">
                                  <div>
                                    <span className="text-muted-foreground">Sets:</span>
                                    <span className="ml-2 font-medium">{item.sets}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Reps:</span>
                                    <span className="ml-2 font-medium">{item.reps}</span>
                                  </div>
                                  <div>
                                    <Badge variant="outline" className="text-xs">{item.exercise.category}</Badge>
                                  </div>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>

                    {/* Final muscle balance check */}
                    <Card className="p-4 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Target className="h-4 w-4" />
                        Muscle Group Coverage
                      </h4>
                      <div className="flex gap-2 flex-wrap">
                        {Object.entries(getMuscleGroupBalance(selectedExercises)).map(([muscle, count]) => (
                          count > 0 && (
                            <Badge key={muscle} variant="secondary" className="capitalize">
                              {muscle}: {count}
                            </Badge>
                          )
                        ))}
                      </div>
                    </Card>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => setWizardStep(prev => Math.max(0, prev - 1))}
                    disabled={wizardStep === 0}
                    data-testid="button-wizard-back"
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                  
                  {wizardStep < 2 ? (
                    <Button
                      onClick={() => {
                        if (wizardStep === 0 && !workoutGoal) {
                          toast({
                            title: "Select a workout type",
                            description: "Please choose a template to continue",
                            variant: "destructive",
                          });
                          return;
                        }
                        
                        // Trigger auto-population when moving from step 0 to step 1
                        if (wizardStep === 0 && workoutGoal) {
                          setWizardStep(1);
                          setNeedsAutoPopulation(true);
                          return;
                        }
                        
                        if (wizardStep === 1 && selectedExercises.length === 0) {
                          toast({
                            title: "Add exercises",
                            description: "Please select at least one exercise",
                            variant: "destructive",
                          });
                          return;
                        }
                        setWizardStep(prev => prev + 1);
                      }}
                      data-testid="button-wizard-next"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  ) : (
                    <Button
                      onClick={() => createCustomWorkoutMutation.mutate(selectedExercises)}
                      disabled={createCustomWorkoutMutation.isPending || selectedExercises.length === 0}
                      data-testid="button-wizard-create"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      {createCustomWorkoutMutation.isPending ? "Creating..." : "Create Workout"}
                    </Button>
                  )}
                </div>
              </div>

              {/* Exercise Detail Dialog */}
              {selectedExercise && (
                <Dialog open={!!selectedExercise} onOpenChange={() => setSelectedExercise(null)}>
                  <DialogContent className="max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>{selectedExercise.name}</DialogTitle>
                      <DialogDescription>{selectedExercise.description}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      {selectedExercise.videoUrl && (
                        <div className="aspect-video w-full rounded-lg overflow-hidden bg-muted">
                          <iframe
                            src={selectedExercise.videoUrl}
                            title={`${selectedExercise.name} video tutorial`}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      )}
                      <div>
                        <h4 className="font-semibold mb-2">Details</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Category:</span>
                            <span className="ml-2">{selectedExercise.category}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Difficulty:</span>
                            <span className="ml-2">{selectedExercise.difficulty}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Equipment:</span>
                            <span className="ml-2">{selectedExercise.equipment}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Movement:</span>
                            <span className="ml-2">{selectedExercise.movementPattern}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Primary Muscles</h4>
                        <div className="flex gap-2 flex-wrap">
                          {selectedExercise.primaryMuscles?.map((muscle) => (
                            <Badge key={muscle} variant="outline">{muscle}</Badge>
                          ))}
                        </div>
                      </div>
                      {selectedExercise.secondaryMuscles && selectedExercise.secondaryMuscles.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Secondary Muscles</h4>
                          <div className="flex gap-2 flex-wrap">
                            {selectedExercise.secondaryMuscles.map((muscle) => (
                              <Badge key={muscle} variant="secondary">{muscle}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {selectedExercise.formTips && selectedExercise.formTips.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Form Tips</h4>
                          <ul className="space-y-1 text-sm">
                            {selectedExercise.formTips.map((tip, index) => (
                              <li key={index} className="flex gap-2">
                                <span className="text-muted-foreground">•</span>
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {currentPlan ? (
        <>
          <Card className="p-6 bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-primary/20">
                <Dumbbell className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-2" data-testid="heading-personalized-workout">
                  {currentProgramName || 'Your Personalized Workout'}
                </h3>
                <p className="text-sm text-muted-foreground mb-4" data-testid="text-workout-description">
                  {isMultiDayProgram 
                    ? `${sortedCurrentProgram.length}-day training program with specialized workouts for each day.` 
                    : 'Based on your health metrics and fitness goals, this workout is designed to help you achieve your objectives safely and effectively.'}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Total Duration</p>
                    <p className="font-semibold flex items-center gap-1" data-testid="text-total-duration">
                      <Timer className="h-4 w-4" />
                      {isMultiDayProgram 
                        ? sortedCurrentProgram.reduce((sum, plan) => sum + (plan.totalDuration || 0), 0)
                        : currentPlan.totalDuration} min
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Exercises</p>
                    <p className="font-semibold flex items-center gap-1" data-testid="text-exercise-count">
                      <Activity className="h-4 w-4" />
                      {isMultiDayProgram 
                        ? sortedCurrentProgram.reduce((sum, plan) => sum + (plan.exercises?.length || 0), 0)
                        : (exercises?.length || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Difficulty</p>
                    <Badge className={difficultyColors[currentPlan.difficulty as keyof typeof difficultyColors] || "bg-gray-500/20"} data-testid="badge-difficulty">
                      {currentPlan.difficulty}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Focus</p>
                    <p className="font-semibold capitalize" data-testid="text-focus">{currentPlan.focus}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4 flex-wrap">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setWorkoutSessionOpen(true)}
                    data-testid="button-begin-workout"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Begin Workout
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShuffle}
                    disabled={!plans || plans.length <= 1}
                    data-testid="button-shuffle-workout"
                  >
                    <Activity className="h-4 w-4 mr-2" />
                    Shuffle Plan
                  </Button>
                  {(currentProgramName?.toLowerCase().includes('postpartum') || 
                    currentProgramName?.toLowerCase().includes('core restoration')) && (
                    <PostpartumNutritionGuide />
                  )}
                  <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="default"
                        size="sm"
                        data-testid="button-schedule-calendar"
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule to Calendar
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Schedule Workout Program</DialogTitle>
                        <DialogDescription>
                          {isMultiDayProgram 
                            ? `Schedule all ${sortedCurrentProgram.length} days of this program with rest days` 
                            : "Schedule this workout to your calendar"}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="schedule-date">Start Date</Label>
                          <Input
                            id="schedule-date"
                            type="date"
                            value={scheduleDate}
                            onChange={(e) => setScheduleDate(e.target.value)}
                            data-testid="input-schedule-date"
                          />
                          <p className="text-xs text-muted-foreground">
                            {isMultiDayProgram ? "First workout will be scheduled on this date" : "Workout will be scheduled on this date"}
                          </p>
                        </div>
                        {isMultiDayProgram && (
                          <div className="space-y-2">
                            <Label>Rest Days (workouts will skip these days)</Label>
                            <div className="grid grid-cols-7 gap-2">
                              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                                <Button
                                  key={index}
                                  type="button"
                                  variant={restDays.includes(index) ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => {
                                    setRestDays(prev => 
                                      prev.includes(index) 
                                        ? prev.filter(d => d !== index)
                                        : [...prev, index].sort()
                                    );
                                  }}
                                  className="h-8"
                                  data-testid={`button-rest-day-${index}`}
                                >
                                  {day}
                                </Button>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Selected rest days: {restDays.length > 0 ? restDays.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ') : 'None'}
                            </p>
                          </div>
                        )}
                      </div>
                      <DialogFooter>
                        <Button
                          onClick={() => {
                            if (currentProgramName) {
                              scheduleToCalendarMutation.mutate({
                                programName: currentProgramName,
                                startDate: scheduleDate,
                                restDays: restDays
                              });
                            }
                          }}
                          disabled={scheduleToCalendarMutation.isPending}
                          data-testid="button-confirm-schedule"
                        >
                          {scheduleToCalendarMutation.isPending ? "Scheduling..." : isMultiDayProgram ? `Schedule ${sortedCurrentProgram.length} Workouts` : "Schedule Workout"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </div>
          </Card>

          {isMultiDayProgram ? (
            <Tabs defaultValue={sortedCurrentProgram[0]?.id || currentPlan.id} className="w-full" onValueChange={(value) => {
              const selectedPlanIndex = plans?.findIndex(p => p.id === value) || 0;
              setCurrentPlanIndex(selectedPlanIndex);
            }}>
              <TabsList className="w-full justify-start flex-wrap h-auto gap-2 bg-muted/50 p-2">
                {sortedCurrentProgram.map((plan) => {
                  const title = (plan as any).title || plan.focus || 'Workout';
                  const dayMatch = title.match(/Day\s*(\d+)[:\s-]*(.*)/i);
                  const dayNumber = dayMatch ? dayMatch[1] : '';
                  const dayTitle = dayMatch ? dayMatch[2].trim() : title;
                  
                  return (
                    <TabsTrigger 
                      key={plan.id} 
                      value={plan.id} 
                      className="flex-1 min-w-[120px] cursor-grab active:cursor-grabbing"
                      data-testid={`tab-day-${dayNumber || plan.id}`}
                      draggable
                      onDragStart={(e) => handleDragStart(plan.id, title, e)}
                      onDragEnd={handleDragEnd}
                    >
                      {dayNumber ? `Day ${dayNumber}` : dayTitle}
                      {dayTitle && dayNumber && (
                        <span className="ml-2 text-xs text-muted-foreground hidden sm:inline">
                          {dayTitle}
                        </span>
                      )}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
              
              {sortedCurrentProgram.map((plan) => {
                const planExercises = plan.exercises as Exercise[] | undefined;
                return (
                  <TabsContent key={plan.id} value={plan.id} className="mt-6">
                    <div className="grid gap-4 md:grid-cols-2">
            {planExercises?.map((exercise, index) => {
              const completed = isExerciseCompleted(exercise.name);
              return (
              <Card key={index} className={`p-5 hover-elevate ${completed ? 'bg-primary/5 border-primary/30' : ''}`} data-testid={`card-exercise-${index}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={completed}
                      onCheckedChange={() => {
                        if (plan?.id) {
                          toggleCompletionMutation.mutate({
                            workoutPlanId: plan.id,
                            exerciseName: exercise.name
                          });
                        }
                      }}
                      data-testid={`checkbox-exercise-${index}`}
                    />
                  </div>
                  <div className="flex-1 ml-3">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`font-semibold ${completed ? 'line-through text-muted-foreground' : ''}`} data-testid={`text-exercise-name-${index}`}>{exercise.name}</h4>
                      {exercise.movementPattern && (
                        <Badge variant="outline" className="text-xs capitalize" data-testid={`badge-movement-${index}`}>
                          {exercise.movementPattern}
                        </Badge>
                      )}
                      <SpeakButton 
                        text={`${exercise.name}. ${exercise.description}. ${exercise.sets} sets of ${exercise.reps} repetitions. Rest ${exercise.restTime} between sets.`}
                        testId={`button-speak-exercise-${index}`}
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6"
                        onClick={() => {
                          setSelectedExerciseForVideo(exercise.name);
                          setVideoDialogOpen(true);
                        }}
                        data-testid={`button-view-demo-${index}`}
                      >
                        <Video className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const workoutPlanId = currentPlan?.id;
                          if (workoutPlanId) {
                            setSelectedExerciseForPerformance({
                              name: exercise.name,
                              workoutPlanId,
                              sets: exercise.sets,
                              reps: parseInt(exercise.reps) || 10
                            });
                            setPerformanceLogOpen(true);
                          }
                        }}
                        data-testid={`button-log-performance-${index}`}
                      >
                        <Activity className="h-3 w-3 mr-1" />
                        Log
                      </Button>
                    </div>
                    <div className="flex gap-2 flex-wrap mb-2">
                      {exercise.muscleGroups?.map((muscle, i) => (
                        <Badge key={i} variant="secondary" className="text-xs capitalize" data-testid={`badge-muscle-${index}-${i}`}>
                          {muscle}
                        </Badge>
                      ))}
                    </div>
                    {exercise.muscleSubcategories && exercise.muscleSubcategories.length > 0 && (
                      <div className="flex gap-1 flex-wrap mt-1">
                        {exercise.muscleSubcategories.map((subcategory, i) => (
                          <Badge key={i} variant="outline" className="text-xs capitalize bg-primary/5" data-testid={`badge-subcategory-${index}-${i}`}>
                            {subcategory}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <Badge className={difficultyColors[exercise.difficulty as keyof typeof difficultyColors] || "bg-gray-500/20"} data-testid={`badge-exercise-difficulty-${index}`}>
                    {exercise.difficulty}
                  </Badge>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4" data-testid={`text-exercise-description-${index}`}>
                  {exercise.description}
                </p>

                <div className="grid grid-cols-3 gap-3 text-sm mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Sets x Reps</p>
                    <p className="font-semibold" data-testid={`text-sets-reps-${index}`}>{exercise.sets} x {exercise.reps}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Rest</p>
                    <p className="font-semibold" data-testid={`text-rest-time-${index}`}>{exercise.restTime}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Equipment</p>
                    <p className="font-semibold capitalize" data-testid={`text-equipment-${index}`}>{exercise.equipment}</p>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setSelectedExerciseForHistory({
                      name: exercise.name,
                      reps: parseInt(exercise.reps) || 12
                    });
                    setPerformanceHistoryOpen(true);
                  }}
                  data-testid={`button-view-history-${index}`}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  View Performance History
                </Button>
              </Card>
              );
            })}
                    </div>
                  </TabsContent>
                );
              })}
            </Tabs>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
            {exercises?.map((exercise, index) => {
              const completed = isExerciseCompleted(exercise.name);
              return (
              <Card key={index} className={`p-5 hover-elevate ${completed ? 'bg-primary/5 border-primary/30' : ''}`} data-testid={`card-exercise-${index}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={completed}
                      onCheckedChange={() => {
                        if (currentPlan?.id) {
                          toggleCompletionMutation.mutate({
                            workoutPlanId: currentPlan.id,
                            exerciseName: exercise.name
                          });
                        }
                      }}
                      data-testid={`checkbox-exercise-${index}`}
                    />
                  </div>
                  <div className="flex-1 ml-3">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`font-semibold ${completed ? 'line-through text-muted-foreground' : ''}`} data-testid={`text-exercise-name-${index}`}>{exercise.name}</h4>
                      {exercise.movementPattern && (
                        <Badge variant="outline" className="text-xs capitalize" data-testid={`badge-movement-${index}`}>
                          {exercise.movementPattern}
                        </Badge>
                      )}
                      <SpeakButton 
                        text={`${exercise.name}. ${exercise.description}. ${exercise.sets} sets of ${exercise.reps} repetitions. Rest ${exercise.restTime} between sets.`}
                        testId={`button-speak-exercise-${index}`}
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6"
                        onClick={() => {
                          setSelectedExerciseForVideo(exercise.name);
                          setVideoDialogOpen(true);
                        }}
                        data-testid={`button-view-demo-${index}`}
                      >
                        <Video className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const workoutPlanId = currentPlan?.id;
                          if (workoutPlanId) {
                            setSelectedExerciseForPerformance({
                              name: exercise.name,
                              workoutPlanId,
                              sets: exercise.sets,
                              reps: parseInt(exercise.reps) || 10
                            });
                            setPerformanceLogOpen(true);
                          }
                        }}
                        data-testid={`button-log-performance-${index}`}
                      >
                        <Activity className="h-3 w-3 mr-1" />
                        Log
                      </Button>
                    </div>
                    <div className="flex gap-2 flex-wrap mb-2">
                      {exercise.muscleGroups?.map((muscle, i) => (
                        <Badge key={i} variant="secondary" className="text-xs capitalize" data-testid={`badge-muscle-${index}-${i}`}>
                          {muscle}
                        </Badge>
                      ))}
                    </div>
                    {exercise.muscleSubcategories && exercise.muscleSubcategories.length > 0 && (
                      <div className="flex gap-2 flex-wrap mb-2">
                        {exercise.muscleSubcategories.map((subcat, i) => (
                          <Badge key={i} variant="outline" className="text-xs capitalize" data-testid={`badge-subcat-${index}-${i}`}>
                            {subcat}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <Badge className={difficultyColors[exercise.difficulty as keyof typeof difficultyColors] || "bg-gray-500/20"} data-testid={`badge-exercise-difficulty-${index}`}>
                    {exercise.difficulty}
                  </Badge>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4" data-testid={`text-exercise-description-${index}`}>
                  {exercise.description}
                </p>

                <div className="grid grid-cols-3 gap-3 text-sm mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Sets x Reps</p>
                    <p className="font-semibold" data-testid={`text-sets-reps-${index}`}>{exercise.sets} x {exercise.reps}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Rest</p>
                    <p className="font-semibold" data-testid={`text-rest-time-${index}`}>{exercise.restTime}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Equipment</p>
                    <p className="font-semibold capitalize" data-testid={`text-equipment-${index}`}>{exercise.equipment}</p>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setSelectedExerciseForHistory({
                      name: exercise.name,
                      reps: parseInt(exercise.reps) || 12
                    });
                    setPerformanceHistoryOpen(true);
                  }}
                  data-testid={`button-view-history-${index}`}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  View Performance History
                </Button>
              </Card>
              );
            })}
            </div>
          )}
        </>
      ) : (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-4">
              <Dumbbell className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2" data-testid="heading-no-plans">No Workout Plans Yet</h3>
            <p className="text-muted-foreground mb-6" data-testid="text-empty-state">
              Load a pre-built program or build a custom workout to get started with your training.
            </p>
            {!healthMetrics && (
              <p className="text-sm text-amber-600 dark:text-amber-400" data-testid="text-profile-reminder">
                Complete your health profile first to get the most personalized workout recommendations.
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Exercise Video Dialog */}
      <Dialog open={videoDialogOpen} onOpenChange={setVideoDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              {selectedExerciseForVideo} - Video Demonstration
            </DialogTitle>
            <DialogDescription>
              Watch the proper form and technique from ExerciseDB
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh]">
            {videoLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center space-y-2">
                  <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                  <p className="text-muted-foreground">Searching for video...</p>
                </div>
              </div>
            ) : exerciseVideo ? (
              <div className="space-y-4">
                <div className="aspect-video bg-muted rounded-md overflow-hidden">
                  <img
                    src={exerciseVideo.gifUrl}
                    alt={exerciseVideo.name}
                    className="w-full h-full object-cover"
                    data-testid="gif-exercise-demo"
                  />
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Exercise Name</h4>
                  <p className="text-sm text-muted-foreground">{exerciseVideo.name}</p>
                </div>

                {exerciseVideo.targetMuscles && exerciseVideo.targetMuscles.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Target Muscles</h4>
                    <div className="flex flex-wrap gap-1">
                      {exerciseVideo.targetMuscles.map((muscle, i) => (
                        <Badge key={i} variant="default">
                          {muscle}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {exerciseVideo.secondaryMuscles && exerciseVideo.secondaryMuscles.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Secondary Muscles</h4>
                    <div className="flex flex-wrap gap-1">
                      {exerciseVideo.secondaryMuscles.map((muscle, i) => (
                        <Badge key={i} variant="outline">
                          {muscle}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {exerciseVideo.instructions && exerciseVideo.instructions.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Instructions</h4>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                      {exerciseVideo.instructions.map((instruction, i) => (
                        <li key={i}>{instruction}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2 font-semibold">No video found for "{selectedExerciseForVideo}"</p>
                <div className="max-w-md mx-auto space-y-3 text-sm text-muted-foreground">
                  <p>The ExerciseDB API currently returns exercises in Spanish and has a limit of 100 exercises, so many specific exercises may not be available.</p>
                  <p>Browse the Exercise Library to explore available video demonstrations.</p>
                </div>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    setVideoDialogOpen(false);
                    window.location.href = '/exercise-library';
                  }}
                  data-testid="button-browse-library"
                >
                  Browse Exercise Library
                </Button>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Performance Log Dialog */}
      <PerformanceLogDialog
        open={performanceLogOpen}
        onOpenChange={setPerformanceLogOpen}
        exerciseName={selectedExerciseForPerformance?.name || ""}
        workoutPlanId={selectedExerciseForPerformance?.workoutPlanId || ""}
        targetSets={selectedExerciseForPerformance?.sets}
        targetReps={selectedExerciseForPerformance?.reps}
        onLog={logPerformanceMutation.mutate}
      />

      {/* Performance History Dialog */}
      <PerformanceHistoryDialog
        open={performanceHistoryOpen}
        onOpenChange={setPerformanceHistoryOpen}
        exerciseName={selectedExerciseForHistory?.name || ""}
        userId={user?.id || ""}
        targetReps={selectedExerciseForHistory?.reps}
      />

      {/* Workout Session */}
      {workoutSessionOpen && currentPlan && (
        <WorkoutSession
          workoutPlan={currentPlan}
          date={currentDate}
          onClose={() => setWorkoutSessionOpen(false)}
        />
      )}

      {/* Calendar Drop Zone */}
      <CalendarDropZone
        open={calendarDropZoneOpen}
        onClose={() => {
          setCalendarDropZoneOpen(false);
          setDraggedWorkout(null);
        }}
        onDrop={handleCalendarDrop}
        workoutTitle={draggedWorkout?.title || 'Workout'}
      />
    </div>
  );
}
