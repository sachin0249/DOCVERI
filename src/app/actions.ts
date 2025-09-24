
'use server';

import { z } from 'zod';
import { analyzeContentFromPrompt, type AnalyzeContentFromPromptOutput } from '@/ai/flows/analyze-content-from-prompt';
import { gatherWebContext } from '@/ai/flows/gather-web-context-for-analysis';
import { checkBlacklist } from '@/lib/blacklist';

const formSchema = z.object({
  content: z.string().min(1, 'Content cannot be empty.').max(5000, 'Content must be at most 5000 characters long.'),
});

export type AnalysisState = {
  result?: AnalyzeContentFromPromptOutput & { originalContent: string };
  error?: string;
  isBlacklisted?: boolean;
  webContext?: string[];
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

    // Step 2: Gather Web Context
    const { searchResults } = await gatherWebContext({ query: content });
    
    if (searchResults && searchResults.length > 0) {
      combinedContent += `\nAdditional Web Context from Search:\n${searchResults.slice(0, 5).join('\n---\n')}`;
    } else {
      combinedContent += `\nAdditional Web Context from Search: No relevant information found.`;
    }

    // Step 3: Analyze Content with AI
    const analysisResult = await analyzeContentFromPrompt({
      content: combinedContent,
      platform: platform,
    });

    return {
      result: { ...analysisResult, originalContent: content },
      webContext: searchResults,
      isBlacklisted,
    };

  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `An error occurred during analysis: ${errorMessage}` };
  }
}
