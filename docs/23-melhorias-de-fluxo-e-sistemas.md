# 23. Melhorias de fluxo e sistemas

**Situação em 27/12/2026:** o Felipe pediu para aproveitar aspectos e mecânicas de outros jogos de construção e fazenda, sem descartar nenhum por não ser tycoon, e escolheu fazer as melhorias de 1 a 4. Elas entram na 0.1.5. As de 5 a 9 continuam como proposta.

O toque nas construções (coletar ou abrir opções) e uma cultura por construção entraram na 0.1.4 e não se repetem aqui.

## Onde o jogo travava na 0.1.3

Medido com um jogador simulado sobre as regras da 0.1.3. Ele joga sem errar, então uma pessoa de verdade demora mais.

| O que acontece | Medida |
| --- | --- |
| Sobra espera entre o nível 5 e o 6 | Jogando direto, o nível 5 chega em 2 horas e o 6 só em 20 h 40. Nas últimas 11 horas não há mais nenhum prédio, melhoria, funcionário ou quadra para comprar. |
| O mesmo para quem entra 3 vezes por dia | As compras acabam em 40 horas e o nível 6 chega em 56 |
| Só existe um prédio de cada tipo | Comprar quadra nova dá terreno, mas quase nada para pôr nele |
| Encomendas não crescem com a fazenda | São 8 pedidos fixos. Perto do nível 6 a fazenda faz uns R$ 11.700 por hora, e uma encomenda paga de R$ 12 a R$ 520 a mais que vender na Feira |
| Alface, couve e rúcula rendem igual | R$ 1.444 por hora as três, antes de descontar a semente. Só muda o espaço na caminhonete |
| Os botões não avisam nada | Encomenda pronta, ração acabando e melhoria possível só aparecem abrindo cada tela |
| Depois do tutorial acaba o rumo | A última meta é "Fim da 0.1" |

## As melhorias, em ordem

| Ordem | Melhoria | Vem de | Tamanho | Versão sugerida |
| --- | --- | --- | --- | --- |
| 1 | A casa libera mais prédios do mesmo tipo | Clash of Clans | médio | 0.1 |
| 2 | Encomendas que crescem, e o caminhão grande | Hay Day, Township | médio | 0.1 |
| 3 | Lista "O que fazer agora" e avisos nos botões | Clash of Clans, Cities: Skylines | pequeno | 0.1 |
| 4 | Cada cultura com um papel | Stardew Valley | pequeno | 0.1 |
| 5 | Vizinhança que ajuda, com mapa colorido | Kairosoft, SimCity, Cities: Skylines | médio | 0.2 |
| 6 | Cozinha da fazenda | Hay Day | médio | 0.2 |
| 7 | Reconstruir a vila | Stardew Valley | grande | 0.2 |
| 8 | Escolher um caminho a cada nível | Cities: Skylines II | médio | 0.3 |
| 9 | Concurso anual da região | Kairosoft | médio | 0.3, com o ranking |

As quatro primeiras resolvem o que travava e quase não pedem desenho novo.

### 1. A casa libera mais prédios do mesmo tipo

No Clash of Clans, o Centro da Vila decide quantas construções de cada tipo você pode ter. Aqui esse papel fica com a casa, que antes só dava velocidade ao andar.

- Reformar a casa libera a **segunda** granja e a segunda construção de cada lavoura. Na 0.1 só existe essa obra, então o limite é dois.
- A segunda custa o dobro da primeira.
- O nível 6 passou de 210 mil para 150 mil de experiência.
- No simulador, com as duas mudanças, **sempre há algo para comprar até o nível 6**. Ele chega em cerca de 8 horas jogando direto, ou em 40 horas entrando 3 vezes por dia. Com 200 mil, as compras acabavam antes.
- Falta conferir os níveis 7 em diante na página 03 quando eles forem programados.

### 2. Encomendas que crescem, e o caminhão grande

No Hay Day, o quadro de pedidos é a principal razão para produzir coisas diferentes. No Township, o trem e o avião somam um pedido maior, montado aos poucos.

- A quantidade pedida acompanha o que a fazenda produz: pequena (uns 10 minutos de produção), média (30) e grande (1 hora e meia).
- Pede só o que o jogador já consegue produzir, com um item difícil de vez em quando.
- Paga de 30% a 60% acima, como hoje, e as grandes dão também um móvel.
- **Caminhão da cooperativa:** uma vez por dia chega um pedido de 6 a 9 caixas. Enche-se uma de cada vez. Cada caixa paga na hora, e completar tudo dá um prêmio. Ir embora incompleto não tem castigo.

### 3. Lista "O que fazer agora" e avisos nos botões

O menu de construção do Clash of Clans lista as melhorias possíveis, e tocar em uma leva a câmera até o prédio. O Cities: Skylines ajuda a achar o problema antes de ele crescer.

- Tocar na meta, no alto da tela, abre uma lista curta: o que está parado, o que está pronto e o que já dá para melhorar.
- Tocar em uma linha leva a câmera até lá, com as opções abertas.
- Uma bolinha com número aparece em Vender (encomenda ou caixa pronta), Insumos (acaba em menos de 30 minutos) e Equipe (prédio sem ninguém).
- "Repor tudo" em Insumos compra com um toque o que falta para 4 horas. Se o dinheiro não dá, oferece menos horas.
- A primeira reforma da casa sobe na lista quando ela é o que impede o segundo prédio.

### 4. Cada cultura com um papel

No Stardew Valley, as plantas se diferenciam por tempo, preço e época. Como cada cultura virou uma construção, cada uma precisa de um motivo para existir.

