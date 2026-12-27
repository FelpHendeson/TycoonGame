# 02. Laço de jogo e sistemas

## O laço

**Produzir → guardar → transportar e vender → construir, melhorar ou contratar → subir de nível → liberar algo novo.**

| Tempo | O que o jogador faz |
| --- | --- |
| 30 segundos | coleta, planta, vende |
| 5 minutos | cumpre uma encomenda, compra uma melhoria, resolve uma praga |
| Um dia | abre um prédio ou um pedaço de terreno |
| Uma semana | muda de fase e reforma a casa |

## O terreno

- Um mapa só, em blocos de 16 × 16 pixels, visto de cima com leve inclinação. Não é isométrico.
- Por baixo de tudo existe uma **malha quadriculada**. Construção, caminho, cerca, árvore e enfeite encaixam nela. A grade só aparece no modo de construção.
- O terreno é dividido em **quadras** de 22 × 22 blocos, com 2 blocos de caminho entre elas.
- Começa com 1 quadra e chega a 25, em 5 × 5. São 24 para comprar, cada uma com mato, pedra e às vezes uma surpresa, como um poço antigo ou uma mangueira. Com os caminhos da borda, o mapa vai de 26 × 26 a 122 × 122 blocos.
- **O jogador escolhe onde cada construção fica**, em qualquer espaço livre da malha, como em todo jogo de construção. As quadras são só um guia. Só a porteira, a casa velha e a granja já vêm no lugar, e as duas últimas podem ser movidas.
- O jogador escolhe a ordem das quadras vizinhas.
- Tudo pode ser movido de graça, a qualquer hora, no modo de construção.

## Caminhos

Pedido do Felipe: o jogador monta os caminhos e organiza a fazenda do jeito dele, como em um jogo de cidade.

- O caminho tem **2 blocos de largura**. É por ele que passam funcionários, visitantes e veículos.
- Desenha-se arrastando o dedo, sempre em linha reta e com esquina de 90 graus. As emendas se ajustam sozinhas.
- **Marcar quadra:** um toque desenha o caminho em volta da quadra. Outro divide em 2 ou em 4 partes iguais. Quem prefere fazenda bagunçada pode ignorar as quadras.
- Caminho de terra é grátis, para ninguém ficar preso sem dinheiro. Cascalho, pedra e paralelepípedo custam e deixam mais bonito.
- O personagem pode andar fora do caminho. Em cima dele, todo mundo anda 25% mais rápido.

### Construção isolada não funciona

Uma construção está **ligada** quando um lado dela encosta em um caminho que chega até a porteira. Qualquer lado serve.

| Situação | O que acontece |
| --- | --- |
| Ligada | funciona normalmente |
| Isolada | para de produzir e ninguém entra ou sai. Fica acinzentada, com um balão de caminho cortado |
| Ligada de novo | volta na hora, de onde parou |

- Isolar nunca estraga nada: o que estava guardado continua lá, os animais ficam bem e a equipe não cobra salário do prédio parado.
- Ao apagar um caminho, o jogo mostra antes quais construções vão parar e pede confirmação.
- Se a construção nova ficar sem ligação, o jogo oferece desenhar o caminho mais curto.
- Precisam de ligação: produções, cercados, depósitos, alojamento e atrações. Pasto aberto precisa só na porteira dele.
- Não precisam: árvore, enfeite, cerca, poço e a casa do jogador. A casa só exige caminho para receber visitantes, na fase 5.
- O jogo começa com um caminho pronto da porteira até a casa e a granja.
- Distância até o depósito também conta, mas pouco: no máximo 10%. Regra na 16.

## Dois modos, a mesma fazenda

|  | Modo Fazendeiro | Modo Gestor |
| --- | --- | --- |
| Visão | perto, segue o personagem | de longe, arrasta e dá zoom |
| Controle | direcional na esquerda e um botão de ação na direita | toque direto |
| Coletar | chega perto e aperta a ação | toca no prédio ou passa o dedo por vários |
| Construir | não | sim |
| Entrar na casa | sim, andando | sim, tocando na casa |
| Rende | igual | igual |

- Troca de modo com um botão, na hora, sem carregar nada.
- O que é só do Modo Fazendeiro é charme: fazer carinho nos animais, conversar com a equipe, pescar no riacho, achar objetos escondidos. Dá lembranças para a casa, nunca vantagem obrigatória.
- No Modo Gestor, o personagem continua aparecendo e trabalhando sozinho em algo por perto.

## Prédios

Cada produção é um prédio com nível de 1 a 10.

