import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Activity, Heart, Moon, Footprints, TrendingUp, User, Link as LinkIcon, Unlink, RefreshCw, ExternalLink, Droplets, Zap, Weight, Smartphone, Watch, Circle } from "lucide-react";
import { SiGoogle, SiApple, SiFitbit, SiGarmin, SiSamsung } from "react-icons/si";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";

const TERRA_PROVIDERS = [
  { id: 'google-fit', name: 'Google Fit', Icon: SiGoogle },
  { id: 'apple-health', name: 'Apple Health', Icon: SiApple },
  { id: 'fitbit', name: 'Fitbit', Icon: SiFitbit },
  { id: 'garmin', name: 'Garmin', Icon: SiGarmin },
  { id: 'samsung', name: 'Samsung Health', Icon: SiSamsung },
  { id: 'polar', name: 'Polar', Icon: Watch },
  { id: 'suunto', name: 'Suunto', Icon: Watch },
  { id: 'oura', name: 'Oura Ring', Icon: Circle },
  { id: 'freestylelibre', name: 'Freestyle Libre', Icon: Droplets },
];

type TerraUser = {
  id: string;
  userId: string;
  terraUserId: string;
  provider: string;
  lastWebhookAt: string | null;
  createdAt: string;
  connected?: boolean;
};

type TerraData = {
  id: string;
  terraUserId: string;
  dataType: string;
  date: string;
  data: any;
  receivedAt: string;
};

