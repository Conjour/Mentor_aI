import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Edit, Trash2, FileText, Star, Copy } from "lucide-react";
import { TagInput } from "@/components/ui/tag-input";
import { TagFilter } from "@/components/ui/tag-filter";
import type { Template } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTemplateNavigation } from "@/lib/template-service";

type TemplateCategory = "workout_log" | "meal_plan" | "reflection" | "goal_setting" | "note";

const CATEGORIES: { value: TemplateCategory; label: string; description: string }[] = [
  { value: "workout_log", label: "Workout Logs", description: "Templates for tracking your workout sessions" },
  { value: "meal_plan", label: "Meal Plans", description: "Templates for planning and logging meals" },
  { value: "reflection", label: "Reflections", description: "Templates for daily reflections and journaling" },
  { value: "goal_setting", label: "Goal Setting", description: "Templates for defining and tracking goals" },
  { value: "note", label: "Notes", description: "Templates for general note-taking" },
];

export default function TemplateLibrary() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { navigateWithTemplate } = useTemplateNavigation();
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>("workout_log");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);

  // Create template form state
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState<TemplateCategory>("workout_log");
  const [newContent, setNewContent] = useState("");
  const [newTags, setNewTags] = useState<string[]>([]);

  const { data: templates = [], isLoading } = useQuery<Template[]>({
    queryKey: [`/api/templates`],
  });

  const createTemplateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', `/api/templates`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/templates`] });
      setIsCreateDialogOpen(false);
      resetCreateForm();
      toast({
        title: "Template Created",
        description: "Your custom template has been created successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create template. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return apiRequest('PATCH', `/api/templates/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/templates`] });
      setIsEditDialogOpen(false);
      setEditingTemplate(null);
      toast({
        title: "Template Updated",
        description: "Template has been updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update template. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/templates/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/templates`] });
      toast({
        title: "Template Deleted",
        description: "Template has been deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete template. Please try again.",
        variant: "destructive",
      });
    },
  });

  const useTemplateMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('POST', `/api/templates/${id}/use`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/templates`] });
    },
  });

  const resetCreateForm = () => {
    setNewName("");
    setNewDescription("");
    setNewCategory("workout_log");
    setNewContent("");
    setNewTags([]);
  };

  const handleCreateTemplate = () => {
    if (!newName.trim() || !newContent.trim()) {
      toast({
        title: "Validation Error",
        description: "Please provide a name and content for the template.",
        variant: "destructive",
      });
      return;
    }

    createTemplateMutation.mutate({
      name: newName,
      description: newDescription || null,
      category: newCategory,
      content: newContent,
      tags: newTags.length > 0 ? newTags : null,
    });
  };

  const handleEditTemplate = () => {
    if (!editingTemplate || !editingTemplate.name.trim()) {
      return;
    }

    updateTemplateMutation.mutate({
      id: editingTemplate.id,
      data: {
        name: editingTemplate.name,
        description: editingTemplate.description,
        content: editingTemplate.content,
        tags: editingTemplate.tags,
      },
    });
  };

  const handleUseTemplate = (template: Template) => {
    // Navigate to the appropriate form with template data
    // Usage count will be incremented when the user actually submits the form
    navigateWithTemplate(template);
    toast({
      title: "Template Loaded",
      description: `Opening ${template.name} in the creation form...`,
    });
  };

  const openEditDialog = (template: Template) => {
    if (template.isSystem) {
      toast({
        title: "Cannot Edit System Template",
        description: "System templates cannot be edited. Create a copy instead.",
        variant: "destructive",
      });
      return;
    }
    setEditingTemplate(template);
    setIsEditDialogOpen(true);
  };

  // Filter templates
  const filteredTemplates = templates.filter((template) => {
    // Category filter
    if (template.category !== selectedCategory) return false;
    
    // Tag filter
    if (selectedTags.length > 0 && template.tags) {
      const hasMatchingTag = selectedTags.some(tag => 
        template.tags!.some(t => t.toLowerCase() === tag.toLowerCase())
      );
      if (!hasMatchingTag) return false;
    }
    
    return true;
  });

  // Get all unique tags from filtered templates
  const allTags = Array.from(
    new Set(
      filteredTemplates
        .flatMap(t => t.tags || [])
        .filter(Boolean)
    )
  );

  // Separate system and custom templates
  const systemTemplates = filteredTemplates.filter(t => t.isSystem);
  const customTemplates = filteredTemplates.filter(t => !t.isSystem);

  return (
    <div className="container mx-auto py-6 px-4 max-w-7xl">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="heading-template-library">
              <FileText className="h-8 w-8" />
              Template Library
            </h1>
            <p className="text-muted-foreground mt-2">
              Browse and create reusable templates for workouts, meals, reflections, and more
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-template">
                <Plus className="mr-2 h-4 w-4" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Custom Template</DialogTitle>
                <DialogDescription>
                  Create a reusable template for your wellness activities
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="new-template-name">Template Name *</Label>
                  <Input
                    id="new-template-name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Full Body Workout"
                    data-testid="input-template-name"
                  />
                </div>
                <div>
                  <Label htmlFor="new-template-category">Category *</Label>
                  <Select value={newCategory} onValueChange={(value) => setNewCategory(value as TemplateCategory)}>
                    <SelectTrigger id="new-template-category" data-testid="select-template-category">
                      <SelectValue />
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
                <div>
                  <Label htmlFor="new-template-description">Description</Label>
                  <Input
                    id="new-template-description"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Brief description of the template"
                    data-testid="input-template-description"
                  />
                </div>
                <div>
                  <Label htmlFor="new-template-content">Template Content *</Label>
                  <Textarea
                    id="new-template-content"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Enter your template content (supports JSON for structured data)..."
                    className="min-h-32"
                    data-testid="textarea-template-content"
                  />
                </div>
                <div>
                  <Label>Tags</Label>
                  <TagInput
                    tags={newTags}
                    onChange={setNewTags}
                    placeholder="Add tags to organize your template..."
                    maxTags={10}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} data-testid="button-cancel-create">
                  Cancel
                </Button>
                <Button onClick={handleCreateTemplate} disabled={createTemplateMutation.isPending} data-testid="button-submit-create">
                  {createTemplateMutation.isPending ? "Creating..." : "Create Template"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as TemplateCategory)}>
          <TabsList className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 w-full">
            {CATEGORIES.map((cat) => (
              <TabsTrigger key={cat.value} value={cat.value} data-testid={`tab-${cat.value}`}>
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {CATEGORIES.map((cat) => (
            <TabsContent key={cat.value} value={cat.value} className="space-y-4">
              {/* Tag Filter */}
              {allTags.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Filter by Tags</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <TagFilter
                      availableTags={allTags}
                      selectedTags={selectedTags}
                      onChange={setSelectedTags}
                    />
                  </CardContent>
                </Card>
              )}

              {/* System Templates */}
              {systemTemplates.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    System Templates
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {systemTemplates.map((template) => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        onUse={handleUseTemplate}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Templates */}
              {customTemplates.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">
                    Your Templates
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {customTemplates.map((template) => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        onUse={handleUseTemplate}
                        onEdit={openEditDialog}
                        onDelete={(t) => deleteTemplateMutation.mutate(t.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {filteredTemplates.length === 0 && (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium">No templates found</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedTags.length > 0
                        ? "Try removing some tag filters or create a new template"
                        : "Create your first custom template to get started"}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      {/* Edit Dialog */}
      {editingTemplate && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Template</DialogTitle>
              <DialogDescription>
                Update your custom template
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-template-name">Template Name</Label>
                <Input
                  id="edit-template-name"
                  value={editingTemplate.name}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  data-testid="input-edit-template-name"
                />
              </div>
              <div>
                <Label htmlFor="edit-template-description">Description</Label>
                <Input
                  id="edit-template-description"
                  value={editingTemplate.description || ""}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, description: e.target.value })}
                  data-testid="input-edit-template-description"
                />
              </div>
              <div>
                <Label htmlFor="edit-template-content">Template Content</Label>
                <Textarea
                  id="edit-template-content"
                  value={typeof editingTemplate.content === 'string' ? editingTemplate.content : JSON.stringify(editingTemplate.content, null, 2)}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, content: e.target.value })}
                  className="min-h-32"
                  data-testid="textarea-edit-template-content"
                />
              </div>
              <div>
                <Label>Tags</Label>
                <TagInput
                  tags={editingTemplate.tags || []}
                  onChange={(tags) => setEditingTemplate({ ...editingTemplate, tags })}
                  maxTags={10}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} data-testid="button-cancel-edit">
                Cancel
              </Button>
              <Button onClick={handleEditTemplate} disabled={updateTemplateMutation.isPending} data-testid="button-submit-edit">
                {updateTemplateMutation.isPending ? "Updating..." : "Update Template"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// Template Card Component
interface TemplateCardProps {
  template: Template;
  onUse: (template: Template) => void;
  onEdit?: (template: Template) => void;
  onDelete?: (template: Template) => void;
}

function TemplateCard({ template, onUse, onEdit, onDelete }: TemplateCardProps) {
  const [showContent, setShowContent] = useState(false);

  return (
    <Card className="hover-elevate" data-testid={`card-template-${template.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base break-words">{template.name}</CardTitle>
            {template.description && (
              <CardDescription className="text-xs mt-1 break-words">
                {template.description}
              </CardDescription>
            )}
          </div>
          {template.isSystem && (
            <Badge variant="secondary" className="flex-shrink-0">
              <Star className="h-3 w-3 mr-1" />
              System
            </Badge>
          )}
        </div>
        {template.tags && template.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {template.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-xs text-muted-foreground">
          Used {template.usageCount} times
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowContent(!showContent)}
          className="w-full justify-start"
          data-testid={`button-toggle-content-${template.id}`}
        >
          {showContent ? "Hide Content" : "Show Content"}
        </Button>

        {showContent && (
          <ScrollArea className="h-32 w-full rounded-md border p-3">
            <pre className="text-xs whitespace-pre-wrap break-words">
              {typeof template.content === 'string' ? template.content : JSON.stringify(template.content, null, 2)}
            </pre>
          </ScrollArea>
        )}

        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => onUse(template)}
            className="flex-1"
            data-testid={`button-use-${template.id}`}
          >
            <Copy className="h-3 w-3 mr-1" />
            Use
          </Button>
          {!template.isSystem && onEdit && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit(template)}
              data-testid={`button-edit-${template.id}`}
            >
              <Edit className="h-3 w-3" />
            </Button>
          )}
          {!template.isSystem && onDelete && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDelete(template)}
              data-testid={`button-delete-${template.id}`}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
