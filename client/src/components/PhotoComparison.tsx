import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type ClientCheckIn } from "@shared/schema";
import { ChevronLeft, ChevronRight, Maximize2, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PhotoComparisonProps {
  checkIns: ClientCheckIn[];
  title?: string;
  description?: string;
}

type PhotoType = 'front' | 'side' | 'back';

export function PhotoComparison({ checkIns, title = "Progress Photos", description = "Compare your transformation over time" }: PhotoComparisonProps) {
  const [beforeWeek, setBeforeWeek] = useState<string>("");
  const [afterWeek, setAfterWeek] = useState<string>("");
  const [photoType, setPhotoType] = useState<PhotoType>('front');
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenPhoto, setFullscreenPhoto] = useState<{ url: string; label: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter check-ins that have photos
  const checkInsWithPhotos = checkIns.filter(ci => {
    const photos = ci.progressPhotos as { front?: string; side?: string; back?: string } | null;
    return photos && (photos.front || photos.side || photos.back);
  }).sort((a, b) => a.weekNumber - b.weekNumber);

  if (checkInsWithPhotos.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>No progress photos available yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Upload progress photos in your check-ins to see your transformation!
          </p>
        </CardContent>
      </Card>
    );
  }

  // Auto-select first and last week if not selected
  const beforeCheckIn = checkInsWithPhotos.find(ci => ci.weekNumber.toString() === beforeWeek) || checkInsWithPhotos[0];
  const afterCheckIn = checkInsWithPhotos.find(ci => ci.weekNumber.toString() === afterWeek) || checkInsWithPhotos[checkInsWithPhotos.length - 1];

  const getPhotoUrl = (checkIn: ClientCheckIn, type: PhotoType) => {
    const photos = checkIn.progressPhotos as { front?: string; side?: string; back?: string } | null;
    if (!photos) return null;
    switch (type) {
      case 'front': return photos.front || null;
      case 'side': return photos.side || null;
      case 'back': return photos.back || null;
    }
  };

  const beforePhoto = getPhotoUrl(beforeCheckIn, photoType);
  const afterPhoto = getPhotoUrl(afterCheckIn, photoType);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, percentage)));
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, percentage)));
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleTouchStart = () => setIsDragging(true);

  // Global event listeners for mouse/touch up (in case user releases outside container)
  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    const handleGlobalTouchEnd = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mouseup', handleGlobalMouseUp);
      window.addEventListener('touchend', handleGlobalTouchEnd);
      return () => {
        window.removeEventListener('mouseup', handleGlobalMouseUp);
        window.removeEventListener('touchend', handleGlobalTouchEnd);
      };
    }
  }, [isDragging]);

  const openFullscreen = (url: string, label: string) => {
    setFullscreenPhoto({ url, label });
    setIsFullscreen(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Photo Type Selector */}
          <Tabs value={photoType} onValueChange={(v) => setPhotoType(v as PhotoType)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="front" data-testid="tab-front">Front View</TabsTrigger>
              <TabsTrigger value="side" data-testid="tab-side">Side View</TabsTrigger>
              <TabsTrigger value="back" data-testid="tab-back">Back View</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Week Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Before (Week)</label>
              <Select 
                value={beforeWeek || beforeCheckIn.weekNumber.toString()} 
                onValueChange={setBeforeWeek}
              >
                <SelectTrigger data-testid="select-before-week">
                  <SelectValue placeholder="Select week" />
                </SelectTrigger>
                <SelectContent>
                  {checkInsWithPhotos.map(ci => (
                    <SelectItem key={ci.id} value={ci.weekNumber.toString()}>
                      Week {ci.weekNumber}
                      {ci.submittedAt && ` - ${new Date(ci.submittedAt).toLocaleDateString()}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">After (Week)</label>
              <Select 
                value={afterWeek || afterCheckIn.weekNumber.toString()} 
                onValueChange={setAfterWeek}
              >
                <SelectTrigger data-testid="select-after-week">
                  <SelectValue placeholder="Select week" />
                </SelectTrigger>
                <SelectContent>
                  {checkInsWithPhotos.map(ci => (
                    <SelectItem key={ci.id} value={ci.weekNumber.toString()}>
                      Week {ci.weekNumber}
                      {ci.submittedAt && ` - ${new Date(ci.submittedAt).toLocaleDateString()}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Progress Summary */}
          <div className="flex items-center justify-center gap-2 py-2">
            <Badge variant="outline">Week {beforeCheckIn.weekNumber}</Badge>
            <ArrowRight className="w-4 h-4 text-muted-foreground" />
            <Badge variant="default">Week {afterCheckIn.weekNumber}</Badge>
            <span className="text-sm text-muted-foreground ml-2">
              ({afterCheckIn.weekNumber - beforeCheckIn.weekNumber} weeks progress)
            </span>
          </div>

          {/* Photo Comparison Slider */}
          {beforePhoto && afterPhoto ? (
            <div 
              ref={containerRef}
              className="relative w-full aspect-[3/4] md:aspect-[4/3] bg-muted rounded-lg overflow-hidden cursor-ew-resize select-none"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              data-testid="photo-comparison-slider"
            >
              {/* After Photo (Background) */}
              <div className="absolute inset-0">
                <img 
                  src={afterPhoto} 
                  alt={`After - Week ${afterCheckIn.weekNumber}`}
                  className="w-full h-full object-cover"
                  data-testid="img-after-photo"
                />
                <div className="absolute top-2 right-2 flex gap-2">
                  <Badge variant="default">After - Week {afterCheckIn.weekNumber}</Badge>
                  <Button
                    size="icon"
                    variant="secondary"
                    className="h-8 w-8"
                    onClick={() => openFullscreen(afterPhoto, `After - Week ${afterCheckIn.weekNumber}`)}
                    data-testid="button-fullscreen-after"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Before Photo (Overlay with clip) */}
              <div 
                className="absolute inset-0"
                style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
              >
                <img 
                  src={beforePhoto} 
                  alt={`Before - Week ${beforeCheckIn.weekNumber}`}
                  className="w-full h-full object-cover"
                  data-testid="img-before-photo"
                />
                <div className="absolute top-2 left-2 flex gap-2">
                  <Badge variant="secondary">Before - Week {beforeCheckIn.weekNumber}</Badge>
                  <Button
                    size="icon"
                    variant="secondary"
                    className="h-8 w-8"
                    onClick={() => openFullscreen(beforePhoto, `Before - Week ${beforeCheckIn.weekNumber}`)}
                    data-testid="button-fullscreen-before"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Slider Line */}
              <div 
                className="absolute top-0 bottom-0 w-1 bg-white shadow-lg"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                  <ChevronLeft className="w-3 h-3 absolute left-0" />
                  <ChevronRight className="w-3 h-3 absolute right-0" />
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full aspect-[3/4] md:aspect-[4/3] bg-muted rounded-lg flex items-center justify-center">
              <p className="text-sm text-muted-foreground">
                No {photoType} photo available for selected weeks
              </p>
            </div>
          )}

          {/* Quick Navigation */}
          <div className="flex justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSliderPosition(0)}
              data-testid="button-show-before"
            >
              Show Before
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSliderPosition(50)}
              data-testid="button-show-split"
            >
              50/50 Split
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSliderPosition(100)}
              data-testid="button-show-after"
            >
              Show After
            </Button>
          </div>

          {/* Body Metrics Comparison */}
          {(beforeCheckIn.weight || afterCheckIn.weight) && (
            <div className="border-t pt-4 mt-4">
              <h4 className="font-semibold mb-3 text-sm">Body Metrics Comparison</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {beforeCheckIn.weight && afterCheckIn.weight && (
                  <div>
                    <p className="text-xs text-muted-foreground">Weight</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold">{afterCheckIn.weight}</span>
                      <span className="text-xs text-muted-foreground">lbs</span>
                    </div>
                    <p className={`text-xs ${afterCheckIn.weight < beforeCheckIn.weight ? 'text-green-600' : afterCheckIn.weight > beforeCheckIn.weight ? 'text-orange-600' : 'text-muted-foreground'}`}>
                      {afterCheckIn.weight - beforeCheckIn.weight > 0 ? '+' : ''}
                      {(afterCheckIn.weight - beforeCheckIn.weight).toFixed(1)} lbs
                    </p>
                  </div>
                )}
                {beforeCheckIn.waist && afterCheckIn.waist && (
                  <div>
                    <p className="text-xs text-muted-foreground">Waist</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold">{afterCheckIn.waist}</span>
                      <span className="text-xs text-muted-foreground">in</span>
                    </div>
                    <p className={`text-xs ${afterCheckIn.waist < beforeCheckIn.waist ? 'text-green-600' : afterCheckIn.waist > beforeCheckIn.waist ? 'text-orange-600' : 'text-muted-foreground'}`}>
                      {afterCheckIn.waist - beforeCheckIn.waist > 0 ? '+' : ''}
                      {(afterCheckIn.waist - beforeCheckIn.waist).toFixed(1)} in
                    </p>
                  </div>
                )}
                {beforeCheckIn.chest && afterCheckIn.chest && (
                  <div>
                    <p className="text-xs text-muted-foreground">Chest</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold">{afterCheckIn.chest}</span>
                      <span className="text-xs text-muted-foreground">in</span>
                    </div>
                    <p className={`text-xs ${afterCheckIn.chest > beforeCheckIn.chest ? 'text-green-600' : afterCheckIn.chest < beforeCheckIn.chest ? 'text-orange-600' : 'text-muted-foreground'}`}>
                      {afterCheckIn.chest - beforeCheckIn.chest > 0 ? '+' : ''}
                      {(afterCheckIn.chest - beforeCheckIn.chest).toFixed(1)} in
                    </p>
                  </div>
                )}
                {beforeCheckIn.hips && afterCheckIn.hips && (
                  <div>
                    <p className="text-xs text-muted-foreground">Hips</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold">{afterCheckIn.hips}</span>
                      <span className="text-xs text-muted-foreground">in</span>
                    </div>
                    <p className={`text-xs ${afterCheckIn.hips < beforeCheckIn.hips ? 'text-green-600' : afterCheckIn.hips > beforeCheckIn.hips ? 'text-orange-600' : 'text-muted-foreground'}`}>
                      {afterCheckIn.hips - beforeCheckIn.hips > 0 ? '+' : ''}
                      {(afterCheckIn.hips - beforeCheckIn.hips).toFixed(1)} in
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Fullscreen Dialog */}
      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{fullscreenPhoto?.label}</DialogTitle>
          </DialogHeader>
          {fullscreenPhoto && (
            <div className="w-full">
              <img 
                src={fullscreenPhoto.url} 
                alt={fullscreenPhoto.label}
                className="w-full h-auto rounded-lg"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
