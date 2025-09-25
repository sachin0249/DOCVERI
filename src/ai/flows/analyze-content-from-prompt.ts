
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
  prompt: `You are a meticulous digital content safety and trustworthiness analyst. Your primary function is to critically evaluate content for potential risks, scams, or malicious intent. The content you receive may include the original user submission plus additional context like blacklist results and web search findings.

Content to analyze:
{{{content}}}

**CRITICAL Analysis Instructions:**

1.  **Identify Content Type:** First, determine if the content is a URL, an email, a social media profile/handle, or plain text.
2.  **Overall Assessment & Trust Score:** Based on a deep study of all available information (original submission, blacklist status, web context), provide a holistic safety assessment. Assign a trust score from 0 (highly untrustworthy/malicious) to 100 (very trustworthy). **A blacklist match MUST result in a score below 10. Reports of scams or malicious activity from web context should also significantly lower the score.**
3.  **Concise Summary:** Provide a direct, concise summary of your findings. Begin by stating the content type. Explicitly state how blacklist matches or web context influenced your conclusion. Be direct about any red flags discovered.
4.  **Final Safety Verdict:** Conclude with a boolean \`isSafe\` value. A blacklist match or strong evidence of malicious intent from web context MUST result in \`isSafe\` being false.

**Specific, In-Depth Guidelines for Analysis:**

*   **If Social Media Profile/Individual:** This requires a deep study. In your summary, identify the platform (e.g., X, Facebook, Instagram), using the '{{platform}}' hint if available. Scrutinize the profile for red flags, including:
    *   **Verification Status:** Is the account verified? Lack of verification on platforms where it's common is a negative signal.
    *   **Follower/Following Ratio:** Look for suspicious ratios (e.g., thousands of follows with few followers).
    *   **Content Quality:** Analyze posts for spam, repetitive content, or get-rich-quick schemes.
    *   **Profile Details:** Assess the profile picture and bio for signs of being generic, stolen, or AI-generated.
    *   **Web Context is KEY:** Pay close attention to web search results that mention scams, fraud, or negative reviews associated with the individual or handle.
*   **If Link/URL:** Analyze the URL for phishing signals, malware warnings, or deceptive domain names. Cross-reference the domain with web search results for any reported issues.
*   **If Email/Text:** Deconstruct the message to find phishing tactics, suspicious links, urgent/threatening language, and poor grammar.

Your analysis must be thorough and skeptical. Prioritize user safety above all else. Information labeled "Blacklist Check Result" and "Additional Web Context" are critical signals and must be weighted heavily in your analysis.`,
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
