'use server';
/**
 * @fileOverview This file implements a Genkit flow for detecting distress signals in journal entries.
 *
 * - detectDistressSignals - A function that handles the distress signal detection process.
 * - DetectDistressSignalsInput - The input type for the detectDistressSignals function.
 * - DetectDistressSignalsOutput - The return type for the detectDistressSignals function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DetectDistressSignalsInputSchema = z.object({
  journalEntryText: z.string().describe('The text of the user\'s journal entry.'),
});
export type DetectDistressSignalsInput = z.infer<typeof DetectDistressSignalsInputSchema>;

const DetectDistressSignalsOutputSchema = z.object({
  distressDetected: z
    .boolean()
    .describe(
      'True if distress signals were detected in the journal entry, false otherwise.'
    ),
  distressKeywords: z
    .array(z.string())
    .describe('A list of keywords or phrases identified as distress signals.'),
  distressScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      'A numerical score (0-100) indicating the severity of distress. Higher values indicate more distress.'
    ),
  reasoning: z
    .string()
    .describe(
      'A gentle and empathetic explanation of why distress signals were detected and the resulting score, if any.'
    ),
});
export type DetectDistressSignalsOutput = z.infer<typeof DetectDistressSignalsOutputSchema>;

export async function detectDistressSignals(
  input: DetectDistressSignalsInput
): Promise<DetectDistressSignalsOutput> {
  return distressSignalDetectionFlow(input);
}

const distressSignalDetectionPrompt = ai.definePrompt({
  name: 'distressSignalDetectionPrompt',
  input: { schema: DetectDistressSignalsInputSchema },
  output: { schema: DetectDistressSignalsOutputSchema },
  prompt: `You are an empathetic and supportive AI assistant specializing in mental well-being analysis.
Your task is to analyze a user's journal entry for any signs of distress, negative emotional patterns, or critical keywords.

Based on the journal entry provided, determine:
1.  If any distress signals are present (distressDetected).
2.  List specific keywords or phrases that indicate distress (distressKeywords).
3.  Assign a distress score from 0 (no distress) to 100 (severe distress) based on the intensity and frequency of these signals.
4.  Provide a gentle, non-judgmental, and supportive explanation (reasoning) for your findings, focusing on observations rather than diagnoses.

Journal Entry:
{{{journalEntryText}}}`,
});

const distressSignalDetectionFlow = ai.defineFlow(
  {
    name: 'distressSignalDetectionFlow',
    inputSchema: DetectDistressSignalsInputSchema,
    outputSchema: DetectDistressSignalsOutputSchema,
  },
  async (input) => {
    const { output } = await distressSignalDetectionPrompt(input);
    return output!;
  }
);
