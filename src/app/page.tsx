
"use client";

import React from 'react';
import { useJournal } from '@/components/Journal/JournalContext';
import { JournalForm } from '@/components/Journal/JournalForm';
import { JournalEntryCard } from '@/components/Journal/JournalEntryCard';
import { MoodTrendChart } from '@/components/Journal/MoodTrendChart';
import { 
  Heart, 
  Activity, 
  Calendar, 
  History, 
  Plus, 
  MessageSquareHeart,
  ShieldCheck,
  BrainCircuit,
  Waves
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

export default function InnerEchoApp() {
  const { entries, isLoading } = useJournal();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-xl">
              <Waves className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary tracking-tight">
              InnerEcho AI
            </h1>
          </div>
          <p className="text-muted-foreground font-body text-lg max-w-xl">
            A quiet space for your thoughts, powered by empathetic intelligence.
          </p>
        </div>
        
        <div className="flex items-center gap-6 text-sm text-muted-foreground border-l border-white/10 pl-6 md:h-12">
          <div className="flex flex-col">
            <span className="font-bold text-foreground">{entries.length}</span>
            <span>Reflections</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-foreground">
              {entries.filter(e => e.distressDetected).length}
            </span>
            <span>Check-ins</span>
          </div>
          <div className="hidden sm:flex flex-col items-center gap-1 bg-secondary/30 px-3 py-1 rounded-full border border-white/5">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span className="text-[10px] font-bold">Encrypted</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Editor & Insights */}
        <div className="lg:col-span-8 space-y-8">
          <section>
            <JournalForm />
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-headline font-semibold flex items-center gap-2">
                <History className="h-5 w-5 text-accent" />
                Past Reflections
              </h2>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-48 w-full glass rounded-xl" />
                ))}
              </div>
            ) : entries.length === 0 ? (
              <Card className="glass border-dashed border-2 flex flex-col items-center justify-center p-12 text-center space-y-4">
                <div className="bg-secondary/50 p-6 rounded-full">
                  <Plus className="h-12 w-12 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-headline font-medium">Your journal is empty</h3>
                  <p className="text-muted-foreground">Start by sharing your first reflection above.</p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {entries.map((entry) => (
                  <JournalEntryCard key={entry.id} entry={entry} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Analytics Dashboard */}
        <aside className="lg:col-span-4 space-y-8">
          <Card className="glass border-none shadow-xl overflow-hidden">
            <CardHeader className="bg-secondary/20">
              <CardTitle className="text-xl font-headline flex items-center gap-2">
                <Activity className="h-5 w-5 text-accent" />
                Emotional Landscape
              </CardTitle>
              <CardDescription>Mood trends from your recent notes</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <MoodTrendChart />
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-xl overflow-hidden bg-gradient-to-br from-primary/5 to-accent/5">
            <CardHeader>
              <CardTitle className="text-xl font-headline flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-primary" />
                AI Observations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-secondary/40 rounded-xl space-y-3">
                <h4 className="text-sm font-bold flex items-center gap-2 text-primary">
                  <Heart className="h-4 w-4" />
                  Self-Care Focus
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  InnerEcho analyzes your language patterns. 
                  {entries.length > 0 
                    ? " Keeping a consistent streak of reflections helps the AI build a more accurate map of your well-being."
                    : " Start journaling to see personalized mental health insights here."}
                </p>
              </div>
              
              <div className="p-4 bg-secondary/40 rounded-xl space-y-3">
                <h4 className="text-sm font-bold flex items-center gap-2 text-accent">
                  <MessageSquareHeart className="h-4 w-4" />
                  Daily Prompt
                </h4>
                <p className="text-sm text-muted-foreground italic">
                  "What is one small thing that made you smile today, regardless of how the rest of the day went?"
                </p>
              </div>
            </CardContent>
          </Card>
          
          <div className="text-center p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
              Privacy First Design • AI-Powered Well-being
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
