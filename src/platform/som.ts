/** Sons feitos na hora com Web Audio: nenhum arquivo e nenhuma licenca de terceiros. */
let ctx: AudioContext | null = null, geral: GainNode, musica: GainNode, ruido: AudioBuffer, relogio = 0, compasso = 0, proximo = 0;
const vol = { som: 0.8, musica: 0.5 }; const cordas = new Map<number, AudioBuffer>();
export function volumes(som: number, mus: number) { vol.som = som; vol.musica = mus; if (ctx) { geral.gain.value = som; musica.gain.value = mus * 0.5; } }
/** precisa de um toque do jogador para o navegador liberar o som */
export function acordar() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  try { ctx = new AudioContext(); } catch { return; }
  geral = ctx.createGain(); musica = ctx.createGain(); geral.connect(ctx.destination); musica.connect(ctx.destination); volumes(vol.som, vol.musica);
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  proximo = ctx.currentTime + 0.5; relogio = window.setInterval(tocarMusica, 250);
}
export function pausar(p: boolean) { if (!ctx) return; if (p) void ctx.suspend(); else void ctx.resume(); if (p) clearInterval(relogio); else { clearInterval(relogio); proximo = ctx.currentTime + 0.3; relogio = window.setInterval(tocarMusica, 250); } }
function nota(f: number, t: number, dur: number, v = 0.2, tipo: OscillatorType = 'triangle', ate = f) {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(geral); o.start(t); o.stop(t + dur + 0.02);
}
function chiado(t: number, dur: number, f: number, v = 0.15) {
  if (!ctx) return; const b = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); b.buffer = ruido; q.type = 'bandpass'; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); b.connect(q).connect(g).connect(geral); b.start(t, Math.random() * 0.5, dur + 0.02);
}
export type Som = 'toque' | 'coletar' | 'moeda' | 'nivel' | 'erro' | 'construir' | 'caminho' | 'regar' | 'galinha' | 'galo' | 'teiu' | 'latido' | 'motor' | 'fala' | 'limpar';
export function tocar(s: Som) {
  if (!ctx || ctx.state !== 'running' || !vol.som) return; const t = ctx.currentTime;
  switch (s) {
    case 'toque': nota(620, t, 0.06, 0.1); break; case 'fala': for (let i = 0; i < 4; i++) nota(330 + Math.random() * 120, t + i * 0.07, 0.06, 0.07, 'square'); break;
    case 'coletar': [523, 659, 784].forEach((f, i) => nota(f, t + i * 0.05, 0.12, 0.18)); break; case 'moeda': nota(988, t, 0.07, 0.15, 'square'); nota(1319, t + 0.07, 0.25, 0.13, 'square'); break;
    case 'nivel': [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, t + i * 0.1, 0.35, 0.2)); break; case 'erro': nota(220, t, 0.14, 0.15, 'square', 160); break;
    case 'construir': [0, 0.12, 0.24].forEach((d) => { chiado(t + d, 0.07, 900, 0.5); nota(180, t + d, 0.08, 0.25, 'triangle', 90); }); break; case 'caminho': chiado(t, 0.08, 500, 0.35); break; case 'limpar': chiado(t, 0.18, 2200, 0.3); chiado(t + 0.12, 0.15, 1500, 0.25); break;
    case 'regar': for (let i = 0; i < 6; i++) chiado(t + i * 0.06, 0.1, 2500 + Math.random() * 1500, 0.14); break; case 'galinha': [0, 0.13, 0.3].forEach((d) => nota(620, t + d, 0.08, 0.09, 'sawtooth', 430)); break;
    case 'galo': [[520, 0.12], [700, 0.14], [820, 0.4]].reduce((d, [f, l]) => { nota(f, t + d, l, 0.1, 'sawtooth', f * 0.9); return d + l; }, 0); break; case 'teiu': chiado(t, 0.5, 4200, 0.2); nota(140, t, 0.3, 0.15, 'sawtooth', 90); break;
    case 'latido': [0, 0.18].forEach((d) => { nota(330, t + d, 0.09, 0.22, 'sawtooth', 170); chiado(t + d, 0.06, 900, 0.2); }); break; case 'motor': for (let i = 0; i < 9; i++) nota(70 + i * 5, t + i * 0.07, 0.07, 0.16, 'sawtooth', 60); break;
  }
}
/** corda dedilhada (Karplus-Strong), o timbre da viola */
function corda(m: number) {
  let b = cordas.get(m); if (b || !ctx) return b; const f = 440 * 2 ** ((m - 69) / 12), sr = ctx.sampleRate, n = Math.round(sr / f), dur = 1.6; b = ctx.createBuffer(1, sr * dur, sr); const d = b.getChannelData(0), l = new Float32Array(n);
  for (let i = 0; i < n; i++) l[i] = Math.random() * 2 - 1; for (let i = 0, p = 0; i < d.length; i++) { const q = (p + 1) % n; d[i] = l[p] * (1 - i / d.length); l[p] = (l[p] + l[q]) * 0.498; p = q; } cordas.set(m, b); return b;
}
const ACORDES = [[50, 57, 62, 66], [55, 59, 62, 67], [57, 61, 64, 69], [50, 57, 62, 66], [47, 54, 59, 62], [55, 59, 62, 67], [57, 61, 64, 67], [50, 57, 62, 66]];
const ESCALA = [74, 76, 78, 79, 81, 83, 85, 86];
function tocarMusica() {
  if (!ctx || ctx.state !== 'running') return; if (!vol.musica) { proximo = ctx.currentTime + 0.3; return; }
  while (proximo < ctx.currentTime + 0.8) {
    const c = ACORDES[compasso % 8], toque = (m: number, t: number, v: number) => { const s = ctx!.createBufferSource(), g = ctx!.createGain(); s.buffer = corda(m)!; g.gain.value = v; s.connect(g).connect(musica); s.start(t); };
    [0, 2, 1, 3, 2, 1].forEach((k, i) => toque(c[k], proximo + i * 0.3, i === 0 ? 0.5 : 0.3));
    if (compasso % 16 >= 4) for (let i = 0, k = Math.floor(Math.random() * 5); i < 6; i++) { if (Math.random() < 0.5) continue; k = Math.max(0, Math.min(7, k + Math.floor(Math.random() * 3) - 1)); toque(ESCALA[k], proximo + i * 0.3, 0.28); }
    proximo += 1.8; compasso++;
  }
}
