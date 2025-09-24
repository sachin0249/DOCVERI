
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
  content: z.string().describe('The content to analyze. This may include the original user submission plus additional context like blacklist results and web search results.'),
  platform: z.string().nullable().describe('A hint for the social media platform, if detected.'),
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
  prompt: `You are an AI assistant specializing in digital content safety and trustworthiness. Your task is to analyze the provided content and assess its potential risks. The content you receive may contain the original user submission plus additional context like blacklist results and web search findings.

Content to analyze:
{{{content}}}

**Analysis Instructions:**

1.  **Identify Content Type:** First, determine what the content is: a URL, an email, a social media profile/handle, or a plain text snippet.
2.  **Overall Assessment:** Based on the identified type and all available information (original submission, blacklist status, web search results), determine the content's overall safety and trustworthiness.
3.  **Trust Score:** Assign a numerical trust score from 0 (very untrustworthy) to 100 (very trustworthy). A blacklist match should result in a very low score.
4.  **Summary:** Provide a concise summary of your findings. Start by stating the content type you identified. If a blacklist match or relevant web context was provided, explicitly mention how it influenced your conclusion.
5.  **Safety Determination:** Conclude with a boolean \`isSafe\` value. A blacklist match should always result in \`isSafe\` being false.

**Specific Guidelines for Analysis:**

*   **If Social Media Profile:** If the content is a social media handle or profile URL, perform a deep study. In your summary, state the platform you believe it belongs to (e.g., X, Facebook, Instagram), using the platform hint '{{platform}}' if available, otherwise inferring it. Look for red flags such as:
    *   Lack of verification, suspicious follower/following ratios, spammy posts, or reports of scams.
    *   Generic or stolen profile pictures and bios.
*   **If Link/URL:** Analyze the URL for signs of phishing, malware, or malicious intent. Check the domain's reputation.
*   **If Email/Text:** Look for common phishing tactics, suspicious links, urgent calls to action, and grammatical errors.
*   **For all content:** Consider source reliability and potential for harm. Treat information labeled "Blacklist Check Result" and "Additional Web Context" as important signals.`,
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
