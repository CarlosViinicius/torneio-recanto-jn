import { get, put, del } from '@vercel/blob';
export default async function handler(req, res) {
  const out = [];
  for (const tam of [300, 1500, 3000, 9000]) {
    const N = `prova-${tam}.json`, access = 'private', o = { tam };
    try {
      const p = await put(N, JSON.stringify({ x: 'abc '.repeat(tam / 4) }), { access, contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true });
      o.etagPut = p.etag;
      const g = await get(N, { access, useCache: false }); await new Response(g.stream).text(); o.etagGet = g.blob.etag; o.enc = g.headers?.get?.('content-encoding');
      for (const [k, t] of [['comoVem', g.blob.etag], ['semW', g.blob.etag.replace(/^W\//, '')]]) {
        try { const q = await put(N, JSON.stringify({ x: 'abd '.repeat(tam / 4), k }), { access, contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, ifMatch: t }); o[k] = 'ok ' + q.etag; if (k === 'comoVem') o.obs = 'gravou de primeira'; } catch (e) { o[k] = e.name + ': ' + e.message; }
      }
      await del(N);
    } catch (e) { o.erro = e.name + ': ' + e.message; }
    out.push(o);
  }
  res.setHeader('Cache-Control', 'no-store'); res.status(200).json(out);
}
