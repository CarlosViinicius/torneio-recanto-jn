import { get, put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import { rotas, vazio } from '../lib/regras.js';
const ARQ = 'torneio.json', access = 'private';
const guarda = {
  async ler() { const r = await get(ARQ, { access, useCache: false }); if (!r || r.statusCode !== 200) return { d: vazio(), tag: null }; return { d: JSON.parse(await new Response(r.stream).text()), tag: r.blob.etag.replace(/^W\//, '') }; },
  async gravar(d, tag, livre) {
    try { await put(ARQ, JSON.stringify(d), { access, contentType: 'application/json', addRandomSuffix: false, ...(livre ? { allowOverwrite: true } : tag ? { allowOverwrite: true, ifMatch: tag } : { allowOverwrite: false }) }); return true; }
    catch (e) { if (/precondition|already exists/i.test(`${e?.name} ${e?.message}`)) { console.warn('gravação recusada', e.name, tag); return false; } throw e; }
  }
};
const chama = rotas(guarda, process.env.PIN_ORGANIZADOR, () => randomUUID().slice(0, 8));
export default async function handler(req, res) {
  try {
    if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ erro: 'Método não aceito.' });
    const j = await chama(req.method, req.body);
    res.setHeader('Cache-Control', req.method === 'GET' ? 'public, max-age=0, s-maxage=3, stale-while-revalidate=5' : 'no-store');
    res.status(200).json(j);
  } catch (e) { if (!e.st || e.st > 499) console.error(e); res.setHeader('Cache-Control', 'no-store'); res.status(e.st || 500).json({ erro: e.st ? e.message : 'O servidor não respondeu. Tente de novo.', dup: e.dup }); }
}
