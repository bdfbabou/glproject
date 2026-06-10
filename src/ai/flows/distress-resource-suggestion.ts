'use server';
/**
 * @fileOverview This file implements a Genkit flow to suggest mental health resources and coping mechanisms
 * based on detected distress signals in a journal entry.
 *
 * - distressResourceSuggestion - A function that handles the resource suggestion process.
 * - DistressResourceSuggestionInput - The input type for the distressResourceSuggestion function.
 * - DistressResourceSuggestionOutput - The return type for the distressResourceSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DistressResourceSuggestionInputSchema = z.object({
  distressKeywords: z
    .array(z.string())
    .describe('Keywords or phrases indicating distress detected in the journal entry.'),
  moodScore: z
    .number()
    .describe(
      'The numerical mood score of the journal entry, typically ranging from -1 (very negative) to 1 (very positive).'
    ),
  journalEntryText: z.string().optional().describe('The full text of the journal entry for additional context.'),
});
export type DistressResourceSuggestionInput = z.infer<
  typeof DistressResourceSuggestionInputSchema
>;

const DistressResourceSuggestionOutputSchema = z.object({
  suggestions: z
    .array(
      z.object({
        type:
          z.enum(['resource', 'coping_mechanism']).describe('The type of suggestion, either a mental health resource or a coping mechanism.'),
        title: z.string().describe('The title or name of the suggested resource or mechanism.'),
        description: z.string().describe('A brief description of the suggestion.'),
        link:
          z.string().url().optional().describe('An optional URL to the resource or further information. Must be a valid URL if present.'),
      })
    )
    .describe('A list of suggested mental health resources and coping mechanisms.'),
});
export type DistressResourceSuggestionOutput = z.infer<
  typeof DistressResourceSuggestionOutputSchema
>;

export async function distressResourceSuggestion(
  input: DistressResourceSuggestionInput
): Promise<DistressResourceSuggestionOutput> {
  return distressResourceSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'distressResourceSuggestionPrompt',
  input: {schema: DistressResourceSuggestionInputSchema},
  output: {schema: DistressResourceSuggestionOutputSchema},
  prompt: `You are a compassionate and supportive AI assistant specializing in mental health. Your role is to provide relevant and helpful suggestions for mental health resources and coping mechanisms when a user is experiencing distress.

The user's journal entry has indicated signs of distress.
Distress Keywords Detected: {{{distressKeywords}}}
Mood Score: {{{moodScore}}} (A lower score indicates more negative sentiment)

{{#if journalEntryText}}
Full Journal Entry (for additional context, if needed):
{{{journalEntryText}}}
{{/if}}

Based on the information above, please suggest 3-5 distinct and actionable mental health resources or coping mechanisms. For each suggestion, provide a type (either "resource" or "coping_mechanism"), a title, a description, and if applicable, a link to a relevant website or further information. Prioritize general well-being and readily accessible support.

If no specific distress keywords are present but the mood score is low, focus on general well-being and stress reduction techniques.`,
});

const distressResourceSuggestionFlow = ai.defineFlow(
  {
    name: 'distressResourceSuggestionFlow',
    inputSchema: DistressResourceSuggestionInputSchema,
    outputSchema: DistressResourceSuggestionOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
