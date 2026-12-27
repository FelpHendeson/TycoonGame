# 10. Versões, plano e testes

Todas as ideias do Felipe estão documentadas. Esta página diz em que ordem elas entram. Uma versão por vez, com aprovação dele antes da seguinte.

## Versões

| Versão | Nome | O que entra | Pronta quando |
| --- | --- | --- | --- |
| **0.0** | Documentação | esta central, com nome, ambientação e escopo confirmados | Felipe libera o desenvolvimento |
| **0.1** | A primeira granja | níveis 1 a 6 | uma pessoa joga 30 minutos sem ajuda e quer continuar |
| **0.2** | O sítio | níveis até 12, casa por dentro, equipe e vendas completas | 5 pessoas jogam por uma semana |
| **0.3** | Conta e ranking | login, nuvem, ranking | progresso passa do celular para a web sem perda |
| **0.4** | Fazenda e agroindústria | níveis até 25, automação completa | a fazenda roda sozinha com gerente |
| **0.5** | Turismo e magnata | níveis até 50, exibição, pousada, onça e leão | a simulação e os testadores chegam ao fim |
| **1.0** | Lançamento | acabamento, conteúdo do fim do jogo, som | no ar, depois da aprovação do Felipe |

## O que entra na 0.1

| Entra | Fica para depois |
| --- | --- |
| Historinha de abertura, com nome da pessoa e da fazenda |  |
| Personagem homem ou mulher, com 12 peças de roupa | guarda-roupa completo (0.2) |
| Modo Fazendeiro e Modo Gestor | pesca (0.2) e outros passatempos (0.4) |
| Granja, horta e milharal, nos estágios 1 e 2 de tamanho | estágios 3 e 4. Pomar, mel, lago de peixes, vacas, ovelhas (0.2). Codornas (0.4) |
| Galo, choco natural, pintinhos, dois cercados, pasto aberto, regras de destino e venda viva | chocadeira e raças (0.2) |
| Terreno com 3 expansões, ou 4 quadras | as outras 21 quadras |
| Malha quadriculada, caminho de terra, marcar quadra e regra da construção isolada | pisos bonitos de caminho (0.2) |
| Casa por fora em 2 obras e interior com 20 móveis | as outras 6 obras e aparências (0.2 a 0.5) |
| Caminhonete, garagem, cinco clientes e encomendas | mais veículos, confiança e preço que oscila (0.2), contratos (0.4) |
| Ração, adubo, fertilizante e composteira | insumos das outras produções, junto com cada uma |
| Teiú, uma praga de horta, cerca e cachorro | os outros eventos (0.2 em diante) |
| 2 funcionários, granjeiro e agricultor | as outras funções |
| Jussara com tutorial e dicas | conversas longas |
| Salvamento no aparelho, já no formato da nuvem | conta e ranking (0.3) |
| APK e web | Play Store, se um dia quiser |

**Por que assim:** a 0.1 testa de uma vez as três maiores dúvidas: se os dois modos funcionam bem juntos, se a pixel art feita com IA fica boa em movimento e se o celular simples aguenta.

## Etapas da 0.1

| Etapa | Entrega |
| --- | --- |
| A. Base técnica | projeto, web no ar e APK no celular do Felipe |
| B. Terreno e personagem | malha, quadras, caminhos e ligação com a porteira. Andar, visão de cima e troca de modo, com desenhos provisórios |
| C. Granja e dinheiro | coletar, vender, melhorar, salvar e render fora do jogo. Galo, choco e destino dos animais. Caminhonete, clientes e ração |
| D. Horta, terreno e casa | plantar, expandir, reformar e mobiliar |
| E. Equipe e teiú | funcionários, defesa e resumo da volta |
| F. Arte e som | troca dos provisórios pelas peças aprovadas |
| G. Historinha, tutorial e teste | 5 pessoas, sem explicação |

## Como a 0.1 ficou no código

