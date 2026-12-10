// PASS-IA — fonction serveur d'analyse de CV avec Mistral AI (Vercel Functions)
// La clé API reste côté serveur : définissez la variable d'environnement MISTRAL_API_KEY dans Vercel (Settings > Environment Variables).
const ALLOWED_MODELS = ['mistral-small-latest', 'mistral-medium-latest', 'mistral-large-latest'];
const MAX_TOKENS = { low: 1800, medium: 2500, high: 4000 };

export async function POST(req) {

  // N'accepte que les appels venant du site lui-même
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || new URL(req.url).host;
  if (origin && new URL(origin).host !== host) {
    return Response.json({ error: 'Origine non autorisée' }, { status: 403 });
  }

  const key = process.env.MISTRAL_API_KEY;
  if (!key) return Response.json({ error: 'La variable MISTRAL_API_KEY n’est pas configurée sur le serveur.' }, { status: 500 });

  let body;
  try { body = await req.json(); } catch { return Response.json({ error: 'Requête invalide' }, { status: 400 }); }

  const model = ALLOWED_MODELS.includes(body.model) ? body.model : 'mistral-small-latest';
  const system = String(body.system || '').slice(0, 4000);
  const prompt = String(body.prompt || '').slice(0, 40000);
  if (prompt.length < 50) return Response.json({ error: 'Texte du CV manquant' }, { status: 400 });

  const r = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: MAX_TOKENS[body.depth] || MAX_TOKENS.medium
    })
  });

  if (!r.ok) {
    const detail = (await r.text()).slice(0, 300);
    const msg = r.status === 401 ? 'Clé API Mistral refusée (401) : vérifiez MISTRAL_API_KEY.'
      : r.status === 429 ? 'Limite de requêtes Mistral atteinte (429) : réessayez dans un instant.'
      : `Mistral a répondu ${r.status} : ${detail}`;
    return Response.json({ error: msg }, { status: 502 });
  }

  const data = await r.json();
  return Response.json({
    text: data.choices?.[0]?.message?.content || '',
    model: data.model,
    usage: data.usage
  });
}

export function GET() {
  return Response.json({ error: 'Méthode non autorisée' }, { status: 405 });
}

export const maxDuration = 60;
