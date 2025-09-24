'use server';
/**
 * @fileOverview Gathers relevant web context for content analysis using DuckDuckGo Search.
 *
 * - gatherWebContext - A function that gathers web context using DuckDuckGo Search.
 * - GatherWebContextInput - The input type for the gatherWebContext function.
 * - GatherWebContextOutput - The return type for the gatherWebContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { search } from '@/services/duckduckgo-search';

const GatherWebContextInputSchema = z.object({
  query: z.string().describe('The search query to use for gathering web context.'),
});
export type GatherWebContextInput = z.infer<typeof GatherWebContextInputSchema>;

const GatherWebContextOutputSchema = z.object({
  searchResults: z.array(z.string()).describe('An array of search results from DuckDuckGo.'),
});
export type GatherWebContextOutput = z.infer<typeof GatherWebContextOutputSchema>;

export async function gatherWebContext(input: GatherWebContextInput): Promise<GatherWebContextOutput> {
  return gatherWebContextFlow(input);
}

const gatherWebContextFlow = ai.defineFlow(
  {
    name: 'gatherWebContextFlow',
    inputSchema: GatherWebContextInputSchema,
    outputSchema: GatherWebContextOutputSchema,
  },
  async input => {
    const searchResults = await search(input.query);
    return { searchResults };
  }
);
