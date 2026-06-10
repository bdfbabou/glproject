
"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { JournalEntry } from '@/lib/types';

interface JournalContextType {
  entries: JournalEntry[];
  addEntry: (entry: JournalEntry) => void;
  deleteEntry: (id: string) => void;
  isLoading: boolean;
}

const JournalContext = createContext<JournalContextType | undefined>(undefined);

export function JournalProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('innerecho_entries');
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse entries", e);
      }
    }
    setIsLoading(false);
  }, []);

  const addEntry = (entry: JournalEntry) => {
    const newEntries = [entry, ...entries];
    setEntries(newEntries);
    localStorage.setItem('innerecho_entries', JSON.stringify(newEntries));
  };

  const deleteEntry = (id: string) => {
    const newEntries = entries.filter((e) => e.id !== id);
    setEntries(newEntries);
    localStorage.setItem('innerecho_entries', JSON.stringify(newEntries));
  };

  return (
    <JournalContext.Provider value={{ entries, addEntry, deleteEntry, isLoading }}>
      {children}
    </JournalContext.Provider>
  );
}

export function useJournal() {
  const context = useContext(JournalContext);
  if (context === undefined) {
    throw new Error('useJournal must be used within a JournalProvider');
  }
  return context;
}
