
'use server';

import { z } from 'zod';
import { analyzeContentFromPrompt, type AnalyzeContentFromPromptOutput } from '@/ai/flows/analyze-content-from-prompt';
import { gatherWebContext } from '@/ai/flows/gather-web-context-for-analysis';
import { checkBlacklist } from '@/lib/blacklist';
import { createStreamableValue } from 'ai/rsc';
import { sleep } from '@/lib/utils';

const formSchema = z.object({
  content: z.string().min(1, 'Content cannot be empty.').max(5000, 'Content must be at most 5000 characters long.'),
  contentType: z.string(), 
});

export type AnalysisStep = {
  name: 'Checking Blacklist' | 'Searching Web' | 'Analyzing Content';
  status: 'running' | 'complete' | 'error';
  error?: string;
};

export type AnalysisState = {
  result?: AnalyzeContentFromPromptOutput & { originalContent: string };
  error?: string;
  isBlacklisted?: boolean;
  webContext?: string[];
  steps?: AnalysisStep[];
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

async function* runAnalysis(content: string, platform: string | null): AsyncGenerator<Partial<AnalysisState>> {
  yield {
    steps: [{ name: 'Checking Blacklist', status: 'running' }]
  };
  await sleep(500); 

  const isBlacklisted = checkBlacklist(content);
  let combinedContent = `Task: Analyze the following content for safety and trustworthiness.\n\nContent to analyze:\n---\n${content}\n---\n`;

  if (isBlacklisted) {
    combinedContent += '\nBlacklist Check Result: The content matched an entry on our blacklist. This is a strong negative signal.\n';
  } else {
    combinedContent += '\nBlacklist Check Result: The content did not match any entries on our blacklist.\n';
  }

  yield {
    isBlacklisted,
    steps: [
      { name: 'Checking Blacklist', status: 'complete' },
      { name: 'Searching Web', status: 'running' }
    ]
  };
  await sleep(500);

  const { searchResults } = await gatherWebContext({ query: content });
  
  if (searchResults && searchResults.length > 0) {
    combinedContent += `\nAdditional Web Context from Search:\n${searchResults.slice(0, 5).join('\n---\n')}`;
  } else {
    combinedContent += `\nAdditional Web Context from Search: No relevant information found.`;
  }

  yield {
    webContext: searchResults,
    steps: [
      { name: 'Checking Blacklist', status: 'complete' },
      { name: 'Searching Web', status: 'complete' },
      { name: 'Analyzing Content', status: 'running' },
    ]
  };
  await sleep(500);

  const analysisResult = await analyzeContentFromPrompt({
    content: combinedContent,
    platform: platform,
  });

  yield {
    result: { ...analysisResult, originalContent: content },
    steps: [
        { name: 'Checking Blacklist', status: 'complete' },
        { name: 'Searching Web', status: 'complete' },
        { name: 'Analyzing Content', status: 'complete' },
    ]
  };
}

export async function analyzeContentAction(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  const stream = createStreamableValue<Partial<AnalysisState>>({});
  
  (async () => {
    try {
      const validatedFields = formSchema.safeParse({
        content: formData.get('content'),
        contentType: formData.get('contentType'),
      });

      if (!validatedFields.success) {
          const error = validatedFields.error.errors.map((e) => e.message).join(', ');
          stream.update({ error });
          stream.done();
          return;
      }
      
      const { content } = validatedFields.data;
      const platform = detectSocialPlatform(content);
      
      for await (const update of runAnalysis(content, platform)) {
          stream.update(update);
      }

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      console.error(e);
      stream.update({ error: `An error occurred during analysis: ${errorMessage}` });
    } finally {
      stream.done();
    }
  })();
  
  // This is a bit of a workaround to reconcile useActionState with streamable values.
  // We return a "promise" of the final state, which includes the stream.
  // The client will then read from this stream.
  return {
      ...(await stream.value), // This will resolve to the first update.
      // HACK: Pass the stream to the client component.
      // The `useActionState` hook's return type doesn't support streams,
      // so we cast it to `any` to avoid a type error.
      steps: stream.value as any
  };
}
