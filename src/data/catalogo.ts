/** Todos os numeros e listas do jogo. As regras que usam isto ficam em src/core. */
export type Item = 'ovo' | 'caipira' | 'alface' | 'couve' | 'rucula' | 'milho' | 'pintinho' | 'frango' | 'franga' | 'adulto';
export type Insumo = 'racao' | 'semente' | 'adubo' | 'fertilizante';
export type TipoPredio = 'casa' | 'granja' | 'criacao' | Cultura | 'milharal' | 'paiol' | 'garagem' | 'composteira';
export type Cultura = 'alface' | 'couve' | 'rucula';

/** preco: valor base bruto. xp: quanto sobra sem o insumo, que e o valor produzido. carga: quantos cabem em uma caixa. */
export const ITENS: Record<Item, { nome: string; um: string; preco: number; xp: number; carga: number; icone: string }> = {
  ovo: { nome: 'Ovos', um: 'ovo', preco: 13, xp: 9.1, carga: 40, icone: 'i-ovo' },
  caipira: { nome: 'Ovos caipiras', um: 'ovo caipira', preco: 16.25, xp: 9.1, carga: 40, icone: 'galinha-marrom' },
  alface: { nome: 'Alfaces', um: 'alface', preco: 5, xp: 4.5, carga: 40, icone: 'alface-2' },
  couve: { nome: 'Couves', um: 'couve', preco: 8, xp: 7.2, carga: 40, icone: 'couve-2' },
  rucula: { nome: 'Rúculas', um: 'rúcula', preco: 5, xp: 4.5, carga: 40, icone: 'rucula-2' },
  milho: { nome: 'Espigas de milho', um: 'espiga de milho', preco: 4, xp: 3.6, carga: 100, icone: 'i-milho' },
  pintinho: { nome: 'Pintinhos', um: 'pintinho', preco: 290, xp: 200, carga: 10, icone: 'pintinho' },
  frango: { nome: 'Frangos', um: 'frango', preco: 570, xp: 400, carga: 10, icone: 'galinha-cisca' },
  franga: { nome: 'Frangas', um: 'franga', preco: 640, xp: 450, carga: 10, icone: 'galinha-branca' },
  adulto: { nome: 'Galinhas adultas', um: 'galinha adulta', preco: 1000, xp: 700, carga: 10, icone: 'galinha-marrom' },
};
export const AVES: Item[] = ['pintinho', 'frango', 'franga', 'adulto'];

export const INSUMOS: Record<Insumo, { nome: string; preco: number; icone: string; um: string; dica: string }> = {
  racao: { nome: 'Ração de aves', preco: 130, icone: 'i-racao', um: 'saco', dica: 'Sem ração, as galinhas botam metade.' },
  semente: { nome: 'Sementes', preco: 40, icone: 'i-plantar', um: 'pacote', dica: 'Sem semente, a lavoura rende metade.' },
  adubo: { nome: 'Adubo', preco: 60, icone: 'i-adubo', um: 'saco', dica: 'Mais 15% na lavoura. A composteira faz de graça.' },
  fertilizante: { nome: 'Fertilizante', preco: 80, icone: 'i-fertilizante', um: 'saco', dica: 'Mais 25% na lavoura.' },
};
/** Valor produzido, em reais, que um saco atende. */
export const RENDE = { adubo: 1000, fertilizante: 1000 };
export const PACOTES = [{ n: 5, desconto: 0 }, { n: 20, desconto: 0.05 }, { n: 100, desconto: 0.1 }];
export const ENTREGA_MIN = 2, FRETE = 0.1, ESPIGAS_POR_SACO = 24;

