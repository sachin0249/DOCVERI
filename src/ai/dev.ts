import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-content-from-prompt.ts';
import '@/ai/flows/gather-web-context-for-analysis.ts';
import '@/ai/flows/summarize-analysis-for-quick-review.ts';