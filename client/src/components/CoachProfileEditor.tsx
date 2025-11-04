import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload, FileText, Video, CheckCircle, X, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const METHODOLOGIES = [
  "Cycle-Aware Training",
  "N-of-1 Experimentation",
  "Periodization Training",
  "Functional Movement",
  "Strength & Conditioning",
  "Sports Performance",
  "Rehabilitation",
  "Nutrition Coaching",
  "Mindset & Mental Performance",
  "Injury Prevention"
];

const SPECIALIZATIONS = [
  "Weight Loss",
  "Muscle Gain",
  "Athletic Performance",
  "Rehabilitation",
  "Endurance Training",
  "Strength Training",
  "Nutrition",
  "Functional Fitness",
  "Senior Fitness",
  "Youth Training"
];

const profileSchema = z.object({
  // Basic Info
  specialization: z.array(z.string()).min(1, "Select at least one specialization"),
  certifications: z.array(z.string()).optional(),
  bio: z.string().optional(),
  yearsExperience: z.coerce.number().min(0).optional(),
  
  // Coaching Approach
  coachingApproach: z.string()
    .optional()
    .refine((val) => {
      if (!val) return true;
      const words = val.trim().split(/\s+/).filter(w => w.length > 0);
      return words.length <= 150;
    }, "Coaching approach must be 150 words or less"),
  methodologies: z.array(z.string()).optional(),
  
  // Professional Details
  maxClients: z.coerce.number().min(1).max(100).optional(),
  preferredClientTypes: z.array(z.string()).optional(),
  
  // Video & Documents
  videoIntroUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  verificationDocuments: z.any().optional(),
  
  // Availability
  availabilityCalendar: z.any().optional(),
  timezone: z.string().optional(),
  
  // Safety Protocols
  safetyProtocols: z.any().optional()
});

type ProfileForm = z.infer<typeof profileSchema>;

interface CoachProfileEditorProps {
  open: boolean;
  onClose: () => void;
}

