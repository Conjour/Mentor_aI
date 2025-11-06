import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Bug, CheckCircle2, Info } from "lucide-react";

const bugReportSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Please provide a detailed description (at least 20 characters)"),
  stepsToReproduce: z.string().optional(),
  expectedBehavior: z.string().optional(),
  actualBehavior: z.string().optional(),
  severity: z.enum(["critical", "high", "medium", "low"]),
  category: z.enum(["bug", "feature_request", "general_feedback"]),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
});

type BugReportFormData = z.infer<typeof bugReportSchema>;

// Auto-capture environment information
function getEnvironmentInfo() {
  const userAgent = navigator.userAgent;
  const browserInfo = {
    userAgent,
    language: navigator.language,
    platform: navigator.platform,
    vendor: navigator.vendor,
  };

  const screenInfo = {
    width: window.screen.width,
    height: window.screen.height,
    availWidth: window.screen.availWidth,
    availHeight: window.screen.availHeight,
    colorDepth: window.screen.colorDepth,
    pixelRatio: window.devicePixelRatio,
  };

  return {
    browserInfo: JSON.stringify(browserInfo, null, 2),
    deviceInfo: `${navigator.platform} - ${navigator.userAgent}`,
    osInfo: navigator.platform,
    screenResolution: `${screenInfo.width}x${screenInfo.height} (${screenInfo.pixelRatio}x)`,
    url: window.location.href,
  };
}

export default function BugReport() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<BugReportFormData>({
    resolver: zodResolver(bugReportSchema),
    defaultValues: {
      title: "",
      description: "",
      stepsToReproduce: "",
      expectedBehavior: "",
      actualBehavior: "",
      severity: "medium",
      category: "bug",
      email: "",
    },
  });

  const createBugReport = useMutation({
    mutationFn: async (data: BugReportFormData) => {
      const envInfo = getEnvironmentInfo();
      return apiRequest("/api/bug-reports", {
        method: "POST",
        body: JSON.stringify({ ...data, ...envInfo }),
      });
    },
    onSuccess: () => {
      setSubmitted(true);
      form.reset();
      toast({
        title: "Bug Report Submitted",
        description: "Thank you for your feedback! We'll review your report and get back to you if needed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit bug report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BugReportFormData) => {
    createBugReport.mutate(data);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <Card className="p-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-2">Report Submitted Successfully!</h2>
          <p className="text-muted-foreground mb-6">
            Thank you for helping us improve MentoraI. We've received your report and will review it shortly.
          </p>
          <Button onClick={() => setSubmitted(false)} data-testid="button-submit-another">
            Submit Another Report
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Bug className="h-8 w-8 text-destructive" />
          <h1 className="text-3xl font-bold">Report a Bug or Feedback</h1>
        </div>
        <p className="text-muted-foreground">
          Help us improve MentoraI by reporting bugs, requesting features, or sharing feedback.
        </p>
      </div>

      <Alert data-testid="alert-bug-info">
        <Info className="h-4 w-4" />
        <AlertDescription>
          Your browser and device information will be automatically captured to help us diagnose issues.
          We respect your privacy and only collect technical data necessary for debugging.
        </AlertDescription>
      </Alert>

      <Card className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Report Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="bug">🐛 Bug Report</SelectItem>
                      <SelectItem value="feature_request">✨ Feature Request</SelectItem>
                      <SelectItem value="general_feedback">💬 General Feedback</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="severity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Severity / Priority</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-severity">
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="critical">🔴 Critical - App is unusable</SelectItem>
                      <SelectItem value="high">🟠 High - Major feature broken</SelectItem>
                      <SelectItem value="medium">🟡 Medium - Minor issue</SelectItem>
                      <SelectItem value="low">🟢 Low - Cosmetic or enhancement</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Brief summary of the issue"
                      data-testid="input-title"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    A short, descriptive title (e.g., "Cannot add items to cart")
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Provide a detailed description of the issue or feedback..."
                      className="min-h-[100px]"
                      data-testid="textarea-description"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Include as much detail as possible to help us understand and fix the issue
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="stepsToReproduce"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Steps to Reproduce (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="1. Go to...&#10;2. Click on...&#10;3. See error..."
                      className="min-h-[80px]"
                      data-testid="textarea-steps"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    List the steps to reproduce the bug (if applicable)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="expectedBehavior"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expected Behavior (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="What should happen..."
                        className="min-h-[60px]"
                        data-testid="textarea-expected"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="actualBehavior"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Actual Behavior (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="What actually happens..."
                        className="min-h-[60px]"
                        data-testid="textarea-actual"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      data-testid="input-email"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Provide your email if you'd like us to follow up with you
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={createBugReport.isPending}
                data-testid="button-submit-report"
                className="flex-1"
              >
                {createBugReport.isPending ? "Submitting..." : "Submit Report"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => form.reset()}
                data-testid="button-reset"
              >
                Reset
              </Button>
            </div>
          </form>
        </Form>
      </Card>

      <Card className="p-4 bg-muted/50">
        <h3 className="font-semibold mb-2 flex items-center gap-2">
          <Info className="h-4 w-4" />
          Auto-captured Information
        </h3>
        <div className="text-xs text-muted-foreground space-y-1">
          <p>• Browser: {navigator.userAgent.split('(')[0].trim()}</p>
          <p>• Platform: {navigator.platform}</p>
          <p>• Screen: {window.screen.width}x{window.screen.height}</p>
          <p>• Page: {window.location.pathname}</p>
        </div>
      </Card>
    </div>
  );
}
