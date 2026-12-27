# 03. Economia e balanceamento

Estes números são o ponto de partida. Vieram de simulação, não de gente jogando. A lista completa de produções está no [Catálogo](catalogo.md).

## Dinheiro

Uma moeda só, em reais de brincadeira, mostrada como **R$**. Não há moeda premium.

O jogador começa com R$ 2.000, o que sobrou da compra do terreno.

## Fórmulas

```txt
renda por hora do prédio  = renda base × (1 + 0,5 × (nível - 1))
custo de abrir            = tabela do Catálogo
custo do próximo nível    = custo de abrir × 0,6 × 1,38 ^ (nível - 1)
contratar funcionário     = custo de abrir × 0,8, uma vez
salário                   = 20% do que o prédio produz sem o jogador
depósito, em horas        = 8 + 0,5 × (nível do jogador - 4), até 20
experiência               = valor produzido
```

## Ritmo simulado

Partidas de 10 minutos, sempre comprando o que se paga mais rápido.

| Chega ao nível | 5 vezes por dia | 3 vezes por dia | 1 vez por dia |
| --- | --- | --- | --- |
| 5, Sítio | dia 1 | dia 1 | dia 3 |
| 10, Fazenda | dia 4 | dia 5 | dia 12 |
| 18, Agroindústria | dia 13 | dia 14 | dia 29 |
| 26, Turismo | dia 28 | dia 29 | dia 52 |
| 36, Magnata | dia 53 | dia 54 | dia 82 |
| 50, topo | dia 98 | dia 99 | dia 136 |

- Entrar 3 ou 5 vezes por dia dá quase no mesmo. O jogo não premia quem fica preso nele.
- O primeiro nível vem em 1 minuto e o segundo em 5.
- O dinheiro parado fica em até 3 dias e meio de renda até o dia 50, para quem joga 3 vezes por dia.

> ⚠️ Ponto fraco conhecido: depois do dia 80 sobra dinheiro, mais de 8 dias de renda parada. O fim do jogo precisa de mais coisas caras para desejar. Resolver na 1.0 com melhorias sem limite, mirante, coleções e decoração grande.

## Experiência acumulada por nível

| Nível | Experiência | Nível | Experiência |
| --- | --- | --- | --- |
| 2 | 30 | 18 | 79 milhões |
| 3 | 150 | 22 | 320 milhões |
| 4 | 2.200 | 26 | 830 milhões |
| 5 | 6.300 | 30 | 2,3 bilhões |
| 6 | 150 mil | 36 | 6,7 bilhões |
| 8 | 1,5 milhão | 40 | 13 bilhões |
| 10 | 4,5 milhões | 45 | 26 bilhões |
| 14 | 26 milhões | 50 | 42 bilhões |

O salto do nível 5 para o 6 é grande porque ali entram os funcionários e a produção com o jogo fechado. A tabela inteira está no simulador.

## Hipóteses da simulação

- Perda média com pragas e predadores: 3%.
- 25% da renda vai para casa, roupas e decoração.
- Não inclui reprodução. A conta separada, por vaga, está na 20 e no arquivo `balanceamento/criacao_galinhas.py`. Juntar as duas antes de fechar os preços da 0.1.
- A renda do Catálogo já desconta ração comprada e considera venda a 100% do preço base. Clientes, frete e insumos próprios estão em `balanceamento/logistica.py`. Quem vende só para "busca na fazenda" (90%) chega ao nível 50 no dia 111. Quem cuida bem da logística e dos insumos (perto de 120%) chega no dia 84.
- Não inclui prédio repetido, encomendas, cooperativa, mercado que oscila, bem-estar, atributos da equipe nem preço dos lotes. Esses sistemas entram na conta quando forem programados.

## Preço dos lotes

Proposta: cada lote custa cerca de meio dia de renda do momento em que costuma ser comprado, começando em R$ 1.500. Cada lote é uma quadra de 22 × 22 blocos, e são 24 para comprar. Caminho de terra é grátis. Ajustar junto com a simulação da 0.2.

## Onde está o simulador

Arquivo `balanceamento/simulador_fazenda.py`. Ele gera as tabelas desta página. Se um número mudar aqui, mudar lá e rodar de novo.

## Regras para mexer

1. Mudar um número por vez e simular as três rotinas.
2. Nenhuma fase pode durar mais que o dobro do planejado para quem joga uma vez por dia.
3. Nunca tirar do jogador algo que ele já comprou.
