
'use server';

import { z } from 'zod';
import { analyzeContentFromPrompt, type AnalyzeContentFromPromptOutput } from '@/ai/flows/analyze-content-from-prompt';
import { gatherWebContext } from '@/ai/flows/gather-web-context-for-analysis';
import { checkBlacklist } from '@/lib/blacklist';

const formSchema = z.object({
  content: z.string().min(10, 'Content must be at least 10 characters long.').max(5000, 'Content must be at most 5000 characters long.'),
});

export type AnalysisState = {
  result?: AnalyzeContentFromPromptOutput & { originalContent: string };
  error?: string;
  isBlacklisted?: boolean;
  webContext?: string[];
};

export async function analyzeContentAction(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  try {
    const validatedFields = formSchema.safeParse({
      content: formData.get('content'),
    });

    if (!validatedFields.success) {
      return { error: validatedFields.error.errors.map((e) => e.message).join(', ') };
    }
    
    const { content } = validatedFields.data;

    const isBlacklisted = checkBlacklist(content);
    
    let combinedContent = `Analyze the following content for safety and trustworthiness:\n\n---\n\n${content}\n\n---\n`;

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
