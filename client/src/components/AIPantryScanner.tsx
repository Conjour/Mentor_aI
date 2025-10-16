import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Loader2, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";

interface DetectedItem {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  confidence: string;
}

interface AIPantryScannerProps {
  userId: string;
  onItemsAdded: () => void;
  targetType: "pantry" | "fridge";
}

export default function AIPantryScanner({ userId, onItemsAdded, targetType }: AIPantryScannerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [detectedItems, setDetectedItems] = useState<DetectedItem[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    await processImage(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      // Wait for video to be ready
      await new Promise(resolve => {
        video.onloadedmetadata = resolve;
      });

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);

      stream.getTracks().forEach(track => track.stop());

      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], "pantry-scan.jpg", { type: "image/jpeg" });
          handleImageUpload(file);
        }
      }, 'image/jpeg', 0.8);
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please use file upload instead.",
        variant: "destructive",
      });
    }
  };

  const processImage = async (file: File) => {
    setIsScanning(true);

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('targetType', targetType);

      const response = await fetch(`/api/users/${userId}/scan-pantry`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to scan image');
      }

      const data = await response.json();
      setDetectedItems(data.items || []);
      
      if (data.items && data.items.length > 0) {
        toast({
          title: "Scan Complete!",
          description: `Found ${data.items.length} items`,
        });
      } else {
        toast({
          title: "No Items Detected",
          description: "Try taking a clearer photo or closer to the items",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Scan Failed",
        description: "Could not analyze image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const addAllItems = async () => {
    try {
      const endpoint = targetType === "pantry" ? "pantry-items" : "fridge-items";
      
      for (const item of detectedItems) {
        await apiRequest("POST", `/api/users/${userId}/${endpoint}`, {
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          category: item.category,
          expiryDate: "",
          notes: `AI detected (${item.confidence} confidence)`,
        });
      }

      toast({
        title: "Items Added!",
        description: `Added ${detectedItems.length} items to your ${targetType}`,
      });

      onItemsAdded();
      setIsOpen(false);
      setDetectedItems([]);
      setImagePreview(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add items. Please try again.",
        variant: "destructive",
      });
    }
  };

  const removeItem = (index: number) => {
    setDetectedItems(items => items.filter((_, i) => i !== index));
  };

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)} 
        variant="outline"
        data-testid={`button-ai-scan-${targetType}`}
      >
        <Camera className="h-4 w-4 mr-2" />
        AI Scan
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>AI {targetType === "pantry" ? "Pantry" : "Fridge"} Scanner</DialogTitle>
            <DialogDescription>
              Take a photo or upload an image of your {targetType} and AI will identify all items
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {!imagePreview && (
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  onClick={handleCameraCapture} 
                  variant="outline" 
                  className="h-24"
                  data-testid="button-camera-capture"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Camera className="h-6 w-6" />
                    <span>Take Photo</span>
                  </div>
                </Button>
                <label>
                  <Button 
                    variant="outline" 
                    className="h-24 w-full"
                    asChild
                    data-testid="button-upload-image"
                  >
                    <div className="flex flex-col items-center gap-2 cursor-pointer">
                      <Upload className="h-6 w-6" />
                      <span>Upload Image</span>
                    </div>
                  </Button>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="input-image-upload"
                  />
                </label>
              </div>
            )}

            {imagePreview && (
              <Card>
                <CardContent className="p-4">
                  <img 
                    src={imagePreview} 
                    alt="Scanned area" 
                    className="w-full rounded-md max-h-64 object-cover"
                  />
                </CardContent>
              </Card>
            )}

            {isScanning && (
              <Card>
                <CardContent className="p-6 flex flex-col items-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground">AI is analyzing your {targetType}...</p>
                </CardContent>
              </Card>
            )}

            {detectedItems.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Detected Items ({detectedItems.length})</CardTitle>
                  <CardDescription>Review and add to your {targetType}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {detectedItems.map((item, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-3 border rounded-md"
                      data-testid={`detected-item-${index}`}
                    >
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} {item.unit}
                        </p>
                        {item.category && (
                          <Badge variant="outline" className="mt-1">{item.category}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{item.confidence}</Badge>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => removeItem(index)}
                          data-testid={`button-remove-item-${index}`}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Button 
                    onClick={addAllItems} 
                    className="w-full mt-4"
                    data-testid="button-add-all-items"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add All {detectedItems.length} Items to {targetType === "pantry" ? "Pantry" : "Fridge"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
