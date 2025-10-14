import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserPreferences } from "@shared/schema";
import { useState, useEffect } from "react";
import { Palette, Type, Layout, Eye, Save, RotateCcw } from "lucide-react";

const colorPresets = [
  { name: "Teal (Default)", value: "#14b8a6", accent: "#a855f7" },
  { name: "Blue", value: "#3b82f6", accent: "#8b5cf6" },
  { name: "Green", value: "#22c55e", accent: "#f59e0b" },
  { name: "Pink", value: "#ec4899", accent: "#8b5cf6" },
  { name: "Orange", value: "#f97316", accent: "#06b6d4" },
  { name: "Purple", value: "#a855f7", accent: "#14b8a6" },
];

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: preferences, isLoading } = useQuery<UserPreferences | null>({
    queryKey: ['/api/users', user?.id, 'preferences'],
    enabled: !!user?.id,
  });

  const [formData, setFormData] = useState({
    primaryColor: '#14b8a6',
    accentColor: '#a855f7',
    backgroundColor: 'default',
    fontSize: 'medium',
    fontFamily: 'inter',
    layoutDensity: 'comfortable',
    sidebarBehavior: 'default',
    dashboardLayout: 'default',
    highContrast: false,
    reducedMotion: false,
    largeClickTargets: false,
    showAnimations: true,
    compactMode: false,
    privacyMode: false,
    language: 'en',
  });

  useEffect(() => {
    if (preferences) {
      setFormData({
        primaryColor: preferences.primaryColor || '#14b8a6',
        accentColor: preferences.accentColor || '#a855f7',
        backgroundColor: preferences.backgroundColor || 'default',
        fontSize: preferences.fontSize || 'medium',
        fontFamily: preferences.fontFamily || 'inter',
        layoutDensity: preferences.layoutDensity || 'comfortable',
        sidebarBehavior: preferences.sidebarBehavior || 'default',
        dashboardLayout: preferences.dashboardLayout || 'default',
        highContrast: preferences.highContrast || false,
        reducedMotion: preferences.reducedMotion || false,
        largeClickTargets: preferences.largeClickTargets || false,
        showAnimations: preferences.showAnimations ?? true,
        compactMode: preferences.compactMode || false,
        privacyMode: preferences.privacyMode || false,
        language: preferences.language || 'en',
      });
    }
  }, [preferences]);

  const savePreferencesMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('PUT', `/api/users/${user?.id}/preferences`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'preferences'] });
      toast({
        title: "Preferences saved!",
        description: "Your UI customizations have been applied.",
      });
      // Reload to apply changes
      window.location.reload();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save preferences",
        variant: "destructive",
      });
    },
  });

  const resetToDefaults = () => {
    setFormData({
      primaryColor: '#14b8a6',
      accentColor: '#a855f7',
      backgroundColor: 'default',
      fontSize: 'medium',
      fontFamily: 'inter',
      layoutDensity: 'comfortable',
      sidebarBehavior: 'default',
      dashboardLayout: 'default',
      highContrast: false,
      reducedMotion: false,
      largeClickTargets: false,
      showAnimations: true,
      compactMode: false,
      privacyMode: false,
      language: 'en',
    });
  };

  const handleSave = () => {
    savePreferencesMutation.mutate(formData);
  };

  if (isLoading) {
    return <div className="p-6">Loading preferences...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Customize your MentoraI experience</p>
      </div>

      <Tabs defaultValue="theme" className="w-full">
        <TabsList className="grid w-full grid-cols-4" data-testid="tabs-settings">
          <TabsTrigger value="theme" data-testid="tab-theme">
            <Palette className="h-4 w-4 mr-2" />
            Theme
          </TabsTrigger>
          <TabsTrigger value="typography" data-testid="tab-typography">
            <Type className="h-4 w-4 mr-2" />
            Typography
          </TabsTrigger>
          <TabsTrigger value="layout" data-testid="tab-layout">
            <Layout className="h-4 w-4 mr-2" />
            Layout
          </TabsTrigger>
          <TabsTrigger value="accessibility" data-testid="tab-accessibility">
            <Eye className="h-4 w-4 mr-2" />
            Accessibility
          </TabsTrigger>
        </TabsList>

        <TabsContent value="theme" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Color Scheme</CardTitle>
              <CardDescription>Choose your preferred color palette</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Color Preset</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => {
                        setFormData({
                          ...formData,
                          primaryColor: preset.value,
                          accentColor: preset.accent,
                        });
                      }}
                      className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all hover-elevate ${
                        formData.primaryColor === preset.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border'
                      }`}
                      data-testid={`color-preset-${preset.name.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <div className="flex gap-1">
                        <div
                          className="w-6 h-6 rounded-full border"
                          style={{ backgroundColor: preset.value }}
                        />
                        <div
                          className="w-6 h-6 rounded-full border"
                          style={{ backgroundColor: preset.accent }}
                        />
                      </div>
                      <span className="text-sm font-medium">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="background">Background Style</Label>
                <Select
                  value={formData.backgroundColor}
                  onValueChange={(value) => setFormData({ ...formData, backgroundColor: value })}
                >
                  <SelectTrigger id="background" data-testid="select-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="solid">Solid</SelectItem>
                    <SelectItem value="gradient">Gradient</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="typography" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Typography Settings</CardTitle>
              <CardDescription>Customize text appearance across the app</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="font-size">Font Size</Label>
                <Select
                  value={formData.fontSize}
                  onValueChange={(value) => setFormData({ ...formData, fontSize: value })}
                >
                  <SelectTrigger id="font-size" data-testid="select-font-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                    <SelectItem value="xl">Extra Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="font-family">Font Family</Label>
                <Select
                  value={formData.fontFamily}
                  onValueChange={(value) => setFormData({ ...formData, fontFamily: value })}
                >
                  <SelectTrigger id="font-family" data-testid="select-font-family">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inter">Inter (Default)</SelectItem>
                    <SelectItem value="manrope">Manrope</SelectItem>
                    <SelectItem value="jetbrains">JetBrains Mono</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="layout" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Layout Preferences</CardTitle>
              <CardDescription>Adjust spacing, density, and layout behavior</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="layout-density">Layout Density</Label>
                <Select
                  value={formData.layoutDensity}
                  onValueChange={(value) => setFormData({ ...formData, layoutDensity: value })}
                >
                  <SelectTrigger id="layout-density" data-testid="select-layout-density">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="comfortable">Comfortable</SelectItem>
                    <SelectItem value="spacious">Spacious</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="sidebar">Sidebar Behavior</Label>
                <Select
                  value={formData.sidebarBehavior}
                  onValueChange={(value) => setFormData({ ...formData, sidebarBehavior: value })}
                >
                  <SelectTrigger id="sidebar" data-testid="select-sidebar">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="collapsed">Always Collapsed</SelectItem>
                    <SelectItem value="auto-hide">Auto Hide</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="dashboard">Dashboard Layout</Label>
                <Select
                  value={formData.dashboardLayout}
                  onValueChange={(value) => setFormData({ ...formData, dashboardLayout: value })}
                >
                  <SelectTrigger id="dashboard" data-testid="select-dashboard">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="minimal">Minimal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="compact-mode">Compact Mode</Label>
                  <p className="text-sm text-muted-foreground">Reduce spacing throughout the app</p>
                </div>
                <Switch
                  id="compact-mode"
                  checked={formData.compactMode}
                  onCheckedChange={(checked) => setFormData({ ...formData, compactMode: checked })}
                  data-testid="switch-compact-mode"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accessibility" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Accessibility Options</CardTitle>
              <CardDescription>Adjust settings for better accessibility</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="high-contrast">High Contrast</Label>
                  <p className="text-sm text-muted-foreground">Increase contrast for better visibility</p>
                </div>
                <Switch
                  id="high-contrast"
                  checked={formData.highContrast}
                  onCheckedChange={(checked) => setFormData({ ...formData, highContrast: checked })}
                  data-testid="switch-high-contrast"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="reduced-motion">Reduced Motion</Label>
                  <p className="text-sm text-muted-foreground">Minimize animations and transitions</p>
                </div>
                <Switch
                  id="reduced-motion"
                  checked={formData.reducedMotion}
                  onCheckedChange={(checked) => setFormData({ ...formData, reducedMotion: checked })}
                  data-testid="switch-reduced-motion"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="large-targets">Large Click Targets</Label>
                  <p className="text-sm text-muted-foreground">Increase size of buttons and interactive elements</p>
                </div>
                <Switch
                  id="large-targets"
                  checked={formData.largeClickTargets}
                  onCheckedChange={(checked) => setFormData({ ...formData, largeClickTargets: checked })}
                  data-testid="switch-large-targets"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-animations">Show Animations</Label>
                  <p className="text-sm text-muted-foreground">Enable visual animations and effects</p>
                </div>
                <Switch
                  id="show-animations"
                  checked={formData.showAnimations}
                  onCheckedChange={(checked) => setFormData({ ...formData, showAnimations: checked })}
                  data-testid="switch-show-animations"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="privacy-mode">Privacy Mode</Label>
                  <p className="text-sm text-muted-foreground">Blur sensitive health data for privacy</p>
                </div>
                <Switch
                  id="privacy-mode"
                  checked={formData.privacyMode}
                  onCheckedChange={(checked) => setFormData({ ...formData, privacyMode: checked })}
                  data-testid="switch-privacy-mode"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="language">Exercise Language Preference</Label>
                <Select
                  value={formData.language}
                  onValueChange={(value) => setFormData({ ...formData, language: value })}
                >
                  <SelectTrigger id="language" data-testid="select-language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English (Translated)</SelectItem>
                    <SelectItem value="es">Spanish (Original)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  Choose your preferred language for exercise names and instructions in the Exercise Library
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3 justify-between items-center">
            <p className="text-sm text-muted-foreground">
              Changes will be applied after saving and page reload
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={resetToDefaults}
                disabled={savePreferencesMutation.isPending}
                data-testid="button-reset-defaults"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset to Defaults
              </Button>
              <Button
                onClick={handleSave}
                disabled={savePreferencesMutation.isPending}
                data-testid="button-save-preferences"
              >
                <Save className="h-4 w-4 mr-2" />
                {savePreferencesMutation.isPending ? "Saving..." : "Save Preferences"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
