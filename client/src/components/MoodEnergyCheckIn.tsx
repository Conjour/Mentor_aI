import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Smile, Frown, Meh, Battery, BatteryLow, BatteryFull } from "lucide-react";

export function MoodEnergyCheckIn() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [mood, setMood] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const createMutation = useMutation({
    mutationFn: async (data: { mood: number; energy: number; note: string }) => {
      return apiRequest("POST", `/api/users/${user?.id}/mood-energy-logs`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/mood-energy-logs`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/mood-energy-insights`] });
      toast({ title: "Check-in saved!" });
      setMood(null);
      setEnergy(null);
      setNote("");
    },
    onError: () => {
      toast({ title: "Failed to save check-in", variant: "destructive" });
    }
  });

  const handleSubmit = () => {
    if (mood === null || energy === null) {
      toast({ title: "Please select both mood and energy levels", variant: "destructive" });
      return;
    }
    createMutation.mutate({ mood, energy, note });
  };

  const getMoodIcon = (value: number) => {
    if (value >= 4) return <Smile className="w-5 h-5" />;
    if (value >= 3) return <Meh className="w-5 h-5" />;
    return <Frown className="w-5 h-5" />;
  };

  const getEnergyIcon = (value: number) => {
    if (value >= 4) return <BatteryFull className="w-5 h-5" />;
    if (value >= 3) return <Battery className="w-5 h-5" />;
    return <BatteryLow className="w-5 h-5" />;
  };

  return (
    <Card data-testid="card-mood-energy-checkin">
      <CardHeader>
        <CardTitle>How are you feeling?</CardTitle>
        <CardDescription>Quick 2-tap check-in to track your mood and energy</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Mood</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <Button
                key={value}
                variant={mood === value ? "default" : "outline"}
                size="icon"
                className="h-12 w-12"
                onClick={() => setMood(value)}
                data-testid={`button-mood-${value}`}
              >
                {mood === value ? getMoodIcon(value) : value}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">1 = Very Low, 5 = Very High</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Energy</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <Button
                key={value}
                variant={energy === value ? "default" : "outline"}
                size="icon"
                className="h-12 w-12"
                onClick={() => setEnergy(value)}
                data-testid={`button-energy-${value}`}
              >
                {energy === value ? getEnergyIcon(value) : value}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">1 = Very Low, 5 = Very High</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Note (optional)</label>
          <Textarea
            placeholder="How are you feeling today? Any specific thoughts?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            data-testid="textarea-mood-note"
            className="resize-none"
            rows={3}
          />
        </div>

        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={createMutation.isPending || mood === null || energy === null}
          data-testid="button-submit-checkin"
        >
          {createMutation.isPending ? "Saving..." : "Save Check-in"}
        </Button>
      </CardContent>
    </Card>
  );
}
