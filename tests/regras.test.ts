import { beforeEach, describe, expect, test } from 'vitest';
import texto013 from './dados/fazenda-0.1.3.json?raw';
import { deTexto, novoJogo, novoPredio, paraTexto, type Estado } from '../src/core/estado';
import * as R from '../src/core/regras';
import * as M from '../src/core/mapa';
import { bolhas, tarefas } from '../src/core/agora';
import { FICHAS } from '../src/data/fichas';
import { ENCOMENDAS, EXPANSOES, PREDIOS } from '../src/data/catalogo';

let e: Estado, av: R.Aviso[];
const H = 3600e3, correr = (h: number, ausente = false) => { for (let i = 0; i < h * 60; i++) R.passo(e, 60e3, ausente, av); };
const granja = () => R.predio(e, 'granja')!;
beforeEach(() => { e = novoJogo(3); av = []; R.mapaMudou(); });

describe('mapa', () => {
  test('comeca com tudo ligado e uma quadra', () => { expect(M.ligados(e).size).toBe(4); expect(M.comRuas(M.QUADRA_INICIAL)).toEqual({ x: 48, y: 96, w: 26, h: 26 }); expect(M.TAM).toBe(122); });
  test('cortar o caminho isola so quem ficou do outro lado e nada se perde', () => {
    e.prod[granja().id].guardado = 20;
    for (const x of [62, 63]) for (const y of [108, 109]) e.caminhos.delete(M.idx(x, y)); R.mapaMudou();
    const l = M.ligados(e); expect(l.has(R.predio(e, 'garagem')!.id)).toBe(false); expect(l.has(granja().id)).toBe(true);
    e.caminhos.clear(); R.mapaMudou(); correr(1); expect(e.prod[granja().id].guardado).toBe(20);
  });
  test('ligar a porteira acha um caminho que funciona', () => {
    e.enfeites = []; const p = novoPredio(e, 'alface', 52, 99); expect(M.porqueNaoCabe(e, p)).toBeNull(); e.predios.push(p);
    const c = M.caminhoAte(e, p)!; expect(c.length).toBeGreaterThan(0); c.forEach((b) => { expect(M.livreParaCaminho(e, b % 122, Math.floor(b / 122))).toBe(true); e.caminhos.add(b); }); expect(M.ligados(e).has(p.id)).toBe(true);
  });
  test('obra em cima de mato limpa o mato; enfeite comprado continua barrando', () => {
    const p = granja(), m = e.enfeites.find((o) => o.tipo === 'arbusto-0')!; e.enfeites = [{ ...m, x: 70, y: 112 }]; expect(R.mover(e, p, 69, 111).ok).toBe(true); expect([p.x, p.y, e.enfeites.length]).toEqual([69, 111, 0]);
    e.enfeites = [{ ...m, tipo: 'ipe', x: 53, y: 113, w: 2, h: 1 }]; expect(R.mover(e, p, 51, 111).ok).toBe(false); expect(p.x).toBe(69);
  });
  test('nao constroi fora, em cima de caminho nem na porteira', () => { const t = (x: number, y: number) => M.porqueNaoCabe(e, { x, y, w: 4, h: 4 }); expect(t(40, 110)).toBe('fora'); expect(t(59, 112)).not.toBeNull(); expect(t(60, 118)).toBe('porteira'); });
  test('marcar e dividir a quadra bate com as ruas', () => { expect(M.ruasDaQuadra(M.QUADRA_INICIAL, 1).length).toBe(26 * 26 - 22 * 22); const r = M.ruasDaQuadra(M.QUADRA_INICIAL, 4); expect(r).toContain(M.idx(60, 100)); expect(26 * 26 - r.length).toBe(400); });
  test('quadras: tres expansoes vizinhas', () => { e.nivel = 6; e.dinheiro = 1e6; expect(R.comprarQuadra(e, 0).ok).toBe(false); for (let i = 0; i < 3; i++) expect(R.comprarQuadra(e, M.vizinhasAVenda(e)[0]).ok).toBe(true); expect(e.quadras.length).toBe(4); expect(e.dinheiro).toBe(1e6 - EXPANSOES.reduce((a, b) => a + b.custo, 0)); expect(R.comprarQuadra(e, M.vizinhasAVenda(e)[0]).ok).toBe(false); });
});