export default function Terra() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [connectDialogOpen, setConnectDialogOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [terraUserId, setTerraUserId] = useState<string>('');

  const { data: terraUser, isLoading: isLoadingUser } = useQuery<TerraUser>({
    queryKey: [`/api/users/${user?.id}/terra-user`],
    enabled: !!user?.id,
  });

  const { data: terraData = [], isLoading: isLoadingData } = useQuery<TerraData[]>({
    queryKey: [`/api/users/${user?.id}/terra-data`],
    enabled: !!user?.id && !!terraUser && !('connected' in terraUser && !terraUser.connected),
  });

  const connectMutation = useMutation({
    mutationFn: async () => {
      if (!selectedProvider || !terraUserId) {
        throw new Error('Please select a provider and enter your Terra User ID');
      }
      return apiRequest('POST', `/api/users/${user?.id}/terra-user`, {
        terraUserId,
        provider: selectedProvider,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/terra-user`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/terra-data`] });
      toast({
        title: "Connected!",
        description: "Your Terra account has been connected successfully.",
      });
      setConnectDialogOpen(false);
      setSelectedProvider('');
      setTerraUserId('');
    },
    onError: (error: Error) => {
      toast({
        title: "Connection Failed",
        description: error.message || "Failed to connect your Terra account.",
        variant: "destructive",
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('DELETE', `/api/users/${user?.id}/terra-user`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/terra-user`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/terra-data`] });
      toast({
        title: "Disconnected",
        description: "Your Terra account has been disconnected.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Disconnection Failed",
        description: error.message || "Failed to disconnect your Terra account.",
        variant: "destructive",
      });
    },
  });

  const isConnected = terraUser && !('connected' in terraUser && !terraUser.connected);

  // Process Terra data for charts
  const stepsData = terraData
    .filter((d) => d.dataType === 'steps')
    .slice(-7)
    .map((d) => ({
      date: format(new Date(d.date), 'MMM dd'),
      steps: d.data?.steps || 0,
    }));

  const heartRateData = terraData
    .filter((d) => d.dataType === 'heart_rate')
    .slice(-7)
    .map((d) => ({
      date: format(new Date(d.date), 'MMM dd'),
      avgHR: d.data?.avg_heart_rate || 0,
      maxHR: d.data?.max_heart_rate || 0,
    }));

  const sleepData = terraData
    .filter((d) => d.dataType === 'sleep')
    .slice(-7)
    .map((d) => ({
      date: format(new Date(d.date), 'MMM dd'),
      duration: (d.data?.total_sleep_duration_minutes || 0) / 60,
      efficiency: d.data?.sleep_efficiency || 0,
    }));

  const caloriesData = terraData
    .filter((d) => d.dataType === 'calories')
    .slice(-7)
    .map((d) => ({
      date: format(new Date(d.date), 'MMM dd'),
      burned: d.data?.total_burned || 0,
      active: d.data?.active_burned || 0,
    }));

  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-96" />
          <div className="grid gap-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold" data-testid="heading-terra">Terra Integration</h1>
            <p className="text-muted-foreground mt-1">
              Connect your wearables and health apps to sync your data
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isConnected ? (
              <>
                <Badge variant="default" className="gap-2" data-testid="badge-terra-connected">
                  <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
                  Connected
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => disconnectMutation.mutate()}
                  disabled={disconnectMutation.isPending}
                  data-testid="button-disconnect-terra"
                >
                  <Unlink className="h-4 w-4 mr-2" />
                  Disconnect
                </Button>
              </>
            ) : (
              <Dialog open={connectDialogOpen} onOpenChange={setConnectDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-connect-terra">
                    <LinkIcon className="h-4 w-4 mr-2" />
                    Connect Terra
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Connect Terra Account</DialogTitle>
                    <DialogDescription>
                      Select your provider and enter your Terra User ID to connect your health data
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="provider">Provider</Label>
                      <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                        <SelectTrigger id="provider" data-testid="select-terra-provider">
                          <SelectValue placeholder="Select a provider" />
                        </SelectTrigger>
                        <SelectContent>
                          {TERRA_PROVIDERS.map((provider) => (
                            <SelectItem key={provider.id} value={provider.id} data-testid={`option-${provider.id}`}>
                              <div className="flex items-center gap-2">
                                <provider.Icon className="h-4 w-4" />
                                <span>{provider.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="terra-user-id">Terra User ID</Label>
                      <Input
                        id="terra-user-id"
                        type="text"
                        placeholder="Enter your Terra User ID"
                        value={terraUserId}
                        onChange={(e) => setTerraUserId(e.target.value)}
                        data-testid="input-terra-user-id"
                      />
                      <p className="text-xs text-muted-foreground">
                        Get your Terra User ID from the Terra app or dashboard
                      </p>
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button
                        onClick={() => connectMutation.mutate()}
                        disabled={!selectedProvider || !terraUserId || connectMutation.isPending}
                        className="flex-1"
                        data-testid="button-confirm-connect"
                      >
                        {connectMutation.isPending ? (
                          <>
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          <>
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Connect
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setConnectDialogOpen(false);
                          setSelectedProvider('');
                          setTerraUserId('');
                        }}
                        data-testid="button-cancel-connect"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {!isConnected ? (
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Connect Your Wearables
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Terra allows you to connect data from multiple health platforms including Google Fit, Apple Health, Fitbit, Garmin, Oura Ring, and many more.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {TERRA_PROVIDERS.slice(0, 8).map((provider) => (
                  <Card key={provider.id} className="p-4 text-center hover-elevate">
                    <div className="text-3xl mb-2">{provider.icon}</div>
                    <p className="text-sm font-medium">{provider.name}</p>
                  </Card>
                ))}
              </div>
              <Button
                onClick={() => setConnectDialogOpen(true)}
                className="w-full"
                data-testid="button-get-started"
              >
                Get Started
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Connected Account</CardTitle>
                    <CardDescription>
                      Provider: {TERRA_PROVIDERS.find((p) => p.id === terraUser.provider)?.name || terraUser.provider}
                    </CardDescription>
                  </div>
                  {terraUser.lastWebhookAt && (
                    <Badge variant="outline" data-testid="badge-last-sync">
                      Last sync: {format(new Date(terraUser.lastWebhookAt), 'MMM dd, HH:mm')}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 p-4 border rounded-lg">
                    <User className="h-8 w-8 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Terra User ID</p>
                      <p className="font-mono text-xs" data-testid="text-terra-user-id">{terraUser.terraUserId.substring(0, 12)}...</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 border rounded-lg">
                    <Activity className="h-8 w-8 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Data Points</p>
                      <p className="font-bold text-2xl" data-testid="text-data-points">{terraData.length}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 border rounded-lg">
                    <TrendingUp className="h-8 w-8 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Connected Since</p>
                      <p className="font-medium" data-testid="text-connected-since">{format(new Date(terraUser.createdAt), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {isLoadingData ? (
              <div className="grid gap-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-80" />
                ))}
              </div>
            ) : terraData.length === 0 ? (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="h-5 w-5" />
                    No Data Yet
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Your health data will appear here once Terra starts syncing from your connected device. This may take a few minutes.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {stepsData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Footprints className="h-5 w-5" />
                        Steps (Last 7 Days)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stepsData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="steps" fill="hsl(var(--primary))" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}

                {heartRateData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5" />
                        Heart Rate (Last 7 Days)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={heartRateData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="avgHR" stroke="hsl(var(--primary))" name="Avg HR" />
                          <Line type="monotone" dataKey="maxHR" stroke="hsl(var(--destructive))" name="Max HR" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}

                {sleepData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Moon className="h-5 w-5" />
                        Sleep (Last 7 Days)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={sleepData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis yAxisId="left" />
                          <YAxis yAxisId="right" orientation="right" />
                          <Tooltip />
                          <Legend />
                          <Line yAxisId="left" type="monotone" dataKey="duration" stroke="hsl(var(--primary))" name="Hours" />
                          <Line yAxisId="right" type="monotone" dataKey="efficiency" stroke="hsl(var(--accent))" name="Efficiency %" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}

                {caloriesData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5" />
                        Calories (Last 7 Days)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={caloriesData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="burned" fill="hsl(var(--primary))" name="Total Burned" />
                          <Bar dataKey="active" fill="hsl(var(--accent))" name="Active Burned" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
