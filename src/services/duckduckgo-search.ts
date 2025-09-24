'use server';

// This function performs a web search using the DuckDuckGo API.
export async function search(query: string): Promise<string[]> {
  try {
    const response = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`);
    if (!response.ok) {
      console.error('DuckDuckGo API request failed with status:', response.status);
      return [];
    }

    const data = await response.json();

    if (!data.RelatedTopics || data.RelatedTopics.length === 0) {
      return [];
    }

    // We are only interested in the text from the search results.
    return data.RelatedTopics.map((result: any) => result.Text).filter(Boolean);
  } catch (error) {
    console.error('An error occurred during DuckDuckGo search:', error);
    return [];
  }
}