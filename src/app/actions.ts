
'use server';

import { z } from 'zod';
import { analyzeContentFromPrompt, type AnalyzeContentFromPromptOutput } from '@/ai/flows/analyze-content-from-prompt';
import { gatherWebContext, type GatherWebContextOutput } from '@/ai/flows/gather-web-context-for-analysis';
import { checkBlacklist } from '@/lib/blacklist';

const formSchema = z.object({
  content: z.string().min(1, 'Content cannot be empty.').max(5000, 'Content must be at most 5000 characters long.'),
});

export type AnalysisState = {
  result?: AnalyzeContentFromPromptOutput & { originalContent: string };
  error?: string;
  isBlacklisted?: boolean;
  webContext?: GatherWebContextOutput['searchResults'];
};

const detectSocialPlatform = (content: string): string | null => {
    const lowerContent = content.toLowerCase();
    if (lowerContent.includes('twitter.com') || lowerContent.includes('x.com')) return 'X (formerly Twitter)';
    if (lowerContent.includes('facebook.com')) return 'Facebook';
    if (lowerContent.includes('instagram.com')) return 'Instagram';
    if (lowerContent.includes('linkedin.com')) return 'LinkedIn';
    if (lowerContent.includes('tiktok.com')) return 'TikTok';
    return null;
}

export async function analyzeContentAction(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  try {
    const validatedFields = formSchema.safeParse({
      content: formData.get('content'),
    });

    if (!validatedFields.success) {
      return {
        error: validatedFields.error.errors.map((e) => e.message).join(', '),
      };
    }

    const { content } = validatedFields.data;
    const platform = detectSocialPlatform(content);
    
    // Step 1: Check Blacklist
    const isBlacklisted = checkBlacklist(content);
    let combinedContent = `Task: Analyze the following content for safety and trustworthiness.\n\nContent to analyze:\n---\n${content}\n---\n`;

    if (isBlacklisted) {
      combinedContent += '\nBlacklist Check Result: The content matched an entry on our blacklist. This is a strong negative signal.\n';
    } else {
      combinedContent += '\nBlacklist Check Result: The content did not match any entries on our blacklist.\n';
    }

    // Step 2: Gather and Normalize Web Context using the new middleware flow
    const webContextData = await gatherWebContext({ query: content });
    
    // Append the structured, normalized context to the main prompt
    if (webContextData.rawContext) {
      combinedContent += `\n--- START WEB CONTEXT ---\n`;
      combinedContent += `Reputation Signals Extracted from Web Search:\n${JSON.stringify(webContextData.reputationSignals, null, 2)}\n\n`;
      combinedContent += `Raw Search Results:\n${webContextData.rawContext}`;
      combinedContent += `\n--- END WEB CONTEXT ---\n`;
    } else {
      combinedContent += `\nAdditional Web Context from Search: No relevant information found.`;
    }

    // Step 3: Analyze Content with AI, now with better structured context
    const analysisResult = await analyzeContentFromPrompt({
      content: combinedContent,
      platform: platform,
    });

    return {
      result: { ...analysisResult, originalContent: content },
      webContext: webContextData.searchResults,
      isBlacklisted,
    };

  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `An error occurred during analysis: ${errorMessage}` };
  }
}
