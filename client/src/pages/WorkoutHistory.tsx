import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  TrendingUp, 
  Dumbbell, 
  Activity,
  Clock,
  CheckCircle2,
  Eye
} from "lucide-react";
import { format } from "date-fns";
import type { WorkoutSession } from "@shared/schema";

interface WorkoutSessionWithPlan extends WorkoutSession {
  workoutPlan?: {
    title: string;
    difficulty?: string;
    focus?: string;
  };
}

export default function WorkoutHistory() {
  const { user } = useAuth();
  const [selectedSession, setSelectedSession] = useState<WorkoutSessionWithPlan | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in_progress'>('all');

  const { data: sessions = [], isLoading } = useQuery<WorkoutSession[]>({
    queryKey: ['/api/users', user?.id, 'workout-sessions', { status: statusFilter === 'all' ? undefined : statusFilter }],
    enabled: !!user?.id,
  });

  const completedSessions = sessions.filter(s => s.status === 'completed');
  const totalWorkouts = completedSessions.length;
  
  const getTotalExercises = () => {
    return completedSessions.reduce((sum, session) => {
      const exercises = (session.performanceData as any)?.exercises || [];
      return sum + exercises.length;
    }, 0);
  };

  const getTotalVolume = () => {
    return completedSessions.reduce((sum, session) => {
      const exercises = (session.performanceData as any)?.exercises || [];
      return sum + exercises.reduce((exSum: number, ex: any) => {
        return exSum + (ex.sets || []).reduce((setSum: number, set: any) => {
          return setSum + ((set.weight || 0) * (set.reps || 0));
        }, 0);
      }, 0);
    }, 0);
  };

  const getTotalSets = () => {
    return completedSessions.reduce((sum, session) => {
      const exercises = (session.performanceData as any)?.exercises || [];
      return sum + exercises.reduce((exSum: number, ex: any) => {
        return exSum + (ex.sets || []).length;
      }, 0);
    }, 0);
  };

  const getSessionDuration = (session: WorkoutSession): string => {
    if (!session.startedAt || !session.completedAt) return 'N/A';
    const start = new Date(session.startedAt);
    const end = new Date(session.completedAt);
    const durationMs = end.getTime() - start.getTime();
    const minutes = Math.floor(durationMs / 60000);
    return `${minutes} min`;
  };

  const groupSessionsByMonth = () => {
    const grouped: Record<string, WorkoutSession[]> = {};
    const filteredSessions = statusFilter === 'all' 
      ? sessions 
      : sessions.filter(s => s.status === statusFilter);

    filteredSessions.forEach(session => {
      const monthKey = format(new Date(session.date), 'MMMM yyyy');
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(session);
    });
    return grouped;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in_progress':
        return 'bg-blue-500';
      case 'abandoned':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'abandoned':
        return 'Abandoned';
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold" data-testid="text-page-title">Workout History</h1>
        <p className="text-muted-foreground mt-1">Track your fitness journey and review past workout sessions</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-total-workouts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-workouts">{totalWorkouts}</div>
            <p className="text-xs text-muted-foreground">Completed sessions</p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-exercises">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Exercises</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-exercises">{getTotalExercises()}</div>
            <p className="text-xs text-muted-foreground">Exercises performed</p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-sets">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sets</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-sets">{getTotalSets()}</div>
            <p className="text-xs text-muted-foreground">Sets completed</p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-volume">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-volume">{getTotalVolume().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">lbs lifted</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
        <TabsList className="grid w-full sm:w-auto grid-cols-3">
          <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">Completed</TabsTrigger>
          <TabsTrigger value="in_progress" data-testid="tab-in-progress">In Progress</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="space-y-6 mt-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No workout sessions yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Start tracking your workouts to see them here!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {Object.entries(groupSessionsByMonth()).map(([month, monthSessions]) => (
                <div key={month} className="space-y-4">
                  <h2 className="text-xl font-semibold sticky top-0 bg-background py-2 z-10" data-testid={`text-month-${month}`}>
                    {month}
                  </h2>
                  <div className="space-y-3">
                    {monthSessions.map((session) => (
                      <Card 
                        key={session.id} 
                        className="hover-elevate active-elevate-2 transition-all cursor-pointer"
                        onClick={() => setSelectedSession(session)}
                        data-testid={`card-session-${session.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-lg ${session.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
                              {session.status === 'completed' ? (
                                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                              ) : (
                                <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-base sm:text-lg break-words" data-testid={`text-session-title-${session.id}`}>
                                    Workout Session
                                  </h3>
                                  <p className="text-sm text-muted-foreground">
                                    {format(new Date(session.date), 'EEEE, MMM d, yyyy')}
                                  </p>
                                </div>
                                <Badge className={`${getStatusColor(session.status)} text-xs flex-shrink-0`}>
                                  {getStatusLabel(session.status)}
                                </Badge>
                              </div>

                              {(session.performanceData as any)?.exercises && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4 text-xs sm:text-sm mt-3">
                                  <div>
                                    <span className="text-muted-foreground">Exercises:</span>
                                    <div className="font-medium">{((session.performanceData as any).exercises || []).length}</div>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Sets:</span>
                                    <div className="font-medium">
                                      {((session.performanceData as any).exercises || []).reduce((sum: number, ex: any) => 
                                        sum + (ex.sets || []).length, 0
                                      )}
                                    </div>
                                  </div>
                                  {session.status === 'completed' && (
                                    <div>
                                      <span className="text-muted-foreground">Duration:</span>
                                      <div className="font-medium">{getSessionDuration(session)}</div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {session.notes && (
                                <p className="text-sm text-muted-foreground mt-2 italic break-words">
                                  "{session.notes}"
                                </p>
                              )}

                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="mt-3"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedSession(session);
                                }}
                                data-testid={`button-view-details-${session.id}`}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Detail Dialog - Will be implemented in next task */}
      {selectedSession && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50" onClick={() => setSelectedSession(null)}>
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <Card onClick={(e) => e.stopPropagation()}>
              <CardHeader>
                <CardTitle data-testid="text-detail-title">Workout Session Details</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(selectedSession.date), 'EEEE, MMMM d, yyyy')}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge className={getStatusColor(selectedSession.status)}>
                      {getStatusLabel(selectedSession.status)}
                    </Badge>
                  </div>
                  {selectedSession.status === 'completed' && (
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-medium">{getSessionDuration(selectedSession)}</p>
                    </div>
                  )}
                </div>

                {selectedSession.notes && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm break-words">{selectedSession.notes}</p>
                  </div>
                )}

                {(selectedSession.performanceData as any)?.exercises && (
                  <div>
                    <h4 className="font-semibold mb-3">Exercises ({((selectedSession.performanceData as any).exercises || []).length})</h4>
                    <div className="space-y-3">
                      {((selectedSession.performanceData as any).exercises || []).map((exercise: any, idx: number) => (
                        <Card key={idx} data-testid={`card-exercise-${idx}`}>
                          <CardContent className="p-4">
                            <h5 className="font-medium mb-2 break-words">{exercise.exerciseName}</h5>
                            <div className="space-y-1">
                              {(exercise.sets || []).map((set: any, setIdx: number) => (
                                <div key={setIdx} className="flex items-center gap-4 text-sm">
                                  <span className="text-muted-foreground">Set {set.setNumber}:</span>
                                  <span>{set.reps} reps</span>
                                  {set.weight && <span>@ {set.weight} lbs</span>}
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                <Button 
                  onClick={() => setSelectedSession(null)} 
                  className="w-full"
                  data-testid="button-close-details"
                >
                  Close
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
