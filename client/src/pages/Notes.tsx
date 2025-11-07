import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { StickyNote, Plus, Trash2, Edit, Check, X, Trophy, Tag } from "lucide-react";
import { VoiceInput } from "@/components/VoiceInput";
import { AudioRecorder } from "@/components/AudioRecorder";
import type { Note } from "@shared/schema";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { useTemplateNavigation } from "@/lib/template-service";

export default function Notes() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { getPendingTemplate, clearPendingTemplate } = useTemplateNavigation();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [showLifeStats, setShowLifeStats] = useState(false);
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(null);
  
  // Life statistics optional fields
  const [stepsCount, setStepsCount] = useState<string>("");
  const [distanceKm, setDistanceKm] = useState<string>("");
  const [beersCount, setBeersCount] = useState<string>("");
  const [spiritsCount, setSpiritsCount] = useState<string>("");
  const [cidersCount, setCidersCount] = useState<string>("");
  const [wineGlasses, setWineGlasses] = useState<string>("");
  const [alcoholSpent, setAlcoholSpent] = useState<string>("");
  const [gamblingLoss, setGamblingLoss] = useState<string>("");
  const [gamblingWin, setGamblingWin] = useState<string>("");
  const [skillsLearned, setSkillsLearned] = useState<string>("");
  const [weaknessesIdentified, setWeaknessesIdentified] = useState<string>("");
  const [practiceAreas, setPracticeAreas] = useState<string>("");

  // Audio recording state
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [audioTimestamps, setAudioTimestamps] = useState<any[]>([]);

  // Tags state
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState<string>("");

  // Load pending template if navigating from template library
  useEffect(() => {
    const pendingTemplate = getPendingTemplate();
    if (pendingTemplate && pendingTemplate.category === 'note') {
      try {
        // Try to parse as JSON first (structured template)
        const content = typeof pendingTemplate.content === 'string' 
          ? JSON.parse(pendingTemplate.content)
          : pendingTemplate.content;
        
        if (content.title) setNewTitle(content.title);
        if (content.content) setNewContent(content.content);
        if (content.tags && Array.isArray(content.tags)) setTags(content.tags);
        
        setAppliedTemplateId(pendingTemplate.id);
        setIsCreating(true); // Open the creation form
        clearPendingTemplate();
        
        toast({
          title: "Template Applied",
          description: `Loaded "${pendingTemplate.name}" template`,
        });
      } catch (e) {
        // If not valid JSON, treat as plain text content
        const textContent = typeof pendingTemplate.content === 'string' 
          ? pendingTemplate.content 
          : JSON.stringify(pendingTemplate.content);
        
        setNewTitle(pendingTemplate.name); // Use template name as title
        setNewContent(textContent);
        setAppliedTemplateId(pendingTemplate.id);
        setIsCreating(true);
        clearPendingTemplate();
        
        toast({
          title: "Template Applied",
          description: `Loaded "${pendingTemplate.name}" template`,
        });
      }
    }
  }, []); // Run only on mount

  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: [`/api/users/${user?.id}/notes`],
    enabled: !!user,
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', `/api/users/${user?.id}/notes`, data);
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/notes`] });
      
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
      
      setIsCreating(false);
      setNewTitle("");
      setNewContent("");
      setShowLifeStats(false);
      setStepsCount("");
      setDistanceKm("");
      setBeersCount("");
      setSpiritsCount("");
      setCidersCount("");
      setWineGlasses("");
      setAlcoholSpent("");
      setGamblingLoss("");
      setGamblingWin("");
      setSkillsLearned("");
      setWeaknessesIdentified("");
      setPracticeAreas("");
      
      // Reset audio and tags state
      setAudioUrl(null);
      setAudioDuration(0);
      setAudioTimestamps([]);
      setTags([]);
      setTagInput("");
      
      toast({
        title: "Note Created",
        description: "Your note has been saved successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create note. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { title: string; content: string } }) => {
      return apiRequest('PATCH', `/api/users/${user?.id}/notes/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/notes`] });
      setEditingId(null);
      toast({
        title: "Note Updated",
        description: "Your note has been updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update note. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/users/${user?.id}/notes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/notes`] });
      toast({
        title: "Note Deleted",
        description: "Your note has been deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete note. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateNote = () => {
    if (newTitle.trim() && newContent.trim()) {
      const data: any = { 
        title: newTitle, 
        content: newContent,
      };
      
      // Add audio recording data if available
      if (audioUrl) {
        data.audioUrl = audioUrl;
        data.audioDuration = audioDuration;
        data.audioTimestamps = audioTimestamps;
      }

      // Add tags if provided
      if (tags.length > 0) {
        data.tags = tags;
      }
      
      // Add optional life statistics if provided
      if (stepsCount) data.stepsCount = parseInt(stepsCount);
      if (distanceKm) data.distanceKm = parseFloat(distanceKm);
      if (beersCount) data.beersCount = parseInt(beersCount);
      if (spiritsCount) data.spiritsCount = parseInt(spiritsCount);
      if (cidersCount) data.cidersCount = parseInt(cidersCount);
      if (wineGlasses) data.wineGlasses = parseInt(wineGlasses);
      if (alcoholSpent) data.alcoholSpent = Math.round(parseFloat(alcoholSpent) * 100); // Convert to cents
      if (gamblingLoss) data.gamblingLoss = Math.round(parseFloat(gamblingLoss) * 100); // Convert to cents
      if (gamblingWin) data.gamblingWin = Math.round(parseFloat(gamblingWin) * 100); // Convert to cents
      if (skillsLearned) data.skillsLearned = skillsLearned.split(',').map(s => s.trim()).filter(Boolean);
      if (weaknessesIdentified) data.weaknessesIdentified = weaknessesIdentified.split(',').map(s => s.trim()).filter(Boolean);
      if (practiceAreas) data.practiceAreas = practiceAreas.split(',').map(s => s.trim()).filter(Boolean);
      
      createNoteMutation.mutate(data);
    }
  };

  const handleStartEdit = (note: Note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const handleSaveEdit = () => {
    if (editingId && editTitle.trim() && editContent.trim()) {
      updateNoteMutation.mutate({
        id: editingId,
        data: { title: editTitle, content: editContent },
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditContent("");
  };

  const handleAudioRecordingComplete = (url: string, duration: number, timestamps: any[]) => {
    setAudioUrl(url);
    setAudioDuration(duration);
    setAudioTimestamps(timestamps);
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Notes</h1>
          <p className="text-muted-foreground">Loading your notes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2" data-testid="heading-notes">
          <StickyNote className="w-8 h-8 text-primary" />
          Notes
        </h1>
        <p className="text-muted-foreground">Capture your thoughts with voice or text</p>
      </div>

      {/* Create Note Card */}
      {!isCreating && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <Button
              onClick={() => setIsCreating(true)}
              className="w-full"
              data-testid="button-create-note"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Note
            </Button>
          </CardContent>
        </Card>
      )}

      {isCreating && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>New Note</CardTitle>
            <CardDescription>Use the microphone to dictate or type your note</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Title</label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  data-testid="input-note-title"
                />
                <VoiceInput
                  onTranscript={(text) => setNewTitle(text)}
                  testId="voice-input-title"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Content</label>
              <div className="space-y-2">
                <Textarea
                  placeholder="Enter your note..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={6}
                  data-testid="input-note-content"
                />
                <VoiceInput
                  onTranscript={(text) => setNewContent(text)}
                  testId="voice-input-content"
                />
              </div>
            </div>

            {/* Audio Recording */}
            <AudioRecorder onRecordingComplete={handleAudioRecordingComplete} />

            {/* Tags */}
            <div>
              <label className="text-sm font-medium mb-2 block">Tags</label>
              <div className="flex gap-2 mb-2">
                <Input
                  placeholder="Add tag..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  data-testid="input-tag"
                />
                <Button onClick={addTag} size="icon" variant="outline" data-testid="button-add-tag">
                  <Tag className="h-4 w-4" />
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="gap-1" data-testid={`tag-${index}`}>
                      {tag}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeTag(tag)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            
            {/* Optional Life Statistics for End of Life Credits */}
            <Collapsible open={showLifeStats} onOpenChange={setShowLifeStats}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" className="w-full" type="button">
                  <Trophy className="w-4 h-4 mr-2" />
                  {showLifeStats ? "Hide" : "Add"} Life Statistics (Optional)
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-4 mt-4">
                <p className="text-sm text-muted-foreground">
                  Track your daily metrics to build your lifetime statistics dashboard
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Steps</label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={stepsCount}
                      onChange={(e) => setStepsCount(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Distance (km)</label>
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="0.0"
                      value={distanceKm}
                      onChange={(e) => setDistanceKm(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Beers</label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={beersCount}
                      onChange={(e) => setBeersCount(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Spirits/Shots</label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={spiritsCount}
                      onChange={(e) => setSpiritsCount(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Ciders</label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={cidersCount}
                      onChange={(e) => setCidersCount(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Wine (glasses)</label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={wineGlasses}
                      onChange={(e) => setWineGlasses(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Alcohol Spent ($)</label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={alcoholSpent}
                      onChange={(e) => setAlcoholSpent(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Gambling Loss ($)</label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={gamblingLoss}
                      onChange={(e) => setGamblingLoss(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Gambling Win ($)</label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={gamblingWin}
                      onChange={(e) => setGamblingWin(e.target.value)}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Skills Learned (comma-separated)</label>
                  <Input
                    placeholder="e.g., Piano, Cooking, Spanish"
                    value={skillsLearned}
                    onChange={(e) => setSkillsLearned(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Weaknesses Identified (comma-separated)</label>
                  <Input
                    placeholder="e.g., Public Speaking, Time Management"
                    value={weaknessesIdentified}
                    onChange={(e) => setWeaknessesIdentified(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Practice Areas (comma-separated)</label>
                  <Input
                    placeholder="e.g., Meditation, Coding, Writing"
                    value={practiceAreas}
                    onChange={(e) => setPracticeAreas(e.target.value)}
                  />
                </div>
              </CollapsibleContent>
            </Collapsible>
            
            <div className="flex gap-2">
              <Button
                onClick={handleCreateNote}
                disabled={!newTitle.trim() || !newContent.trim() || createNoteMutation.isPending}
                data-testid="button-save-note"
              >
                <Check className="w-4 h-4 mr-2" />
                Save Note
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsCreating(false);
                  setNewTitle("");
                  setNewContent("");
                }}
                disabled={createNoteMutation.isPending}
                data-testid="button-cancel-note"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes List */}
      {notes.length === 0 && !isCreating && (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            <StickyNote className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No notes yet. Create your first note to get started!</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {notes.map((note) => (
          <Card key={note.id} data-testid={`card-note-${note.id}`}>
            {editingId === note.id ? (
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Title</label>
                  <div className="flex gap-2">
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      data-testid={`input-edit-title-${note.id}`}
                    />
                    <VoiceInput
                      onTranscript={(text) => setEditTitle(text)}
                      testId={`voice-edit-title-${note.id}`}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Content</label>
                  <div className="space-y-2">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={6}
                      data-testid={`input-edit-content-${note.id}`}
                    />
                    <VoiceInput
                      onTranscript={(text) => setEditContent(text)}
                      testId={`voice-edit-content-${note.id}`}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSaveEdit}
                    disabled={!editTitle.trim() || !editContent.trim() || updateNoteMutation.isPending}
                    data-testid={`button-save-edit-${note.id}`}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCancelEdit}
                    disabled={updateNoteMutation.isPending}
                    data-testid={`button-cancel-edit-${note.id}`}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </CardContent>
            ) : (
              <>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle data-testid={`text-note-title-${note.id}`}>{note.title}</CardTitle>
                      <CardDescription>
                        {new Date(note.updatedAt || note.createdAt || Date.now()).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit'
                        })}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleStartEdit(note)}
                        data-testid={`button-edit-${note.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteNoteMutation.mutate(note.id)}
                        disabled={deleteNoteMutation.isPending}
                        data-testid={`button-delete-${note.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="whitespace-pre-wrap text-muted-foreground" data-testid={`text-note-content-${note.id}`}>
                    {note.content}
                  </p>

                  {/* Display Tags */}
                  {note.tags && note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {note.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="gap-1" data-testid={`note-tag-${note.id}-${index}`}>
                          <Tag className="h-3 w-3" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Display Audio Recording */}
                  {note.audioUrl && (
                    <AudioRecorder
                      existingAudioUrl={note.audioUrl}
                      existingDuration={note.audioDuration ?? undefined}
                      existingTimestamps={note.audioTimestamps as any}
                    />
                  )}
                </CardContent>
              </>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
