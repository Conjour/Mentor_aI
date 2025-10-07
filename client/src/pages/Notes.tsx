import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { StickyNote, Plus, Trash2, Edit, Check, X } from "lucide-react";
import { VoiceInput } from "@/components/VoiceInput";
import type { Note } from "@shared/schema";

export default function Notes() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: [`/api/users/${user?.id}/notes`],
    enabled: !!user,
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: { title: string; content: string }) => {
      return apiRequest('POST', `/api/users/${user?.id}/notes`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/notes`] });
      setIsCreating(false);
      setNewTitle("");
      setNewContent("");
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
      createNoteMutation.mutate({ title: newTitle, content: newContent });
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
                <CardContent>
                  <p className="whitespace-pre-wrap text-muted-foreground" data-testid={`text-note-content-${note.id}`}>
                    {note.content}
                  </p>
                </CardContent>
              </>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
