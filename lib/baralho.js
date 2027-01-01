// Modo baralho: usa as mesmas regras de lista do torneio de beach, mas com dados próprios.
import { Erro, entrar, publico, salvar } from './regras.js';
export const JOGOS = ['truco', 'cacheta'];
export const vazio = jogo => ({ rev: 1, s: { ex: false, v: 1, jogo, phase: 'insc', players: [], teams: [], matches: [], mesas: [], now: [] } });
export function rotas(guarda, pin, novoId, jogo) {
  const muda = async fn => { let antes = null; for (let i = 0; i < 8; i++) { const { d, tag } = await guarda.ler(), x = fn(d), livre = i > 1 && antes === d.rev; if (await guarda.gravar(x, tag, livre)) return x; antes = d.rev; await new Promise(r => setTimeout(r, 40 + Math.random() * 160)); } throw new Erro(503, 'Muita gente ao mesmo tempo. Tente de novo.'); };
  const confere = async p => { if (!pin || String(p ?? '') !== pin) { await new Promise(r => setTimeout(r, 700)); throw new Erro(401, 'PIN incorreto.'); } };
  // quem só olha usa a cópia recente, para gastar pouco da cota gratuita
  let cop = null, em = 0;
  const dura = d => d.s.phase === 'insc' ? 20000 : 12000, lembra = d => { if (!cop || d.rev >= cop.rev) cop = d; em = Date.now(); return d; };
  return async (metodo, b) => {
    if (metodo === 'GET') { if (!cop || Date.now() - em > dura(cop)) lembra((await guarda.ler()).d); return publico(cop); }
    if (b?.a === 'entrar') { const novo = novoId(); let id; const d = await muda(d => { const [x, i] = entrar(d, b.n, novo, b.sou === true); id = i; return x; }); lembra(d); return { id, ...publico(d) }; }
    if (b?.a === 'ler') { await confere(b.pin); return lembra((await guarda.ler()).d); }
    if (b?.a === 'salvar') {
      await confere(b.pin);
      if (b.s?.jogo !== jogo || !Array.isArray(b.s.mesas) || !Array.isArray(b.s.now)) throw new Erro(400, 'Dados inválidos.');
      return lembra(await muda(d => salvar(d, Number(b.base) || 0, b.s)));
    }
    throw new Erro(400, 'Pedido inválido.');
  };
}
