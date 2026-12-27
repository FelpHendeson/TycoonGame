# 05. Interface e experiência no celular

## Posição da tela

**Decidido em 26/12: celular deitado (paisagem).** Com personagem andando e visão de cima, o mapa precisa de largura, e os dois polegares ficam livres. O retrato servia à ideia antiga, que era uma lista.

## Regras de base

- Alvo de toque de pelo menos 48 dp, com 8 dp entre alvos.
- Texto de leitura com no mínimo 14 sp e contraste de 4,5:1.
- Nenhuma informação só por cor: usar também ícone ou texto.
- Respeitar recorte de câmera e barra de gestos.
- Tela de referência 800 × 360. Conferir também em 640 × 320, 915 × 412, tablet e computador.
- Pixel art sempre em escala inteira (2×, 3×, 4×), para não borrar. Os textos usam letra normal, nítida, e não letra de pixel.

## Tela principal

```txt
+------------------------------------------------------------+
| Nv 6 [####--]  R$ 12.500        Meta: abrir o pomar    [=] |
|                                                            |
|                                                            |
|                      a fazenda                             |
|                                                            |
|                                                            |
|  ( direcional )                         [modo]  ( ação )   |
|                 [Construir] [Equipe] [Vender] [Casa]       |
+------------------------------------------------------------+
```

No Modo Gestor, o direcional e a ação somem e o botão "Coletar tudo por perto" aparece no lugar.

## Gestos no Modo Gestor

| Gesto | Efeito |
| --- | --- |
| Arrastar no chão | move a câmera |
| Pinça | zoom em 3 passos |
| Tocar em prédio | cartão com produção, nível, equipe e melhorar |
| Passar o dedo por prédios prontos | coleta todos |
| Segurar prédio | entra em mover |

No computador: arrastar com o mouse, roda para zoom, WASD ou setas para andar e E para a ação.

## Telas

| Tela | Para que serve |
| --- | --- |
| Construir | catálogo por tipo, com prévia no terreno e desfazer |
| Prédio | produção, depósito, funções ligadas, nível, funcionário |
| Lote de animais | modelo pronto, galo, reprodução, destino de cada grupo e previsão do resultado |
| Equipe | candidatos, escalação, treino |
| Vender | estoque, lista de clientes ordenada pelo que sobra, encomendas, caminhão da cooperativa e contratos |
| Garagem | veículos, onde está cada um, motorista, rota e volta carregada |
| O que fazer agora | aberta pela meta no alto da tela: o que está parado, o que está pronto e o que dá para comprar. Tocar em uma linha leva até lá |
| Insumos | estoque de ração e adubo, repor tudo, comprar, buscar e compra automática |
| Casa | reformas, interior e exterior |
| Guarda-roupa | retrato detalhado do personagem |
| Resumo da volta | o que aconteceu enquanto esteve fora |
| Ranking | municipal, estadual, nacional e global |
| Diário | metas, conquistas, coleções e dicas da Jussara |
| Configurações | conta, som, vibração, animação reduzida, sensibilidade, apagar dados |

Vender, Insumos e Equipe mostram um número no botão quando há algo para resolver: pedido ou caixa pronta, insumo para menos de 30 minutos, prédio sem funcionário que já dá para pagar.

## Modo de construção

- O terreno ganha grade, com as quadras em linha mais forte. Verde pode, vermelho com um X não pode.
- Ferramentas: construir, mover, caminho, marcar quadra, apagar.
- Caminho: arrastar o dedo em linha reta. O traçado aparece antes de confirmar.
- Construção isolada fica acinzentada e com o balão de caminho cortado, também fora deste modo. Tocar nela oferece "Ligar à porteira".
- Botões de confirmar e cancelar perto do dedo, mas fora do objeto.
- O contorno pontilhado mostra o tamanho do próximo estágio.
- Mover é grátis. Desfazer guarda os 10 últimos passos.

## Tocar em uma construção

Vale nos dois modos, desde a 0.1.4. Pedido do Felipe, com Clash of Clans como referência.

1. **Com o símbolo do produto em cima:** o toque coleta na hora. O símbolo também pode ser tocado. Ele aparece quando já há cerca de 7 minutos de produção.
2. **Sem símbolo de coleta:** a construção fica marcada e as opções aparecem embaixo: Informações, Melhorar, Regar ou Cuidar, Adubo, Defesa, Contratar e Mover, conforme o prédio. Tocar fora fecha.
3. **Com problema:** a primeira opção, em verde, é a solução. Ligar o caminho, usar o remédio ou comprar o insumo que falta.

Melhorar sempre mostra o que muda e o preço antes de gastar.

## Resposta aos toques

- Tudo responde em até 100 ms com som curto e movimento.
- Subir de nível: comemoração de até 2 segundos, sem travar o jogo.
- Com animação reduzida: sem tremor, sem partículas e sem zoom automático.

## Voz dos textos

Frases curtas, humor leve e nenhuma culpa por ficar longe. Tom na 11.

## Notificações

Fora da 0.1. Depois, só com permissão: depósito cheio, entrega concluída e contrato perto do fim. No máximo duas por dia.