export default function CoachProfileEditor({ open, onClose }: CoachProfileEditorProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("basic");
  const [wordCount, setWordCount] = useState(0);
  const [uploadingDocs, setUploadingDocs] = useState(false);
  const [verificationDocs, setVerificationDocs] = useState<string[]>([]);

  const { data: coach, isLoading: coachLoading } = useQuery({
    queryKey: ['/api/coaches/me'],
    enabled: !!user && open,
    retry: false
  });

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      specialization: coach?.specialization || [],
      certifications: coach?.certifications || [],
      bio: coach?.bio || "",
      yearsExperience: coach?.yearsExperience || 0,
      coachingApproach: coach?.coachingApproach || "",
      methodologies: coach?.methodologies || [],
      maxClients: coach?.maxClients || 10,
      preferredClientTypes: coach?.preferredClientTypes || [],
      videoIntroUrl: coach?.videoIntroUrl || "",
      verificationDocuments: coach?.verificationDocuments || [],
      timezone: coach?.timezone || "America/New_York",
      availabilityCalendar: coach?.availabilityCalendar || {},
      safetyProtocols: coach?.safetyProtocols || {}
    },
    values: coach ? {
      specialization: coach.specialization || [],
      certifications: coach.certifications || [],
      bio: coach.bio || "",
      yearsExperience: coach.yearsExperience || 0,
      coachingApproach: coach.coachingApproach || "",
      methodologies: coach.methodologies || [],
      maxClients: coach.maxClients || 10,
      preferredClientTypes: coach.preferredClientTypes || [],
      videoIntroUrl: coach.videoIntroUrl || "",
      verificationDocuments: coach.verificationDocuments || [],
      timezone: coach.timezone || "America/New_York",
      availabilityCalendar: coach.availabilityCalendar || {},
      safetyProtocols: coach.safetyProtocols || {}
    } : undefined
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileForm) => {
      return await apiRequest('/api/coaches/me', {
        method: 'PATCH',
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/coaches/me'] });
      toast({
        title: "Success",
        description: "Profile updated successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: ProfileForm) => {
    updateProfileMutation.mutate(data);
  };

  const handleCoachingApproachChange = (value: string) => {
    const words = value.trim().split(/\s+/).filter(w => w.length > 0);
    setWordCount(words.length);
    form.setValue('coachingApproach', value);
  };

  const handleSpecializationToggle = (spec: string) => {
    const current = form.getValues('specialization') || [];
    if (current.includes(spec)) {
      form.setValue('specialization', current.filter(s => s !== spec));
    } else {
      form.setValue('specialization', [...current, spec]);
    }
  };

  const handleMethodologyToggle = (method: string) => {
    const current = form.getValues('methodologies') || [];
    if (current.includes(method)) {
      form.setValue('methodologies', current.filter(m => m !== method));
    } else {
      form.setValue('methodologies', [...current, method]);
    }
  };

  const handleAddCertification = () => {
    const certInput = document.getElementById('new-certification') as HTMLInputElement;
    if (certInput && certInput.value.trim()) {
      const current = form.getValues('certifications') || [];
      form.setValue('certifications', [...current, certInput.value.trim()]);
      certInput.value = '';
    }
  };

  const handleRemoveCertification = (index: number) => {
    const current = form.getValues('certifications') || [];
    form.setValue('certifications', current.filter((_, i) => i !== index));
  };

  if (coachLoading) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-coach-profile-editor">
        <DialogHeader>
          <DialogTitle className="text-2xl">Complete Your Coach Profile</DialogTitle>
          <DialogDescription>
            Set up your professional profile to attract and match with the right clients
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 mb-6" data-testid="tabs-profile-editor">
                <TabsTrigger value="basic" data-testid="tab-basic-info">
                  Basic Info & Expertise
                </TabsTrigger>
                <TabsTrigger value="approach" data-testid="tab-coaching-approach">
                  Coaching Approach
                </TabsTrigger>
                <TabsTrigger value="media" data-testid="tab-media-verification">
                  Video & Verification
                </TabsTrigger>
              </TabsList>

              {/* Tab 1: Basic Info & Expertise */}
              <TabsContent value="basic" className="space-y-6" data-testid="tabcontent-basic">
                <Card data-testid="card-professional-info">
                  <CardHeader>
                    <CardTitle>Professional Information</CardTitle>
                    <CardDescription>Your credentials and areas of expertise</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Specializations */}
                    <FormField
                      control={form.control}
                      name="specialization"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Areas of Expertise *</FormLabel>
                          <FormDescription>
                            Select your primary coaching specializations
                          </FormDescription>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {SPECIALIZATIONS.map((spec) => {
                              const isSelected = field.value?.includes(spec);
                              return (
                                <Badge
                                  key={spec}
                                  variant={isSelected ? "default" : "outline"}
                                  className="cursor-pointer hover-elevate"
                                  onClick={() => handleSpecializationToggle(spec)}
                                  data-testid={`badge-specialization-${spec.toLowerCase().replace(/\s+/g, '-')}`}
                                >
                                  {spec}
                                  {isSelected && <CheckCircle className="ml-1 h-3 w-3" />}
                                </Badge>
                              );
                            })}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Years of Experience */}
                    <FormField
                      control={form.control}
                      name="yearsExperience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Years of Experience</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              max="50"
                              placeholder="e.g., 5"
                              data-testid="input-years-experience"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Certifications */}
                    <div className="space-y-3">
                      <FormLabel>Certifications</FormLabel>
                      <FormDescription>
                        Add your professional certifications (e.g., NASM-CPT, CSCS, RD)
                      </FormDescription>
                      <div className="flex gap-2">
                        <Input
                          id="new-certification"
                          placeholder="e.g., NASM Certified Personal Trainer"
                          data-testid="input-new-certification"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCertification();
                            }
                          }}
                        />
                        <Button
                          type="button"
                          onClick={handleAddCertification}
                          data-testid="button-add-certification"
                          size="default"
                        >
                          Add
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {form.watch('certifications')?.map((cert, index) => (
                          <Badge key={index} variant="secondary" className="gap-1" data-testid={`badge-certification-${index}`}>
                            {cert}
                            <X
                              className="h-3 w-3 cursor-pointer"
                              onClick={() => handleRemoveCertification(index)}
                              data-testid={`button-remove-certification-${index}`}
                            />
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Bio */}
                    <FormField
                      control={form.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Professional Bio</FormLabel>
                          <FormDescription>
                            Brief introduction to help clients get to know you
                          </FormDescription>
                          <FormControl>
                            <Textarea
                              placeholder="Share your coaching philosophy, background, and what drives you..."
                              className="min-h-[120px]"
                              data-testid="textarea-bio"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Max Clients */}
                    <FormField
                      control={form.control}
                      name="maxClients"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Maximum Number of Clients</FormLabel>
                          <FormDescription>
                            How many clients can you effectively coach at once?
                          </FormDescription>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              max="100"
                              data-testid="input-max-clients"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab 2: Coaching Approach */}
              <TabsContent value="approach" className="space-y-6" data-testid="tabcontent-approach">
                <Card data-testid="card-coaching-philosophy">
                  <CardHeader>
                    <CardTitle>Your Coaching Philosophy</CardTitle>
                    <CardDescription>
                      Describe your unique approach to coaching (150 words maximum)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="coachingApproach"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Coaching Approach *</FormLabel>
                          <FormDescription className="flex items-center justify-between">
                            <span>What makes your coaching unique? How do you help clients succeed?</span>
                            <span className={`text-sm ${wordCount > 150 ? 'text-destructive' : 'text-muted-foreground'}`}>
                              {wordCount} / 150 words
                            </span>
                          </FormDescription>
                          <FormControl>
                            <Textarea
                              placeholder="Example: I believe in a holistic, science-based approach that adapts to each client's unique needs and cycle. I focus on sustainable lifestyle changes rather than quick fixes..."
                              className="min-h-[200px]"
                              data-testid="textarea-coaching-approach"
                              {...field}
                              onChange={(e) => handleCoachingApproachChange(e.target.value)}
                            />
                          </FormControl>
                          {wordCount > 150 && (
                            <p className="text-sm text-destructive flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              Please reduce to 150 words or less
                            </p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Training Methodologies */}
                    <FormField
                      control={form.control}
                      name="methodologies"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Training Methodologies</FormLabel>
                          <FormDescription>
                            Select the training approaches you use with clients
                          </FormDescription>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {METHODOLOGIES.map((method) => {
                              const isSelected = field.value?.includes(method);
                              return (
                                <Badge
                                  key={method}
                                  variant={isSelected ? "default" : "outline"}
                                  className="cursor-pointer hover-elevate"
                                  onClick={() => handleMethodologyToggle(method)}
                                  data-testid={`badge-methodology-${method.toLowerCase().replace(/\s+/g, '-')}`}
                                >
                                  {method}
                                  {isSelected && <CheckCircle className="ml-1 h-3 w-3" />}
                                </Badge>
                              );
                            })}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab 3: Video & Verification */}
              <TabsContent value="media" className="space-y-6" data-testid="tabcontent-media">
                <Card data-testid="card-video-intro">
                  <CardHeader>
                    <CardTitle>Video Introduction</CardTitle>
                    <CardDescription>
                      Add a 60-second video introduction to help clients connect with you
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="videoIntroUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Video URL (YouTube, Vimeo, or direct link)</FormLabel>
                          <FormDescription>
                            Upload your video to YouTube or Vimeo, then paste the link here
                          </FormDescription>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input
                                type="url"
                                placeholder="https://youtube.com/watch?v=..."
                                data-testid="input-video-url"
                                {...field}
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                data-testid="button-video-preview"
                                disabled={!field.value}
                              >
                                <Video className="h-4 w-4" />
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {form.watch('videoIntroUrl') && (
                      <div className="bg-muted/50 rounded-lg p-4 flex items-center gap-3">
                        <Video className="h-5 w-5 text-primary" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Video URL saved</p>
                          <p className="text-xs text-muted-foreground">
                            Clients will see your introduction when viewing your profile
                          </p>
                        </div>
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card data-testid="card-verification-docs">
                  <CardHeader>
                    <CardTitle>Verification Documents</CardTitle>
                    <CardDescription>
                      Upload certificates, licenses, or credentials to verify your expertise
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-2 border-dashed rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-4">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground mb-4">
                        PDF, JPG, PNG up to 10MB
                      </p>
                      <Button type="button" variant="outline" data-testid="button-upload-documents">
                        <Upload className="h-4 w-4 mr-2" />
                        Select Files
                      </Button>
                    </div>

                    {form.watch('verificationDocuments')?.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Uploaded Documents</p>
                        {form.watch('verificationDocuments')?.map((doc: any, index: number) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg" data-testid={`document-${index}`}>
                            <FileText className="h-5 w-5 text-primary" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">{doc.name || `Document ${index + 1}`}</p>
                              <p className="text-xs text-muted-foreground">{doc.type || 'PDF'}</p>
                            </div>
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex justify-between items-center pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <div className="flex gap-3">
                {activeTab !== "basic" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const tabs = ["basic", "approach", "media"];
                      const currentIndex = tabs.indexOf(activeTab);
                      if (currentIndex > 0) {
                        setActiveTab(tabs[currentIndex - 1]);
                      }
                    }}
                    data-testid="button-previous"
                  >
                    Previous
                  </Button>
                )}
                {activeTab !== "media" ? (
                  <Button
                    type="button"
                    onClick={() => {
                      const tabs = ["basic", "approach", "media"];
                      const currentIndex = tabs.indexOf(activeTab);
                      if (currentIndex < tabs.length - 1) {
                        setActiveTab(tabs[currentIndex + 1]);
                      }
                    }}
                    data-testid="button-next"
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {updateProfileMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Save Profile
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
