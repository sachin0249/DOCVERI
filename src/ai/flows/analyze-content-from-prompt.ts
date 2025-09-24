'use server';
/**
 * @fileOverview Analyzes content provided via a prompt to determine safety and trustworthiness using GenAI.
 *
 * - analyzeContentFromPrompt - A function that analyzes content from a prompt.
 * - AnalyzeContentFromPromptInput - The input type for the analyzeContentFromPrompt function.
 * - AnalyzeContentFromPromptOutput - The return type for the analyzeContentFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeContentFromPromptInputSchema = z.object({
  content: z.string().describe('The content to analyze, which can be a URL, text snippet, email, or social media profile.'),
});
export type AnalyzeContentFromPromptInput = z.infer<typeof AnalyzeContentFromPromptInputSchema>;

const AnalyzeContentFromPromptOutputSchema = z.object({
  safetyAssessment: z.string().describe('An assessment of the safety and trustworthiness of the content.'),
  trustScore: z.number().describe('A numerical score (0-100) representing the trustworthiness of the content.'),
  summary: z.string().describe('A concise summary of the analyzed content, highlighting key points relevant to safety and trustworthiness.'),
  isSafe: z.boolean().describe('A boolean value indicating whether the content is deemed safe or not.'),
});
export type AnalyzeContentFromPromptOutput = z.infer<typeof AnalyzeContentFromPromptOutputSchema>;

export async function analyzeContentFromPrompt(input: AnalyzeContentFromPromptInput): Promise<AnalyzeContentFromPromptOutput> {
  return analyzeContentFromPromptFlow(input);
}

const analyzeContentFromPromptPrompt = ai.definePrompt({
  name: 'analyzeContentFromPromptPrompt',
  input: {schema: AnalyzeContentFromPromptInputSchema},
  output: {schema: AnalyzeContentFromPromptOutputSchema},
  prompt: `You are an AI assistant designed to analyze the safety and trustworthiness of digital content. Given the following content, assess its safety, generate a trust score (0-100), provide a summary, and make a safety determination.

Content to analyze: {{{content}}}

Consider factors such as source reliability, potential for harm, and presence on blacklists.`,
});

const analyzeContentFromPromptFlow = ai.defineFlow(
  {
    name: 'analyzeContentFromPromptFlow',
    inputSchema: AnalyzeContentFromPromptInputSchema,
    outputSchema: AnalyzeContentFromPromptOutputSchema,
  },
  async input => {
    const {output} = await analyzeContentFromPromptPrompt(input);
    return output!;
  }
);
