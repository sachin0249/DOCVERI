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
  prompt: `You are an AI assistant specializing in digital content safety and trustworthiness. Your task is to analyze the provided content and assess its potential risks.

Content to analyze:
{{{content}}}

**Analysis Instructions:**

1.  **Overall Assessment:** Determine the safety and trustworthiness of the content.
2.  **Trust Score:** Assign a numerical trust score from 0 (very untrustworthy) to 100 (very trustworthy).
3.  **Summary:** Provide a concise summary of your findings.
4.  **Safety Determination:** Conclude with a boolean \`isSafe\` value.

**Specific Guidelines:**

*   **For all content:** Consider source reliability, potential for harm (phishing, scams, malware), and presence on blacklists or in scam reports.
*   **For Social Media Profiles:** If the content is identified as a social media profile (e.g., from X/Twitter, Instagram, Facebook), perform a deeper study. Look for red flags such as:
    *   Lack of verification badges on profiles that should have them.
    *   Suspiciously low or high follower/following ratios.
    *   A history of spammy or malicious posts.
    *   Reports of the handle being involved in scams.
    *   Generic or stolen profile pictures and bios.
*   **For Links:** Analyze the URL for signs of phishing or malicious intent. Check the domain's reputation.
*   **For Emails/Text:** Look for common phishing tactics, suspicious links, urgent calls to action, and grammatical errors.`,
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
