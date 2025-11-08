import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Scan, Scale, Ruler, User, Activity, TrendingUp, AlertCircle, CheckCircle2, XCircle, X, History, Calendar } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { PrivateData } from "@/components/PrivateData";

interface BMIScannerProps {
  userId: string;
  onComplete: () => void;
}

type ScanMode = 'weight' | 'height' | 'body_composition' | 'smart_scale' | 'professional_upload' | 'history';
type PhotoType = 'front' | 'side' | 'back';

interface PhotoState {
  front: File | null;
  side: File | null;
  back: File | null;
}

interface PhotoPreviewState {
  front: string;
  side: string;
  back: string;
}

export default function BMIScanner({ userId, onComplete }: BMIScannerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scanMode, setScanMode] = useState<ScanMode>('weight');
  const [scanType, setScanType] = useState<'weight' | 'height'>('weight');
  
  // Quick mode state
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const [scannedWeight, setScannedWeight] = useState<number | null>(null);
  const [scannedHeight, setScannedHeight] = useState<number | null>(null);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('lbs');
  const [heightUnit, setHeightUnit] = useState<'cm' | 'inches'>('inches');
  
  // Comprehensive mode state
  const [photos, setPhotos] = useState<PhotoState>({
    front: null,
    side: null,
    back: null,
  });
  const [photoPreviews, setPhotoPreviews] = useState<PhotoPreviewState>({
    front: '',
    side: '',
    back: '',
  });
  const [activePhoto, setActivePhoto] = useState<PhotoType>('front');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [bodyComposition, setBodyComposition] = useState<any>(null);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [age, setAge] = useState<number>(25);
  
  // Live camera state
  const [showingCamera, setShowingCamera] = useState(false);
  const [cameraPhotoType, setCameraPhotoType] = useState<PhotoType | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(8);
  const videoRef = useRef<HTMLVideoElement>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const { toast } = useToast();

  // Fetch user's health metrics to auto-populate height and weight
  const { data: healthMetrics } = useQuery<any>({
    queryKey: ['/api/users', userId, 'health-metrics'],
    enabled: !!userId && isOpen,
  });

  // Fetch user preferences for units
  const { data: userPreferences } = useQuery<any>({
    queryKey: ['/api/users', userId, 'preferences'],
    enabled: !!userId && isOpen,
  });

  // Fetch scan history
  const { data: scanHistory = [], isLoading: historyLoading, isError: historyError, refetch: refetchHistory } = useQuery<any[]>({
    queryKey: ['/api/users', userId, 'body-composition-scans'],
    enabled: !!userId && isOpen,
  });

  // Auto-populate height, weight, age, and units from health metrics and preferences
  useEffect(() => {
    if (healthMetrics) {
      if (healthMetrics.height && !scannedHeight) {
        setScannedHeight(healthMetrics.height);
      }
      if (healthMetrics.weight && !scannedWeight) {
        setScannedWeight(healthMetrics.weight);
      }
      if (healthMetrics.age) {
        setAge(healthMetrics.age);
      }
    }
    
    // Set units from user preferences
    if (userPreferences) {
      if (userPreferences.weightUnit) {
        setWeightUnit(userPreferences.weightUnit);
      }
      if (userPreferences.heightUnit) {
        setHeightUnit(userPreferences.heightUnit);
      }
    }
  }, [healthMetrics, userPreferences]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, photoType?: PhotoType) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({ title: "Please select an image file", variant: "destructive" });
        return;
      }
      
      if (scanMode === 'body_composition' && photoType) {
        setPhotos(prev => ({ ...prev, [photoType]: file }));
        setPhotoPreviews(prev => ({ ...prev, [photoType]: URL.createObjectURL(file) }));
      } else {
        setImage(file);
        setImagePreview(URL.createObjectURL(file));
      }
    }
  };

  const handleCameraCapture = async (photoType?: PhotoType) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' }
      });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      await new Promise(resolve => {
        video.onloadedmetadata = resolve;
      });

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);

      stream.getTracks().forEach(track => track.stop());

      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `${photoType || 'camera'}-capture.jpg`, { type: 'image/jpeg' });
          
          if (scanMode === 'body_composition' && photoType) {
            setPhotos(prev => ({ ...prev, [photoType]: file }));
            setPhotoPreviews(prev => ({ ...prev, [photoType]: URL.createObjectURL(file) }));
          } else {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
          }
        }
      }, 'image/jpeg');
    } catch (error) {
      toast({ title: "Camera access denied", variant: "destructive" });
    }
  };

  const startLiveCamera = async (photoType: PhotoType) => {
    setCameraPhotoType(photoType);
    setShowingCamera(true);
    
    try {
      // Adjust camera resolution based on screen size for better mobile experience
      const isMobile = window.innerWidth < 768;
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: isMobile ? 720 : 1280 },
          height: { ideal: isMobile ? 1280 : 720 },
          aspectRatio: { ideal: isMobile ? 0.75 : 1.333 } // 3:4 for mobile, 4:3 for desktop
        }
      });
      
      setCameraStream(stream);
    } catch (error) {
      console.error('Camera access error:', error);
      toast({ 
        title: "Camera access denied", 
        description: "Please allow camera access to capture photos",
        variant: "destructive" 
      });
      setShowingCamera(false);
      setCameraPhotoType(null);
    }
  };

  const stopLiveCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setShowingCamera(false);
    setCameraPhotoType(null);
    setIsCountingDown(false);
    setCountdownSeconds(8);
  };

  const startCountdown = () => {
    if (isCountingDown) return;
    
    setIsCountingDown(true);
    setCountdownSeconds(8);
    
    countdownIntervalRef.current = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
          }
          setIsCountingDown(false);
          capturePhoto();
          return 8;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !cameraPhotoType) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `${cameraPhotoType}-capture.jpg`, { type: 'image/jpeg' });
        setPhotos(prev => ({ ...prev, [cameraPhotoType]: file }));
        setPhotoPreviews(prev => ({ ...prev, [cameraPhotoType]: URL.createObjectURL(file) }));
        toast({ title: `${cameraPhotoType} photo captured!` });
        stopLiveCamera();
      }
    }, 'image/jpeg', 0.95);
  };

  const captureFromLiveCamera = () => {
    startCountdown();
  };

  // Connect stream to video element when both are available
  useEffect(() => {
    if (cameraStream && videoRef.current) {
      const video = videoRef.current;
      video.srcObject = cameraStream;
      
      // Wait for metadata to load before playing
      const handleLoadedMetadata = () => {
        video.play().catch(err => {
          console.error('Error playing video:', err);
          toast({ 
            title: "Error starting camera preview", 
            variant: "destructive" 
          });
        });
      };
      
      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      
      return () => {
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      };
    }
  }, [cameraStream]);

  // Cleanup camera on unmount or dialog close
  useEffect(() => {
    if (!isOpen) {
      stopLiveCamera();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      stopLiveCamera();
    };
  }, []);

  const handleQuickScan = async () => {
    if (!image) {
      toast({ title: "Please select an image first", variant: "destructive" });
      return;
    }

    setIsScanning(true);

    try {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('scanType', scanType);

      const response = await fetch(`/api/users/${userId}/scan-bmi`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.value && data.unit) {
        let normalizedUnit = data.unit.toLowerCase();
        if (scanType === 'weight') {
          if (normalizedUnit === 'pounds' || normalizedUnit === 'lb' || normalizedUnit === 'lbs') {
            normalizedUnit = 'lbs';
          } else if (normalizedUnit === 'kg' || normalizedUnit === 'kilograms' || normalizedUnit === 'kgs') {
            normalizedUnit = 'kg';
          } else {
            normalizedUnit = 'lbs';
          }
          setWeightUnit(normalizedUnit as 'kg' | 'lbs');
          setScannedWeight(data.value);
          toast({ title: `Weight detected: ${data.value} ${normalizedUnit}` });
        } else {
          if (normalizedUnit === 'inch' || normalizedUnit === 'inches' || normalizedUnit === 'in' || normalizedUnit === '"') {
            normalizedUnit = 'inches';
          } else if (normalizedUnit === 'cm' || normalizedUnit === 'centimeters') {
            normalizedUnit = 'cm';
          } else if (normalizedUnit === 'feet' || normalizedUnit === 'ft') {
            const inches = data.value * 12;
            setScannedHeight(inches);
            setHeightUnit('inches');
            toast({ title: `Height detected: ${inches} inches (${data.value} ft)` });
            setIsScanning(false);
            return;
          } else {
            normalizedUnit = 'inches';
          }
          setHeightUnit(normalizedUnit as 'cm' | 'inches');
          setScannedHeight(data.value);
          toast({ title: `Height detected: ${data.value} ${normalizedUnit}` });
        }
      } else {
        toast({ title: "Could not read measurement from image", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Failed to scan image", variant: "destructive" });
    } finally {
      setIsScanning(false);
    }
  };

  const handleComprehensiveScan = async () => {
    const photoCount = [photos.front, photos.side, photos.back].filter(Boolean).length;
    
    if (photoCount === 0) {
      toast({ title: "Please capture at least one photo", variant: "destructive" });
      return;
    }

    if (!scannedWeight || !scannedHeight) {
      toast({ title: "Please provide weight and height for better accuracy", variant: "destructive" });
      return;
    }

    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      if (photos.front) formData.append('front', photos.front);
      if (photos.side) formData.append('side', photos.side);
      if (photos.back) formData.append('back', photos.back);
      
      formData.append('scanMode', 'body_composition');
      formData.append('gender', gender);
      formData.append('age', age.toString());
      
      // Convert to metric for API
      let heightCm = scannedHeight;
      if (heightUnit === 'inches') {
        heightCm = scannedHeight * 2.54;
      }
      
      let weightKg = scannedWeight;
      if (weightUnit === 'lbs') {
        weightKg = scannedWeight * 0.453592;
      }
      
      formData.append('height', heightCm.toString());
      formData.append('weight', weightKg.toString());
      formData.append('weightUnit', weightUnit);
      formData.append('heightUnit', heightUnit);

      const response = await fetch(`/api/users/${userId}/body-composition-scan`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.analysis) {
        setBodyComposition(data.analysis);
        toast({ 
          title: "Body composition analysis complete!", 
          description: `Confidence: ${data.analysis.confidence}`
        });
      } else {
        toast({ title: "Analysis failed", variant: "destructive" });
      }
    } catch (error) {
      console.error('Comprehensive scan error:', error);
      toast({ title: "Failed to analyze body composition", variant: "destructive" });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCalculateBMI = async () => {
    if (!scannedWeight || !scannedHeight) {
      toast({ title: "Please scan both weight and height", variant: "destructive" });
      return;
    }

    try {
      let weightKg = scannedWeight;
      if (weightUnit === 'lbs') {
        weightKg = scannedWeight * 0.453592;
      }

      let heightM = scannedHeight / 100;
      if (heightUnit === 'inches') {
        heightM = (scannedHeight * 2.54) / 100;
      }

      const bmi = weightKg / (heightM * heightM);

      await apiRequest("POST", `/api/users/${userId}/health-metrics`, {
        weight: scannedWeight,
        weightUnit,
        height: scannedHeight,
        heightUnit,
        bmi: parseFloat(bmi.toFixed(1)),
        date: new Date().toISOString().split('T')[0],
      });

      toast({ title: `BMI calculated: ${bmi.toFixed(1)}` });
      setIsOpen(false);
      resetScanner();
      onComplete();
    } catch (error) {
      toast({ title: "Failed to save BMI", variant: "destructive" });
    }
  };

  const resetScanner = () => {
    setImage(null);
    setImagePreview("");
    setScannedWeight(null);
    setScannedHeight(null);
    setScanType('weight');
    setPhotos({ front: null, side: null, back: null });
    setPhotoPreviews({ front: '', side: '', back: '' });
    setBodyComposition(null);
    setActivePhoto('front');
  };

  const getConfidenceBadge = (confidence: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive", icon: any }> = {
      high: { variant: "default", icon: CheckCircle2 },
      medium: { variant: "secondary", icon: AlertCircle },
      low: { variant: "destructive", icon: XCircle }
    };
    
    const config = variants[confidence] || variants.medium;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {confidence.toUpperCase()} Confidence
      </Badge>
    );
  };

  const photoCompleteness = [photos.front, photos.side, photos.back].filter(Boolean).length;

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)} 
        variant="outline"
        data-testid="button-bmi-scanner"
      >
        <Scan className="h-4 w-4 mr-2" />
        Body Scanner
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[95vh] w-[95vw] md:w-auto overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              AI Body Composition Scanner
            </DialogTitle>
          </DialogHeader>

          <Tabs value={scanMode} onValueChange={(v) => {
            const newMode = v as ScanMode;
            setScanMode(newMode);
            if (newMode === 'weight') setScanType('weight');
            if (newMode === 'height') setScanType('height');
          }}>
            <TabsList className="grid w-full grid-cols-6 gap-1">
              <TabsTrigger value="weight" data-testid="tab-weight-scan" className="text-xs">
                <Scale className="h-3 w-3 mr-1" />
                Weight
              </TabsTrigger>
              <TabsTrigger value="height" data-testid="tab-height-scan" className="text-xs">
                <Ruler className="h-3 w-3 mr-1" />
                Height
              </TabsTrigger>
              <TabsTrigger value="body_composition" data-testid="tab-body-composition-scan" className="text-xs">
                <User className="h-3 w-3 mr-1" />
                Body Comp
              </TabsTrigger>
              <TabsTrigger value="smart_scale" data-testid="tab-smart-scale-scan" className="text-xs">
                <Activity className="h-3 w-3 mr-1" />
                Smart Scale
              </TabsTrigger>
              <TabsTrigger value="professional_upload" data-testid="tab-professional-upload-scan" className="text-xs">
                <Upload className="h-3 w-3 mr-1" />
                Pro Upload
              </TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-history" className="text-xs">
                <History className="h-3 w-3 mr-1" />
                History
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[60vh] pr-4">
              <TabsContent value="weight" className="space-y-4 mt-4">
                <div className="text-sm text-muted-foreground mb-2">
                  Scan a photo of your scale showing your weight
                </div>

                {imagePreview && (
                  <div className="relative border rounded-md overflow-hidden">
                    <img src={imagePreview} alt="Preview" className="w-full max-h-64 object-contain" />
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={() => handleCameraCapture()} variant="outline" className="flex-1" data-testid="button-camera-weight">
                    <Camera className="h-4 w-4 mr-2" />
                    Camera
                  </Button>
                  <Button onClick={() => document.getElementById('weight-file-input')?.click()} variant="outline" className="flex-1" data-testid="button-upload-weight">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                  <input
                    id="weight-file-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e)}
                    className="hidden"
                  />
                </div>

                {image && (
                  <div className="space-y-3">
                    <div>
                      <Label>Weight Unit</Label>
                      <Select 
                        value={weightUnit} 
                        onValueChange={(val) => setWeightUnit(val as 'kg' | 'lbs')}
                      >
                        <SelectTrigger data-testid="select-weight-unit">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lbs">lbs</SelectItem>
                          <SelectItem value="kg">kg</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleQuickScan} disabled={isScanning} className="w-full" data-testid="button-scan-weight">
                      {isScanning ? "Scanning..." : "Scan Weight"}
                    </Button>
                  </div>
                )}

                {scannedWeight && (
                  <div className="p-4 bg-accent rounded-md space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Detected Weight:</span>
                      <span className="text-2xl font-bold" data-testid="text-scanned-weight">{scannedWeight} {weightUnit}</span>
                    </div>
                    {scannedHeight && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Height:</span>
                          <span className="font-semibold" data-testid="text-scanned-height">{scannedHeight} {heightUnit}</span>
                        </div>
                        <Button onClick={handleCalculateBMI} className="w-full" data-testid="button-calculate-bmi">
                          Calculate & Save BMI
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="height" className="space-y-4 mt-4">
                <div className="text-sm text-muted-foreground mb-2">
                  Scan a photo of your height measurement (measuring tape, stadiometer, etc.)
                </div>

                {imagePreview && (
                  <div className="relative border rounded-md overflow-hidden">
                    <img src={imagePreview} alt="Preview" className="w-full max-h-64 object-contain" />
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={() => handleCameraCapture()} variant="outline" className="flex-1" data-testid="button-camera-height">
                    <Camera className="h-4 w-4 mr-2" />
                    Camera
                  </Button>
                  <Button onClick={() => document.getElementById('height-file-input')?.click()} variant="outline" className="flex-1" data-testid="button-upload-height">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                  <input
                    id="height-file-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e)}
                    className="hidden"
                  />
                </div>

                {image && (
                  <div className="space-y-3">
                    <div>
                      <Label>Height Unit</Label>
                      <Select 
                        value={heightUnit} 
                        onValueChange={(val) => setHeightUnit(val as 'cm' | 'inches')}
                      >
                        <SelectTrigger data-testid="select-height-unit">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="inches">inches</SelectItem>
                          <SelectItem value="cm">cm</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleQuickScan} disabled={isScanning} className="w-full" data-testid="button-scan-height">
                      {isScanning ? "Scanning..." : "Scan Height"}
                    </Button>
                  </div>
                )}

                {scannedHeight && (
                  <div className="p-4 bg-accent rounded-md space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Detected Height:</span>
                      <span className="text-2xl font-bold" data-testid="text-scanned-height-display">{scannedHeight} {heightUnit}</span>
                    </div>
                    {scannedWeight && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Weight:</span>
                          <span className="font-semibold" data-testid="text-scanned-weight-display">{scannedWeight} {weightUnit}</span>
                        </div>
                        <Button onClick={handleCalculateBMI} className="w-full" data-testid="button-calculate-bmi-height">
                          Calculate & Save BMI
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="body_composition" className="space-y-4 mt-4">
                {!bodyComposition ? (
                  <>
                    {showingCamera ? (
                      <div className="space-y-4">
                        <div className="relative border-2 border-primary rounded-md overflow-hidden bg-black w-full max-h-[60vh] md:max-h-[50vh] aspect-[3/4] md:aspect-[4/3]">
                          <video 
                            ref={videoRef}
                            autoPlay 
                            playsInline
                            muted
                            className="w-full h-full object-cover"
                            data-testid="video-live-camera"
                          />
                          <div className="absolute top-2 left-2 right-2 flex flex-wrap gap-2 justify-between items-center">
                            <Badge variant="default" className="bg-primary/90">
                              <Camera className="h-3 w-3 mr-1" />
                              {cameraPhotoType?.toUpperCase()} Photo
                            </Badge>
                            <Button 
                              size="icon"
                              variant="destructive"
                              className="h-8 w-8"
                              onClick={stopLiveCamera}
                              data-testid="button-close-camera"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          {isCountingDown && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                              <div className="text-white text-6xl md:text-8xl font-bold animate-pulse" data-testid="text-countdown">
                                {countdownSeconds}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            onClick={captureFromLiveCamera}
                            className="flex-1"
                            disabled={isCountingDown}
                            data-testid="button-capture-photo"
                          >
                            <Camera className="h-4 w-4 mr-2" />
                            {isCountingDown ? `${countdownSeconds}s` : 'Capture Photo'}
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={stopLiveCamera}
                            data-testid="button-cancel-camera"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Gender</Label>
                            <Select value={gender} onValueChange={(v: any) => setGender(v)}>
                              <SelectTrigger data-testid="select-gender">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="male">Male</SelectItem>
                                <SelectItem value="female">Female</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Age</Label>
                            <Input 
                              type="number" 
                              value={age} 
                              onChange={(e) => setAge(parseInt(e.target.value) || 25)}
                              data-testid="input-age"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Weight ({weightUnit})</Label>
                            <Input 
                              type="number" 
                              value={scannedWeight || ''} 
                              onChange={(e) => setScannedWeight(parseFloat(e.target.value) || null)}
                              placeholder="Enter weight"
                              data-testid="input-weight-comprehensive"
                            />
                          </div>
                          <div>
                            <Label>Height ({heightUnit})</Label>
                            <Input 
                              type="number" 
                              value={scannedHeight || ''} 
                              onChange={(e) => setScannedHeight(parseFloat(e.target.value) || null)}
                              placeholder="Enter height"
                              data-testid="input-height-comprehensive"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <Label>Body Photos</Label>
                            <div className="flex gap-1">
                              <Progress value={(photoCompleteness / 3) * 100} className="w-24 h-2" />
                              <span className="text-xs text-muted-foreground">{photoCompleteness}/3</span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2">
                            {(['front', 'side', 'back'] as PhotoType[]).map((type) => (
                              <div key={type} className="space-y-2">
                                <div 
                                  className={`relative border-2 rounded-md overflow-hidden aspect-[3/4] ${
                                    photos[type] ? 'border-primary' : 'border-dashed border-muted-foreground'
                                  }`}
                                >
                                  {photoPreviews[type] ? (
                                    <img src={photoPreviews[type]} alt={`${type} view`} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-muted">
                                      <User className="h-8 w-8 text-muted-foreground mb-2" />
                                      <span className="text-xs text-muted-foreground capitalize">{type}</span>
                                    </div>
                                  )}
                                </div>
                                <div className="flex gap-1">
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="flex-1 h-8" 
                                    onClick={() => startLiveCamera(type)}
                                    data-testid={`button-camera-${type}`}
                                  >
                                    <Camera className="h-3 w-3" />
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="flex-1 h-8" 
                                    onClick={() => document.getElementById(`${type}-file-input`)?.click()}
                                    data-testid={`button-upload-${type}`}
                                  >
                                    <Upload className="h-3 w-3" />
                                  </Button>
                                  <input
                                    id={`${type}-file-input`}
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleFileSelect(e, type)}
                                    className="hidden"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Button 
                          onClick={handleComprehensiveScan} 
                          disabled={isAnalyzing || photoCompleteness === 0 || !scannedWeight || !scannedHeight}
                          className="w-full"
                          data-testid="button-analyze-body-composition"
                        >
                          {isAnalyzing ? "Analyzing..." : "Analyze Body Composition"}
                        </Button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold">Analysis Results</h3>
                      {getConfidenceBadge(bodyComposition.confidence)}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-accent rounded-md">
                        <div className="text-sm text-muted-foreground">Body Fat</div>
                        <div className="text-2xl font-bold" data-testid="text-body-fat">
                          {bodyComposition.bodyFatPercentage?.toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-4 bg-accent rounded-md">
                        <div className="text-sm text-muted-foreground">BMI</div>
                        <div className="text-2xl font-bold" data-testid="text-bmi">
                          {bodyComposition.bmi?.toFixed(1)}
                        </div>
                      </div>
                      <div className="p-4 bg-accent rounded-md">
                        <div className="text-sm text-muted-foreground">Lean Mass</div>
                        <div className="text-2xl font-bold" data-testid="text-lean-mass">
                          {bodyComposition.leanMassKg?.toFixed(1)} kg
                        </div>
                      </div>
                      <div className="p-4 bg-accent rounded-md">
                        <div className="text-sm text-muted-foreground">Fat Mass</div>
                        <div className="text-2xl font-bold" data-testid="text-fat-mass">
                          {bodyComposition.fatMassKg?.toFixed(1)} kg
                        </div>
                      </div>
                    </div>

                    {bodyComposition.measurements && (
                      <div>
                        <h4 className="font-semibold mb-2">Body Measurements (cm)</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          {Object.entries(bodyComposition.measurements).map(([key, value]: [string, any]) => (
                            <div key={key} className="flex justify-between p-2 bg-muted rounded">
                              <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                              <span className="font-semibold">{value} cm</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {bodyComposition.notes && (
                      <div className="p-4 bg-muted rounded-md">
                        <h4 className="font-semibold mb-2">Analysis Notes</h4>
                        <p className="text-sm" data-testid="text-analysis-notes">{bodyComposition.notes}</p>
                      </div>
                    )}

                    {bodyComposition.recommendations && bodyComposition.recommendations.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-primary" />
                          Recommendations
                        </h4>
                        <ul className="space-y-2">
                          {bodyComposition.recommendations.map((rec: string, i: number) => (
                            <li key={i} className="text-sm flex gap-2">
                              <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        className="flex-1" 
                        onClick={() => setBodyComposition(null)}
                        data-testid="button-new-scan"
                      >
                        New Scan
                      </Button>
                      <Button 
                        className="flex-1" 
                        onClick={() => {
                          setIsOpen(false);
                          resetScanner();
                          onComplete();
                        }}
                        data-testid="button-done"
                      >
                        Done
                      </Button>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="smart_scale" className="space-y-4 mt-4">
                <div className="text-center py-8 space-y-4">
                  <div className="flex justify-center">
                    <div className="p-4 bg-accent rounded-full">
                      <Activity className="h-12 w-12 text-primary" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold">Smart Scale Integration</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Connect your smart scale to automatically sync weight, body fat, muscle mass, and other metrics.
                  </p>
                  <div className="space-y-2 max-w-md mx-auto">
                    <Badge variant="secondary" className="mr-2">Withings</Badge>
                    <Badge variant="secondary" className="mr-2">Fitbit Aria</Badge>
                    <Badge variant="secondary" className="mr-2">Garmin Index</Badge>
                    <Badge variant="secondary" className="mr-2">InBody</Badge>
                  </div>
                  <div className="pt-4">
                    <Button variant="outline" disabled data-testid="button-pair-smart-scale">
                      <Activity className="h-4 w-4 mr-2" />
                      Coming Soon - Pair Device
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground pt-2">
                    We're working on integrations with major smart scale brands to provide seamless automatic tracking.
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="professional_upload" className="space-y-4 mt-4">
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    Upload professional body composition scan results from DEXA, InBody, Bod Pod, or other professional analysis services.
                  </div>

                  <div className="border-2 border-dashed border-muted-foreground rounded-md p-8">
                    <div className="text-center space-y-4">
                      <div className="flex justify-center">
                        <Upload className="h-12 w-12 text-muted-foreground" />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Upload Scan Results</h4>
                        <p className="text-sm text-muted-foreground mb-4">
                          Supported formats: PDF, JPG, PNG
                        </p>
                      </div>
                      <div className="flex gap-2 justify-center">
                        <Button onClick={() => document.getElementById('professional-file-input')?.click()} data-testid="button-upload-professional-scan">
                          <Upload className="h-4 w-4 mr-2" />
                          Choose File
                        </Button>
                        <input
                          id="professional-file-input"
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              toast({ 
                                title: "File uploaded", 
                                description: `${file.name} - Analysis coming soon` 
                              });
                            }
                          }}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Supported Professional Tests:</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-3 bg-muted rounded-md">
                        <div className="font-semibold text-sm">DEXA Scan</div>
                        <div className="text-xs text-muted-foreground">Dual-Energy X-ray Absorptiometry</div>
                      </div>
                      <div className="p-3 bg-muted rounded-md">
                        <div className="font-semibold text-sm">InBody</div>
                        <div className="text-xs text-muted-foreground">Bioelectrical Impedance</div>
                      </div>
                      <div className="p-3 bg-muted rounded-md">
                        <div className="font-semibold text-sm">Bod Pod</div>
                        <div className="text-xs text-muted-foreground">Air Displacement Plethysmography</div>
                      </div>
                      <div className="p-3 bg-muted rounded-md">
                        <div className="font-semibold text-sm">Hydrostatic</div>
                        <div className="text-xs text-muted-foreground">Underwater Weighing</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-accent rounded-md">
                    <div className="flex gap-2 items-start">
                      <AlertCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-semibold mb-1">AI-Powered Data Extraction</p>
                        <p className="text-muted-foreground">
                          Our AI will automatically extract key metrics from your professional scan results and add them to your tracking history.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* History Tab */}
              <TabsContent value="history" className="space-y-4 mt-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-lg font-semibold">Scan History</h3>
                    <Badge variant="secondary" data-testid="badge-scan-count">
                      {scanHistory.length} Scans
                    </Badge>
                  </div>

                  {historyLoading ? (
                    <div className="text-center py-12 space-y-3">
                      <div className="animate-spin h-12 w-12 mx-auto border-4 border-primary border-t-transparent rounded-full"></div>
                      <div className="text-muted-foreground">Loading scan history...</div>
                    </div>
                  ) : historyError ? (
                    <div className="text-center py-12 space-y-3">
                      <AlertCircle className="h-12 w-12 mx-auto text-destructive opacity-50" />
                      <div>
                        <div className="font-semibold text-destructive">Failed to load scan history</div>
                        <div className="text-sm text-muted-foreground">
                          Please try again later
                        </div>
                      </div>
                    </div>
                  ) : scanHistory.length === 0 ? (
                    <div className="text-center py-12 space-y-3">
                      <History className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
                      <div>
                        <div className="font-semibold text-muted-foreground">No scans yet</div>
                        <div className="text-sm text-muted-foreground">
                          Complete a body composition scan to start tracking your progress
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {scanHistory.map((scan: any, index: number) => {
                        const isLatest = index === 0;
                        const photos = scan.photos || {};
                        
                        return (
                          <div 
                            key={scan.id} 
                            className={`border rounded-lg p-4 space-y-3 ${isLatest ? 'border-primary bg-primary/5' : ''}`}
                            data-testid={`scan-history-${scan.id}`}
                          >
                            {/* Header */}
                            <div className="flex items-start justify-between">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-muted-foreground" />
                                  <span className="font-semibold">
                                    {scan.scanDate ? format(new Date(scan.scanDate), 'PPP') : 'Unknown Date'}
                                  </span>
                                  {isLatest && (
                                    <Badge variant="default" className="text-xs" data-testid={`badge-latest-${scan.id}`}>Latest</Badge>
                                  )}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {scan.scanMode?.replace('_', ' ').toUpperCase() || 'SCAN'}
                                </div>
                              </div>
                              {scan.bmi && (
                                <div className="text-right">
                                  <div className="text-2xl font-bold text-primary" data-testid={`bmi-${scan.id}`}>
                                    <PrivateData>{scan.bmi.toFixed(1)}</PrivateData>
                                  </div>
                                  <div className="text-xs text-muted-foreground">BMI</div>
                                </div>
                              )}
                            </div>

                            {/* Photos */}
                            {(photos.front || photos.side || photos.back) && (
                              <div className="grid grid-cols-3 gap-2">
                                {photos.front && (
                                  <div className="space-y-1">
                                    <img 
                                      src={photos.front} 
                                      alt="Front" 
                                      className="w-full h-32 object-cover rounded-md border"
                                      data-testid={`photo-front-${scan.id}`}
                                    />
                                    <div className="text-xs text-center text-muted-foreground">Front</div>
                                  </div>
                                )}
                                {photos.side && (
                                  <div className="space-y-1">
                                    <img 
                                      src={photos.side} 
                                      alt="Side" 
                                      className="w-full h-32 object-cover rounded-md border"
                                      data-testid={`photo-side-${scan.id}`}
                                    />
                                    <div className="text-xs text-center text-muted-foreground">Side</div>
                                  </div>
                                )}
                                {photos.back && (
                                  <div className="space-y-1">
                                    <img 
                                      src={photos.back} 
                                      alt="Back" 
                                      className="w-full h-32 object-cover rounded-md border"
                                      data-testid={`photo-back-${scan.id}`}
                                    />
                                    <div className="text-xs text-center text-muted-foreground">Back</div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Metrics Grid */}
                            <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                              {scan.weight && (
                                <div className="space-y-1">
                                  <div className="text-xs text-muted-foreground">Weight</div>
                                  <div className="font-semibold" data-testid={`weight-${scan.id}`}>
                                    <PrivateData>{scan.weight} {scan.weightUnit || 'kg'}</PrivateData>
                                  </div>
                                </div>
                              )}
                              {scan.height && (
                                <div className="space-y-1">
                                  <div className="text-xs text-muted-foreground">Height</div>
                                  <div className="font-semibold" data-testid={`height-${scan.id}`}>
                                    <PrivateData>{scan.height} {scan.heightUnit || 'cm'}</PrivateData>
                                  </div>
                                </div>
                              )}
                              {scan.bodyFatPercentage && (
                                <div className="space-y-1">
                                  <div className="text-xs text-muted-foreground">Body Fat</div>
                                  <div className="font-semibold" data-testid={`bodyfat-${scan.id}`}>
                                    <PrivateData>{scan.bodyFatPercentage}%</PrivateData>
                                  </div>
                                </div>
                              )}
                              {scan.leanBodyMass && (
                                <div className="space-y-1">
                                  <div className="text-xs text-muted-foreground">Lean Mass</div>
                                  <div className="font-semibold" data-testid={`leanmass-${scan.id}`}>
                                    <PrivateData>{scan.leanBodyMass} kg</PrivateData>
                                  </div>
                                </div>
                              )}
                              {scan.skeletalMuscleMass && (
                                <div className="space-y-1">
                                  <div className="text-xs text-muted-foreground">Muscle Mass</div>
                                  <div className="font-semibold" data-testid={`muscle-${scan.id}`}>
                                    <PrivateData>{scan.skeletalMuscleMass} kg</PrivateData>
                                  </div>
                                </div>
                              )}
                              {scan.visceralFatLevel && (
                                <div className="space-y-1">
                                  <div className="text-xs text-muted-foreground">Visceral Fat</div>
                                  <div className="font-semibold" data-testid={`visceral-${scan.id}`}>
                                    <PrivateData>Level {scan.visceralFatLevel}</PrivateData>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Progress vs Previous */}
                            {index < scanHistory.length - 1 && (
                              <div className="pt-2 border-t">
                                <div className="text-xs font-semibold text-muted-foreground mb-2">Progress Since Last Scan</div>
                                <div className="grid grid-cols-3 gap-2 text-xs flex-wrap">
                                  {scan.weight && scanHistory[index + 1].weight && (
                                    <div className={`flex items-center gap-1 ${
                                      scan.weight < scanHistory[index + 1].weight ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                    }`} data-testid={`progress-weight-${scan.id}`}>
                                      <TrendingUp className={`h-3 w-3 ${scan.weight < scanHistory[index + 1].weight ? '' : 'rotate-180'}`} />
                                      <span>{Math.abs(scan.weight - scanHistory[index + 1].weight).toFixed(1)} kg</span>
                                    </div>
                                  )}
                                  {scan.bmi && scanHistory[index + 1].bmi && (
                                    <div className={`flex items-center gap-1 ${
                                      scan.bmi < scanHistory[index + 1].bmi ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                    }`} data-testid={`progress-bmi-${scan.id}`}>
                                      <span>BMI: {(scan.bmi - scanHistory[index + 1].bmi).toFixed(1)}</span>
                                    </div>
                                  )}
                                  {scan.bodyFatPercentage && scanHistory[index + 1].bodyFatPercentage && (
                                    <div className={`flex items-center gap-1 ${
                                      scan.bodyFatPercentage < scanHistory[index + 1].bodyFatPercentage ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                    }`} data-testid={`progress-bodyfat-${scan.id}`}>
                                      <span>BF: {(scan.bodyFatPercentage - scanHistory[index + 1].bodyFatPercentage).toFixed(1)}%</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}
