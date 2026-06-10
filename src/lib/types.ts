
export interface Resource {
  type: 'resource' | 'coping_mechanism';
  title: string;
  description: string;
  link?: string;
}

export interface JournalEntry {
  id: string;
  content: string;
  audioUrl?: string;
  moodScore: number; // -1 to 1
  moodDescription: string;
  distressDetected: boolean;
  distressScore: number; // 0-100
  distressKeywords: string[];
  distressReasoning: string;
  suggestions?: Resource[];
  createdAt: string;
}
