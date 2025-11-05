import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import BMIScanner from "@/components/BMIScanner";
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  User,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ChevronRight,
  BarChart3,
  Image as ImageIcon
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format } from "date-fns";

export default function BodyComposition() {
  const { user } = useAuth();
  const [selectedScan, setSelectedScan] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<'30' | '90' | '180' | 'all'>('90');
  const [photoViewerOpen, setPhotoViewerOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<{ url: string; label: string } | null>(null);

  const { data: scans = [], isLoading, refetch } = useQuery<any[]>({
    queryKey: ['/api/users', user?.id, 'body-composition-scans'],
    enabled: !!user?.id,
  });

  const getConfidenceBadge = (confidence: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive", icon: any, color: string }> = {
      high: { variant: "default", icon: CheckCircle2, color: "text-green-500" },
      medium: { variant: "secondary", icon: AlertCircle, color: "text-yellow-500" },
      low: { variant: "destructive", icon: XCircle, color: "text-red-500" }
    };
    
    const config = variants[confidence] || variants.medium;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {confidence}
      </Badge>
    );
  };

  const getFilteredScans = () => {
    if (timeRange === 'all') return scans;
    
    const days = parseInt(timeRange);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    return scans.filter((scan: any) => new Date(scan.scanDate) >= cutoff);
  };

  const getProgressData = () => {
    const filtered = getFilteredScans();
    return filtered.map((scan: any) => ({
      date: format(new Date(scan.scanDate), 'MMM dd'),
      bodyFat: scan.bodyFatPercentage || 0,
      leanMass: scan.leanMassKg || 0,
      fatMass: scan.fatMassKg || 0,
      weight: scan.weight || 0,
      bmi: scan.bmi || 0,
    })).reverse();
  };

  const getMeasurementTrends = () => {
    const filtered = getFilteredScans();
    if (filtered.length < 2) return null;

    const latest = filtered[0];
    const previous = filtered[1];

    const trends: any = {};
    
    if (latest.bodyFatPercentage && previous.bodyFatPercentage) {
      trends.bodyFat = {
        current: latest.bodyFatPercentage,
        change: latest.bodyFatPercentage - previous.bodyFatPercentage,
        percentage: ((latest.bodyFatPercentage - previous.bodyFatPercentage) / previous.bodyFatPercentage) * 100
      };
    }

    if (latest.leanMassKg && previous.leanMassKg) {
      trends.leanMass = {
        current: latest.leanMassKg,
        change: latest.leanMassKg - previous.leanMassKg,
        percentage: ((latest.leanMassKg - previous.leanMassKg) / previous.leanMassKg) * 100
      };
    }

    if (latest.weight && previous.weight) {
      trends.weight = {
        current: latest.weight,
        change: latest.weight - previous.weight,
        percentage: ((latest.weight - previous.weight) / previous.weight) * 100
      };
    }

    return trends;
  };

  const handlePhotoView = (photoUrl: string, label: string) => {
    setSelectedPhoto({ url: photoUrl, label });
    setPhotoViewerOpen(true);
  };

  const trends = getMeasurementTrends();
  const progressData = getProgressData();
  const latestScan = scans[0];

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center">Loading body composition data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary" />
            Body Composition
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your body composition progress with AI-powered analysis
          </p>
        </div>
        <BMIScanner userId={user?.id || ''} onComplete={() => refetch()} />
      </div>

      {scans.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Scans Yet</h3>
            <p className="text-muted-foreground mb-4">
              Get started by creating your first body composition scan
            </p>
            <BMIScanner userId={user?.id || ''} onComplete={() => refetch()} />
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="overview" className="space-y-4">
          <div className="flex justify-between items-center">
            <TabsList>
              <TabsTrigger value="overview" data-testid="tab-overview">
                <BarChart3 className="h-4 w-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="progress" data-testid="tab-progress">
                <TrendingUp className="h-4 w-4 mr-2" />
                Progress
              </TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-history">
                <Calendar className="h-4 w-4 mr-2" />
                History
              </TabsTrigger>
            </TabsList>

            <Select value={timeRange} onValueChange={(v: any) => setTimeRange(v)}>
              <SelectTrigger className="w-32" data-testid="select-time-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 Days</SelectItem>
                <SelectItem value="90">90 Days</SelectItem>
                <SelectItem value="180">6 Months</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <TabsContent value="overview" className="space-y-4">
            {latestScan && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Body Fat</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold" data-testid="text-latest-body-fat">
                      {latestScan.bodyFatPercentage?.toFixed(1)}%
                    </div>
                    {trends?.bodyFat && (
                      <div className={`flex items-center gap-1 text-sm ${trends.bodyFat.change < 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {trends.bodyFat.change < 0 ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
                        {Math.abs(trends.bodyFat.change).toFixed(1)}% vs last scan
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Lean Mass</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold" data-testid="text-latest-lean-mass">
                      {latestScan.leanMassKg?.toFixed(1)} kg
                    </div>
                    {trends?.leanMass && (
                      <div className={`flex items-center gap-1 text-sm ${trends.leanMass.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {trends.leanMass.change > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        {Math.abs(trends.leanMass.change).toFixed(1)} kg vs last scan
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Weight</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold" data-testid="text-latest-weight">
                      {latestScan.weight?.toFixed(1)} kg
                    </div>
                    {trends?.weight && (
                      <div className={`flex items-center gap-1 text-sm`}>
                        {trends.weight.change > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        {Math.abs(trends.weight.change).toFixed(1)} kg vs last scan
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">BMI</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold" data-testid="text-latest-bmi">
                      {latestScan.bmi?.toFixed(1)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {latestScan.bmi < 18.5 ? 'Underweight' :
                       latestScan.bmi < 25 ? 'Normal' :
                       latestScan.bmi < 30 ? 'Overweight' : 'Obese'}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {latestScan && latestScan.measurements && (
              <Card>
                <CardHeader>
                  <CardTitle>Body Measurements</CardTitle>
                  <CardDescription>Latest scan from {format(new Date(latestScan.scanDate), 'PPP')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Object.entries(latestScan.measurements).map(([key, value]: [string, any]) => (
                      <div key={key} className="p-3 bg-muted rounded-md">
                        <div className="text-sm text-muted-foreground capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                        <div className="text-lg font-semibold">{value} cm</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {latestScan && latestScan.photos && (
              <Card>
                <CardHeader>
                  <CardTitle>Latest Scan Photos</CardTitle>
                  {getConfidenceBadge(latestScan.confidence)}
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    {Object.entries(latestScan.photos).map(([type, url]: [string, any]) => (
                      <div key={type} className="space-y-2">
                        <div className="relative aspect-[3/4] rounded-md overflow-hidden border">
                          <img src={url} alt={`${type} view`} className="w-full h-full object-cover" />
                        </div>
                        <div className="text-sm text-center capitalize text-muted-foreground">{type}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="progress" className="space-y-4">
            {progressData.length > 1 ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Body Fat % Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={progressData}>
                        <defs>
                          <linearGradient id="bodyFatGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Area 
                          type="monotone" 
                          dataKey="bodyFat" 
                          stroke="hsl(var(--primary))" 
                          fillOpacity={1} 
                          fill="url(#bodyFatGradient)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Body Composition Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={progressData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="leanMass" stroke="hsl(var(--primary))" name="Lean Mass (kg)" />
                        <Line type="monotone" dataKey="fatMass" stroke="hsl(var(--destructive))" name="Fat Mass (kg)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Weight & BMI Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={progressData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="weight" fill="hsl(var(--primary))" name="Weight (kg)" />
                        <Bar dataKey="bmi" fill="hsl(var(--accent))" name="BMI" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Not Enough Data</h3>
                  <p className="text-muted-foreground">
                    Take at least 2 scans to see progress trends
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Scan History</CardTitle>
                <CardDescription>{getFilteredScans().length} scans in selected time range</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-4">
                    {getFilteredScans().map((scan: any, index: number) => (
                      <div key={scan.id}>
                        <div 
                          className="p-4 border rounded-md hover-elevate cursor-pointer"
                          onClick={() => setSelectedScan(selectedScan?.id === scan.id ? null : scan)}
                          data-testid={`scan-item-${scan.id}`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="font-semibold">
                                  {format(new Date(scan.scanDate), 'PPP')}
                                </span>
                                {getConfidenceBadge(scan.confidence)}
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Body Fat:</span>
                                  <span className="ml-2 font-semibold">{scan.bodyFatPercentage?.toFixed(1)}%</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Lean Mass:</span>
                                  <span className="ml-2 font-semibold">{scan.leanMassKg?.toFixed(1)} kg</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Weight:</span>
                                  <span className="ml-2 font-semibold">{scan.weight?.toFixed(1)} kg</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">BMI:</span>
                                  <span className="ml-2 font-semibold">{scan.bmi?.toFixed(1)}</span>
                                </div>
                              </div>
                            </div>
                            <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${selectedScan?.id === scan.id ? 'rotate-90' : ''}`} />
                          </div>

                          {selectedScan?.id === scan.id && (
                            <div className="mt-4 pt-4 border-t space-y-4">
                              {scan.photos && (
                                <div>
                                  <h4 className="font-semibold mb-2">Photos</h4>
                                  <div className="grid grid-cols-3 gap-2">
                                    {Object.entries(scan.photos).map(([type, url]: [string, any]) => (
                                      <div 
                                        key={type} 
                                        className="relative aspect-[3/4] rounded-md overflow-hidden border cursor-pointer hover-elevate"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handlePhotoView(url, `${format(new Date(scan.scanDate), 'PP')} - ${type}`);
                                        }}
                                      >
                                        <img src={url} alt={`${type} view`} className="w-full h-full object-cover" />
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-1 text-white text-xs text-center capitalize">
                                          {type}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {scan.analysisNotes && (
                                <div>
                                  <h4 className="font-semibold mb-2">Analysis Notes</h4>
                                  <p className="text-sm text-muted-foreground">{scan.analysisNotes}</p>
                                </div>
                              )}

                              {scan.measurements && Object.keys(scan.measurements).length > 0 && (
                                <div>
                                  <h4 className="font-semibold mb-2">Measurements</h4>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                                    {Object.entries(scan.measurements).map(([key, value]: [string, any]) => (
                                      <div key={key} className="flex justify-between p-2 bg-muted rounded">
                                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                        <span className="font-semibold">{value} cm</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        {index < getFilteredScans().length - 1 && <Separator className="my-2" />}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <Dialog open={photoViewerOpen} onOpenChange={setPhotoViewerOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              {selectedPhoto?.label}
            </DialogTitle>
          </DialogHeader>
          <div className="relative aspect-[3/4] rounded-md overflow-hidden">
            {selectedPhoto && (
              <img 
                src={selectedPhoto.url} 
                alt={selectedPhoto.label} 
                className="w-full h-full object-contain"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
