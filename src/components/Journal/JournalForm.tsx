
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { PenLine, Sparkles, AlertTriangle, Loader2, Send } from 'lucide-react';
import { VoiceRecorder } from './VoiceRecorder';
import { useJournal } from './JournalContext';
import { analyzeJournalMood } from '@/ai/flows/journal-mood-analysis';
import { detectDistressSignals } from '@/ai/flows/distress-signal-detection';
import { distressResourceSuggestion } from '@/ai/flows/distress-resource-suggestion';
import { JournalEntry } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export function JournalForm() {
  const [content, setContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { addEntry } = useJournal();
  const { toast } = useToast();

  const handleTranscription = (text: string) => {
    setContent((prev) => (prev ? prev + '\n' + text : text));
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;

    setIsAnalyzing(true);
    try {
      const moodResult = await analyzeJournalMood({ journalEntryText: content });
      const distressResult = await detectDistressSignals({ journalEntryText: content });
      
      let suggestions;
      if (distressResult.distressDetected || moodResult.moodScore < -0.3) {
        const resourceResult = await distressResourceSuggestion({
          distressKeywords: distressResult.distressKeywords,
          moodScore: moodResult.moodScore,
          journalEntryText: content
        });
        suggestions = resourceResult.suggestions;
      }

      const newEntry: JournalEntry = {
        id: crypto.randomUUID(),
        content,
        moodScore: moodResult.moodScore,
        moodDescription: moodResult.moodDescription,
        distressDetected: distressResult.distressDetected,
        distressScore: distressResult.distressScore,
        distressKeywords: distressResult.distressKeywords,
        distressReasoning: distressResult.reasoning,
        suggestions,
        createdAt: new Date().toISOString(),
      };

      addEntry(newEntry);
      setContent('');
      
      if (distressResult.distressDetected) {
        toast({
          title: "InnerEcho Check-in",
          description: "We detected some signs of distress. Please check the resources we suggested for you.",
        });
      } else {
        toast({
          title: "Entry Saved",
          description: `Analysis complete: Your mood seems to be ${moodResult.moodDescription.toLowerCase()}.`,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Your entry was saved, but we couldn't complete the AI analysis.",
      });
      // Save anyway even if AI fails for resilience
      const fallbackEntry: JournalEntry = {
        id: crypto.randomUUID(),
        content,
        moodScore: 0,
        moodDescription: "Neutral",
        distressDetected: false,
        distressScore: 0,
        distressKeywords: [],
        distressReasoning: "AI analysis was unavailable at this time.",
        createdAt: new Date().toISOString(),
      };
      addEntry(fallbackEntry);
      setContent('');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className="border-none shadow-xl glass overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl flex items-center gap-2 text-primary">
            <PenLine className="h-5 w-5" />
            New Reflection
          </CardTitle>
          {isAnalyzing && (
            <div className="flex items-center gap-2 text-xs text-accent animate-pulse">
              <Sparkles className="h-3 w-3" />
              AI Analyzing...
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="How are you feeling today?"
            className="min-h-[150px] bg-secondary/30 border-secondary focus:ring-primary/50 text-lg resize-none placeholder:text-muted-foreground/50"
          />
        </div>

        <div className="grid grid-cols-1 gap-4">
          <VoiceRecorder onTranscriptionComplete={handleTranscription} />
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center bg-secondary/10 p-4">
        <p className="text-xs text-muted-foreground max-w-[60%] italic">
          Your entries are private and analyzed locally for your well-being.
        </p>
        <Button 
          onClick={handleSubmit} 
          disabled={!content.trim() || isAnalyzing}
          className="bg-primary hover:bg-primary/80 text-primary-foreground font-semibold px-6"
        >
          {isAnalyzing ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Send className="h-4 w-4 mr-2" />
          )}
          Safe Reflections
        </Button>
      </CardFooter>
    </Card>
  );
}
