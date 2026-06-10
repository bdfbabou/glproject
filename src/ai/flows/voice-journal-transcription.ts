'use server';
/**
 * @fileOverview A Genkit flow for transcribing voice journal entries into text.
 *
 * - voiceJournalTranscription - A function that handles the transcription process.
 * - VoiceJournalTranscriptionInput - The input type for the voiceJournalTranscription function.
 * - VoiceJournalTranscriptionOutput - The return type for the voiceJournalTranscription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceJournalTranscriptionInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio content as a data URI, including MIME type (e.g., audio/webm, audio/mpeg) and Base64 encoding. Format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type VoiceJournalTranscriptionInput = z.infer<
  typeof VoiceJournalTranscriptionInputSchema
>;

const VoiceJournalTranscriptionOutputSchema = z.object({
  transcribedText: z
    .string()
    .describe('The transcribed text of the audio journal entry.'),
});
export type VoiceJournalTranscriptionOutput = z.infer<
  typeof VoiceJournalTranscriptionOutputSchema
>;

export async function voiceJournalTranscription(
  input: VoiceJournalTranscriptionInput
): Promise<VoiceJournalTranscriptionOutput> {
  return voiceJournalTranscriptionFlow(input);
}

const voiceJournalTranscriptionFlow = ai.defineFlow(
  {
    name: 'voiceJournalTranscriptionFlow',
    inputSchema: VoiceJournalTranscriptionInputSchema,
    outputSchema: VoiceJournalTranscriptionOutputSchema,
  },
  async (input) => {
    // Use a multimodal model like gemini-1.5-flash to transcribe audio.
    const response = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      prompt: [
        { text: 'Transcribe the following audio content to text:' },
        { media: { url: input.audioDataUri } }, // Genkit will attempt to infer contentType from the data URI.
      ],
    });

    if (!response.text) {
      throw new Error('No text was transcribed from the audio.');
    }

    return {
      transcribedText: response.text,
    };
  }
);
