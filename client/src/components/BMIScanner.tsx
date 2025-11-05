import { useState } from "react";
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
import { Camera, Upload, Scan, Scale, Ruler, User, Activity, TrendingUp, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface BMIScannerProps {
  userId: string;
  onComplete: () => void;
}

type ScanMode = 'quick' | 'comprehensive';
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
  const [scanMode, setScanMode] = useState<ScanMode>('quick');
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
  
  const { toast } = useToast();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, photoType?: PhotoType) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({ title: "Please select an image file", variant: "destructive" });
        return;
      }
      
      if (scanMode === 'comprehensive' && photoType) {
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
          
          if (scanMode === 'comprehensive' && photoType) {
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
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              AI Body Composition Scanner
            </DialogTitle>
          </DialogHeader>

          <Tabs value={scanMode} onValueChange={(v) => setScanMode(v as ScanMode)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="quick" data-testid="tab-quick-scan">
                <Scale className="h-4 w-4 mr-2" />
                Quick BMI
              </TabsTrigger>
              <TabsTrigger value="comprehensive" data-testid="tab-comprehensive-scan">
                <User className="h-4 w-4 mr-2" />
                Full Body Analysis
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[60vh] pr-4">
              <TabsContent value="quick" className="space-y-4 mt-4">
                <div className="flex gap-2">
                  <Button
                    variant={scanType === 'weight' ? 'default' : 'outline'}
                    onClick={() => setScanType('weight')}
                    className="flex-1"
                    data-testid="button-scan-weight"
                  >
                    <Scale className="h-4 w-4 mr-2" />
                    Scan Weight
                  </Button>
                  <Button
                    variant={scanType === 'height' ? 'default' : 'outline'}
                    onClick={() => setScanType('height')}
                    className="flex-1"
                    data-testid="button-scan-height"
                  >
                    <Ruler className="h-4 w-4 mr-2" />
                    Scan Height
                  </Button>
                </div>

                {imagePreview && (
                  <div className="relative border rounded-md overflow-hidden">
                    <img src={imagePreview} alt="Preview" className="w-full max-h-64 object-contain" />
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={() => handleCameraCapture()} variant="outline" className="flex-1" data-testid="button-camera-bmi">
                    <Camera className="h-4 w-4 mr-2" />
                    Camera
                  </Button>
                  <Button onClick={() => document.getElementById('bmi-file-input')?.click()} variant="outline" className="flex-1" data-testid="button-upload-bmi">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                  <input
                    id="bmi-file-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e)}
                    className="hidden"
                  />
                </div>

                {image && (
                  <div className="space-y-3">
                    <div>
                      <Label>Unit</Label>
                      <Select 
                        value={scanType === 'weight' ? weightUnit : heightUnit} 
                        onValueChange={(val) => scanType === 'weight' ? setWeightUnit(val as any) : setHeightUnit(val as any)}
                      >
                        <SelectTrigger data-testid="select-unit">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {scanType === 'weight' ? (
                            <>
                              <SelectItem value="lbs">lbs</SelectItem>
                              <SelectItem value="kg">kg</SelectItem>
                            </>
                          ) : (
                            <>
                              <SelectItem value="inches">inches</SelectItem>
                              <SelectItem value="cm">cm</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleQuickScan} disabled={isScanning} className="w-full" data-testid="button-scan-measurement">
                      {isScanning ? "Scanning..." : `Scan ${scanType === 'weight' ? 'Weight' : 'Height'}`}
                    </Button>
                  </div>
                )}

                {scannedWeight && scannedHeight && (
                  <div className="p-4 bg-accent rounded-md space-y-2">
                    <div className="flex justify-between">
                      <span>Weight:</span>
                      <span className="font-semibold" data-testid="text-scanned-weight">{scannedWeight} {weightUnit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Height:</span>
                      <span className="font-semibold" data-testid="text-scanned-height">{scannedHeight} {heightUnit}</span>
                    </div>
                    <Button onClick={handleCalculateBMI} className="w-full" data-testid="button-calculate-bmi">
                      Calculate & Save BMI
                    </Button>
                  </div>
                )}

                {(scannedWeight || scannedHeight) && !(scannedWeight && scannedHeight) && (
                  <p className="text-sm text-muted-foreground text-center">
                    {scannedWeight ? "Now scan your height" : "Now scan your weight"}
                  </p>
                )}
              </TabsContent>

              <TabsContent value="comprehensive" className="space-y-4 mt-4">
                {!bodyComposition ? (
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
                                onClick={() => handleCameraCapture(type)}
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
            </ScrollArea>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}