export interface DadosPredio { nome: string; nivel: number; custo: number; renda?: number; insumo?: Insumo; funcao?: 'granjeiro' | 'agricultor'; texto: string; icone: string; max: number; /** horas ate encher sem funcionario; 1 quando nao diz */ enche?: number }
export const PREDIOS: Record<TipoPredio, DadosPredio> = {
  casa: { nome: 'Sua casa', nivel: 1, custo: 0, texto: 'Já foi pior. Pouco, mas já foi.', icone: 'casa-1', max: 2 },
  granja: { nome: 'Granja', nivel: 1, custo: 810, renda: 900, insumo: 'racao', funcao: 'granjeiro', texto: 'Galinhas botam ovos sem parar.', icone: 'coop-1', max: 6 },
  alface: { nome: 'Horta de alface', nivel: 2, custo: 1400, renda: 1500, insumo: 'semente', funcao: 'agricultor', texto: 'Cresce rápido: colha a cada meia hora.', icone: 'alface-2', max: 6, enche: 0.5 },
  rucula: { nome: 'Horta de rúcula', nivel: 3, custo: 1900, renda: 1800, insumo: 'semente', funcao: 'agricultor', texto: 'Vale mais, mas só a Feira e as encomendas compram.', icone: 'rucula-2', max: 6 },
  criacao: { nome: 'Criação', nivel: 3, custo: 2400, renda: 1800, texto: 'O galo canta, a galinha choca e nasce pintinho.', icone: 'galo', max: 6 },
  couve: { nome: 'Horta de couve', nivel: 4, custo: 2400, renda: 1700, insumo: 'semente', funcao: 'agricultor', texto: 'Tem paciência: junta 4 horas sem ninguém colher.', icone: 'couve-2', max: 6, enche: 4 },
  milharal: { nome: 'Milharal', nivel: 5, custo: 4200, renda: 2600, insumo: 'semente', funcao: 'agricultor', texto: 'Vende a espiga ou vira ração.', icone: 'milho-2', max: 6 },
  composteira: { nome: 'Composteira', nivel: 3, custo: 900, texto: 'Esterco e restos viram adubo de graça.', icone: 'composteira', max: 3 },
  paiol: { nome: 'Paiol', nivel: 1, custo: 0, texto: 'Guarda tudo que a fazenda produz.', icone: 'paiol', max: 3 },
  garagem: { nome: 'Garagem', nivel: 1, custo: 0, texto: 'Casa da caminhonete velha.', icone: 'garagem', max: 1 },
};
/** cada horta planta uma cultura so */
export const HORTAS: Cultura[] = ['alface', 'rucula', 'couve'];
export const ehHorta = (t: TipoPredio): t is Cultura => (HORTAS as TipoPredio[]).includes(t);
export const ehLavoura = (t: TipoPredio) => PREDIOS[t].insumo === 'semente';
/** quantas vezes o preco sobe para abrir mais um predio do mesmo tipo */
export const OUTRO_IGUAL = 2;
export const CUSTO_PAIOL = [0, 900, 3500];
export const CASA_OBRA2 = { nivel: 3, custo: 1800 };

export type TipoEnfeite = 'ipe' | 'mangueira' | 'bananeira' | 'arvore-0' | 'arbusto-0' | 'arbusto-1' | 'pedra' | 'placa' | 'cerca';
export const ENFEITES: Record<TipoEnfeite, { nome: string; custo: number; w: number; h: number; mato?: boolean }> = {
  ipe: { nome: 'Ipê-amarelo', custo: 300, w: 2, h: 1 }, mangueira: { nome: 'Mangueira', custo: 350, w: 2, h: 1 }, bananeira: { nome: 'Bananeira', custo: 200, w: 1, h: 1 },
  'arbusto-1': { nome: 'Arbusto florido', custo: 60, w: 1, h: 1 }, cerca: { nome: 'Cerca', custo: 15, w: 1, h: 1 }, placa: { nome: 'Placa', custo: 80, w: 1, h: 1 }, pedra: { nome: 'Pedra', custo: 40, w: 1, h: 1, mato: true },
  'arvore-0': { nome: 'Árvore', custo: 150, w: 2, h: 1, mato: true }, 'arbusto-0': { nome: 'Moita', custo: 40, w: 1, h: 1, mato: true },
};

export const XP_NIVEL = [0, 0, 30, 150, 2200, 6300, 150000];
export const NIVEL_MAX = 6;
export const LIBERA: Record<number, string[]> = {
  2: ['Horta de alface', 'Roupas novas'], 3: ['Criação com galo', 'Horta de rúcula', 'Composteira', 'Reforma da casa', 'Segunda quadra'],
  4: ['Funcionários', 'Caminhão da cooperativa', 'Horta de couve', 'Prédios no estágio 2', 'Terceira quadra'], 5: ['Milharal', 'Quarta quadra'], 6: ['Prédios no nível 6', 'Fim da versão 0.1'],
};
export const EXPANSOES = [{ nivel: 3, custo: 1500 }, { nivel: 4, custo: 6000 }, { nivel: 5, custo: 20000 }];

export interface Cliente { id: string; nome: string; paga: number; ida: number; cargas: number; itens: Item[]; fala: string; nivel: number }
/** a rucula fica de fora: so a Feira, as encomendas e a cooperativa compram */
const FRESCOS: Item[] = ['ovo', 'caipira', 'alface', 'couve', 'milho'];
export const CLIENTES: Cliente[] = [
  { id: 'zuleide', nome: 'Dona Zuleide', paga: 1, ida: 0, cargas: 1, itens: FRESCOS, fala: 'Compra pouco, paga na hora.', nivel: 1 },
  { id: 'padaria', nome: 'Padaria do Largo', paga: 1.1, ida: 1, cargas: 10, itens: ['ovo', 'caipira'], fala: 'Bolo de fubá pede ovo.', nivel: 1 },
  { id: 'feira', nome: 'Feira', paga: 1.2, ida: 2, cargas: 10, itens: [...FRESCOS, 'rucula'], fala: 'O Tonho grita mais alto que todo mundo.', nivel: 2 },
  { id: 'abatedouro', nome: 'Abatedouro do bairro', paga: 1, ida: 2, cargas: 10, itens: ['frango', 'franga', 'adulto'], fala: 'Só leva aves vivas.', nivel: 3 },
  { id: 'busca', nome: 'Busca na fazenda', paga: 0.9, ida: 0, cargas: Infinity, itens: [...FRESCOS, ...AVES], fala: 'Leva tudo menos rúcula, sem limite, por um pouco menos.', nivel: 1 },
];
export const COMBUSTIVEL = 8, ZULEIDE_VOLTA_MIN = 10;

