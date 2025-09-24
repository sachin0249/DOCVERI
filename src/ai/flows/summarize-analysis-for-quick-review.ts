'use server';

/**
 * @fileOverview Summarizes the analysis results for quick review.
 *
 * - summarizeAnalysis - A function that summarizes the analysis results.
 * - SummarizeAnalysisInput - The input type for the summarizeAnalysis function.
 * - SummarizeAnalysisOutput - The return type for the summarizeAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeAnalysisInputSchema = z.object({
  analysisResults: z
    .string()
    .describe(
      'The analysis results, as a JSON string, to be summarized for quick review.'
    ),
});
export type SummarizeAnalysisInput = z.infer<typeof SummarizeAnalysisInputSchema>;

const SummarizeAnalysisOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the analysis results, highlighting key points relevant to safety and trustworthiness.'
    ),
});
export type SummarizeAnalysisOutput = z.infer<typeof SummarizeAnalysisOutputSchema>;

export async function summarizeAnalysis(input: SummarizeAnalysisInput): Promise<SummarizeAnalysisOutput> {
  return summarizeAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeAnalysisPrompt',
  input: {schema: SummarizeAnalysisInputSchema},
  output: {schema: SummarizeAnalysisOutputSchema},
  prompt: `You are an AI assistant that specializes in summarizing analysis results for quick review.

  Given the following analysis results, please generate a concise summary highlighting key points relevant to safety and trustworthiness.

  Analysis Results: {{{analysisResults}}}
  `,
});

const summarizeAnalysisFlow = ai.defineFlow(
  {
    name: 'summarizeAnalysisFlow',
    inputSchema: SummarizeAnalysisInputSchema,
    outputSchema: SummarizeAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
