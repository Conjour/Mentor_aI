import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Scan, Scale, Ruler } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface BMIScannerProps {
  userId: string;
  onComplete: () => void;
}

export default function BMIScanner({ userId, onComplete }: BMIScannerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scanType, setScanType] = useState<'weight' | 'height'>('weight');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const [scannedWeight, setScannedWeight] = useState<number | null>(null);
  const [scannedHeight, setScannedHeight] = useState<number | null>(null);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('lbs');
  const [heightUnit, setHeightUnit] = useState<'cm' | 'inches'>('inches');
  const { toast } = useToast();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({ title: "Please select an image file", variant: "destructive" });
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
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
          const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
          setImage(file);
          setImagePreview(URL.createObjectURL(file));
        }
      }, 'image/jpeg');
    } catch (error) {
      toast({ title: "Camera access denied", variant: "destructive" });
    }
  };

  const handleScan = async () => {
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
        // Normalize the detected unit
        let normalizedUnit = data.unit.toLowerCase();
        if (scanType === 'weight') {
          // Normalize weight units
          if (normalizedUnit === 'pounds' || normalizedUnit === 'lb' || normalizedUnit === 'lbs') {
            normalizedUnit = 'lbs';
          } else if (normalizedUnit === 'kg' || normalizedUnit === 'kilograms' || normalizedUnit === 'kgs') {
            normalizedUnit = 'kg';
          } else {
            normalizedUnit = 'lbs'; // default to lbs if unknown
          }
          setWeightUnit(normalizedUnit as 'kg' | 'lbs');
          setScannedWeight(data.value);
          toast({ title: `Weight detected: ${data.value} ${normalizedUnit}` });
        } else {
          // Normalize height units
          if (normalizedUnit === 'inch' || normalizedUnit === 'inches' || normalizedUnit === 'in' || normalizedUnit === '"') {
            normalizedUnit = 'inches';
          } else if (normalizedUnit === 'cm' || normalizedUnit === 'centimeters') {
            normalizedUnit = 'cm';
          } else if (normalizedUnit === 'feet' || normalizedUnit === 'ft') {
            // Convert feet to inches
            const inches = data.value * 12;
            setScannedHeight(inches);
            setHeightUnit('inches');
            toast({ title: `Height detected: ${inches} inches (${data.value} ft)` });
            setIsScanning(false);
            return;
          } else {
            normalizedUnit = 'inches'; // default to inches if unknown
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

  const handleCalculateBMI = async () => {
    if (!scannedWeight || !scannedHeight) {
      toast({ title: "Please scan both weight and height", variant: "destructive" });
      return;
    }

    try {
      // Convert to metric if needed
      let weightKg = scannedWeight;
      if (weightUnit === 'lbs') {
        weightKg = scannedWeight * 0.453592;
      }

      let heightM = scannedHeight / 100; // cm to m
      if (heightUnit === 'inches') {
        heightM = (scannedHeight * 2.54) / 100;
      }

      const bmi = weightKg / (heightM * heightM);

      // Save to health metrics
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
  };

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)} 
        variant="outline"
        data-testid="button-bmi-scanner"
      >
        <Scan className="h-4 w-4 mr-2" />
        BMI Scanner
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>BMI Scanner</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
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
              <div className="relative">
                <img src={imagePreview} alt="Preview" className="w-full max-h-64 object-contain rounded-md" />
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={handleCameraCapture} variant="outline" className="flex-1" data-testid="button-camera-bmi">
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
                onChange={handleFileSelect}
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
                <Button onClick={handleScan} disabled={isScanning} className="w-full" data-testid="button-scan-measurement">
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
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
