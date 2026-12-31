// Regras do servidor, sem depender de onde os dados ficam guardados.
export const vazio = () => ({ rev: 1, s: { ex: false, v: 4, phase: 'insc', players: [], teams: [], matches: [], now: null, games: 4, min: 15, bal: true, date: '' } });
export class Erro extends Error { constructor(st, m, dup) { super(m); this.st = st; this.dup = dup; } }
// quem não é organizador não recebe o nível de ninguém
export const publico = d => ({ rev: d.rev, s: { ...d.s, players: d.s.players.map(({ id, n }) => ({ id, n, l: 0 })), teams: d.s.teams.map(({ id, p }) => ({ id, p })) } });
const chave = n => String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// devolve [dados, id]; nome que o organizador já colocou é reconhecido (c = já tem celular)
export function entrar(d, nome, id, sou) {
  const n = String(nome ?? '').replace(/[\u0000-\u001f]/g, '').trim().replace(/\s+/g, ' ').slice(0, 24);
  if (!n) throw new Erro(400, 'Escreva um nome.');
  const ja = d.s.players.find(p => chave(p.n) === chave(n));
  if (ja && ja.c && !sou) throw new Erro(409, `Já tem ${ja.n} na lista. Se é você, toque de novo. Se não, coloque o sobrenome.`, true);
  if (ja) return [{ rev: d.rev + 1, s: { ...d.s, players: d.s.players.map(p => p === ja ? { ...p, c: 1 } : p) } }, ja.id];
  if (d.s.phase !== 'insc') throw new Erro(409, 'O sorteio já foi feito e esse nome não está na lista. Fale com o organizador.');
  if (d.s.players.length >= 64) throw new Erro(409, 'A lista chegou ao limite de 64 pessoas.');
  const rev = d.rev + 1;
  return [{ rev, s: { ...d.s, players: [...d.s.players, { id, n, l: 0, c: 1, r: rev }] } }, id];
}
export function salvar(d, base, s) {
  if (!s || !Array.isArray(s.players) || !Array.isArray(s.teams) || !Array.isArray(s.matches) || !['insc', 'jogo'].includes(s.phase)) throw new Erro(400, 'Dados inválidos.');
  // quem se inscreveu enquanto o organizador mexia não se perde
  // zerou de propósito: nada do que estava salvo volta
  const zerou = s.zera && s.zera !== d.s.zera;
  const novos = zerou ? [] : d.s.players.filter(p => p.r > base && !s.players.some(q => q.id === p.id || chave(q.n) === chave(p.n)));
  return { rev: d.rev + 1, s: { ...s, ex: false, players: [...s.players.map(p => d.s.players.find(q => q.id === p.id)?.c ? { ...p, c: 1 } : p), ...novos] } };
}
// guarda: { ler() -> {d, tag}, gravar(d, tag) -> false se outro gravou antes }
export function rotas(guarda, pin, novoId) {
  // tag recusada sem ninguém ter gravado no meio = tag que não serve; aí grava direto para não perder nada
  const muda = async fn => { let antes = null; for (let i = 0; i < 8; i++) { const { d, tag } = await guarda.ler(), x = fn(d), livre = i > 1 && antes === d.rev; if (await guarda.gravar(x, tag, livre)) return x; antes = d.rev; await new Promise(r => setTimeout(r, 40 + Math.random() * 160)); } throw new Erro(503, 'Muita gente ao mesmo tempo. Tente de novo.'); };
  const confere = async p => { if (!pin || String(p ?? '') !== pin) { await new Promise(r => setTimeout(r, 700)); throw new Erro(401, 'PIN incorreto.'); } };
  // cada leitura do armazenamento conta na cota gratuita: quem só olha usa a cópia recente
  let cop = null, em = 0;
  const dura = d => d.s.phase === 'insc' ? 15000 : d.s.matches.at(-1)?.done ? 30000 : 3000;
  const lembra = d => { if (!cop || d.rev >= cop.rev) cop = d; em = Date.now(); return d; };
  return async (metodo, b) => {
    if (metodo === 'GET') { if (!cop || Date.now() - em > dura(cop)) lembra((await guarda.ler()).d); return publico(cop); }
    if (b?.a === 'entrar') { const novo = novoId(); let id; const d = await muda(d => { const [x, i] = entrar(d, b.n, novo, b.sou === true); id = i; return x; }); lembra(d); return { id, ...publico(d) }; }
    if (b?.a === 'ler') { await confere(b.pin); return lembra((await guarda.ler()).d); }
    if (b?.a === 'salvar') { await confere(b.pin); return lembra(await muda(d => salvar(d, Number(b.base) || 0, b.s))); }
    throw new Erro(400, 'Pedido inválido.');
  };
}