describe('producao', () => {
  test('sem funcionario junta uma hora e para', () => { const p = granja(); e.insumos.racao = 100; e.prod[p.id].guardado = 0; correr(5); expect(e.prod[p.id].guardado * 9.1).toBeCloseTo(900, 0); R.coletar(e, p, av); expect(e.estoque.ovo).toBe(98); });
  test('sem racao rende metade e nunca fica negativo', () => { e.insumos.racao = 0; e.prod[granja().id].guardado = 0; correr(1); expect(e.prod[granja().id].guardado * 9.1).toBeCloseTo(450, 0); expect(e.insumos.racao).toBe(0); expect(e.dinheiro).toBe(1200); });
  test('a racao custa 30% do que a granja produz', () => { expect(R.consumo(e, granja()) * 130).toBeCloseTo(0.3 * (900 / 0.7), 5); });
  test('melhoria segue a formula e o estagio 2 precisa de espaco', () => {
    e.enfeites = []; e.nivel = 6; e.dinheiro = 1e6; const p = granja(); expect(R.custoMelhoria(p)).toBe(490); for (let i = 0; i < 3; i++) R.melhorar(e, p, av); expect([p.nivel, p.w]).toEqual([4, 10]);
    expect(R.rendaBase('granja', 4)).toBe(2250); const outro = novoJogo(3); outro.nivel = 6; outro.dinheiro = 1e6; const g = R.predio(outro, 'granja')!; g.nivel = 3; outro.predios.push(novoPredio(outro, 'alface', 66, 110)); expect(R.melhorar(outro, g, av).ok).toBe(false); expect(g.nivel).toBe(3);
  });
  test('funcionario guarda no paiol, recebe 20% e respeita o limite com o jogo fechado', () => {
    const p = granja(); e.nivel = 4; e.dinheiro = 1e4; e.insumos.racao = 1e4; const c = R.candidatos(e, p)[0]; Object.assign(c, { eficiencia: 3, preco: 3 }); expect(R.contratar(e, p, c.id, av).ok).toBe(true); expect(e.dinheiro).toBe(1e4 - 648);
    e.estoque = {}; correr(30, true); expect(e.estoque.ovo! * 9.1).toBeCloseTo(8 * 900 * 0.8, -1);
  });
  test('adubo e fertilizante somam 32%', () => { e.enfeites = []; e.nivel = 6; e.dinheiro = 1e4; expect(R.construir(e, 'alface', 52, 98).ok).toBe(true); M.caminhoAte(e, R.predio(e, 'alface')!)!.forEach((b) => e.caminhos.add(b)); R.mapaMudou(); const p = R.predio(e, 'alface')!, a = R.ritmo(e, p).porHora; Object.assign(e.prod[p.id], { adubo: true, fertilizante: true }); e.insumos.adubo = e.insumos.fertilizante = 5; expect(R.ritmo(e, p).porHora / a).toBeCloseTo(1.32); });
});

describe('criacao', () => {
  const abrir = () => { e.nivel = 3; e.predios.push(novoPredio(e, 'criacao', 62, 98)); M.caminhoAte(e, R.predio(e, 'criacao')!)!.forEach((b) => e.caminhos.add(b)); e.insumos.racao = 1e5; R.mapaMudou(); };
  beforeEach(() => { e.enfeites = []; abrir(); });
  test('choca em 2 h, pergunta o destino e so cria tres lotes', () => { correr(2.1); expect(av.some((a) => a.tipo === 'ninhada')).toBe(true); expect(e.lotes[0].pedir).toBe('pintinho'); correr(30); expect(e.lotes.length).toBe(3); expect(R.decidirLote(e, e.lotes[0].id, 'separar', av).ok).toBe(true); expect(e.estoque.adulto).toBe(12); });
  test('destino automatico rende perto do catalogo', () => { e.destino = 'frango'; correr(48); const v = (e.estoque.frango ?? 0) * 400 + (e.estoque.franga ?? 0) * 450; expect(v / 48).toBeGreaterThan(1500); expect(v / 48).toBeLessThan(2200); });
  test('frangas vao para a granja ate as vagas acabarem', () => { e.destino = 'botar'; correr(20); expect(e.prod[granja().id].extras).toBe(2); expect(R.vagasLivres(e)).toBe(0); });
  test('sem galo nao nasce nada', () => { e.galos = 0; correr(5); expect(e.lotes.length).toBe(0); });
});