Escolhas feitas ao programar. Onde diferem das outras páginas, valem estas para a 0.1, até o Felipe testar.

| Assunto | Como ficou |
| --- | --- |
| Começo | R$ 1.200 no bolso, com a granja já funcionando e 6 ovos para coletar |
| Prêmio de nível | R$ 200 vezes o nível alcançado |
| Cuidar | regar ou cuidar das galinhas rende 10% a mais por 30 minutos, igual nos dois modos |
| Preços das aves | pintinho R$ 290, frango R$ 570, franga R$ 640, adulta R$ 1.000, antes da ração |
| Criação | no máximo 3 lotes, um chocando por vez |
| Galinhas soltas | ovo vale 25% mais e 13% se perdem no pasto |
| Horas até encher sem funcionário | granja e rúcula 1, alface 0,5, couve 4 |
| Quadras novas | R$ 1.500 no nível 3, R$ 6.000 no 4 e R$ 20.000 no 5 |
| Paiol | cada nível soma 1 hora de trabalho aos funcionários com o jogo fechado |
| Feira | sempre aberta |
| Tamanho dos prédios | níveis 1 a 3 em 4 × 4 e níveis 4 a 6 em 10 × 4 |

**Ritmo simulado:** jogando sem parar, nível 3 em cerca de 10 minutos, nível 4 em 1 hora e nível 5 em 2 horas. Ritmo novo na seção da 0.1.5.

**Ainda falta (26/12/2026):** testar em celular de verdade e medir desempenho.

## Como testar com pessoas

Três a cinco pessoas por rodada, no próprio celular, sem ajuda. Observar onde tocam primeiro, qual modo preferem, se entendem o depósito cheio, quando ficam sem saber o que fazer e se voltam no dia seguinte.

## Conferência de cada versão

- [ ] Partida nova do zero
- [ ] Fechar e voltar após 1 minuto, 1 hora e mais que o depósito
- [ ] Relógio atrasado e adiantado
- [ ] Atualizar por cima da versão anterior sem perder o progresso
- [ ] Sem internet, do começo ao fim
- [ ] Trocar de modo durante coleta, construção e evento
- [ ] Prédio movido com funcionário dentro
- [ ] Entrega em andamento ao fechar o jogo, e depósito cheio sem veículo livre
- [ ] Ração acaba com o jogo fechado: produção cai pela metade, sem dívida
- [ ] Caminho apagado: construção para, avisa e volta sem perder nada
- [ ] Ligação ou troca de aplicativo durante uma compra
- [ ] Tela pequena, tablet e computador
- [ ] Som desligado e animação reduzida
- [ ] 20 minutos seguidos sem esquentar demais nem travar

## Riscos

| Risco | Como reduzir |
| --- | --- |
| O jogo é grande demais e nunca fica pronto | versões pequenas que já se jogam. Ideia nova vai para a versão certa, não para a atual |
| Pixel art da IA não encaixa nem anima bem | testar granja e personagem na etapa B, antes de gerar o resto |
| Dois modos dão o dobro de trabalho | mesma simulação e mesmo mapa. Só câmera e controle mudam |
| A 0.1 cresceu com quadras, criação, clientes e insumos | cada etapa já se joga. Se atrasar, composteira e segundo cercado passam para a 0.2 |
| Criação de animais confunde quem está começando | modelos prontos e padrão "perguntar". Observar nos testes |
| Mapa grande pesado no celular | desenhar só o que aparece e medir na etapa B |
| Ranking com trapaça | conferência no servidor, na 0.3 |
| Conta traz obrigação legal | visitante primeiro e revisão antes da 0.3 |
| Perda de progresso | duas cópias locais e migração testada |

## 0.1.1: o que mudou depois do teste do Felipe (26/12/2026)

