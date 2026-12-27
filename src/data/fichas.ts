/** Texto do card informativo de cada predio. Os numeros vem do catalogo, para nunca ficarem diferentes do jogo. */
import { CUSTO_PAIOL, ESPIGAS_POR_SACO, INSUMOS, ITENS, PREDIOS, type TipoPredio } from './catalogo';

export interface Ficha { serve: string; ganha: string; precisa: string; dica: string }
/** sacos de adubo por lote da composteira, para cada nivel dela, e quantas horas leva */
export const ADUBO_LOTE = 15, HORAS_ADUBO = 10;
const rs = (v: number) => 'R$ ' + v.toLocaleString('pt-BR'), hora = (t: TipoPredio) => `Cerca de ${rs(PREDIOS[t].renda!)} por hora no nível 1.`;
export const FICHAS: Record<TipoPredio, Ficha> = {
  casa: { serve: 'É onde você mora. Aqui ficam o guarda-roupa e os móveis.', ganha: 'Casa aconchegante faz você andar mais rápido pela fazenda.', precisa: 'Nada.', dica: 'Compre móveis e reforme para aumentar o aconchego.' },
  granja: { serve: 'As galinhas botam ovos o tempo todo.', ganha: hora('granja'), precisa: 'Ração. Sem ela, botam metade.', dica: 'Venda os ovos em Vender. Tela e cachorro protegem do teiú.' },
  alface: { serve: 'Planta alface para vender.', ganha: hora('alface'), precisa: 'Sementes. As 5 primeiras vêm de graça.', dica: 'Regue para render 10% a mais e ligue o adubo para mais 15%.' },
  rucula: { serve: 'Planta rúcula para vender.', ganha: hora('rucula'), precisa: 'Sementes. As 5 primeiras vêm de graça.', dica: 'O Tonho da Feira faz encomenda de rúcula e paga acima do preço.' },
  couve: { serve: 'Planta couve para vender. É a horta que mais rende.', ganha: hora('couve'), precisa: 'Sementes. As 5 primeiras vêm de graça.', dica: 'A escola e o restaurante fazem encomenda de couve e pagam acima do preço.' },
  criacao: { serve: 'Com um galo, as galinhas chocam e nascem pintinhos.', ganha: `Aves para vender: de ${rs(ITENS.pintinho.preco)} o pintinho a ${rs(ITENS.adulto.preco)} a adulta.`, precisa: 'Ração e 1 galo para cada 12 galinhas. Você já começa com um.', dica: 'As fêmeas crescidas também podem ir para a granja botar ovos.' },
  milharal: { serve: 'Planta milho, que você vende ou usa como ração.', ganha: hora('milharal'), precisa: 'Sementes.', dica: `Em Insumos, ligue o milho próprio: ${ESPIGAS_POR_SACO} espigas viram 1 saco de ração.` },
  composteira: { serve: 'Transforma esterco e restos em adubo de graça.', ganha: `${ADUBO_LOTE} sacos de adubo a cada ${HORAS_ADUBO} horas. Comprados, custariam ${rs(ADUBO_LOTE * INSUMOS.adubo.preco)}.`, precisa: 'Nenhum insumo. Trabalha sozinha, até com o jogo fechado.', dica: 'Para usar, toque em uma horta ou no Milharal e ligue Adubo: a produção sobe 15%.' },
  paiol: { serve: 'Guarda tudo o que a fazenda produz até você vender.', ganha: `Cada nível dá 1 hora a mais de trabalho aos funcionários com o jogo fechado.`, precisa: `Nada para funcionar. O nível 2 custa ${rs(CUSTO_PAIOL[1])}.`, dica: 'Deixe perto das lavouras: em outra quadra, elas rendem um pouco menos.' },
  garagem: { serve: 'É a casa da caminhonete que leva a produção aos clientes.', ganha: 'Clientes de fora pagam mais que a venda na porteira.', precisa: 'Combustível, descontado do valor da venda.', dica: 'Na volta, a caminhonete traz insumos sem cobrar frete.' },
};
