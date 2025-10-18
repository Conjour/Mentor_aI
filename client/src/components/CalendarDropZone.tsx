import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";

interface CalendarDropZoneProps {
  open: boolean;
  onClose: () => void;
  onDrop: (date: string) => void;
  workoutTitle: string;
}

export function CalendarDropZone({ open, onClose, onDrop, workoutTitle }: CalendarDropZoneProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const handleDragOver = (date: Date, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverDate(format(date, 'yyyy-MM-dd'));
  };

  const handleDragLeave = () => {
    setDragOverDate(null);
  };

  const handleDrop = (date: Date, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const dateStr = format(date, 'yyyy-MM-dd');
    onDrop(dateStr);
    setDragOverDate(null);
    onClose();
  };

  const handleDateClick = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    onDrop(dateStr);
    onClose();
  };

  // Calculate the grid start position
  const firstDayOfMonth = monthStart.getDay();
  const emptyDays = Array(firstDayOfMonth).fill(null);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-3xl" data-testid="dialog-calendar-drop-zone">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Schedule Workout to Calendar
          </DialogTitle>
          <DialogDescription>
            Drop "{workoutTitle}" on a date to schedule it, or click a date
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Month Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              data-testid="button-prev-month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="text-lg font-semibold" data-testid="text-current-month">
              {format(currentMonth, 'MMMM yyyy')}
            </h3>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              data-testid="button-next-month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Calendar Grid */}
          <div className="border rounded-lg overflow-hidden">
            {/* Day headers */}
            <div className="grid grid-cols-7 bg-muted">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="p-3 text-center text-sm font-semibold" data-testid={`header-${day.toLowerCase()}`}>
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7">
              {emptyDays.map((_, index) => (
                <div key={`empty-${index}`} className="p-4 border-t border-r h-24 bg-muted/30"></div>
              ))}
              {daysInMonth.map((day) => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const isToday = format(new Date(), 'yyyy-MM-dd') === dateStr;
                const isDragOver = dragOverDate === dateStr;
                const isCurrentMonth = isSameMonth(day, currentMonth);

                return (
                  <div
                    key={dateStr}
                    className={`
                      p-4 border-t border-r h-24 transition-colors cursor-pointer hover-elevate
                      ${!isCurrentMonth ? 'text-muted-foreground bg-muted/30' : ''}
                      ${isToday ? 'bg-primary/10' : ''}
                      ${isDragOver ? 'bg-primary/30 border-primary border-2' : ''}
                    `}
                    onDragOver={(e) => handleDragOver(day, e)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(day, e)}
                    onClick={() => handleDateClick(day)}
                    data-testid={`calendar-day-${format(day, 'yyyy-MM-dd')}`}
                  >
                    <div className={`text-sm font-semibold ${isToday ? 'text-primary' : ''}`}>
                      {format(day, 'd')}
                    </div>
                    {isDragOver && (
                      <div className="mt-2 text-xs text-primary font-semibold">
                        Drop here
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-sm text-muted-foreground text-center">
            Drag and drop the workout onto a date, or click a date to schedule
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
