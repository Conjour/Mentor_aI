import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Mountain, Search, MapPin, TrendingUp, Bookmark, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import type { Trail, SavedTrail } from "@shared/schema";

export default function TrailDiscovery() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [selectedTrail, setSelectedTrail] = useState<any>(null);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [saveNotes, setSaveNotes] = useState("");

  const { data: trails = [], isLoading } = useQuery<Trail[]>({
    queryKey: ["/api/trails", searchQuery, difficultyFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (difficultyFilter && difficultyFilter !== 'all') params.append('difficulty', difficultyFilter);
      const response = await fetch(`/api/trails?${params.toString()}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch trails');
      return response.json();
    },
  });

  const { data: npsResults = [] } = useQuery<any[]>({
    queryKey: ["/api/trails/nps/search", searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];
      const response = await fetch(`/api/trails/nps/search?q=${encodeURIComponent(searchQuery)}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('NPS search failed');
      return response.json();
    },
    enabled: !!searchQuery,
  });

  const { data: savedTrails = [] } = useQuery<SavedTrail[]>({
    queryKey: ["/api/users", user?.id, "saved-trails"],
    enabled: !!user?.id,
  });

  const saveTrailMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", `/api/users/${user?.id}/saved-trails`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "saved-trails"] });
      toast({ title: "Trail saved successfully!" });
      setIsSaveDialogOpen(false);
      setSaveNotes("");
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to save trail", 
        description: error.message || "Please try again",
        variant: "destructive" 
      });
    },
  });

  const removeSavedTrailMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest("DELETE", `/api/users/${user?.id}/saved-trails/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "saved-trails"] });
      toast({ title: "Trail removed" });
    },
  });

  const markCompletedMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      const payload = { 
        completed: Boolean(completed),
        completedAt: completed ? new Date().toISOString() : null 
      };
      return apiRequest("PUT", `/api/users/${user?.id}/saved-trails/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "saved-trails"] });
      toast({ title: "Trail status updated" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to update trail", 
        description: error.message || "Please try again",
        variant: "destructive" 
      });
    },
  });

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: "bg-green-500/20 text-green-700 dark:text-green-400",
      moderate: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",
      hard: "bg-red-500/20 text-red-700 dark:text-red-400"
    };
    return colors[difficulty?.toLowerCase()] || colors.easy;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Mountain className="w-8 h-8" />
          Trail Discovery
        </h1>
        <p className="text-muted-foreground mt-1">Explore hiking trails and outdoor adventures</p>
      </div>

      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-search-trails"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trails or parks..."
            className="pl-10"
          />
        </div>
        <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
          <SelectTrigger className="w-40" data-testid="select-difficulty-filter">
            <SelectValue placeholder="All Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="moderate">Moderate</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="discover" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="discover" data-testid="tab-discover">Discover Trails</TabsTrigger>
          <TabsTrigger value="saved" data-testid="tab-saved">Saved Trails</TabsTrigger>
        </TabsList>

        <TabsContent value="discover" className="space-y-4">
          {/* Database Trails Section */}
          {trails.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Trail Database</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {trails.map((trail) => (
                  <Card key={trail.id} className="hover-elevate" data-testid={`card-trail-${trail.id}`}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{trail.name}</CardTitle>
                        <Badge className={getDifficultyColor(trail.difficulty || 'easy')}>
                          {trail.difficulty}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground line-clamp-2">{trail.description}</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {trail.location}
                        </div>
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          {trail.length} • {trail.elevationGain}m gain
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedTrail(trail);
                          setIsSaveDialogOpen(true);
                        }}
                        data-testid={`button-save-${trail.id}`}
                      >
                        <Bookmark className="w-4 h-4 mr-2" />
                        Save Trail
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* National Parks Search Results */}
          {searchQuery && npsResults.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">National Parks & Trails</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {npsResults.map((park: any) => (
                  <Card key={park.id} className="hover-elevate" data-testid={`card-nps-${park.id}`}>
                    <CardHeader>
                      <CardTitle className="text-lg">{park.fullName || park.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {park.description}
                      </p>
                      <div className="text-sm">
                        <MapPin className="w-4 h-4 inline mr-2" />
                        {park.states}
                      </div>
                      {park.url && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(park.url, '_blank')}
                          data-testid={`button-visit-${park.id}`}
                        >
                          Visit Website
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {trails.length === 0 && (!searchQuery || npsResults.length === 0) && (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <Mountain className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium mb-1">
                  {searchQuery ? "No trails found" : "Start your trail discovery"}
                </p>
                <p className="text-sm">
                  {searchQuery ? "Try a different search term" : "Search for trails, parks, or locations above"}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="saved" className="space-y-4">
          {savedTrails.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <Bookmark className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No saved trails yet. Start exploring!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {savedTrails.map((saved: any) => (
                <Card key={saved.id} className="hover-elevate" data-testid={`card-saved-${saved.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">Saved Trail</CardTitle>
                      {saved.completed && (
                        <Badge className="bg-green-500/20 text-green-700 dark:text-green-400">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Completed
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {saved.notes && (
                      <p className="text-sm text-muted-foreground">{saved.notes}</p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markCompletedMutation.mutate({ 
                          id: saved.id, 
                          completed: !saved.completed 
                        })}
                        data-testid={`button-toggle-complete-${saved.id}`}
                      >
                        {saved.completed ? "Mark Incomplete" : "Mark Complete"}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removeSavedTrailMutation.mutate(saved.id)}
                        data-testid={`button-remove-${saved.id}`}
                      >
                        Remove
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Trail</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Trail Name</Label>
              <Input value={selectedTrail?.name} disabled />
            </div>
            <div>
              <Label>Notes (optional)</Label>
              <Textarea
                data-testid="input-trail-notes"
                value={saveNotes}
                onChange={(e) => setSaveNotes(e.target.value)}
                placeholder="Add notes about this trail..."
              />
            </div>
            <Button
              onClick={() => saveTrailMutation.mutate({
                trailId: selectedTrail?.id,
                notes: saveNotes
              })}
              disabled={saveTrailMutation.isPending}
              className="w-full"
              data-testid="button-submit-save-trail"
            >
              {saveTrailMutation.isPending ? "Saving..." : "Save Trail"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
