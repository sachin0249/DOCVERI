
'use server';

import { z } from 'zod';
import { analyzeContentFromPrompt, type AnalyzeContentFromPromptOutput } from '@/ai/flows/analyze-content-from-prompt';
import { gatherWebContext } from '@/ai/flows/gather-web-context-for-analysis';
import { checkBlacklist } from '@/lib/blacklist';

const formSchema = z.object({
  content: z.string().min(1, 'Content cannot be empty.').max(5000, 'Content must be at most 5000 characters long.'),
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
    // Removed the faulty assumption that @-handles are always Twitter.
    // The AI will handle the ambiguity if no URL is provided.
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
    
    const { content, contentType } = validatedFields.data;

    const isBlacklisted = checkBlacklist(content);
    
    let combinedContent = `Analyze the following content for safety and trustworthiness:\n\n---\n\n${content}\n\n---\n`;
    let platform: string | null = null;

    if (contentType === 'social') {
        platform = detectSocialPlatform(content);
        if (platform) {
            combinedContent = `The user has submitted a social media profile from or related to ${platform}. Please perform a deep study on the following handle/URL: ${content}\n`;
        } else {
            combinedContent = `The user has submitted the following social media profile. The platform is not specified, so analyze it as a general handle: ${content}\n`;
        }
    }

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
      platform,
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
