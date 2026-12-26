import Phaser from 'phaser';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import '@fontsource/baloo-2/latin-600.css'; import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/nunito/latin-600.css'; import '@fontsource/nunito/latin-800.css';
import './ui/estilo.css';
import { jogo } from './jogo';
import { carregarGente } from './theme/personagem';
import { voltar } from './core/regras';
import { Fazenda } from './mundo/Fazenda';
import { carregar } from './platform/guardar';
import { pausar, volumes } from './platform/som';
import { entrar, iniciarUI, recuar, telaInicial } from './ui/ui';

const dpr = () => Math.min(3, window.devicePixelRatio || 1), medida = () => ({ w: Math.max(1, Math.round(innerWidth * dpr())), h: Math.max(1, Math.round(innerHeight * dpr())) });
const { w, h } = medida(), cena = new Fazenda();
await carregarGente();
const phaser = new Phaser.Game({ type: Phaser.AUTO, parent: 'jogo', width: w, height: h, pixelArt: true, roundPixels: true, backgroundColor: '#2c5420', scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr() }, input: { mouse: false, touch: false, keyboard: false }, audio: { noAudio: true }, scene: cena, banner: false });
const ajusta = () => { const m = medida(); phaser.scale.setZoom(1 / dpr()); phaser.scale.resize(m.w, m.h); }; addEventListener('resize', ajusta); addEventListener('orientationchange', () => setTimeout(ajusta, 250));

iniciarUI(cena);
const [{ estado, estragado }] = await Promise.all([carregar(), document.fonts.ready.then(() => Promise.all([document.fonts.load('600 16px "Baloo 2"'), document.fonts.load('800 16px "Nunito"')])).catch(() => undefined), new Promise<void>((ok) => { if (cena.sys?.isActive()) ok(); else phaser.events.once(Phaser.Core.Events.READY, () => { const s = cena.sys; if (s.isActive()) ok(); else s.events.once(Phaser.Scenes.Events.CREATE, () => ok()); }); })]);
if (estado) volumes(estado.opcoes.som, estado.opcoes.musica);
telaInicial(estado, estragado, (e, novo) => { const r = novo ? null : voltar(e, Date.now()); jogo.comecar(e); jogo.salvar(); entrar(novo, r); });

// o jogo fechado ou em segundo plano nao simula: a volta calcula o que passou
let saiu = 0;
function foco(ativo: boolean) { if (!ativo) { if (saiu) return; saiu = Date.now(); jogo.salvar(); jogo.parado = true; pausar(true); return; } if (!saiu) return; saiu = 0; pausar(false); jogo.parado = false; if (!jogo.pronto) return; const r = voltar(jogo.e, Date.now()); jogo.emit('mudou'); if (r && r.horas > 0.5) entrar(false, r); else if (r) jogo.avisos(r.avisos); }
document.addEventListener('visibilitychange', () => foco(!document.hidden)); addEventListener('pagehide', () => jogo.salvar());
if (Capacitor.isNativePlatform()) { void App.addListener('appStateChange', (s) => foco(s.isActive)); void App.addListener('backButton', () => { if (!recuar()) { jogo.salvar(); void App.minimizeApp(); } }); }
if (import.meta.env.DEV || location.search.includes('teste')) Object.assign(window, { jogo, cena });