describe('vendas', () => {
  test('cotacao desconta combustivel e respeita dez cargas', () => { e.nivel = 3; e.estoque = { ovo: 1000 }; const v = R.vendas(e), p = v.find((x) => x.cliente.id === 'padaria')!; expect(p.itens.ovo).toBe(400); expect(p.sobra).toBeCloseTo(400 * 13 * 1.1 - 16); expect(v[0].cliente.id).toBe('busca'); });
  test('viagem paga na volta e traz insumo sem frete, uma por vez', () => { e.estoque = { ovo: 400 }; expect(R.vender(e, 'padaria', undefined, { tipo: 'racao', n: 5 }).ok).toBe(true); expect(e.dinheiro).toBe(1200 - 650); expect(e.estoque.ovo).toBe(0); e.estoque.ovo = 40; expect(R.vender(e, 'padaria').ok).toBe(false); const r = e.insumos.racao; for (let i = 0; i < 2; i++) R.passo(e, 60e3, true, av); expect(e.viagem).toBeNull(); expect(e.dinheiro).toBeCloseTo(550 + 5704); expect(e.insumos.racao).toBeGreaterThan(r + 4); });
  test('encomenda paga acima e aceita ovo caipira', () => { correr(0.1); expect(ENCOMENDAS[e.encomendas[0].i].quem).toBe('Dona Zuleide'); e.estoque = { ovo: 5, caipira: 10 }; expect(R.entregar(e, 0).ok).toBe(true); expect(e.dinheiro).toBe(1200 + 203); expect(e.estoque.caipira).toBe(3); });
  test('compra automatica nunca cria divida', () => { e.nivel = 4; e.dinheiro = 700; R.contratar(e, granja(), R.candidatos(e, granja())[0].id, av); e.autoCompra = { racao: 50 }; correr(10); expect(e.dinheiro).toBeGreaterThanOrEqual(0); });
});

describe('eventos e volta', () => {
  test('o primeiro teiu sempre perde e depois leva no maximo 10%', () => { e.prod[granja().id].guardado = 100; expect(R.ataqueTeiu(e, false, av)).toBe(0); for (let i = 0; i < 20; i++) { e.prod[granja().id].guardado = 100; expect(R.ataqueTeiu(e, false, av)).toBeLessThanOrEqual(10); } expect(R.ataqueTeiu(e, true, av)).toBe(0); });
  test('relogio atrasado nao da nem tira nada', () => { e.salvoEm = 10 * H; const a = paraTexto(e); expect(R.voltar(e, 5 * H)).toBeNull(); expect(JSON.parse(paraTexto(e)).dinheiro).toBe(JSON.parse(a).dinheiro); });
  test('ausencia enorme termina rapido e respeita o limite', () => { e.salvoEm = 0; e.insumos.racao = 500; const t = performance.now(), r = R.voltar(e, 400 * 24 * H)!; expect(r.horas).toBe(72); expect(r.cheio).toBe(true); expect(performance.now() - t).toBeLessThan(500); });
  test('niveis, premio e conquista', () => { R.ganharXp(e, 200, av); expect(e.nivel).toBe(3); expect(e.dinheiro).toBe(1200 + 400 + 600); R.coletar(e, granja(), av); expect(e.conquistas).toContain('ovo1'); });
});

describe('salvamento', () => {
  test('ida e volta sem perder nada', () => { correr(3); const t = paraTexto(e); expect(paraTexto(deTexto(t))).toBe(t); });
  test('save antigo sem campos novos abre com valores padrao', () => { const d = JSON.parse(paraTexto(e)); delete d.opcoes; delete d.objetos; delete d.lotes; const n = deTexto(JSON.stringify(d)); expect(n.opcoes.som).toBe(0.8); expect(n.lotes).toEqual([]); });
  test('recusa texto que nao e fazenda e versao mais nova', () => { expect(() => deTexto('{}')).toThrow(); expect(() => deTexto('oi')).toThrow(); const d = JSON.parse(paraTexto(e)); d.v = 99; expect(() => deTexto(JSON.stringify(d))).toThrow(/mais nova/); });
});

