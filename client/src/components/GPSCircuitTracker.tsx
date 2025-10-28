import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Pause, 
  Play, 
  Square, 
  Navigation, 
  TrendingUp, 
  Clock,
  Activity,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GPSWaypoint {
  lat: number;
  lng: number;
  elevation: number | null;
  timestamp: number;
  accuracy: number;
}

interface GPSCircuitTrackerProps {
  onComplete: (data: {
    routeData: GPSWaypoint[];
    distance: number;
    elevationGain: number;
    elevationLoss: number;
    duration: number;
    averageSpeed: number;
    startLatitude: number;
    startLongitude: number;
  }) => void;
  onCancel: () => void;
}

export function GPSCircuitTracker({ onComplete, onCancel }: GPSCircuitTrackerProps) {
  const { toast } = useToast();
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [waypoints, setWaypoints] = useState<GPSWaypoint[]>([]);
  const [currentPosition, setCurrentPosition] = useState<GPSWaypoint | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [pausedTime, setPausedTime] = useState<number>(0);
  const watchIdRef = useRef<number | null>(null);
  const pauseStartRef = useRef<number>(0);

  // Calculate distance between two GPS coordinates using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Calculate total distance from waypoints
  const getTotalDistance = () => {
    let total = 0;
    for (let i = 1; i < waypoints.length; i++) {
      total += calculateDistance(
        waypoints[i - 1].lat,
        waypoints[i - 1].lng,
        waypoints[i].lat,
        waypoints[i].lng
      );
    }
    return total;
  };

  // Calculate elevation changes
  const getElevationChanges = () => {
    let gain = 0;
    let loss = 0;
    for (let i = 1; i < waypoints.length; i++) {
      const prev = waypoints[i - 1].elevation;
      const curr = waypoints[i].elevation;
      
      // Skip segments where either waypoint has null/missing altitude
      if (prev === null || curr === null) continue;
      
      const diff = curr - prev;
      if (diff > 0) gain += diff;
      else if (diff < 0) loss += Math.abs(diff);
    }
    return { gain: Math.round(gain), loss: Math.round(loss) };
  };

  // Start GPS tracking
  const startTracking = () => {
    if (!navigator.geolocation) {
      toast({
        title: "GPS not available",
        description: "Your device does not support GPS tracking",
        variant: "destructive",
      });
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const waypoint: GPSWaypoint = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          elevation: position.coords.altitude,
          timestamp: position.timestamp,
          accuracy: position.coords.accuracy,
        };

        setCurrentPosition(waypoint);
        
        if (!isPaused) {
          setWaypoints((prev) => [...prev, waypoint]);
        }
      },
      (error) => {
        toast({
          title: "GPS error",
          description: error.message,
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5000,
      }
    );

    watchIdRef.current = watchId;
    setIsTracking(true);
    setStartTime(Date.now());
  };

  // Stop GPS tracking
  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  // Pause tracking
  const togglePause = () => {
    if (isPaused) {
      // Resume
      const pauseDuration = Date.now() - pauseStartRef.current;
      setPausedTime((prev) => prev + pauseDuration);
      setIsPaused(false);
    } else {
      // Pause
      pauseStartRef.current = Date.now();
      setIsPaused(true);
    }
  };

  // Finish and save circuit
  const finishTracking = () => {
    if (waypoints.length < 2) {
      toast({
        title: "Insufficient data",
        description: "Please track for a longer distance",
        variant: "destructive",
      });
      return;
    }

    stopTracking();

    const totalDistance = getTotalDistance();
    const { gain, loss } = getElevationChanges();
    const duration = Math.round((elapsedTime - pausedTime) / 1000 / 60); // minutes
    const averageSpeed = duration > 0 ? (totalDistance / duration) * 60 : 0; // km/h

    onComplete({
      routeData: waypoints,
      distance: parseFloat(totalDistance.toFixed(2)),
      elevationGain: gain,
      elevationLoss: loss,
      duration,
      averageSpeed: parseFloat(averageSpeed.toFixed(2)),
      startLatitude: waypoints[0].lat,
      startLongitude: waypoints[0].lng,
    });
  };

  // Update elapsed time
  useEffect(() => {
    if (!isTracking) return;

    const interval = setInterval(() => {
      setElapsedTime(Date.now() - startTime);
    }, 1000);

    return () => clearInterval(interval);
  }, [isTracking, startTime]);

  // Request permission and start tracking when component mounts
  useEffect(() => {
    if ("permissions" in navigator) {
      navigator.permissions.query({ name: "geolocation" as PermissionName }).then((result) => {
        if (result.state === "granted") {
          startTracking();
        } else if (result.state === "prompt") {
          startTracking();
        } else {
          toast({
            title: "Location permission denied",
            description: "Please enable location access in your browser settings",
            variant: "destructive",
          });
        }
      });
    } else {
      startTracking();
    }

    return () => {
      stopTracking();
    };
  }, []);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const totalDistance = getTotalDistance();
  const { gain, loss } = getElevationChanges();
  const activeTime = elapsedTime - pausedTime;
  const currentSpeed = activeTime > 0 && totalDistance > 0 
    ? (totalDistance / (activeTime / 1000 / 3600)).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Navigation className="w-5 h-5" />
            GPS Tracking Active
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status Badge */}
          <div className="flex items-center justify-center">
            {isPaused ? (
              <Badge variant="secondary" className="text-lg px-4 py-2">
                <Pause className="w-4 h-4 mr-2" />
                Paused
              </Badge>
            ) : (
              <Badge className="text-lg px-4 py-2 bg-green-500/20 text-green-700 dark:text-green-400">
                <Activity className="w-4 h-4 mr-2 animate-pulse" />
                Recording
              </Badge>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">Distance</span>
                </div>
                <p className="text-2xl font-bold">{totalDistance.toFixed(2)} km</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Time</span>
                </div>
                <p className="text-2xl font-bold">{formatTime(activeTime)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Zap className="w-4 h-4" />
                  <span className="text-sm">Speed</span>
                </div>
                <p className="text-2xl font-bold">{currentSpeed} km/h</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm">Elevation</span>
                </div>
                <p className="text-2xl font-bold">+{gain}m</p>
              </CardContent>
            </Card>
          </div>

          {/* GPS Info */}
          <div className="text-sm text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Waypoints:</span>
              <span className="font-medium">{waypoints.length}</span>
            </div>
            {currentPosition && (
              <>
                <div className="flex justify-between">
                  <span>Accuracy:</span>
                  <span className="font-medium">{currentPosition.accuracy.toFixed(0)}m</span>
                </div>
                <div className="flex justify-between">
                  <span>Elevation Loss:</span>
                  <span className="font-medium">{loss}m</span>
                </div>
              </>
            )}
          </div>

          {/* Control Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={togglePause}
              variant="outline"
              className="flex-1"
              data-testid="button-pause-tracking"
            >
              {isPaused ? (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </>
              )}
            </Button>
            <Button
              onClick={finishTracking}
              className="flex-1"
              data-testid="button-finish-tracking"
            >
              <Square className="w-4 h-4 mr-2" />
              Finish
            </Button>
          </div>

          <Button
            onClick={() => {
              stopTracking();
              onCancel();
            }}
            variant="ghost"
            className="w-full"
            data-testid="button-cancel-tracking"
          >
            Cancel
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
