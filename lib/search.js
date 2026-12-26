// Tavily search. Spends a credit only when TAVILY_LIVE=true. Repeat queries are cached in memory.
const cache = new Map();
export const isLive = () => process.env.TAVILY_LIVE === 'true' && Boolean(process.env.TAVILY_API_KEY);

export async function search(query, options = {}) {
  if (!isLive()) return [{ title: 'Sample result (test mode, no credit used)', url: 'https://example.com', content: query }];
  const id = JSON.stringify([query, options]);
  if (cache.has(id)) return cache.get(id);
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.TAVILY_API_KEY}` },
    body: JSON.stringify({ query, search_depth: 'basic', max_results: 8, ...options }),
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) throw new Error('Search ' + res.status);
  const results = (await res.json()).results.map(r => ({ title: r.title, url: r.url, content: r.content || '', raw: r.raw_content || '' }));
  if (cache.size > 200) cache.clear();
  cache.set(id, results);
  return results;
}