test('ritmo da 0.1: quem joga direito chega ao nivel 5 em poucas horas e nunca fica sem dinheiro', () => {
  e.enfeites = []; const marcos: string[] = []; let t = 0;
  while (e.nivel < 5 && t < 40 * 60) {
    R.passo(e, 60e3, false, av); t++;
    if (t % 5 === 0) for (const p of e.predios) R.coletar(e, p, av);
    if (e.insumos.racao < 5 && !e.entregas.length) R.comprarInsumo(e, 'racao', 5); if (R.predio(e, 'alface') && e.insumos.semente < 5 && !e.entregas.some((x) => x.tipo === 'semente')) R.comprarInsumo(e, 'semente', 5);
    for (const o of [...e.encomendas]) R.entregar(e, o.i); const v = R.vendas(e).filter((x) => !x.trava); const boa = v.find((x) => x.cliente.id === 'feira') ?? v.find((x) => x.cliente.id === 'padaria') ?? v[0]; if (boa && t % 5 === 0) R.vender(e, boa.cliente.id);
    for (const [k, x, y] of [['alface', 56, 98], ['criacao', 62, 98]] as const) if (!R.predio(e, k) && R.construir(e, k, x, y).ok) { M.caminhoAte(e, R.predio(e, k)!)?.forEach((b) => e.caminhos.add(b)); R.mapaMudou(); if (k === 'criacao') e.destino = 'frango'; marcos.push(`${k} ${t}min`); }
    const m = [...e.predios].filter((p) => PREDIOS[p.tipo].renda && !R.travaMelhoria(e, p)).sort((a, b) => R.custoMelhoria(a) - R.custoMelhoria(b))[0]; if (m && e.dinheiro > R.custoMelhoria(m) + 900) { R.melhorar(e, m, av); marcos.push(`${m.tipo}${m.nivel} ${t}`); }
    if (av.some((a) => a.tipo === 'nivel')) { marcos.push(`NIVEL ${e.nivel} ${t}min`); av.length = 0; }
    expect(e.dinheiro).toBeGreaterThanOrEqual(0);
  }
  console.log(marcos.join(' | ')); expect(e.nivel).toBe(5); expect(t).toBeLessThan(6 * 60);
});

describe('card informativo', () => {
  test('todo prédio explica para que serve', () => { for (const t of Object.keys(PREDIOS) as (keyof typeof PREDIOS)[]) for (const x of Object.values(FICHAS[t])) expect(x, t).toMatch(/\.$/); });
  test('a composteira entrega o que o card promete', () => {
    const p = novoPredio(e, 'composteira', 62, 116); e.predios.push(p); for (const b of M.caminhoAte(e, p) ?? []) e.caminhos.add(b); R.mapaMudou(); expect(R.ligadosDe(e).has(p.id)).toBe(true);
    const antes = e.insumos.adubo; correr(10.1); expect(e.insumos.adubo - antes).toBe(15); expect(FICHAS.composteira.ganha).toContain('15 sacos de adubo a cada 10 horas');
  });
});

describe('uma cultura por horta', () => {
  test('fazenda salva na 0.1.3 abre com a horta que estava plantada e nao perde nada', () => {
    const velho = JSON.parse(texto013), h = velho.predios.find((p: { tipo: string }) => p.tipo === 'horta'), n = deTexto(texto013), c = R.predio(n, 'couve')!;
    expect([c.id, c.x, c.y, c.nivel]).toEqual([h.id, h.x, h.y, h.nivel]); expect(n.predios.length).toBe(velho.predios.length); expect(R.funcionarioDe(n, c)?.nome).toBe(velho.equipe[0].nome);
    expect([n.dinheiro, n.xp, n.estoque, n.insumos]).toEqual([velho.dinheiro, velho.xp, velho.estoque, velho.insumos]); expect(R.itemDe(n, c)).toBe('couve'); R.mapaMudou(); expect(R.ritmo(n, c).porHora).toBeGreaterThan(0);
    expect(n.encomendas.map((o) => o.i)).toEqual([0, 4]); expect(paraTexto(deTexto(paraTexto(n)))).toBe(paraTexto(n));
  });
  test('as tres hortas convivem, cada uma com a sua cultura', () => { e.enfeites = []; e.nivel = 4; e.dinheiro = 1e5; for (const [t, x] of [['alface', 50], ['rucula', 55], ['couve', 65]] as const) { expect(R.construir(e, t, x, 98).ok).toBe(true); expect(R.itemDe(e, R.predio(e, t)!)).toBe(t); } expect(R.construir(e, 'alface', 50, 103).ok).toBe(false); });
  test('so aparece encomenda do que a fazenda produz', () => { e.nivel = 4; e.conta.encomendas = 5; for (let i = 0; i < 40; i++) { e.encomendas = []; e.tempo += 7919; R.passo(e, 1000, false, av); for (const o of e.encomendas) expect(Object.keys(ENCOMENDAS[o.i].pede)).toEqual(['ovo']); } });
});
test('simbolo: colher, sem racao, praga e sem caminho', () => {
  const p = granja(), s = e.prod[p.id]; expect(R.simbolo(e, p)).toBe('colher'); R.coletar(e, p, av); expect(R.simbolo(e, p)).toBeNull(); correr(0.2); expect(R.simbolo(e, p)).toBe('colher');
  s.guardado = 0; e.insumos.racao = 0; expect(R.simbolo(e, p)).toBe('insumo'); s.praga = 1; expect(R.simbolo(e, p)).toBe('praga'); e.caminhos.clear(); R.mapaMudou(); expect(R.simbolo(e, p)).toBe('cortado');
});

