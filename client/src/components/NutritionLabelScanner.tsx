import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, X, Loader2, Upload } from "lucide-react";
import { createWorker } from "tesseract.js";

interface NutritionLabelScannerProps {
  onScanSuccess: (nutritionData: string) => void;
  onClose: () => void;
}

export function NutritionLabelScanner({ onScanSuccess, onClose }: NutritionLabelScannerProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = async (imageData: string) => {
    setIsProcessing(true);
    setError(null);

    try {
      const worker = await createWorker("eng");
      const { data: { text } } = await worker.recognize(imageData);
      await worker.terminate();

      if (text.trim()) {
        onScanSuccess(text);
      } else {
        setError("Could not extract text from image. Please try again with a clearer photo.");
      }
    } catch (err) {
      setError("Failed to process image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageData = event.target?.result as string;
      setPreviewImage(imageData);
      processImage(imageData);
    };
    reader.readAsDataURL(file);
  };

  const handleCameraCapture = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Scan Nutrition Label
            </CardTitle>
            <CardDescription>
              Take a photo of the nutrition facts label
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-ocr-scanner"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {previewImage && (
            <div className="relative rounded-lg overflow-hidden">
              <img
                src={previewImage}
                alt="Nutrition label preview"
                className="w-full h-auto"
                data-testid="img-label-preview"
              />
              {isProcessing && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
            data-testid="input-label-photo"
          />

          <div className="grid gap-2">
            <Button
              onClick={handleCameraCapture}
              disabled={isProcessing}
              className="w-full"
              data-testid="button-capture-label"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 mr-2" />
                  {previewImage ? 'Retake Photo' : 'Take Photo'}
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="w-full"
              data-testid="button-upload-label"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload from Gallery
            </Button>
          </div>

          <p className="text-sm text-muted-foreground text-center">
            Make sure the nutrition facts label is clear and well-lit
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
