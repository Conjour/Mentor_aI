import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, BookOpen, XCircle } from "lucide-react";
import { useLocation } from "wouter";

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTakeTutorial: () => void;
  onSkip: () => void;
}

export function WelcomeModal({ isOpen, onClose, onTakeTutorial, onSkip }: WelcomeModalProps) {
  const [, setLocation] = useLocation();

  const handleTakeTutorial = () => {
    onTakeTutorial();
    setLocation('/tutorial');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]" data-testid="modal-welcome">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-primary" />
            Welcome to MentoraI!
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            Your complete holistic wellness intelligence platform
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <p className="text-muted-foreground">
            MentoraI helps you track your fitness, nutrition, health metrics, and wellness goals 
            all in one place with AI-powered guidance.
          </p>
          
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-muted rounded-md">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-primary font-semibold">1</span>
              </div>
              <div>
                <p className="font-medium text-sm">Track Everything</p>
                <p className="text-xs text-muted-foreground">
                  Workouts, meals, health metrics, habits, and more
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 bg-muted rounded-md">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-primary font-semibold">2</span>
              </div>
              <div>
                <p className="font-medium text-sm">Get Personalized Guidance</p>
                <p className="text-xs text-muted-foreground">
                  AI-powered workout plans, nutrition advice, and wellness tips
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 bg-muted rounded-md">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-primary font-semibold">3</span>
              </div>
              <div>
                <p className="font-medium text-sm">Connect Your Data</p>
                <p className="text-xs text-muted-foreground">
                  Integrate with WHOOP for automatic recovery and sleep tracking
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-primary/10 border-l-4 border-primary p-4 rounded-r-md mt-6">
            <p className="text-sm font-medium">Would you like a quick tour?</p>
            <p className="text-xs text-muted-foreground mt-1">
              Our interactive tutorial will guide you through all the key features and help you get started.
            </p>
          </div>
        </div>
        
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            onClick={onSkip}
            className="w-full sm:w-auto"
            data-testid="button-skip-tutorial"
          >
            <XCircle className="h-4 w-4 mr-2" />
            Skip Tutorial
          </Button>
          <Button 
            onClick={handleTakeTutorial}
            className="w-full sm:w-auto"
            data-testid="button-take-tutorial"
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Take the Tutorial
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
