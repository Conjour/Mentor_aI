import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, TrendingUp, Zap, BarChart3, AlertCircle, CheckCircle, Target } from "lucide-react";
import { format, parseISO, differenceInDays, subDays } from "date-fns";
import { LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function BiohackingInsights() {
  const { user } = useAuth();
  const [selectedBiomarker, setSelectedBiomarker] = useState<string>("");
  const [timeRange, setTimeRange] = useState<string>("30");

  const { data: biomarkerTypes = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "biomarker-types"],
    enabled: !!user?.id,
  });

  const { data: biomarkers = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "biomarkers"],
    enabled: !!user?.id,
  });

  const { data: fastingSessions = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "fasting-sessions"],
    enabled: !!user?.id,
  });

  const { data: therapySessions = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "therapy-sessions"],
    enabled: !!user?.id,
  });

  const filteredData = useMemo(() => {
    const days = parseInt(timeRange);
    const cutoffDate = subDays(new Date(), days);

    return {
      biomarkers: biomarkers.filter((b: any) => new Date(b.date) >= cutoffDate),
      fasting: fastingSessions.filter((f: any) => new Date(f.startTime) >= cutoffDate),
      therapy: therapySessions.filter((t: any) => new Date(t.date) >= cutoffDate),
    };
  }, [biomarkers, fastingSessions, therapySessions, timeRange]);

  const fastingBiomarkerCorrelation = useMemo(() => {
    if (!selectedBiomarker || filteredData.biomarkers.length === 0 || filteredData.fasting.length === 0) {
      return { data: [], insights: [] };
    }

    const selectedBiomarkers = filteredData.biomarkers.filter((b: any) => b.biomarkerTypeId === selectedBiomarker);
    const insights = [];

    const data = selectedBiomarkers.map((biomarker: any) => {
      const biomarkerDate = new Date(biomarker.date);
      
      const recentFasts = filteredData.fasting.filter((fast: any) => {
        const fastDate = new Date(fast.startTime);
        const daysDiff = differenceInDays(biomarkerDate, fastDate);
        return daysDiff >= 0 && daysDiff <= 2;
      });

      const avgFastDuration = recentFasts.length > 0
        ? recentFasts.reduce((sum: number, f: any) => sum + (f.actualDuration || f.targetDuration), 0) / recentFasts.length
        : 0;

      return {
        date: format(parseISO(biomarker.date), 'MM/dd'),
        value: biomarker.value,
        fastDuration: avgFastDuration,
        hasFast: recentFasts.length > 0,
      };
    });

    const withFasts = data.filter(d => d.hasFast);
    const withoutFasts = data.filter(d => !d.hasFast);

    if (withFasts.length > 0 && withoutFasts.length > 0) {
      const avgWithFast = withFasts.reduce((sum, d) => sum + d.value, 0) / withFasts.length;
      const avgWithoutFast = withoutFasts.reduce((sum, d) => sum + d.value, 0) / withoutFasts.length;
      const difference = ((avgWithFast - avgWithoutFast) / avgWithoutFast * 100).toFixed(1);

      insights.push({
        type: difference > 0 ? 'increase' : 'decrease',
        message: `Readings are ${Math.abs(parseFloat(difference))}% ${difference > 0 ? 'higher' : 'lower'} within 48h of fasting`,
      });
    }

    return { data, insights };
  }, [selectedBiomarker, filteredData]);

  const therapyBiomarkerCorrelation = useMemo(() => {
    if (!selectedBiomarker || filteredData.biomarkers.length === 0 || filteredData.therapy.length === 0) {
      return { data: [], insights: [] };
    }

    const selectedBiomarkers = filteredData.biomarkers.filter((b: any) => b.biomarkerTypeId === selectedBiomarker);
    const insights = [];

    const data = selectedBiomarkers.map((biomarker: any) => {
      const biomarkerDate = new Date(biomarker.date);
      
      const recentTherapy = filteredData.therapy.filter((therapy: any) => {
        const therapyDate = new Date(therapy.date);
        const daysDiff = differenceInDays(biomarkerDate, therapyDate);
        return daysDiff >= 0 && daysDiff <= 2;
      });

      const avgRecovery = recentTherapy.length > 0
        ? recentTherapy.reduce((sum: number, t: any) => sum + (t.recoveryImpact || 0), 0) / recentTherapy.length
        : 0;

      return {
        date: format(parseISO(biomarker.date), 'MM/dd'),
        value: biomarker.value,
        recoveryImpact: avgRecovery,
        hasTherapy: recentTherapy.length > 0,
      };
    });

    const withTherapy = data.filter(d => d.hasTherapy);
    const withoutTherapy = data.filter(d => !d.hasTherapy);

    if (withTherapy.length > 0 && withoutTherapy.length > 0) {
      const avgWithTherapy = withTherapy.reduce((sum, d) => sum + d.value, 0) / withTherapy.length;
      const avgWithoutTherapy = withoutTherapy.reduce((sum, d) => sum + d.value, 0) / withoutTherapy.length;
      const difference = ((avgWithTherapy - avgWithoutTherapy) / avgWithoutTherapy * 100).toFixed(1);

      insights.push({
        type: difference > 0 ? 'increase' : 'decrease',
        message: `Readings are ${Math.abs(parseFloat(difference))}% ${difference > 0 ? 'higher' : 'lower'} within 48h of therapy`,
      });
    }

    return { data, insights };
  }, [selectedBiomarker, filteredData]);

  const fastingTherapyCorrelation = useMemo(() => {
    if (filteredData.fasting.length === 0 || filteredData.therapy.length === 0) {
      return { data: [], insights: [] };
    }

    const insights = [];
    const data = filteredData.fasting
      .filter((fast: any) => fast.status === 'completed')
      .map((fast: any) => {
        const fastDate = new Date(fast.startTime);
        
        const recentTherapy = filteredData.therapy.filter((therapy: any) => {
          const therapyDate = new Date(therapy.date);
          const daysDiff = Math.abs(differenceInDays(fastDate, therapyDate));
          return daysDiff <= 1;
        });

        const avgRecovery = recentTherapy.length > 0
          ? recentTherapy.reduce((sum: number, t: any) => sum + (t.recoveryImpact || 0), 0) / recentTherapy.length
          : 0;

        return {
          date: format(parseISO(fast.startTime), 'MM/dd'),
          duration: fast.actualDuration || fast.targetDuration,
          recovery: avgRecovery,
          hasTherapy: recentTherapy.length > 0,
        };
      });

    const withTherapy = data.filter(d => d.hasTherapy);
    const withoutTherapy = data.filter(d => !d.hasTherapy);

    if (withTherapy.length > 0 && withoutTherapy.length > 0) {
      const avgDurationWith = withTherapy.reduce((sum, d) => sum + d.duration, 0) / withTherapy.length;
      const avgDurationWithout = withoutTherapy.reduce((sum, d) => sum + d.duration, 0) / withoutTherapy.length;
      const difference = ((avgDurationWith - avgDurationWithout) / avgDurationWithout * 100).toFixed(1);

      insights.push({
        type: difference > 0 ? 'increase' : 'decrease',
        message: `Fasting duration is ${Math.abs(parseFloat(difference))}% ${difference > 0 ? 'longer' : 'shorter'} on days with therapy`,
      });
    }

    return { data, insights };
  }, [filteredData]);

  const combinedActivityData = useMemo(() => {
    const days = parseInt(timeRange);
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'MM/dd');

      const dayFasts = filteredData.fasting.filter((f: any) => 
        format(parseISO(f.startTime), 'MM/dd') === dateStr
      ).length;

      const dayTherapy = filteredData.therapy.filter((t: any) => 
        format(parseISO(t.date), 'MM/dd') === dateStr
      ).length;

      const dayBiomarkers = filteredData.biomarkers.filter((b: any) => 
        format(parseISO(b.date), 'MM/dd') === dateStr
      ).length;

      data.push({
        date: dateStr,
        fasting: dayFasts,
        therapy: dayTherapy,
        biomarkers: dayBiomarkers,
      });
    }

    return data;
  }, [filteredData, timeRange]);

  if (biomarkerTypes.length === 0 && biomarkers.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Biohacking Insights</h1>
        <Card>
          <CardContent className="py-8 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">
              No data available yet. Start logging fasting sessions, therapy sessions, and biomarker readings to see insights!
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Biohacking Insights</h1>
          <p className="text-muted-foreground">Discover correlations between fasting, therapy, and biomarkers</p>
        </div>
        <div className="flex gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40" data-testid="select-timerange">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Activity Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Activity Overview
          </CardTitle>
          <CardDescription>Your biohacking activities over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={combinedActivityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="fasting" fill="#14b8a6" name="Fasting Sessions" />
              <Bar dataKey="therapy" fill="#8b5cf6" name="Therapy Sessions" />
              <Bar dataKey="biomarkers" fill="#f59e0b" name="Biomarker Readings" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Correlation Analysis Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Correlation Analysis
          </CardTitle>
          <CardDescription>Explore relationships between your biohacking practices</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="fasting-biomarker">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="fasting-biomarker" data-testid="tab-fasting-biomarker">Fasting & Biomarkers</TabsTrigger>
              <TabsTrigger value="therapy-biomarker" data-testid="tab-therapy-biomarker">Therapy & Biomarkers</TabsTrigger>
              <TabsTrigger value="fasting-therapy" data-testid="tab-fasting-therapy">Fasting & Therapy</TabsTrigger>
            </TabsList>

            {/* Fasting & Biomarkers Tab */}
            <TabsContent value="fasting-biomarker" className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Biomarker</label>
                <Select value={selectedBiomarker} onValueChange={setSelectedBiomarker}>
                  <SelectTrigger data-testid="select-biomarker-1">
                    <SelectValue placeholder="Choose a biomarker" />
                  </SelectTrigger>
                  <SelectContent>
                    {biomarkerTypes.map((type: any) => (
                      <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedBiomarker && fastingBiomarkerCorrelation.data.length > 0 ? (
                <>
                  {fastingBiomarkerCorrelation.insights.length > 0 && (
                    <div className="space-y-2">
                      {fastingBiomarkerCorrelation.insights.map((insight: any, idx: number) => (
                        <div key={idx} className="flex items-start gap-2 p-3 rounded-md bg-primary/10 border border-primary/20">
                          <Zap className="w-5 h-5 text-primary mt-0.5" />
                          <p className="text-sm">{insight.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-medium mb-3">Biomarker Readings & Fasting Activity</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={fastingBiomarkerCorrelation.data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip />
                        <Legend />
                        <Line yAxisId="left" type="monotone" dataKey="value" stroke="#14b8a6" name="Biomarker Value" />
                        <Line yAxisId="right" type="monotone" dataKey="fastDuration" stroke="#8b5cf6" name="Fasting Duration (h)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  {!selectedBiomarker ? "Select a biomarker to see correlation analysis" : "No data available for this biomarker in the selected time range"}
                </p>
              )}
            </TabsContent>

            {/* Therapy & Biomarkers Tab */}
            <TabsContent value="therapy-biomarker" className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Biomarker</label>
                <Select value={selectedBiomarker} onValueChange={setSelectedBiomarker}>
                  <SelectTrigger data-testid="select-biomarker-2">
                    <SelectValue placeholder="Choose a biomarker" />
                  </SelectTrigger>
                  <SelectContent>
                    {biomarkerTypes.map((type: any) => (
                      <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedBiomarker && therapyBiomarkerCorrelation.data.length > 0 ? (
                <>
                  {therapyBiomarkerCorrelation.insights.length > 0 && (
                    <div className="space-y-2">
                      {therapyBiomarkerCorrelation.insights.map((insight: any, idx: number) => (
                        <div key={idx} className="flex items-start gap-2 p-3 rounded-md bg-primary/10 border border-primary/20">
                          <Zap className="w-5 h-5 text-primary mt-0.5" />
                          <p className="text-sm">{insight.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-medium mb-3">Biomarker Readings & Therapy Recovery</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={therapyBiomarkerCorrelation.data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" domain={[0, 10]} />
                        <Tooltip />
                        <Legend />
                        <Line yAxisId="left" type="monotone" dataKey="value" stroke="#14b8a6" name="Biomarker Value" />
                        <Line yAxisId="right" type="monotone" dataKey="recoveryImpact" stroke="#8b5cf6" name="Recovery Impact" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  {!selectedBiomarker ? "Select a biomarker to see correlation analysis" : "No data available for this biomarker in the selected time range"}
                </p>
              )}
            </TabsContent>

            {/* Fasting & Therapy Tab */}
            <TabsContent value="fasting-therapy" className="space-y-4">
              {fastingTherapyCorrelation.data.length > 0 ? (
                <>
                  {fastingTherapyCorrelation.insights.length > 0 && (
                    <div className="space-y-2">
                      {fastingTherapyCorrelation.insights.map((insight: any, idx: number) => (
                        <div key={idx} className="flex items-start gap-2 p-3 rounded-md bg-primary/10 border border-primary/20">
                          <Zap className="w-5 h-5 text-primary mt-0.5" />
                          <p className="text-sm">{insight.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-medium mb-3">Fasting Duration & Therapy Recovery</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <ScatterChart>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="duration" name="Fasting Duration (h)" />
                        <YAxis dataKey="recovery" name="Recovery Impact" domain={[0, 10]} />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                        <Legend />
                        <Scatter name="Fasting vs Therapy" data={fastingTherapyCorrelation.data.filter(d => d.hasTherapy)} fill="#14b8a6" />
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No data available to analyze fasting and therapy correlation in the selected time range
                </p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Fasting Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold" data-testid="text-total-fasting">{filteredData.fasting.length}</p>
            <p className="text-sm text-muted-foreground">in last {timeRange} days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Therapy Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold" data-testid="text-total-therapy">{filteredData.therapy.length}</p>
            <p className="text-sm text-muted-foreground">in last {timeRange} days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Biomarker Readings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold" data-testid="text-total-biomarkers">{filteredData.biomarkers.length}</p>
            <p className="text-sm text-muted-foreground">in last {timeRange} days</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
