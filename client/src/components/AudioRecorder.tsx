import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Mic, Square, Play, Pause, Bookmark, Trash2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AudioTimestamp {
  time: number;
  label: string;
}

interface AudioRecorderProps {
  onRecordingComplete?: (audioUrl: string, duration: number, timestamps: AudioTimestamp[]) => void;
  existingAudioUrl?: string;
  existingDuration?: number;
  existingTimestamps?: AudioTimestamp[];
}

export function AudioRecorder({ 
  onRecordingComplete, 
  existingAudioUrl, 
  existingDuration,
  existingTimestamps = []
}: AudioRecorderProps) {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(existingAudioUrl || null);
  const [timestamps, setTimestamps] = useState<AudioTimestamp[]>(existingTimestamps);
  const [timestampLabel, setTimestampLabel] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl && !existingAudioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl, existingAudioUrl]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        
        // Convert blob to base64 for storage
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          if (onRecordingComplete) {
            onRecordingComplete(base64Audio, duration, timestamps);
          }
        };

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      startTimeRef.current = Date.now() - (duration * 1000);

      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        setDuration(elapsed);
      }, 100);

      toast({
        title: "Recording Started",
        description: "Your audio is being recorded",
      });
    } catch (error) {
      toast({
        title: "Microphone Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        startTimeRef.current = Date.now() - (duration * 1000);
        setIsPaused(false);
      } else {
        mediaRecorderRef.current.pause();
        if (timerRef.current) clearInterval(timerRef.current);
        setIsPaused(true);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const addTimestamp = () => {
    if (!timestampLabel.trim()) {
      toast({
        title: "Label Required",
        description: "Please enter a label for this timestamp",
        variant: "destructive",
      });
      return;
    }

    const newTimestamp: AudioTimestamp = {
      time: duration,
      label: timestampLabel.trim(),
    };

    setTimestamps([...timestamps, newTimestamp]);
    setTimestampLabel("");

    toast({
      title: "Timestamp Added",
      description: `Marked at ${formatTime(duration)}`,
    });
  };

  const removeTimestamp = (index: number) => {
    setTimestamps(timestamps.filter((_, i) => i !== index));
  };

  const playAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const seekToTimestamp = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
      if (!isPlaying) {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const deleteRecording = () => {
    if (audioUrl && !existingAudioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setDuration(0);
    setCurrentTime(0);
    setTimestamps([]);
    setIsPlaying(false);
  };

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Audio Recording</h3>
        </div>
        {audioUrl && (
          <Badge variant="outline" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatTime(duration)}
          </Badge>
        )}
      </div>

      {!audioUrl && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {!isRecording ? (
              <Button onClick={startRecording} className="flex-1" data-testid="button-start-recording">
                <Mic className="h-4 w-4 mr-2" />
                Start Recording
              </Button>
            ) : (
              <>
                <Button onClick={pauseRecording} variant="outline" className="flex-1" data-testid="button-pause-recording">
                  {isPaused ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
                  {isPaused ? 'Resume' : 'Pause'}
                </Button>
                <Button onClick={stopRecording} variant="destructive" className="flex-1" data-testid="button-stop-recording">
                  <Square className="h-4 w-4 mr-2" />
                  Stop
                </Button>
              </>
            )}
          </div>

          {isRecording && (
            <div className="space-y-2">
              <div className="text-center">
                <Badge variant="outline" className="text-lg px-4 py-2">
                  <Clock className="h-4 w-4 mr-2 inline" />
                  {formatTime(duration)}
                </Badge>
                {isPaused && <p className="text-xs text-muted-foreground mt-1">Paused</p>}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Add timestamp label..."
                  value={timestampLabel}
                  onChange={(e) => setTimestampLabel(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTimestamp()}
                  data-testid="input-timestamp-label"
                />
                <Button onClick={addTimestamp} size="icon" variant="outline" data-testid="button-add-timestamp">
                  <Bookmark className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {audioUrl && (
        <div className="space-y-3">
          <audio
            ref={audioRef}
            src={audioUrl}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => setIsPlaying(false)}
            className="w-full"
            controls
            data-testid="audio-player"
          />

          <div className="flex gap-2">
            <Button onClick={playAudio} variant="outline" className="flex-1" data-testid="button-play-pause">
              {isPlaying ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
              {isPlaying ? 'Pause' : 'Play'}
            </Button>
            <Button onClick={deleteRecording} variant="destructive" size="icon" data-testid="button-delete-recording">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          {timestamps.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Timestamps</h4>
              <div className="space-y-1">
                {timestamps.map((ts, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer"
                    onClick={() => seekToTimestamp(ts.time)}
                    data-testid={`timestamp-${index}`}
                  >
                    <div className="flex items-center gap-2">
                      <Bookmark className="h-3 w-3 text-primary" />
                      <span className="text-sm font-medium">{formatTime(ts.time)}</span>
                      <span className="text-sm text-muted-foreground">{ts.label}</span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTimestamp(index);
                      }}
                      data-testid={`button-remove-timestamp-${index}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
