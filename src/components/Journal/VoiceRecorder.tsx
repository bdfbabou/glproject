
"use client";

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Square, Trash2, CheckCircle2, Loader2 } from 'lucide-react';
import { voiceJournalTranscription } from '@/ai/flows/voice-journal-transcription';
import { useToast } from '@/hooks/use-toast';

interface VoiceRecorderProps {
  onTranscriptionComplete: (text: string, audioUrl?: string) => void;
}

export function VoiceRecorder({ onTranscriptionComplete }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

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
        processTranscription(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description: "Please enable microphone permissions to record voice entries.",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const processTranscription = async (blob: Blob) => {
    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const result = await voiceJournalTranscription({ audioDataUri: base64data });
        onTranscriptionComplete(result.transcribedText, URL.createObjectURL(blob));
        setIsTranscribing(false);
      };
    } catch (error) {
      setIsTranscribing(false);
      toast({
        variant: "destructive",
        title: "Transcription Failed",
        description: "There was an error transcribing your recording. Please try again.",
      });
    }
  };

  const reset = () => {
    setAudioUrl(null);
    setIsRecording(false);
    setIsTranscribing(false);
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4 border border-dashed rounded-lg bg-secondary/20">
      {!isRecording && !isTranscribing && !audioUrl && (
        <Button 
          onClick={startRecording} 
          variant="outline" 
          className="rounded-full w-16 h-16 flex items-center justify-center border-primary/40 hover:bg-primary/10 transition-colors"
        >
          <Mic className="h-8 w-8 text-primary" />
        </Button>
      )}

      {isRecording && (
        <div className="flex flex-col items-center gap-2">
          <div className="animate-pulse bg-red-500/20 p-4 rounded-full">
            <div className="bg-red-500 w-4 h-4 rounded-full" />
          </div>
          <p className="text-sm font-medium">Recording...</p>
          <Button onClick={stopRecording} variant="destructive" size="icon" className="rounded-full">
            <Square className="h-4 w-4" />
          </Button>
        </div>
      )}

      {isTranscribing && (
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <p className="text-sm">Transcribing voice note...</p>
        </div>
      )}

      {audioUrl && !isTranscribing && (
        <div className="flex items-center gap-4">
          <CheckCircle2 className="h-6 w-6 text-green-500" />
          <span className="text-sm">Recording saved</span>
          <Button onClick={reset} variant="ghost" size="sm" className="text-muted-foreground">
            <Trash2 className="h-4 w-4 mr-2" /> Clear
          </Button>
        </div>
      )}
      
      {!isRecording && !isTranscribing && !audioUrl && (
        <p className="text-xs text-muted-foreground italic">Tap to record a voice journal entry</p>
      )}
    </div>
  );
}