/** pede: os produtos e a quantidade de uma fazenda no comeco; depois ela acompanha a producao. tam: 0 pequena, 1 media, 2 grande; sem tam, varia. So acrescentar no fim: a fazenda salva guarda a posicao. */
export const ENCOMENDAS: { quem: string; pede: Partial<Record<Item, number>>; extra: number; nivel: number; fala: string; tam?: 0 | 1 | 2 }[] = [
  { quem: 'Dona Zuleide', pede: { ovo: 12 }, extra: 0.3, nivel: 1, fala: 'É para o bolo. E para a vizinha.', tam: 0 },
  { quem: 'Padaria do Largo', pede: { ovo: 40 }, extra: 0.35, nivel: 1, fala: 'Amanhã tem encomenda grande.' },
  { quem: 'Merenda da escola', pede: { alface: 20, couve: 10 }, extra: 0.4, nivel: 2, fala: 'As crianças prometeram comer.' },
  { quem: 'Tonho da Feira', pede: { rucula: 30 }, extra: 0.3, nivel: 2, fala: 'Rúcula é alface com opinião.' },
  { quem: 'Restaurante da estrada', pede: { ovo: 25, couve: 15 }, extra: 0.45, nivel: 2, fala: 'Hoje é dia de feijoada.' },
  { quem: 'Vizinho Rogério', pede: { ovo: 100 }, extra: 0.6, nivel: 2, fala: 'É ovo que não acaba mais. Se conseguir.', tam: 2 },
  { quem: 'Festa da vila', pede: { milho: 40 }, extra: 0.45, nivel: 5, fala: 'Pamonha não se faz sozinha.' },
  { quem: 'Vó da Jussara', pede: { ovo: 6, milho: 6, franga: 1 }, extra: 0.6, nivel: 5, fala: 'A franga é de estimação. Ninguém encosta.', tam: 0 },
  { quem: 'Quitanda da Cida', pede: { alface: 15, rucula: 15 }, extra: 0.35, nivel: 3, fala: 'Salada pronta é o futuro, disseram.' },
  { quem: 'Bar da ponte', pede: { couve: 20 }, extra: 0.4, nivel: 4, fala: 'Caldo verde. No verão. Vende.' },
  { quem: 'Pamonharia da Neide', pede: { milho: 60, ovo: 10 }, extra: 0.5, nivel: 5, fala: 'Aqui milho entra e só sai de palha.' },
  { quem: 'Criador do outro lado', pede: { pintinho: 6 }, extra: 0.4, nivel: 3, fala: 'Quero começar igual você começou.', tam: 0 },
];

/** horas de producao que cada tamanho de encomenda pede */
export const TAMANHOS = [{ nome: 'Pequena', horas: 1 / 6 }, { nome: 'Média', horas: 0.5 }, { nome: 'Grande', horas: 1.5 }];
/** caminhao da cooperativa: vem uma vez por dia e fica quase o dia todo. horas: producao por caixa */
export const COOP = { nivel: 4, cada: 24, fica: 20, horas: 0.75, paga: 1.25, bonus: 0.3 };

export const OBJETOS = ['Rádio antigo', 'Chaleira amassada', 'Placa do sítio', 'Sino da porteira', 'Foto do seu Anselmo novo', 'Bola murcha', 'Ferradura', 'Garrafa azul', 'Relógio parado', 'Chave que não abre nada'];

