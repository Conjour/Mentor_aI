import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCalendarEventSchema, type CalendarEvent, type InsertCalendarEvent } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { WorkoutActionDialog } from "@/components/WorkoutActionDialog";
import { useLocation } from "wouter";

const eventTypes = [
  { value: "workout", label: "Workout", color: "bg-blue-500" },
  { value: "meal", label: "Meal", color: "bg-green-500" },
  { value: "appointment", label: "Appointment", color: "bg-purple-500" },
  { value: "supplement", label: "Supplement", color: "bg-orange-500" },
  { value: "meditation", label: "Meditation", color: "bg-pink-500" },
  { value: "habit", label: "Habit", color: "bg-teal-500" },
  { value: "other", label: "Other", color: "bg-gray-500" },
];

export default function Calendar() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [draggedEvent, setDraggedEvent] = useState<CalendarEvent | null>(null);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);
  const [workoutActionDialogOpen, setWorkoutActionDialogOpen] = useState(false);
  const [selectedWorkoutEvent, setSelectedWorkoutEvent] = useState<CalendarEvent | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = format(monthStart, 'yyyy-MM-dd');
  const endDate = format(monthEnd, 'yyyy-MM-dd');

  const { data: events = [], isLoading } = useQuery<CalendarEvent[]>({
    queryKey: ['/api/users', user?.id, 'calendar-events', { startDate, endDate }],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user?.id}/calendar-events?startDate=${startDate}&endDate=${endDate}`);
      if (!response.ok) throw new Error('Failed to fetch events');
      return response.json();
    },
    enabled: !!user,
  });

  const form = useForm<InsertCalendarEvent>({
    resolver: zodResolver(insertCalendarEventSchema.omit({ userId: true })),
    defaultValues: {
      title: "",
      description: "",
      date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : "",
      startTime: "",
      endTime: "",
      eventType: "other",
      color: "#6B7280",
      notes: "",
      completed: false,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCalendarEvent) => {
      const response = await apiRequest("POST", `/api/users/${user?.id}/calendar-events`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'calendar-events'] });
      toast({ title: "Event created successfully" });
      setIsDialogOpen(false);
      form.reset();
      setEditingEvent(null);
    },
    onError: () => {
      toast({ title: "Failed to create event", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertCalendarEvent> }) => {
      const response = await apiRequest("PUT", `/api/users/${user?.id}/calendar-events/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'calendar-events'] });
      toast({ title: "Event updated successfully" });
      setIsDialogOpen(false);
      form.reset();
      setEditingEvent(null);
    },
    onError: () => {
      toast({ title: "Failed to update event", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/users/${user?.id}/calendar-events/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'calendar-events'] });
      toast({ title: "Event deleted successfully" });
      setIsDialogOpen(false);
      form.reset();
      setEditingEvent(null);
    },
    onError: () => {
      toast({ title: "Failed to delete event", variant: "destructive" });
    },
  });

  const importHolidaysMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/users/${user?.id}/calendar-events/seed-holidays`, {});
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'calendar-events'] });
      toast({ title: `Successfully imported ${data.count} US federal holidays for 2025` });
    },
    onError: () => {
      toast({ title: "Failed to import holidays", variant: "destructive" });
    },
  });

  const onSubmit = (data: InsertCalendarEvent) => {
    if (editingEvent) {
      updateMutation.mutate({ id: editingEvent.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(prev => subMonths(prev, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(prev => addMonths(prev, 1));
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    form.setValue('date', format(date, 'yyyy-MM-dd'));
    setEditingEvent(null);
    setIsDialogOpen(true);
  };

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (event.eventType === "workout") {
      setSelectedWorkoutEvent(event);
      setWorkoutActionDialogOpen(true);
    } else {
      setEditingEvent(event);
      form.reset({
        title: event.title,
        description: event.description || "",
        date: event.date,
        startTime: event.startTime || "",
        endTime: event.endTime || "",
        eventType: event.eventType,
        color: event.color || "#6B7280",
        notes: event.notes || "",
        completed: event.completed || false,
      });
      setIsDialogOpen(true);
    }
  };

  const handleEditWorkout = () => {
    if (selectedWorkoutEvent) {
      setEditingEvent(selectedWorkoutEvent);
      form.reset({
        title: selectedWorkoutEvent.title,
        description: selectedWorkoutEvent.description || "",
        date: selectedWorkoutEvent.date,
        startTime: selectedWorkoutEvent.startTime || "",
        endTime: selectedWorkoutEvent.endTime || "",
        eventType: selectedWorkoutEvent.eventType,
        color: selectedWorkoutEvent.color || "#6B7280",
        notes: selectedWorkoutEvent.notes || "",
        completed: selectedWorkoutEvent.completed || false,
      });
      setIsDialogOpen(true);
    }
  };

  const handleBeginWorkout = () => {
    if (selectedWorkoutEvent) {
      if (selectedWorkoutEvent.workoutPlanId) {
        const dayIndexParam = selectedWorkoutEvent.workoutDayIndex !== null && selectedWorkoutEvent.workoutDayIndex !== undefined
          ? `&dayIndex=${selectedWorkoutEvent.workoutDayIndex}`
          : '';
        navigate(`/workout-tracking?workoutPlanId=${selectedWorkoutEvent.workoutPlanId}&date=${selectedWorkoutEvent.date}${dayIndexParam}`);
      } else {
        toast({ 
          title: "No workout plan linked", 
          description: "This workout event is not linked to a workout plan. Please edit it to add a workout plan.",
          variant: "destructive" 
        });
      }
    }
  };

  const handleDragStart = (event: CalendarEvent, e: React.DragEvent) => {
    e.stopPropagation();
    setDraggedEvent(event);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.currentTarget.innerHTML);
  };

  const handleDragEnd = () => {
    setDraggedEvent(null);
    setDragOverDate(null);
  };

  const handleDragOver = (date: Date, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    setDragOverDate(format(date, 'yyyy-MM-dd'));
  };

  const handleDragLeave = () => {
    setDragOverDate(null);
  };

  const handleDrop = (date: Date, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!draggedEvent) return;
    
    const newDate = format(date, 'yyyy-MM-dd');
    
    // Don't update if dropping on the same date
    if (newDate === draggedEvent.date) {
      setDraggedEvent(null);
      setDragOverDate(null);
      return;
    }

    // Update the event with the new date
    updateMutation.mutate({ 
      id: draggedEvent.id, 
      data: { date: newDate } 
    });
    
    setDraggedEvent(null);
    setDragOverDate(null);
  };

  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const firstDayOfWeek = monthStart.getDay();
  const emptyDays = Array(firstDayOfWeek).fill(null);

  const getEventsForDate = (date: Date) => {
    return events.filter(event => isSameDay(new Date(event.date), date));
  };

  return (
    <div className="h-full overflow-auto p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold">Calendar</h1>
            <p className="text-muted-foreground">Plan your wellness journey</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={() => importHolidaysMutation.mutate()}
              disabled={importHolidaysMutation.isPending}
              data-testid="button-import-holidays"
            >
              Import US Holidays
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) {
                form.reset();
                setEditingEvent(null);
              }
            }}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-event">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Event
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingEvent ? "Edit Event" : "Create Event"}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-event-title" placeholder="Event title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea {...field} data-testid="input-event-description" placeholder="Event description" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-event-date" type="date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="eventType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-event-type">
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {eventTypes.map(type => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Time</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-event-start-time" type="time" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="endTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Time</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-event-end-time" type="time" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea {...field} data-testid="input-event-notes" placeholder="Additional notes" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-between gap-2">
                    <div className="flex gap-2">
                      {editingEvent && (
                        <Button
                          type="button"
                          variant="destructive"
                          onClick={() => deleteMutation.mutate(editingEvent.id)}
                          disabled={deleteMutation.isPending}
                          data-testid="button-delete-event"
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsDialogOpen(false);
                          form.reset();
                          setEditingEvent(null);
                        }}
                        data-testid="button-cancel-event"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createMutation.isPending || updateMutation.isPending}
                        data-testid="button-save-event"
                      >
                        {editingEvent ? "Update" : "Create"}
                      </Button>
                    </div>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">{format(currentMonth, 'MMMM yyyy')}</h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handlePreviousMonth}
                data-testid="button-previous-month"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleNextMonth}
                data-testid="button-next-month"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading events...</div>
          ) : (
            <div className="grid grid-cols-7 gap-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center font-medium text-sm text-muted-foreground p-2">
                  {day}
                </div>
              ))}
              
              {emptyDays.map((_, index) => (
                <div key={`empty-${index}`} className="min-h-24" />
              ))}
              
              {daysInMonth.map(date => {
                const dayEvents = getEventsForDate(date);
                const isToday = isSameDay(date, new Date());
                const dateStr = format(date, 'yyyy-MM-dd');
                const isDragOver = dragOverDate === dateStr;
                
                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => handleDateClick(date)}
                    onDragOver={(e) => handleDragOver(date, e)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(date, e)}
                    className={`min-h-24 p-2 border rounded-md text-left hover-elevate active-elevate-2 transition-all ${
                      !isSameMonth(date, currentMonth) ? 'opacity-50' : ''
                    } ${isToday ? 'border-primary' : 'border-border'} ${
                      isDragOver ? 'border-primary border-2 bg-primary/10' : ''
                    }`}
                    data-testid={`calendar-day-${dateStr}`}
                  >
                    <div className={`text-sm font-medium mb-1 ${isToday ? 'text-primary' : ''}`}>
                      {format(date, 'd')}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map(event => {
                        const eventTypeConfig = eventTypes.find(t => t.value === event.eventType);
                        const isDragging = draggedEvent?.id === event.id;
                        return (
                          <div
                            key={event.id}
                            draggable
                            onDragStart={(e) => handleDragStart(event, e)}
                            onDragEnd={handleDragEnd}
                            onClick={(e) => handleEventClick(event, e)}
                            className={`text-xs p-1 rounded truncate cursor-move ${eventTypeConfig?.color || 'bg-gray-500'} text-white transition-opacity ${
                              isDragging ? 'opacity-50' : ''
                            }`}
                            data-testid={`calendar-event-${event.id}`}
                          >
                            {event.startTime && `${event.startTime} `}
                            {event.title}
                          </div>
                        );
                      })}
                      {dayEvents.length > 3 && (
                        <div className="text-xs text-muted-foreground">
                          +{dayEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <WorkoutActionDialog
        open={workoutActionDialogOpen}
        onOpenChange={setWorkoutActionDialogOpen}
        event={selectedWorkoutEvent}
        onEdit={handleEditWorkout}
        onBeginWorkout={handleBeginWorkout}
      />
    </div>
  );
}
