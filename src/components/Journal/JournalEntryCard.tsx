
"use client";

import React from 'react';
import { JournalEntry } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Smile, 
  Frown, 
  Meh, 
  AlertCircle, 
  Clock, 
  Trash2, 
  ChevronRight,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useJournal } from './JournalContext';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';

export function JournalEntryCard({ entry }: { entry: JournalEntry }) {
  const { deleteEntry } = useJournal();

  const getMoodIcon = (score: number) => {
    if (score > 0.3) return <Smile className="h-5 w-5 text-accent" />;
    if (score < -0.3) return <Frown className="h-5 w-5 text-destructive" />;
    return <Meh className="h-5 w-5 text-primary" />;
  };

  const getMoodColor = (score: number) => {
    if (score > 0.3) return "bg-accent/10 border-accent/20 text-accent";
    if (score < -0.3) return "bg-destructive/10 border-destructive/20 text-destructive";
    return "bg-primary/10 border-primary/20 text-primary";
  };

  return (
    <Card className="border-none glass group relative overflow-hidden">
      <div 
        className="absolute left-0 top-0 w-1 h-full" 
        style={{ 
          backgroundColor: entry.distressDetected 
            ? 'hsl(var(--destructive))' 
            : `hsla(var(--primary), ${Math.abs(entry.moodScore) + 0.2})` 
        }} 
      />
      
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              {getMoodIcon(entry.moodScore)}
              <CardTitle className="text-lg">{entry.moodDescription}</CardTitle>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {format(parseISO(entry.createdAt), 'PPP p')}
            </div>
          </div>
          <div className="flex gap-2">
            {entry.distressDetected && (
              <Badge variant="destructive" className="animate-pulse">
                <AlertCircle className="h-3 w-3 mr-1" />
                Distress Flagged
              </Badge>
            )}
            <Button 
              variant="ghost" 
              size="icon" 
              className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => deleteEntry(entry.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {entry.content}
        </p>

        {entry.distressDetected && (
          <div className="bg-destructive/5 border border-destructive/20 p-4 rounded-lg space-y-2">
            <h4 className="text-sm font-semibold flex items-center gap-2 text-destructive">
              <AlertCircle className="h-4 w-4" />
              AI Insight: Potential Distress Signals
            </h4>
            <p className="text-xs text-muted-foreground">{entry.distressReasoning}</p>
            {entry.distressKeywords.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {entry.distressKeywords.map((kw, i) => (
                  <Badge key={i} variant="outline" className="text-[10px] py-0 border-destructive/30 text-destructive/80">
                    {kw}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}

        {entry.suggestions && entry.suggestions.length > 0 && (
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="suggestions" className="border-none bg-secondary/20 rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="text-sm font-medium flex items-center gap-2 text-accent">
                  <BookOpen className="h-4 w-4" />
                  Support Resources Suggested
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-3 pb-4">
                {entry.suggestions.map((suggestion, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {suggestion.type.replace('_', ' ')}
                      </h5>
                      {suggestion.link && (
                        <a href={suggestion.link} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline text-xs flex items-center gap-1">
                          Learn More <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm font-semibold">{suggestion.title}</p>
                    <p className="text-xs text-muted-foreground">{suggestion.description}</p>
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
