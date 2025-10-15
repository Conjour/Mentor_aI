import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dumbbell, Search, Play, Target, Package } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import type { UserPreferences } from "@shared/schema";

interface Exercise {
  exerciseId: string;
  name: string;
  gifUrl: string;
  equipments: string[];
  bodyParts: string[];
  targetMuscles: string[];
  secondaryMuscles?: string[];
  instructions: string[];
  exerciseTips?: string[];
  overview?: string;
  exerciseType?: string;
}

const EXERCISE_API_BASE = "https://exercisedb-api-teal.vercel.app/api/v1";
const MEDIA_BASE = "https://exercisedb.github.io/exercisedb-api/media";

// Map WHOOP sport IDs to exercise categories
const WHOOP_SPORT_MAPPING: Record<number, string[]> = {
  0: ["Legs", "Cardio"], // Running
  1: ["Legs", "Cardio"], // Cycling
  33: ["Full Body", "Cardio"], // Swimming
  43: ["Core", "Flexibility"], // Pilates
  44: ["Full Body", "Flexibility"], // Yoga
  48: ["Full Body", "Strength"], // Functional Fitness
  52: ["Legs", "Cardio"], // Hiking
  63: ["Legs", "Cardio"], // Walking
  96: ["Full Body", "Cardio"], // HIIT
  71: ["Full Body"], // Misc
};