- Subir de nível aumenta a produção. Nos níveis 4, 7 e 10 o prédio muda de estágio e **cresce de verdade no terreno**. Tamanhos abaixo.
- A casa decide quantos prédios iguais cabem na fazenda. A primeira reforma libera a segunda granja e a segunda lavoura de cada tipo. Cada prédio repetido custa o dobro do anterior.
- Um prédio guarda o que produziu até o depósito dele encher. Depois para e avisa.
- Os de animais funcionam por lotes, com galo ou reprodutor, cercado ou pasto e destino para cada grupo. Regras na 20.
- Os que transformam (queijaria, moinho, fábrica de conservas, casa de doces) usam o que outros produzem. Se faltar, avisam e indicam o que construir.

### Começam pequenos e ficam enormes

Tamanho em blocos, largura × profundidade. O personagem ocupa 1 bloco.

Só existem cinco tamanhos, e todos se encaixam na quadra sem sobrar espaço:

| Tamanho | Blocos | Quantos cabem em uma quadra |
| --- | --- | --- |
| Pequeno | 4 × 4 | 16 |
| Comprido | 10 × 4 | 8 |
| Médio | 10 × 10 | 4 |
| Grande | 22 × 10 | 2 |
| Quadra inteira | 22 × 22 | 1 |

A conta já inclui os 2 blocos de caminho entre um e outro: 4 + 2 + 4 = 10 e 10 + 2 + 10 = 22.

| Construção | Estágio 1 | Estágio 2 | Estágio 3 | Estágio 4 |
| --- | --- | --- | --- | --- |
| Granja, curral, lavoura e transformação | 4 × 4 | 10 × 4 | 10 × 10 | 22 × 10 |
| Casa | 4 × 4 | 10 × 10 | 22 × 10 | 22 × 22 |
| Pousada, onça e leão | 10 × 10 | 22 × 10 | 22 × 22 | 22 × 22, com mais andares ou anexos |

- Ao construir, o jogo mostra o contorno do próximo estágio, para a pessoa deixar espaço.
- Se não couber, a melhoria de produção acontece do mesmo jeito e o crescimento espera o jogador mover algo. Mover é grátis.
- Com todas as produções e a casa no estágio 4, sobram perto de 10 das 25 quadras para pasto, alojamento, serviços e jardim.
- No estágio 4 dá para ver o movimento dentro: esteiras, empilhadeira, gente trabalhando.

## Animais e lavouras

- Animais têm bem-estar, que sobe com espaço, comida e limpeza. Bem-estar alto dá até 10% a mais.
- Lavoura: arar, plantar, regar, colher. Com agricultor, tudo sozinho.
- Animais comem ração e lavouras rendem mais com adubo e fertilizante. Dá para comprar ou produzir na fazenda. Regras na 21.
- Nada morre por esquecimento. Planta espera pronta, e animal sem ração vai para o pasto e produz metade.

## Experiência e nível

A experiência é o valor do que a fazenda produz. Construir, reformar e cumprir encomendas dá um bônus pequeno. O nível libera prédios, terreno, obras da casa e funções. Curva na 03 e desbloqueios na 04.

## Longe do jogo

- Prédio com funcionário continua até encher o depósito. No começo são 8 horas de produção e no fim, 20.
- Prédio sem funcionário trabalha mais 1 hora e para.
- Entregas em viagem chegam ao destino.
- Na volta, a Jussara mostra o resumo: produzido, vendido, salários e o que aconteceu.
- Relógio adiantado no aparelho não rende: com internet, o jogo confere a hora. Sem internet, limita a um período por vez.

## Outros sistemas

| Sistema | Página |
| --- | --- |
| Funcionários e automação | 14 |
| Pragas, predadores e eventos | 15 |
| Vendas, transporte e mercado | 16 |
| Casa e personagem | 17 |
| Contas, nuvem e ranking | 18 |
| Criação de animais, galo e reprodução | 20 |
| Ração, adubo e fertilizante | 21 |
| Lago de peixes e pesque e pague | 22 |

## Exibição e hospedagem

A partir da fase 5, a fazenda recebe visitantes.

- Animais de exibição não produzem. Eles dão **Encanto**, que atrai visitantes.
- Encanto vem de espécies diferentes, recintos bem cuidados, jardim, casa e limpeza.
- Visitante paga entrada, compra na lojinha e come no restaurante. Hóspede da pousada paga mais e fica até o dia seguinte.
- Pavões e aves ornamentais no nível 28, pousada no 31, restaurante no 33, onça no 36 e leão no 40.
- Onça e leão exigem licença de zoológico, veterinário e tratador. Chegam como resgate e não podem ser vendidos.
