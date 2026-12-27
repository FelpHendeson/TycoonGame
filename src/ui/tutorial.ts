import type { Estado } from '../core/estado';
import { ehHorta, ehLavoura } from '../data/catalogo';
import * as R from '../core/regras';
import { ligadosDe, predio } from '../core/regras';
/** Cada passo: o que a Jussara fala ao comecar, a meta no topo da tela e quando esta cumprida. */
export interface Passo { falas: string[]; meta: string; feito: (e: Estado) => boolean; dica: string }
const horta = (e: Estado) => e.predios.find((p) => ehHorta(p.tipo));
const tem = (e: Estado, d: string) => e.dicas.includes(d);
export const PASSOS: Passo[] = [
  { falas: ['Você que comprou isso aqui? Sem ver? Tá. Corajoso.', 'Sou a Jussara. Meu pai cuidou deste sítio por trinta anos. Eu cuido de quem chega.', 'Começa pelas galinhas. Elas começaram sem você. Chega perto da granja e aperta o botão grande.'], meta: 'Colete os ovos da granja', feito: (e) => e.conta.ovos >= 1, dica: 'A granja fica à direita do caminho. Toque no ovo em cima dela, ou ande até lá e aperte Coletar.' },
  { falas: ['Olha só, nem quebrou nenhum. Agora abre Vender. A Dona Zuleide compra pouco, mas paga na hora.'], meta: 'Venda os ovos para a Dona Zuleide', feito: (e) => e.conta.vendas >= 1, dica: 'Toque em Vender e escolha a Dona Zuleide. Guarda esse dinheiro, é o primeiro.' },
  { falas: ['Guarda esse dinheiro, é o primeiro. O segundo a gente planta: abre Construir e escolhe a Horta de alface.', 'Você põe onde quiser. As linhas claras são só um guia para quem gosta de tudo certinho.', 'Não gostou do lugar de alguma coisa? Segura o dedo nela e arrasta.'], meta: 'Construa a Horta de alface onde quiser', feito: (e) => !!horta(e), dica: 'Construir, Horta de alface. Arraste até ficar verde e confirme.' },
  { falas: ['Falta o caminho. Aqui, prédio sem caminho até a porteira fica parado. Escolhe Caminho e arrasta o dedo.'], meta: 'Ligue a Horta à porteira com um caminho', feito: (e) => { const l = ligadosDe(e); return e.predios.some((p) => ehHorta(p.tipo) && l.has(p.id)); }, dica: 'Em Construir, use Caminho e arraste. Ou toque na Horta e escolha Ligar à porteira.' },
  { falas: ['Alface não reclama e cresce rápido. Bom pra quem tá aprendendo. Dá uma regada nela ou um carinho nas galinhas.'], meta: 'Regue a Horta ou cuide das galinhas', feito: (e) => tem(e, 'cuidou'), dica: 'Cuidar rende 10% a mais por 30 minutos. Dá para fazer nos dois modos.' },
  { falas: ['Galinha come. Muito. Abre Insumos e pede ração antes que o saco acabe.'], meta: 'Peça ração em Insumos', feito: (e) => tem(e, 'comprou'), dica: 'Sem ração elas comem pasto e botam metade. Ninguém passa fome.' },
  { falas: ['Tem gente da vila pedindo coisa. Encomenda paga mais que cliente comum. Fica em Vender.'], meta: 'Entregue uma encomenda', feito: (e) => e.conta.encomendas >= 1, dica: 'Encomendas pagam de 30% a 60% acima. Toque em Guardar para a venda comum não levar o que ela pede.' },
  { falas: ['Meu pai dirige a caminhonete. Devagar, mas chega. Manda uma carga para a padaria ou para a feira.'], meta: 'Mande a caminhonete vender', feito: (e) => tem(e, 'viajou'), dica: 'Na volta, a caminhonete pode trazer ração sem frete.' },
  { falas: ['Tá pegando o jeito. Melhora a granja ou a horta que rende mais.'], meta: 'Melhore um prédio', feito: (e) => e.predios.some((p) => p.nivel > 1), dica: 'Toque no prédio e escolha Melhorar. No nível 4 ele cresce de tamanho.' },
  { falas: ['Esse galo velho tá pedindo trabalho. No nível 3 você faz a Criação e nasce pintinho.'], meta: 'Construa a Criação (nível 3)', feito: (e) => !!predio(e, 'criacao'), dica: 'Choco leva 2 horas. Depois você decide: vender, criar ou pôr na granja.' },
  { falas: ['Ouviu? É só o vento. Provavelmente. Mesmo assim, eu poria uma tela na granja. Ou um cachorro.'], meta: 'Compre a tela ou o cachorro', feito: (e) => !!e.cachorro || Object.values(e.prod).some((p) => p.tela), dica: 'Toque na granja e escolha Defesa.' },
  { falas: ['A goteira é de brinde, mas dá para tirar. Entra na casa e faz a reforma.'], meta: 'Reforme a casa', feito: (e) => e.casa >= 2, dica: 'Casa, Reformar. Depois compre uns móveis: quem descansa bem anda mais rápido.' },
  { falas: ['Casa arrumada, vizinho respeita. Agora dá para ter mais uma granja, ou mais uma horta de cada.'], meta: 'Construa um segundo prédio igual', feito: (e) => e.predios.some((p) => e.predios.some((o) => o !== p && o.tipo === p.tipo)), dica: 'Construir, e escolha uma granja ou horta que você já tem. Custa o dobro da primeira.' },
  { falas: ['No nível 4 você pode chamar alguém para trabalhar. Aí a fazenda anda enquanto você dorme. Chique.'], meta: 'Contrate um funcionário (nível 4)', feito: (e) => e.equipe.length > 0, dica: 'Com funcionário, o prédio trabalha 8 horas ou mais com o jogo fechado.' },
  { falas: ['Tá ficando apertado aqui. Procura uma placa na beira do mato: a quadra do lado tá à venda.'], meta: 'Compre uma quadra nova', feito: (e) => e.quadras.length > 1, dica: 'No Modo Gestor, toque no mato vizinho.' },
  { falas: ['Milho vende, e também vira ração. Milho, ração, galinha, esterco, adubo, milho. É uma roda.'], meta: 'Plante o Milharal (nível 5)', feito: (e) => !!predio(e, 'milharal'), dica: 'Em Insumos dá para usar o próprio milho como ração.' },
  { falas: ['Fecha a roda: composteira para o adubo e milho virando ração. Aí a fazenda se alimenta sozinha.'], meta: 'Composteira pronta e milho na ração', feito: (e) => !!predio(e, 'composteira') && e.usarMilho, dica: 'A composteira transforma esterco em adubo a cada 10 horas.' },
  { falas: ['Agora é com você. Nível 6 e o chapéu na parede é seu.'], meta: 'Chegue ao nível 6', feito: (e) => e.nivel >= 6, dica: 'Melhore tudo, use adubo e escolha bem o cliente.' },
  { falas: ['Quem diria. A pessoa da cidade virou da roça. Descansa, que vem mais coisa por aí.'], meta: 'Fim da 0.1. A fazenda continua sua!', feito: () => false, dica: 'Lago de peixes, pomar e vacas chegam nas próximas versões.' },
];
/** dica conforme o que esta acontecendo agora; senao, a do passo atual */
export function dicaAgora(e: Estado): string {
  const solto = e.predios.find((p) => p.tipo !== 'casa' && !ligadosDe(e).has(p.id));
  if (solto) return 'Tem prédio sem caminho até a porteira. Ele fica parado, mas nada se perde.';
  if (e.insumos.racao <= 0 && !e.usarMilho) return 'A ração acabou. As galinhas estão no pasto, botando metade.';
  if (e.predios.some((p) => ehLavoura(p.tipo)) && e.insumos.semente <= 0) return 'Acabou a semente das plantações. Pede mais em Insumos.';
  if (e.lotes.some((l) => l.pedir)) return 'Tem lote na Criação esperando você decidir o destino.';
  if (R.fertilidade(e).v < 1 && predio(e, 'criacao')) return 'Para cada 12 galinhas vai bem um galo. De menos nasce pouco, de mais dá briga.';
  return PASSOS[Math.min(e.tutorial, PASSOS.length - 1)].dica;
}