| Cultura | Papel | Como funciona |
| --- | --- | --- |
| Alface | para quem está jogando | mais barata, enche em 30 minutos e rende R$ 1.500 por hora |
| Couve | para quem vai sair | enche em 4 horas sem funcionário e rende R$ 1.700 por hora |
| Rúcula | para vender bem | rende R$ 1.800 por hora, mas só a Feira, as encomendas e a cooperativa compram |
| Milho | para a própria fazenda | vira ração, como hoje |

### 5. Vizinhança que ajuda, com mapa colorido

Em Pocket Harvest, da Kairosoft, há dezenas de combinações entre construções vizinhas. No SimCity, os serviços cobrem uma área. Isso dá motivo para planejar as quadras.

- Exemplos: composteira perto da lavoura, milharal perto da granja, poço no meio das hortas, espantalho contra lagarta, apiário perto do pomar. Cada um dá 5%, até 15% por prédio.
- Ao construir ou mover, o chão fica verde onde há ajuda e mostra o quanto. O jogador descobre as combinações, que ficam guardadas no Diário.
- **Só bônus, nunca castigo.** No SimCity BuildIt, uma análise critica justamente ter de rearrumar tudo a cada novidade.

### 6. Cozinha da fazenda

No Hay Day, o ovo vende, mas vira também um produto mais caro. No nosso plano, a primeira transformação só chega no nível 16, com a queijaria. É tarde.

- Prédio pequeno no nível 6 ou 7: ovo e milho viram bolo de fubá, milho vira pamonha, couve e ovo viram torta.
- Fila de 3 receitas, de 5 minutos a 2 horas. Continua com o jogo fechado.
- Vale uns 40% a mais que os ingredientes e aparece nas encomendas melhores.

### 7. Reconstruir a vila

No Stardew Valley, o Centro Comunitário transforma "junte estas coisas" em um objetivo de longo prazo. Serve para depois do tutorial.

- A vila da Jussara tem coreto, escola, capela e ponte precisando de reforma. Cada obra pede um conjunto de produtos da fazenda.
- Terminar uma obra muda a vila e dá algo fixo: a ponte encurta a viagem, a escola traz mais encomendas, o coreto traz a festa.

### 8. Escolher um caminho a cada nível

No Cities: Skylines II, cada marco dá pontos para gastar em árvores de melhoria. Aqui seria 1 ponto por nível, em três caminhos: Lavoura, Bichos e Comércio. Dá para abrir tudo com o tempo, e a ordem deixa cada fazenda diferente.

### 9. Concurso anual da região

Os jogos da Kairosoft fecham o ano com um ranking. Uma vez por semana, o jogador inscreve um produto contra fazendas vizinhas inventadas e ganha troféu para a estante. Funciona sem internet e prepara o ranking de verdade da 0.3.

## O que aproveitar de cada jogo

| Jogo | Já temos | Trazer | Deixar de fora |
| --- | --- | --- | --- |
| Hay Day | encomendas, vendas, funcionários | pedidos que crescem, caixas, cozinha | diamantes para pular espera |
| Clash of Clans | melhorar prédio, coletar | casa como centro, lista de melhorias, visita à fazenda de outros (0.3) | ataque e roubo entre jogadores, obra de vários dias |
| SimCity | quadras, caminhos, prédio isolado para | área de ajuda dos prédios | poluição e castigo por rearrumar |
| Cities: Skylines | dois tipos de visão, distância até o paiol | mapa colorido, caminhos de melhoria | trânsito detalhado |
| Stardew Valley | personagem, casa, andar pela fazenda | papel de cada planta, reconstruir a vila | dia curto e energia que acaba |
| Kairosoft | bonequinhos, equipe com atributos | combinações entre vizinhos, concurso | fim de jogo por tempo |
| Township | entregas | pedido grande montado aos poucos | eventos que pressionam a jogar todo dia |

Depósito cheio continua só parando a produção, com a "Busca na fazenda" sempre comprando. Limite de estoque que obriga a juntar peças raras é, segundo uma análise do SimCity BuildIt, talvez o recurso mais odiado do gênero.

## Fontes

- Hay Day: [Deconstructor of Fun](https://www.deconstructoroffun.com/blog//2013/01/behind-success-of-hay-day.html), [guia de pedidos e estoque](https://tipsandtricksfor.com/hay-day-tips-and-tricks-guide/), [ajudantes](https://hayday-forum.de/lexicon/entry/1461-farm-helpers/)
- Clash of Clans: [menu de construção de 2026](https://trophycoach.com/clash-of-clans/guides/clash-of-clans-new-ui-2026-where-did-my-buttons-go). O papel do Centro da Vila é conhecimento geral do jogo, sem fonte consultada.
- SimCity BuildIt: [Deconstructor of Fun](https://www.deconstructoroffun.com/blog//2015/02/simcity-buildit-nice-town-but-would-you.html), [controle da progressão](https://gamedeveloper.com/design/progression-control-in-sim-city-buildit)
- Cities: Skylines: [mapas de informação](https://admin-forum.paradoxplaza.com/forum/developer-diary/cities-skylines-dev-diary-9-info-views.833752/post-18849702), [progressão do II](https://www.paradoxinteractive.com/games/cities-skylines-ii/features/game-progression)
- Stardew Valley: [análise do ciclo e dos conjuntos](https://medium.com/super-jump/what-makes-a-game-about-mundane-chores-hopelessly-addictive-ab136266ebcf). As diferenças entre plantas são conhecimento geral do jogo.
- Kairosoft: [combinações](https://kairosoft.wiki.gg/wiki/Combos_(Pocket_Harvest)) e [manual](https://kairosoft.wiki.gg/wiki/Transcript:Manual_(Pocket_Harvest)) de Pocket Harvest
- Township: [Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2020/10/13/how-playrix-township-became-a-billion-dollar-game)
