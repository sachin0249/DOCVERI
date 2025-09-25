
'use server';
/**
 * @fileOverview Gathers and normalizes web context for content analysis.
 *
 * This flow acts as a middleware to fetch and structure information before the final analysis.
 * - Gathers raw search results from DuckDuckGo.
 * - Uses an AI prompt to extract structured "reputation signals" from the search results.
 * - Returns a clean JSON object containing the query, raw results, and extracted signals.
 *
 * - gatherWebContext - The main function to orchestrate context gathering.
 * - GatherWebContextInput - The input type for the gatherWebContext function.
 * - GatherWebContextOutput - The return type for the gatherWebContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {search} from '@/services/duckduckgo-search';

// Input schema for the entire flow
const GatherWebContextInputSchema = z.object({
  query: z
    .string()
    .describe('The search query to use for gathering web context.'),
});
export type GatherWebContextInput = z.infer<typeof GatherWebContextInputSchema>;

// Schema for the reputation signals we want to extract
const ReputationSignalsSchema = z.object({
  scamReports: z
    .array(z.string())
    .describe('List of sources or comments reporting a scam.'),
  positiveReviews: z
    .array(z.string())
    .describe('List of sources or comments with positive feedback.'),
  negativeReviews: z
    .array(z.string())
    .describe('List of sources or comments with negative feedback.'),
  officialSources: z
    .array(z.string())
    .describe('Links to official websites, verified social media, or press.'),
});

// Output schema for the entire flow, matching the desired JSON structure
const GatherWebContextOutputSchema = z.object({
  query: z.string().describe('The original search query.'),
  searchResults: z
    .array(z.string())
    .describe('The raw array of search results from the search API.'),
  reputationSignals: ReputationSignalsSchema.describe(
    'Structured signals extracted from the search results.'
  ),
  rawContext: z
    .string()
    .describe('The combined, raw text of all search results.'),
});
export type GatherWebContextOutput = z.infer<typeof GatherWebContextOutputSchema>;

// This prompt is specifically for extracting reputation signals from raw search text.
const extractReputationSignalsPrompt = ai.definePrompt({
  name: 'extractReputationSignalsPrompt',
  input: {schema: z.object({rawContext: z.string()})},
  output: {schema: ReputationSignalsSchema},
  prompt: `You are a data analyst. Your task is to extract structured "reputation signals" from a block of raw text containing search engine results. Analyze the text and populate the following fields based on your findings:

- **scamReports**: Find any mentions of "scam," "fraud," "phishing," or other malicious activities.
- **positiveReviews**: Identify any positive feedback, praise, or trustworthy mentions.
- **negativeReviews**: Find any negative feedback, complaints, or warnings.
- **officialSources**: Identify links or mentions of official websites, verified social media profiles, or reputable news articles.

If you find no information for a specific field, return an empty array.

Raw Search Context:
{{{rawContext}}}
`,
});

export async function gatherWebContext(
  input: GatherWebContextInput
): Promise<GatherWebContextOutput> {
  // 1. Run the DuckDuckGo Search to get raw results.
  const searchResults = await search(input.query);
  const rawContext = searchResults.join('\n---\n');

  // 2. Use the AI to extract structured reputation signals from the raw results.
  const {output: reputationSignals} = await extractReputationSignalsPrompt({
    rawContext,
  });

  // 3. Return the final, structured JSON object.
  return {
    query: input.query,
    searchResults: searchResults,
    reputationSignals: reputationSignals!,
    rawContext: rawContext,
  };
}
