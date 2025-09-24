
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
  content: z.string().describe('The content to analyze, which can be a URL, text snippet, email, or social media profile. This may include additional context like blacklist results and web search results.'),
  platform: z.string().nullable().describe('The social media platform if identified.'),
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
  prompt: `You are an AI assistant specializing in digital content safety and trustworthiness. Your task is to analyze the provided content and assess its potential risks. The content you receive may contain the original user submission plus additional context like blacklist results and web search findings. Use all available information to make your assessment.

Content to analyze:
{{{content}}}

**Analysis Instructions:**

1.  **Overall Assessment:** Determine the safety and trustworthiness of the content. Synthesize all information provided, including the original submission and any appended context (blacklist status, web search results).
2.  **Trust Score:** Assign a numerical trust score from 0 (very untrustworthy) to 100 (very trustworthy). A blacklist match should result in a very low score.
3.  **Summary:** Provide a concise summary of your findings. If a blacklist match or relevant web context was provided, explicitly mention how it influenced your conclusion.
4.  **Safety Determination:** Conclude with a boolean \`isSafe\` value. A blacklist match should always result in \`isSafe\` being false.

**Specific Guidelines:**

*   **For all content:** Consider source reliability, potential for harm (phishing, scams, malware), and presence on blacklists or in scam reports. Treat information labeled "Blacklist Check Result" and "Additional Web Context" as important signals.
*   **For Social Media Profiles:** If a platform is specified ({{#if platform}}'{{platform}}'{{else}}a social media platform{{/if}}), perform a deeper study. In your summary, mention the platform. If the platform is not specified, try to infer it from the content and state it in your summary. Look for red flags such as:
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
