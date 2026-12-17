export interface WebSnippet {
  title: string;
  url: string;
  snippet: string;
}

/**
 * Lightweight, zero-key web evidence gatherer using DuckDuckGo Instant Answer API.
 * Gracefully falls back to empty array if offline or rate-limited.
 */
export async function gatherWebEvidence(
  ideaTitle: string,
  targetLocation: string,
  targetSegment: string
): Promise<WebSnippet[]> {
  const queries = [
    `${ideaTitle} market demand ${targetLocation}`,
    `${ideaTitle} competitors pricing ${targetSegment}`,
  ];

  const snippets: WebSnippet[] = [];

  for (const q of queries) {
    try {
      const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);

      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) continue;
      const data = await res.json();

      if (data.AbstractText && data.AbstractURL) {
        snippets.push({
          title: data.Heading || q,
          url: data.AbstractURL,
          snippet: data.AbstractText,
        });
      }

      if (Array.isArray(data.RelatedTopics)) {
        for (const topic of data.RelatedTopics.slice(0, 2)) {
          if (topic?.Text && topic?.FirstURL) {
            snippets.push({
              title: topic.Text.split(" - ")[0]?.slice(0, 80) || q,
              url: topic.FirstURL,
              snippet: topic.Text,
            });
          }
        }
      }
    } catch {
      // Offline or timeout — handled cleanly by fallback evidence builder
    }
  }

  return snippets.slice(0, 5);
}
