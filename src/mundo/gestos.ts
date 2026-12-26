/**
 * Toques no mapa, lidos direto da tela do jogo e nao pelo Phaser.
 * O Phaser tambem conta os toques nos botoes da interface. Se o botao era redesenhado com o dedo em cima,
 * ele nunca sabia que o dedo saiu, achava que havia sempre dois dedos na tela e travava camera e construcao.
 */
export interface Ponto { x: number; y: number }
export interface Ouvinte {
  desce(p: Ponto): void; arrasta(p: Ponto): void; solta(p: Ponto, mexeu: boolean): void; segura(p: Ponto): void;
  /** dois dedos: passo e a mudanca do centro, abre e a razao entre a distancia atual e a do ultimo zoom */
  dois(centro: Ponto, passo: Ponto, abre: number): boolean; cancela(): void; roda(p: Ponto, d: number): void;
}
const SEGURAR = 420, FOLGA = 9;
export function gestos(tela: HTMLCanvasElement, o: Ouvinte) {
  const dedos = new Map<number, Ponto>(); let inicio: Ponto | null = null, mexeu = false, dupla = false, base = 0, meio: Ponto = { x: 0, y: 0 }, relogio = 0;
  const escala = () => tela.width / Math.max(1, tela.getBoundingClientRect().width), ponto = (e: MouseEvent): Ponto => { const r = tela.getBoundingClientRect(), k = escala(); return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
  const par = () => { const [a, b] = [...dedos.values()]; return { c: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }; };
  const zera = () => { clearTimeout(relogio); if (dedos.size) o.cancela(); dedos.clear(); inicio = null; dupla = false; };
  tela.style.touchAction = 'none';
  tela.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return; if (e.isPrimary && dedos.size) zera();   // um dedo principal novo quer dizer que os antigos ja sairam
    try { tela.setPointerCapture(e.pointerId); } catch { /* dedo que ja saiu */ } const p = ponto(e); dedos.set(e.pointerId, p); clearTimeout(relogio);
    if (dedos.size === 1) { inicio = p; mexeu = false; dupla = false; o.desce(p); relogio = window.setTimeout(() => { if (inicio && !mexeu && dedos.size === 1) o.segura(inicio); }, SEGURAR); }
    else if (dedos.size === 2) { inicio = null; dupla = true; o.cancela(); const q = par(); base = q.d; meio = q.c; }
  });
  tela.addEventListener('pointermove', (e) => {
    if (!dedos.has(e.pointerId)) return; const p = ponto(e); dedos.set(e.pointerId, p);
    if (dupla) { if (dedos.size < 2) return; const q = par(); if (o.dois(q.c, { x: q.c.x - meio.x, y: q.c.y - meio.y }, q.d / base)) base = q.d; meio = q.c; return; }
    if (!inicio) return; if (!mexeu && Math.hypot(p.x - inicio.x, p.y - inicio.y) > FOLGA * escala()) { mexeu = true; clearTimeout(relogio); } if (mexeu) o.arrasta(p);
  });
  const sai = (e: PointerEvent) => { if (!dedos.delete(e.pointerId)) return; clearTimeout(relogio); if (inicio && !dupla) { const p = ponto(e), m = mexeu; inicio = null; if (e.type === 'pointerup') o.solta(p, m); else o.cancela(); } if (!dedos.size) dupla = false; };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) tela.addEventListener(n, sai);
  tela.addEventListener('wheel', (e) => { e.preventDefault(); o.roda(ponto(e), e.deltaY); }, { passive: false }); tela.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', zera); document.addEventListener('visibilitychange', zera);
}
