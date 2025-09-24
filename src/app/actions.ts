
'use server';

import { z } from 'zod';
import { analyzeContentFromPrompt, type AnalyzeContentFromPromptOutput } from '@/ai/flows/analyze-content-from-prompt';
import { gatherWebContext } from '@/ai/flows/gather-web-context-for-analysis';
import { checkBlacklist } from '@/lib/blacklist';

const formSchema = z.object({
  content: z.string().min(1, 'Content cannot be empty.').max(5000, 'Content must be at most 5000 characters long.'),
  // contentType is no longer used for logic, but we keep it in the schema 
  // as it's still part of the form submission.
  contentType: z.string(), 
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
    // The AI will handle ambiguity if no URL is provided.
    return null;
}

export async function analyzeContentAction(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  try {
    const validatedFields = formSchema.safeParse({
      content: formData.get('content'),
      contentType: formData.get('contentType'),
    });

    if (!validatedFields.success) {
      return { error: validatedFields.error.errors.map((e) => e.message).join(', ') };
    }
    
    const { content } = validatedFields.data;

    const isBlacklisted = checkBlacklist(content);
    
    let combinedContent = `Task: Analyze the following content for safety and trustworthiness.\n\nContent to analyze:\n---\n${content}\n---\n`;
    
    // The AI is now primarily responsible for identifying the content type.
    // We can still detect a platform to pass as a hint.
    const platform = detectSocialPlatform(content);

    if (isBlacklisted) {
      combinedContent += '\nBlacklist Check Result: The content matched an entry on our blacklist. This is a strong negative signal.\n';
    } else {
      combinedContent += '\nBlacklist Check Result: The content did not match any entries on our blacklist.\n';
    }

    const { searchResults } = await gatherWebContext({ query: content });
    
    if (searchResults && searchResults.length > 0) {
      combinedContent += `\nAdditional Web Context from Search:\n${searchResults.slice(0, 5).join('\n---\n')}`;
    } else {
        combinedContent += `\nAdditional Web Context from Search: No relevant information found.`;
    }

    const analysisResult = await analyzeContentFromPrompt({
      content: combinedContent,
      platform: platform, // Pass detected platform as a hint
    });
    
    return { 
      result: { ...analysisResult, originalContent: content }, 
      isBlacklisted, 
      webContext: searchResults 
    };
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    console.error(e);
    return { error: `An error occurred during analysis: ${errorMessage}` };
  }
}
