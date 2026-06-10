'use server';
/**
 * @fileOverview A Genkit flow for analyzing the mood of a journal entry.
 *
 * - analyzeJournalMood - A function that analyzes the sentiment of a journal entry.
 * - JournalMoodAnalysisInput - The input type for the analyzeJournalMood function.
 * - JournalMoodAnalysisOutput - The return type for the analyzeJournalMood function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schema
const JournalMoodAnalysisInputSchema = z.object({
  journalEntryText: z.string().describe('The text content of the journal entry to analyze for mood.'),
});
export type JournalMoodAnalysisInput = z.infer<typeof JournalMoodAnalysisInputSchema>;

// Output Schema
const JournalMoodAnalysisOutputSchema = z.object({
  moodScore: z.number().min(-1.0).max(1.0).describe('A numerical score representing the mood of the journal entry, ranging from -1.0 (very negative) to 1.0 (very positive), with 0.0 being neutral.'),
  moodDescription: z.string().describe('A descriptive categorization of the mood (e.g., "Extremely Negative", "Negative", "Neutral", "Positive", "Extremely Positive").'),
});
export type JournalMoodAnalysisOutput = z.infer<typeof JournalMoodAnalysisOutputSchema>;

// Wrapper function to call the Genkit flow
export async function analyzeJournalMood(input: JournalMoodAnalysisInput): Promise<JournalMoodAnalysisOutput> {
  return journalMoodAnalysisFlow(input);
}

// Define the Genkit prompt
const moodAnalysisPrompt = ai.definePrompt({
  name: 'moodAnalysisPrompt',
  input: { schema: JournalMoodAnalysisInputSchema },
  output: { schema: JournalMoodAnalysisOutputSchema },
  prompt: `You are an expert sentiment analysis AI. Your task is to analyze the emotional tone and sentiment of the provided journal entry.

Based on the text, determine an objective mood score and a corresponding mood description.

The mood score should be a float between -1.0 (representing extremely negative sentiment) and 1.0 (representing extremely positive sentiment). A score of 0.0 indicates neutral sentiment.

The mood description should categorize the score into one of these: "Extremely Negative", "Negative", "Neutral", "Positive", "Extremely Positive".

Journal Entry:
{{{journalEntryText}}}`,
});

// Define the Genkit flow
const journalMoodAnalysisFlow = ai.defineFlow(
  {
    name: 'journalMoodAnalysisFlow',
    inputSchema: JournalMoodAnalysisInputSchema,
    outputSchema: JournalMoodAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await moodAnalysisPrompt(input);
    if (!output) {
      throw new Error('Mood analysis prompt did not return an output.');
    }
    return output;
  }
);