describe('melhorias da 0.1.5', () => {
  const rica = () => { e.enfeites = []; e.nivel = 5; e.dinheiro = 1e6; e.insumos.racao = e.insumos.semente = 1e4; };
  const por = (t: 'granja' | 'alface' | 'couve' | 'rucula' | 'milharal' | 'criacao', x: number, y: number) => { const n = e.proximo, r = R.construir(e, t, x, y); if (r.ok) { M.caminhoAte(e, e.predios.at(-1)!)!.forEach((b) => e.caminhos.add(b)); R.mapaMudou(); } return { r, p: e.predios.find((p) => p.id === n)! }; };
  test('a casa reformada libera o segundo predio, pelo dobro, e so ate dois', () => {
    rica(); expect(por('granja', 50, 98).r).toEqual({ ok: false, texto: 'Reforme a casa para ter mais um' }); expect(R.melhorar(e, R.predio(e, 'casa')!, av).ok).toBe(true);
    const antes = e.dinheiro, g = por('granja', 50, 98); expect(g.r.ok).toBe(true); expect(antes - e.dinheiro).toBe(1620); expect(R.iguais(e, 'granja').length).toBe(2); expect(por('granja', 50, 103).r.ok).toBe(false);
    expect(por('criacao', 62, 98).r.ok).toBe(true); expect(por('criacao', 66, 98).r.ok).toBe(false);
    const a = granja(); e.prod[a.id].guardado = e.prod[g.p.id].guardado = 0; correr(0.5); expect(e.prod[g.p.id].guardado).toBeCloseTo(e.prod[a.id].guardado, 5);
  });
  test('a lista mostra a reforma da casa primeiro enquanto ela segura o segundo predio', () => {
    rica(); const cresce = () => tarefas(e).filter((t) => t.grupo === 'crescer'); expect(cresce()[0].abre).toBe('casa'); expect(cresce().length).toBe(3);
    e.casa = 2; expect(cresce()[0].abre).not.toBe('casa');
  });
  test('duas granjas: tela em cada uma, e as frangas enchem as duas', () => {
    rica(); e.casa = 2; const g = por('granja', 50, 98).p, a = granja(); expect(R.vagasLivres(e)).toBe(4); R.comprarDefesa(e, 'tela', undefined, g); expect(e.prod[g.id].tela).toBe(true); expect(e.prod[a.id].tela).toBeUndefined(); expect(R.alvoTeiu(e)!.id).toBe(a.id);
    e.lotes = [{ id: 999, idade: 9, machos: 0, femeas: 5 }]; expect(R.decidirLote(e, 999, 'botar', av).ok).toBe(true); expect([e.prod[a.id].extras, e.prod[g.id].extras, e.lotes[0].femeas]).toEqual([2, 2, 1]);
  });
  test('cada horta enche no seu tempo', () => { rica(); const a = por('alface', 50, 98).p, c = por('couve', 65, 98).p; e.insumos.semente = 1e4; for (const p of [a, c]) e.prod[p.id].guardado = 0; correr(6); expect(e.prod[a.id].guardado * 4.5).toBeCloseTo(750, 0); expect(e.prod[c.id].guardado * 7.2).toBeCloseTo(6800, 0); });
  test('rucula so vai para a feira', () => { e.nivel = 5; e.estoque = { rucula: 100 }; expect(R.vendas(e).filter((v) => !v.trava).map((v) => v.cliente.id)).toEqual(['feira']); });
  test('encomenda acompanha o tamanho da fazenda', () => { e.conta.encomendas = 1; const a = R.novaEncomenda(e, 5); granja().nivel = 5; const b = R.novaEncomenda(e, 5); expect(a.pede.ovo).toBe(150); expect(b.pede.ovo).toBe(450); expect(b.premio).toBeTruthy(); });
  test('guardar separa para a encomenda e a venda leva so o resto', () => {
    e.encomendas = [{ i: 1, surge: 0, tam: 1, pede: { ovo: 40 }, guardar: true }]; e.estoque = { ovo: 30, caipira: 50 }; expect([R.livre(e, 'ovo'), R.livre(e, 'caipira')]).toEqual([0, 40]);
    R.vender(e, 'busca'); expect(e.estoque).toEqual({ ovo: 30, caipira: 10 }); expect(R.vendas(e).find((v) => v.cliente.id === 'busca')!.trava).toMatch(/guardado/); expect(R.entregar(e, 1).ok).toBe(true); expect(e.estoque).toEqual({ ovo: 0, caipira: 0 });
  });
  test('cooperativa: chega, paga por caixa, da premio completa e volta no dia seguinte', () => {
    rica(); R.passo(e, 1000, false, av); const n = e.coop!.caixas.length, m = e.moveis.length; expect(n).toBeGreaterThanOrEqual(6); e.estoque = { ovo: 1e5 }; const d = e.dinheiro, soma = e.coop!.caixas.reduce((t, c) => t + R.pagaCaixa(c), 0), b = R.bonusCoop(e);
    for (let i = 0; i < n; i++) expect(R.encherCaixa(e, i).ok).toBe(true); expect(e.coop).toBeNull(); expect(e.dinheiro - d).toBe(soma + b); expect(e.moveis.length).toBe(m + 1); expect(e.moveis.at(-1)!.x).toBe(-1); correr(23, true); expect(e.coop).toBeNull(); correr(1.1, true); expect(e.coop).not.toBeNull(); correr(20.1, true); expect(e.coop).toBeNull();
  });
  test('repor tudo compra para quatro horas, sem comprar de novo nem criar divida', () => { e.insumos.racao = 0; e.dinheiro = 1e6; const c = R.reposicao(e).custo; e.dinheiro = c - 1; expect(R.reposicao(e).horas).toBeLessThan(4); expect(R.reposicao(e).custo).toBeLessThan(c); e.dinheiro = 1; expect(R.reporTudo(e).ok).toBe(false); e.dinheiro = c; expect(R.reporTudo(e).ok).toBe(true); expect(e.dinheiro).toBe(0); expect(R.reposicao(e).itens).toEqual([]); });
  test('lista: problema primeiro, e sempre um proximo passo', () => {
    e.insumos.racao = 0; const l = tarefas(e); expect(l[0].abre).toBe('insumos'); expect(l.some((t) => t.abre === 'coletar')).toBe(true); expect(l.some((t) => t.grupo === 'crescer')).toBe(true); expect(bolhas(e).insumos).toBe(1); e.dinheiro = 0; expect(tarefas(e).filter((t) => t.grupo === 'crescer').every((t) => t.falta! > 0)).toBe(true);
    e.encomendas = [{ i: 0, surge: 0, tam: 0, pede: { ovo: 3 } }]; e.estoque = { ovo: 3 }; expect(bolhas(e).vender).toBe(1); e.caminhos.clear(); R.mapaMudou(); expect(tarefas(e)[0].texto).toContain('sem caminho');
  });
  test('fazenda da 0.1.4 abre: pedido mantem a quantidade e o tutorial nao anda para tras', () => {
    const d = JSON.parse(paraTexto(e)); d.v = 2; d.tutorial = 13; d.encomendas = [{ i: 5, surge: 0 }]; delete d.coop; delete d.proximaCoop; const n = deTexto(JSON.stringify(d)); expect(n.encomendas).toEqual([{ i: 5, surge: 0, tam: 0, pede: { ovo: 100 } }]); expect(n.tutorial).toBe(14); expect(n.coop).toBeNull(); d.tutorial = 5; expect(deTexto(JSON.stringify(d)).tutorial).toBe(5);
  });
});