export const CONQUISTAS: { id: string; nome: string; como: string; lembranca: string; alvo: number }[] = [
  { id: 'ovo1', nome: 'Primeiro ovo', como: 'Colete 1 ovo', lembranca: 'Ovo na almofada', alvo: 1 },
  { id: 'verdura', nome: 'Mão na terra', como: 'Colha 50 verduras', lembranca: 'Regador velho', alvo: 50 },
  { id: 'telhado', nome: 'Telhado, finalmente', como: 'Faça a primeira reforma da casa', lembranca: 'Telha emoldurada', alvo: 1 },
  { id: 'teiu', nome: 'Aqui não, teiú', como: 'Defenda 3 visitas do teiú', lembranca: 'Placa "restaurante fechado"', alvo: 3 },
  { id: 'chefe', nome: 'Chefe', como: 'Contrate alguém', lembranca: 'Caneca de chefe', alvo: 1 },
  { id: 'morro', nome: 'Vista do morro', como: 'Jogue 10 minutos em cada modo', lembranca: 'Binóculo', alvo: 10 },
  { id: 'milovos', nome: 'Mil ovos', como: 'Colete 1.000 ovos', lembranca: 'Galinha de cerâmica', alvo: 1000 },
  { id: 'roca', nome: 'Bem-vindo à roça', como: 'Chegue ao nível 6', lembranca: 'Chapéu na parede', alvo: 6 },
];

/** w e h em blocos do comodo. parede: so vai na faixa de cima. */
export const MOVEIS: Record<string, { nome: string; custo: number; bom: number; w: number; h: number; parede?: boolean; chao?: boolean }> = {
  colchao: { nome: 'Colchão', custo: 0, bom: 1, w: 2, h: 1 }, cama: { nome: 'Cama simples', custo: 450, bom: 6, w: 2, h: 1 }, mesa: { nome: 'Mesa', custo: 250, bom: 4, w: 2, h: 1 },
  cadeira: { nome: 'Cadeira', custo: 80, bom: 2, w: 1, h: 1 }, fogao: { nome: 'Fogão a lenha', custo: 600, bom: 8, w: 2, h: 1 }, geladeira: { nome: 'Geladeira velha', custo: 700, bom: 6, w: 1, h: 1 },
  armario: { nome: 'Armário', custo: 350, bom: 4, w: 2, h: 1 }, estante: { nome: 'Estante de lembranças', custo: 400, bom: 5, w: 2, h: 1 }, sofa: { nome: 'Sofá remendado', custo: 500, bom: 7, w: 2, h: 1 },
  tapete: { nome: 'Tapete', custo: 180, bom: 3, w: 2, h: 1, chao: true }, cortina: { nome: 'Cortina', custo: 150, bom: 3, w: 2, h: 1, parede: true }, rede: { nome: 'Rede', custo: 300, bom: 6, w: 2, h: 1 },
  luminaria: { nome: 'Luminária', custo: 160, bom: 3, w: 1, h: 1 }, radio: { nome: 'Rádio', custo: 220, bom: 4, w: 1, h: 1 }, quadro: { nome: 'Quadro', custo: 120, bom: 3, w: 1, h: 1, parede: true },
  vaso: { nome: 'Vaso', custo: 90, bom: 3, w: 1, h: 1 }, bau: { nome: 'Baú', custo: 200, bom: 2, w: 1, h: 1 }, relogio: { nome: 'Relógio', custo: 130, bom: 2, w: 1, h: 1, parede: true },
  ventilador: { nome: 'Ventilador', custo: 190, bom: 3, w: 1, h: 1 }, filtro: { nome: 'Filtro de barro', custo: 170, bom: 4, w: 1, h: 1 },
};
export const COMODO = { w: 12, h: 4 };

export const ROUPAS = {
  cima: ['Camisa xadrez', 'Camiseta lisa', 'Camisa de escritório'], baixo: ['Calça jeans', 'Jardineira', 'Bermuda'],
  calcado: ['Botina', 'Galocha', 'Sapato social enlameado'], cabeca: ['Chapéu de palha', 'Boné', 'Lenço'],
};
export const CORES = ['#b8402e', '#3f6fa0', '#4f8a3a', '#e0aa38', '#7a4a2c', '#e8dcc4'];
export const PELES = ['#f7bd86', '#e6a066', '#c08050', '#8a5434', '#5c3624'], CABELOS = ['#2c1c18', '#5a3420', '#9a5a2c', '#d8a848', '#9a9a9a'];

export const NOMES_EQUIPE = ['Bento', 'Cida', 'Damião', 'Elza', 'Firmino', 'Graça', 'Ivo', 'Jandira', 'Lázaro', 'Marlene', 'Nico', 'Odete', 'Pedrinho', 'Quitéria', 'Raimundo', 'Sônia', 'Tião', 'Valdete', 'Wilson', 'Zeca'];
export const FALAS_EQUIPE = ['Converso com galinha. Elas respondem.', 'Acordo antes do galo. Ele não gosta.', 'Sei assobiar em três tons.', 'Trouxe meu próprio café.', 'Já fui goleiro. Não pergunte.', 'Chego cedo e almoço cedo.', 'Planta comigo cresce por educação.', 'Meu chapéu também trabalha.'];
export const DEFESAS = { tela: { nome: 'Tela enterrada', custo: 700, nivel: 3 }, cachorro: { nome: 'Cachorro', custo: 1200, nivel: 3 } };
export const REMEDIO_LAGARTA = 60;