export default function ExerciseLibrary() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBodyPart, setSelectedBodyPart] = useState<string>("all");
  const [selectedEquipment, setSelectedEquipment] = useState<string>("all");

  // Fetch user preferences to get language setting
  const { data: preferences, isLoading: preferencesLoading } = useQuery<UserPreferences | null>({
    queryKey: ['/api/users', user?.id, 'preferences'],
    enabled: !!user?.id,
  });

  const userLanguage = preferences?.language || 'en';

  // Fetch all exercises (API max limit is 100 per request) and translate from Spanish to English if needed
  const { data: exercises, isLoading } = useQuery<Exercise[]>({
    queryKey: ['exercisedb-exercises', userLanguage],
    queryFn: async () => {
      // Fetch exercises from ExerciseDB
      const response = await fetch(`${EXERCISE_API_BASE}/exercises?limit=100`);
      if (!response.ok) throw new Error("Failed to fetch exercises");
      const json = await response.json();
      const spanishExercises = json.data || [];

      // Only translate to English if user preference is 'en'
      if (userLanguage === 'en') {
        const translationResponse = await fetch('/api/exercises/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ exercises: spanishExercises }),
          credentials: 'include',
        });

        if (!translationResponse.ok) {
          console.error("Translation failed, using Spanish exercises");
          return spanishExercises;
        }

        const { exercises: translatedExercises } = await translationResponse.json();
        return translatedExercises;
      }

      // Return Spanish exercises if user preference is 'es'
      return spanishExercises;
    },
    enabled: !preferencesLoading && !!user?.id, // Wait for preferences to load
    staleTime: 1000 * 60 * 60 * 24, // Cache for 24 hours (translations are expensive)
  });

  // Fetch body parts for filter
  const { data: bodyParts } = useQuery<string[]>({
    queryKey: ['exercisedb-bodyparts'],
    queryFn: async () => {
      const response = await fetch(`${EXERCISE_API_BASE}/bodyparts`);
      if (!response.ok) throw new Error("Failed to fetch body parts");
      const json = await response.json();
      return (json.data || []).map((item: { name: string }) => item.name);
    },
  });

  // Fetch equipments for filter
  const { data: equipments } = useQuery<string[]>({
    queryKey: ['exercisedb-equipments'],
    queryFn: async () => {
      const response = await fetch(`${EXERCISE_API_BASE}/equipments`);
      if (!response.ok) throw new Error("Failed to fetch equipments");
      const json = await response.json();
      return (json.data || []).map((item: { name: string }) => item.name);
    },
  });

  // Improved search with equipment normalization
  const normalizeExerciseName = (name: string): string => {
    const equipmentWords = [
      'barbell', 'dumbbell', 'cable', 'smith machine', 'machine', 
      'on', 'using', 'with', 'band', 'kettlebell', 'ez bar', 'trap bar',
      'bodyweight', 'assisted', 'weighted', 'resistance', 'incline', 
      'decline', 'flat', 'seated', 'standing', 'lying', 'single arm',
      'alternating', 'unilateral', 'bilateral', 'de', 'con', 'en', 'el', 'la'
    ];
    
    let normalized = name.toLowerCase().trim();
    equipmentWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      normalized = normalized.replace(regex, '').trim();
    });
    
    return normalized.replace(/\s+/g, ' ').trim();
  };

  // Filter exercises
  const filteredExercises = exercises?.filter((exercise) => {
    const searchLower = searchTerm.toLowerCase().trim();
    const exerciseNameLower = exercise.name.toLowerCase();
    
    // Multiple matching strategies for better search results
    const matchesSearch = !searchTerm || 
      exerciseNameLower.includes(searchLower) || // Direct match
      searchLower.includes(exerciseNameLower) || // Reverse match
      normalizeExerciseName(exercise.name).includes(normalizeExerciseName(searchTerm)) || // Normalized match
      searchLower.split(' ').filter(w => w.length > 2).every(word => exerciseNameLower.includes(word)); // Word-based match
    
    const matchesBodyPart =
      selectedBodyPart === "all" || exercise.bodyParts.some((bp) => bp.toLowerCase() === selectedBodyPart.toLowerCase());
    const matchesEquipment =
      selectedEquipment === "all" ||
      exercise.equipments.some((eq) => eq.toLowerCase() === selectedEquipment.toLowerCase());
    return matchesSearch && matchesBodyPart && matchesEquipment;
  });

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exercise Library</h1>
          <p className="text-muted-foreground">
            Browse 100+ exercises with animated GIF demonstrations {userLanguage === 'en' ? '(auto-translated from Spanish)' : '(original Spanish)'}
          </p>
        </div>
        <Dumbbell className="h-8 w-8 text-primary" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search & Filter Exercises</CardTitle>
          <CardDescription>Find exercises by name, body part, or equipment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search exercises..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search-exercise"
              />
            </div>
            <Select value={selectedBodyPart} onValueChange={setSelectedBodyPart}>
              <SelectTrigger className="w-[200px]" data-testid="select-body-part">
                <SelectValue placeholder="Body Part" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Body Parts</SelectItem>
                {bodyParts?.map((part) => (
                  <SelectItem key={part} value={part.toLowerCase()}>
                    {part}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
              <SelectTrigger className="w-[200px]" data-testid="select-equipment">
                <SelectValue placeholder="Equipment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Equipment</SelectItem>
                {equipments?.map((eq) => (
                  <SelectItem key={eq} value={eq.toLowerCase()}>
                    {eq}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-2">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
            <p className="text-muted-foreground">Loading exercises...</p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Found {filteredExercises?.length || 0} exercises
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises?.slice(0, 50).map((exercise) => (
              <Dialog key={exercise.exerciseId}>
                <DialogTrigger asChild>
                  <Card className="cursor-pointer hover-elevate" data-testid={`card-exercise-${exercise.exerciseId}`}>
                    <CardContent className="p-4">
                      <div className="aspect-video bg-muted rounded-md mb-3 overflow-hidden relative">
                        <img
                          src={exercise.gifUrl}
                          alt={exercise.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "https://via.placeholder.com/300x200?text=Exercise";
                          }}
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <Play className="h-12 w-12 text-white" />
                        </div>
                      </div>
                      <h3 className="font-semibold mb-2">{exercise.name}</h3>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {exercise.bodyParts.slice(0, 2).map((part) => (
                          <Badge key={part} variant="secondary" className="text-xs">
                            {part}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Package className="h-3 w-3" />
                        {exercise.equipments.join(", ") || "No equipment"}
                      </div>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle className="text-2xl">{exercise.name}</DialogTitle>
                    <DialogDescription>
                      {exercise.bodyParts.join(", ")} • {exercise.equipments.join(", ") || "No equipment"}
                    </DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="max-h-[70vh]">
                    <div className="space-y-4">
                      <div className="aspect-video bg-muted rounded-md overflow-hidden">
                        <img
                          src={exercise.gifUrl}
                          alt={exercise.name}
                          className="w-full h-full object-cover"
                          data-testid={`gif-${exercise.exerciseId}`}
                        />
                      </div>

                      {exercise.overview && (
                        <div>
                          <h4 className="font-semibold mb-2">Overview</h4>
                          <p className="text-sm text-muted-foreground">{exercise.overview}</p>
                        </div>
                      )}

                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Target className="h-4 w-4" />
                          Target Muscles
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {exercise.targetMuscles.map((muscle) => (
                            <Badge key={muscle} variant="default">
                              {muscle}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Secondary Muscles</h4>
                          <div className="flex flex-wrap gap-1">
                            {exercise.secondaryMuscles.map((muscle) => (
                              <Badge key={muscle} variant="outline">
                                {muscle}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {exercise.instructions.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Instructions</h4>
                          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                            {exercise.instructions.map((instruction, index) => (
                              <li key={index}>{instruction}</li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {exercise.exerciseTips && exercise.exerciseTips.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Tips</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            {exercise.exerciseTips.map((tip, index) => (
                              <li key={index}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            ))}
          </div>

          {filteredExercises && filteredExercises.length > 50 && (
            <p className="text-center text-sm text-muted-foreground py-4">
              Showing first 50 exercises. Refine your search to see more specific results.
            </p>
          )}
        </>
      )}
    </div>
  );
}
