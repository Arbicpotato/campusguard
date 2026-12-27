import { requireUser } from '../../../lib/require-user.js';
import { askLLM } from '../../../lib/llm.js';
import { plan } from '../../../lib/plan.js';

export async function POST(request) {
  const denied = await requireUser(request);
  if (denied) return denied;
  const body = await request.json().catch(() => ({}));
  const text = String(body.text || '').trim().slice(0, 8000).replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[hidden]');
  if (text.length < 40) return Response.json({ error: 'Paste at least a few lines.' }, { status: 400 });
  return Response.json(await plan(text, askLLM));
}
