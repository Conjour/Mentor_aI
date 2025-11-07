import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { StickyNote, Check, X } from "lucide-react";
import { VoiceInput } from "@/components/VoiceInput";

interface QuickNoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickNoteDialog({ open, onOpenChange }: QuickNoteDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const createNoteMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', `/api/users/${user?.id}/notes`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/notes`] });
      setTitle("");
      setContent("");
      onOpenChange(false);
      toast({
        title: "Quick Note Created",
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

  const handleCreateNote = () => {
    if (title.trim() && content.trim()) {
      createNoteMutation.mutate({
        title: title.trim(),
        content: content.trim(),
      });
    }
  };

  const handleClose = () => {
    if (!createNoteMutation.isPending) {
      setTitle("");
      setContent("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-quick-note">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StickyNote className="h-5 w-5 text-primary" />
            Quick Note
          </DialogTitle>
          <DialogDescription>
            Capture your thoughts quickly
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Title</label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && content.trim() && handleCreateNote()}
                data-testid="input-quick-note-title"
              />
              <VoiceInput
                onTranscript={(text) => setTitle(text)}
                testId="voice-quick-note-title"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Content</label>
            <div className="space-y-2">
              <Textarea
                placeholder="What's on your mind..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                data-testid="input-quick-note-content"
              />
              <VoiceInput
                onTranscript={(text) => setContent(text)}
                testId="voice-quick-note-content"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            onClick={handleCreateNote}
            disabled={!title.trim() || !content.trim() || createNoteMutation.isPending}
            data-testid="button-save-quick-note"
          >
            <Check className="w-4 h-4 mr-2" />
            Save
          </Button>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={createNoteMutation.isPending}
            data-testid="button-cancel-quick-note"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
