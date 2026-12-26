# 21. Insumos: ração, adubo e fertilizante

Pedido do Felipe em 26/12/2026: comprar rações, fertilizantes e adubos, e também usar o que a própria fazenda produz.

## A regra

Todo insumo tem duas origens: **comprar** do fornecedor ou **produzir** na fazenda. Comprar é rápido. Produzir ocupa terreno e trabalho, mas sobra mais.

| Insumo | Comprar | Produzir | Serve para |
| --- | --- | --- | --- |
| Ração de aves | casa de ração | milharal (5) e moinho (19) | granja, codornas e patos |
| Ração de gado | cooperativa | pasto, milho e moinho | vacas, gado, ovelhas e cavalos |
| Ração de peixe | casa de ração | moinho, com soja e milho | lago |
| Sementes e mudas | loja agrícola | guardar parte da colheita | lavouras |
| Adubo orgânico | vizinhos | composteira, com esterco e restos | lavouras |
| Fertilizante | loja agrícola | não produz | lavouras |
| Alevinos | fornecedor de peixes | berçário, a partir do nível 18 | lago |

## Ração

| De onde vem | Custo sobre o valor produzido | Renda final |
| --- | --- | --- |
| Toda comprada | 30% | 100% |
| Com milho do próprio milharal | 22% | 111% |
| Com moinho próprio | 15% | 121% |

- Os números do Catálogo já descontam a ração comprada.
- Na vida real a ração chega perto de 70% do custo. O jogo pega leve para a granja render desde o começo.
- **Acabou a ração?** Os animais comem pasto e restos, ficam bem e produzem metade. Nunca passam fome nem morrem.

## Adubo e fertilizante

| Lavoura com | Colheita | Custo | Renda final |
| --- | --- | --- | --- |
| Nada | 100% |  | 100% |
| Adubo da composteira | +15% | grátis | 115% |
| Fertilizante comprado | +25% | 8% | 117% |
| Os dois | +32% | 8% | 124% |

### Composteira

- Libera no nível 3, ocupa 4 × 4 blocos e recebe esterco da granja, do curral e restos da horta.
- Fica pronta em 10 horas. Na vida real são de 90 a 120 dias.
- O que sobrar pode ser vendido aos vizinhos.
- Esterco vira adubo, **nunca ração**. No Brasil é proibido dar cama de aviário a boi, vaca, ovelha e cabra.

## A fazenda que se alimenta sozinha

**Milho → ração → galinhas → esterco → composteira → milho.** Fechar esse círculo é uma meta da trilha principal, com troféu para a estante. Soja, trigo, vacas e peixes entram nele depois.

## Como comprar

- **Com entrega:** chega em 2 minutos e paga 10% de frete.
- **Buscando:** o veículo passa no fornecedor na volta de uma venda, sem frete. É a "volta carregada" da 16.
- **Compra automática:** o jogador marca um mínimo, e o jogo repõe quando o estoque baixa. Libera com o primeiro funcionário. Só compra se houver dinheiro, então nunca cria dívida.
- Comprar em quantidade dá até 10% de desconto. O preço varia pouco e avisa com seta.

Os insumos ficam em um depósito próprio, que precisa de caminho como os outros.

## Na versão 0.1

Ração de aves, sementes, adubo, fertilizante, composteira e milho virando ração. Compra com entrega, buscando ou automática. O resto entra junto com cada produção.

## Cuidado de design

Insumo é escolha, não tarefa chata. Se nos testes as pessoas esquecerem a ração toda hora, a compra automática passa a vir ligada desde o começo.

## Fontes

Tempo de compostagem: [Embrapa, cama de frango](https://www.infoteca.cnptia.embrapa.br/bitstream/doc/876550/1/ComofazeracompostagemdacamadefrangoparausoempastagemPortalDiadeCampo.pdf). Proibição na ração de ruminantes: [Ministério da Agricultura, Instrução Normativa 08/2004](https://www.gov.br/agricultura/pt-br/assuntos/sanidade-animal-e-vegetal/saude-animal/programas-de-saude-animal/raiva-dos-herbivoros-e-eeb/EEBfolder.pdf). Preços e porcentagens são nossos e vêm de `balanceamento/logistica.py`.
