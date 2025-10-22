import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Heart, Plus, Search, Eye, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import type { WellnessTip } from "@shared/schema";
import { SpeakButton } from "@/components/SpeakButton";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "nutrition", label: "Nutrition" },
  { value: "supplements", label: "Supplements" },
  { value: "mindfulness", label: "Mindfulness" },
  { value: "exercise", label: "Exercise" },
  { value: "sleep", label: "Sleep" },
  { value: "hormones", label: "Hormones" },
  { value: "recovery", label: "Recovery" },
  { value: "general", label: "General Wellness" },
];

export default function WellnessTips() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newTip, setNewTip] = useState({
    title: "",
    content: "",
    category: "general",
    tags: "",
    imageUrl: "",
    sourceUrl: "",
  });

  const { data: tips, isLoading } = useQuery<WellnessTip[]>({
    queryKey: ['/api/wellness-tips', selectedCategory, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.append("category", selectedCategory);
      if (searchTerm) params.append("search", searchTerm);
      
      const response = await fetch(`/api/wellness-tips?${params}`);
      if (!response.ok) throw new Error('Failed to fetch tips');
      return response.json();
    },
  });

  const createTipMutation = useMutation({
    mutationFn: async (tipData: any) => {
      return await apiRequest("POST", "/api/wellness-tips", {
        ...tipData,
        tags: tipData.tags ? tipData.tags.split(',').map((t: string) => t.trim()) : [],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wellness-tips'] });
      setShowAddDialog(false);
      setNewTip({
        title: "",
        content: "",
        category: "general",
        tags: "",
        imageUrl: "",
        sourceUrl: "",
      });
      toast({
        title: "Success!",
        description: "Wellness tip added successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add tip",
        variant: "destructive",
      });
    },
  });

  const likeTipMutation = useMutation({
    mutationFn: async (tipId: string) => {
      return await apiRequest("POST", `/api/wellness-tips/${tipId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wellness-tips'] });
    },
  });

  const handleAddTip = () => {
    createTipMutation.mutate(newTip);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      nutrition: "bg-green-500/10 text-green-700 dark:text-green-400",
      supplements: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
      mindfulness: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
      exercise: "bg-red-500/10 text-red-700 dark:text-red-400",
      sleep: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400",
      hormones: "bg-pink-500/10 text-pink-700 dark:text-pink-400",
      recovery: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
      general: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
    };
    return colors[category] || colors.general;
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h1 className="text-3xl font-bold">Wellness Tips Library</h1>
            <SpeakButton 
              text="Wellness Tips Library. Curated wellness insights from @ascentusco and other trusted sources."
              data-testid="button-speak-page-intro"
            />
          </div>
          <p className="text-muted-foreground mt-1">
            Curated wellness insights from @ascentusco and other trusted sources
          </p>
        </div>
        {user && (
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-tip">
                <Plus className="h-4 w-4 mr-2" />
                Add Tip
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Wellness Tip</DialogTitle>
                <DialogDescription>
                  Add a new wellness tip from Instagram or other sources
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    data-testid="input-tip-title"
                    value={newTip.title}
                    onChange={(e) => setNewTip({ ...newTip, title: e.target.value })}
                    placeholder="Enter tip title"
                  />
                </div>
                <div>
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    data-testid="input-tip-content"
                    value={newTip.content}
                    onChange={(e) => setNewTip({ ...newTip, content: e.target.value })}
                    placeholder="Enter tip content"
                    rows={6}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={newTip.category} onValueChange={(value) => setNewTip({ ...newTip, category: value })}>
                      <SelectTrigger data-testid="select-tip-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.filter(c => c.value !== "all").map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      data-testid="input-tip-tags"
                      value={newTip.tags}
                      onChange={(e) => setNewTip({ ...newTip, tags: e.target.value })}
                      placeholder="e.g. vitamin d, recovery, sleep"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="imageUrl">Image URL (optional)</Label>
                  <Input
                    id="imageUrl"
                    data-testid="input-tip-image"
                    value={newTip.imageUrl}
                    onChange={(e) => setNewTip({ ...newTip, imageUrl: e.target.value })}
                    placeholder="Enter image URL"
                  />
                </div>
                <div>
                  <Label htmlFor="sourceUrl">Source URL (optional)</Label>
                  <Input
                    id="sourceUrl"
                    data-testid="input-tip-source"
                    value={newTip.sourceUrl}
                    onChange={(e) => setNewTip({ ...newTip, sourceUrl: e.target.value })}
                    placeholder="e.g. Instagram post link"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowAddDialog(false)}
                    data-testid="button-cancel-tip"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddTip}
                    disabled={!newTip.title || !newTip.content || createTipMutation.isPending}
                    data-testid="button-submit-tip"
                  >
                    {createTipMutation.isPending ? "Adding..." : "Add Tip"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-search-tips"
            placeholder="Search tips..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-category-filter">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded" />
                  <div className="h-3 bg-muted rounded" />
                  <div className="h-3 bg-muted rounded w-5/6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : tips && tips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tips.map((tip) => (
            <Card key={tip.id} className="hover-elevate" data-testid={`card-tip-${tip.id}`}>
              {tip.imageUrl && (
                <div className="w-full h-48 overflow-hidden rounded-t-lg">
                  <img
                    src={tip.imageUrl}
                    alt={tip.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg line-clamp-2">{tip.title}</CardTitle>
                  {tip.isFeatured && (
                    <Sparkles className="h-5 w-5 text-primary flex-shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={getCategoryColor(tip.category)}>
                    {tip.category}
                  </Badge>
                  {tip.tags && tip.tags.slice(0, 2).map((tag, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="line-clamp-3 mb-4">
                  {tip.content}
                </CardDescription>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      <span data-testid={`text-views-${tip.id}`}>{tip.viewCount || 0}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => likeTipMutation.mutate(tip.id)}
                      disabled={!user}
                      className="flex items-center gap-1 h-auto p-0 hover:text-red-500"
                      data-testid={`button-like-${tip.id}`}
                    >
                      <Heart className="h-4 w-4" />
                      <span data-testid={`text-likes-${tip.id}`}>{tip.likeCount || 0}</span>
                    </Button>
                  </div>
                  {tip.sourceUrl && (
                    <a
                      href={tip.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                      data-testid={`link-source-${tip.id}`}
                    >
                      Source
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground text-center">
              No wellness tips found. {user && "Add your first tip to get started!"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