- Câmera: um dedo arrasta nos dois modos; dois dedos aproximam, afastam e movem a tela.
- Mover: segurar o dedo no prédio e arrastar, ou arrastar direto em Construir.
- Construir: arrastar ou tocar no lugar. O mato que estiver ali sai junto, de graça.
- Corrigido o toque que ficava preso e travava câmera e construção.
- Personagens refeitos a partir da prancha aprovada, com 25 × 44 pixels.
- Versão web: <https://magnata-das-fazendas.vercel.app>

## 0.1.2: visual novo no jogo inteiro (26/12/2026)

Aprovado pelo Felipe em 26/12, depois de reprovar o visual da 0.1.1.

- Todas as peças do jogo no mesmo estilo: chão, mato, prédios, bichos, plantações, pessoas, botões e ícones.
- Arte com 32 pixels por bloco, mostrada pela metade. O mapa e as regras continuam em blocos de 16. Vale sobre a medida de 25 × 44 dos personagens da 0.1.1.
- Historinha, casa por dentro e os 20 móveis redesenhados.
- Guarda-roupa: cabelo, chapéu, camisa, calça e calçado mudam o desenho do boneco, não só a cor.
- Caminhonete aparece de frente, de costas e de lado.
- Ainda falta testar em celular de verdade e medir o desempenho.

## 0.1.3: card informativo dos prédios (26/12/2026)

Pedido do Felipe, que viu a composteira no menu e não tinha como saber para que ela servia.

- Em Construir, tocar em um prédio abre o card: para que serve, quanto rende, do que precisa, dica, espaço e preço. Dali, "Escolher o lugar" segue para o mapa.
- Prédio bloqueado ou sem dinheiro também abre o card e mostra o que falta.
- Prédio pronto tem o botão "Para que serve", com o mesmo card.
- Todo prédio novo precisa do seu card, em `src/data/fichas.ts`. Os testes cobram isso.

## 0.1.4: toque nas construções e uma cultura por horta (27/12/2026)

- Tocar com o símbolo em cima coleta. Sem ele, abre as opções embaixo. Regras na [05](05-interface-e-experiencia-no-celular.md).
- Melhorar ganhou tela própria, com o antes e o depois.
- A horta única virou três: alface (nível 2), rúcula (nível 3) e couve (nível 4).
- Fazenda salva antes disso: a horta vira a da cultura que estava plantada, no mesmo lugar, com o mesmo nível e funcionário. Os testes abrem um save real da 0.1.3.
- Encomenda só pede o que a fazenda já produz.
- Com mais duas hortas, os níveis 5 e 6 chegam mais rápido. Conferir o ritmo no próximo teste.

## 0.1.5: segundo prédio, pedidos que crescem e lista do que fazer (27/12/2026)

- Entram as melhorias de 1 a 4 da [23](23-melhorias-de-fluxo-e-sistemas.md), escolhidas pelo Felipe.
- **Casa:** a primeira reforma libera mais uma granja e uma lavoura de cada tipo, pelo dobro do preço.
- **Pedidos:** o tamanho acompanha a produção. Guardar separa no paiol o que o pedido precisa.
- **Cooperativa:** caminhão uma vez por dia, do nível 4 em diante. Regras na [16](16-vendas-transporte-e-mercado.md).
- **Lista:** a meta no alto abre "O que fazer agora", e os botões ganham números.
- **Culturas:** cada horta tem preço, renda e tempo até encher próprios.
- O nível 6 pede 150 mil de experiência, e não mais 210 mil.
- Fazenda salva antes disso continua valendo. Os pedidos abertos mantêm a quantidade.

**Ritmo simulado, sem nenhum erro do jogador:** jogando direto, nível 4 em 50 minutos, nível 5 em 1 h 40 e nível 6 em 8 horas, sempre com algo para comprar. Entrando 3 vezes por dia, nível 6 em 40 horas. Uma pessoa de verdade demora mais.

**Falta:** conferir esse ritmo em um celular, com alguém jogando.
