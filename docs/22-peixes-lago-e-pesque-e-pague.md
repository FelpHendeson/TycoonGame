# 22. Peixes: lago, transporte e pesque e pague

Pedido do Felipe em 26/12/2026: um laguinho de peixes para venda, com transporte próprio e pesque e pague.

## Quando aparece

O lago abre no **nível 9**, ainda na fase Sítio, porque é comum em sítio pequeno. Trocou de lugar com codornas e patos, que foram para o nível 13. O pesque e pague abre no **nível 17**.

## O lago

- É uma construção como as outras: o jogador escolhe onde fica, e precisa de caminho até a porteira.
- Cresce em quatro estágios: tanque escavado de 4 × 4, açude de 10 × 4, lago de 10 × 10 e lago grande com píer de 22 × 10.
- O jogador divide o lago em **lotes**, com a mesma lógica da criação de animais da 20.

### Do alevino à venda

| Fase | Na vida real, tilápia | No jogo |
| --- | --- | --- |
| Alevino | 30 a 50 dias | 2 horas |
| Recria | 70 a 90 dias | 4 horas |
| Engorda, até cerca de 800 g | 120 a 150 dias | 6 horas |

O ciclo real passa de sete meses. No jogo são 12 horas, e com quatro lotes em idades diferentes há peixe pronto a cada 3 horas.

### Água

- Uma barra só: **qualidade da água**. Baixa com peixe demais e sobe com aerador, plantas e renovação.
- **Aerador:** permite três vezes mais peixes. Na vida real, a criação passa de cerca de 1 peixe por metro quadrado para até 6 ou 7.
- Água ruim só atrasa o crescimento. Nenhum peixe morre.
- A água do lago rega e aduba as lavouras da mesma quadra, com 5% a mais na colheita.

### Espécies

| Espécie | Libera | Como é |
| --- | --- | --- |
| Tilápia | 9 | cresce rápido, venda fácil |
| Tambaqui | 11 | mais lento, maior e mais caro |
| Pacu | 13 | bom de briga, preferido no pesque e pague |
| Pintado | 20 | caro, restaurantes |
| Pirarucu | 28 | gigante, atração para visitantes |
| Carpas coloridas | 26 | enfeite, dão Encanto |

## Vender e transportar

O peixe sai **vivo**. A limpeza é com o comprador, como nos outros animais.

1. **Jejum:** o lote para de comer antes da viagem. São 24 horas na vida real e 6 minutos no jogo. É automático.
2. **Caixa com oxigênio:** encaixa na caminhonete a partir do nível 9. O caminhão-tanque vem no 18.
3. **Viagem:** até 10 minutos, chega tudo bem. Acima disso, precisa do caminhão-tanque.

Compradores: peixaria, pesqueiros da região, restaurante, atacado e "busca na fazenda". Preços na 16.

## Pesque e pague

O visitante paga a entrada, pesca e leva o peixe por peso, ou solta.

- O jogador separa **parte dos peixes** para isso, até 40%. O resto continua indo para os clientes.
- Cada peixe pescado rende cerca de 40% a mais do que na venda comum. Com 40% dos peixes, o lago rende perto de 23% a mais.
- Precisa de píer, quiosque, estacionamento e um recepcionista. Tudo ligado por caminho.
- Regra da casa: pescar e levar, ou pescar e soltar. Soltar rende menos por visitante, mas não gasta peixe e dá mais Encanto.
- Lanchonete, aluguel de vara e concurso do maior peixe entram como melhorias.
- É a primeira visita paga da fazenda e prepara a fase de Turismo.

O personagem também pode pescar no próprio lago, no Modo Fazendeiro. Um minijogo curto, com coleção de espécies e tamanho recorde.

## Eventos do lago

| Evento | Resposta |
| --- | --- |
| Garça e mergulhão | tela por cima, espantalho, cachorro |
| Lontra | cerca baixa em volta |
| Falta de oxigênio ao amanhecer | aerador ligado |
| Dia de concurso | mais visitantes por 2 horas |

Valem as regras justas da 15: avisa antes e a perda é pequena.

## Equipe

Piscicultor trata, separa lotes e prepara o transporte. Recepcionista cuida do pesque e pague.

## Números de partida

Com 300 peixes a cada 12 horas no nível 1, a tilápia viva precisa valer R$ 423 para dar os R$ 7.400 por hora do Catálogo, já sem ração. Conta em `balanceamento/logistica.py`.

## Em que versão

Lago, tilápia, tambaqui e venda viva na 0.2. Pesque e pague na 0.4. Pirarucu e carpas na 0.5.

## Fontes

Fases, peso, densidade e jejum: [Senar, Criação de tilápias](https://www.cnabrasil.org.br/assets/arquivos/210-CRIA%C3%87%C3%83O-DE-TILAPIAS.pdf). Oxigênio e transporte: [Embrapa, transporte de peixes](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1083560/1/cap.11.pdf). Espécies e predadores: [Embrapa, piscicultura familiar](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1038462/1/manual-piscicultura-familiar-viveiros-escavados-2015.pdf). Pesque e pague, com tilápia e tambaqui: [Band Agro](https://www.band.com.br/agro/pesque-pague-lazer-que-impulsiona-o-mercado-de-pescados-no-brasil). Preços e tempos do jogo são nossos.
