import { config } from 'dotenv';
config();

import '@/ai/flows/distress-signal-detection.ts';
import '@/ai/flows/distress-resource-suggestion.ts';
import '@/ai/flows/journal-mood-analysis.ts';
import '@/ai/flows/voice-journal-transcription.ts';