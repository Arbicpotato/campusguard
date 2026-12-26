// Gemini call with fallback models. Returns parsed JSON, or null when no key is set.
export async function askLLM(prompt, file) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const models = [...new Set([process.env.GEMINI_MODEL || 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'])];
  let lastError;
  for (const model of models) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, ...(file ? [{ inlineData: file }] : [])] }], generationConfig: { responseMimeType: 'application/json' } }),
        signal: AbortSignal.timeout(15000)
      });
      if (!res.ok) throw new Error(`LLM ${res.status} ${await res.text()}`);
      const data = await res.json();
      return JSON.parse(data.candidates[0].content.parts.map(p => p.text || '').join(''));
    } catch (e) {
      lastError = e;
      console.warn(`${model} failed: ${e.message.slice(0, 80)}`);
    }
  }
  throw lastError;
}
