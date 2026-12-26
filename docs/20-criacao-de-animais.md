# 20. Criação de animais

Pedido do Felipe em 26/12/2026: se tem galinha, tem galo. O jogador decide se reproduz ou não, cria umas no cercado e outras soltas, e escolhe quem vende, quem abate e quem fica.

## A ideia central: lotes

Os animais vivem em **lotes**. Um lote é um cercado ou uma área de pasto, com regras próprias. O jogador pode ter vários lotes da mesma espécie, cada um com um objetivo.

Cada lote tem quatro escolhas:

| Escolha | Opções |
| --- | --- |
| Onde vivem | cercado ou soltos |
| Galo | nenhum, um ou mais |
| Reprodução | desligada, ligada até encher, ou número certo de filhotes |
| Destino de cada grupo | ficar, vender ou mudar de lote |

Todo cercado precisa de caminho até a porteira para produzir. No pasto, basta a porteira dele. Isolado, o lote para, mas os animais ficam bem. Regra completa na 02.

São botões grandes no cartão do lote, com o resultado previsto antes de confirmar. Quem não quiser mexer usa um dos modelos prontos.

### Modelos prontos

| Modelo | O que faz |
| --- | --- |
| Só ovos | sem galo, recolhe todos os ovos |
| Aumentar a criação | um galo, choca até encher, fêmeas ficam e machos esperam decisão |
| Criar para vender | um galo, vende os jovens vivos quando crescem |
| Criar para o abatedouro | um galo, vende os adultos vivos ao abatedouro que compensar mais |
| Solta no pasto | vive solta, vale mais e reproduz se houver galo por perto |

## Galo e reprodução

- Galinha bota ovo **com ou sem galo**. Sem galo, o ovo nunca vira pintinho. É assim na vida real e a Jussara explica isso.
- Um galo dá conta de até **12 galinhas**, a proporção recomendada pela Embrapa. Passou disso, parte dos ovos não é fértil.
- Dois galos no mesmo cercado brigam e a fertilidade cai. No pasto aberto há espaço, e não brigam.
- Com galo e reprodução desligada, o jogo recolhe os ovos antes do choco.
- O galo canta de manhã, avisa de gavião e pode ganhar nome.
- O jogo começa com 10 galinhas e **um galo velho** que canta na hora errada.

## Do ovo ao adulto

Um dia real vale 6 minutos no jogo. A ordem e a proporção são as da vida real.

| Fase | Na vida real | No jogo |
| --- | --- | --- |
| Choco | 21 dias | 2 horas |
| Pintinho | até 30 dias | 3 horas |
| Jovem | 31 a 60 dias | 3 horas |
| Adulto para venda | 61 a 120 dias | 6 horas |
| Primeira postura | 18 a 22 semanas | 2 horas depois |

- Uma ninhada tem 12 ovos. Nascem machos e fêmeas, meio a meio, com sorte.
- **Choco natural:** a galinha para de botar enquanto choca e cuida dos pintinhos.
- **Chocadeira** (nível 6): ninguém para de botar, e dá para chocar várias ninhadas.
- Crescimento continua com o jogo fechado, até o lote encher.

## Cercado ou soltas

|  | Cercado | Soltas |
| --- | --- | --- |
| Espaço | pouco | três vezes mais terreno |
| Coleta | um toque recolhe tudo | ovos espalhados, 1 em cada 10 fica escondido |
| Preço do ovo | normal | caipira, 25% a mais |
| Bem-estar | sobe com poleiro, banho de areia e limpeza | já começa alto |
| Predadores | cerca protege | mais visitas de teiú, raposa e gavião |
| Reprodução | só com galo no lote | com qualquer galo solto por perto |

À noite, as soltas voltam para o galinheiro se houver vaga. Achar ovos escondidos é um passatempo do Modo Fazendeiro.

## Quem fica e quem vai

O jogador define uma regra para cada grupo do lote: fêmeas jovens, machos jovens, adultos e galinhas antigas.

| Destino | O que acontece |
| --- | --- |
| Ficar | vira poedeira ou galo do lote |
| Mudar de lote | vai sozinho para outro cercado ou pasto |
| Vender pintinho | rápido e barato |
| Vender vivo | espera crescer. O comprador pode ser um vizinho, um criador ou um abatedouro, na lista de clientes da 16 |
| Perguntar | junta tudo e pergunta uma vez por dia |

- **Perguntar** é o padrão. O jogo nunca vende por conta própria sem uma regra do jogador.
- **Coração de favorita:** animal marcado nunca é vendido.
- **Lote cheio:** a reprodução pausa. Nenhum animal sofre ou some por falta de espaço.
- **Galinhas antigas** botam 20% menos depois de cerca de 60 dias de jogo. Podem ficar, ir para o pasto de aposentadas (dá Encanto na fase 5) ou ser vendidas.
- O jogador não abate. Só vende animais vivos, e o abatedouro é um cliente como os outros. Quem não quiser pode esconder os abatedouros nas configurações.

## Quanto rende cada caminho

Por vaga ocupada e por hora, já sem a ração. Conta feita com o arquivo `balanceamento/criacao_galinhas.py`.

| Caminho | R$ por vaga por hora |
| --- | --- |
| Só ovos, sem galo | 90 |
| Só ovos, com galo | 83 |
| Ovos caipiras, soltas | 98 |
| Vender pintinho, choco natural | 79 |
| Vender frango vivo, choco natural | 95 |
| Vender galinha pronta para botar | 96 |
| Vender pintinho, com chocadeira | 104 |
| Vender frango vivo, com chocadeira | 99 |

As escolhas ficam próximas de propósito. Soltas ganham mais por ave, mas gastam mais terreno. Ninguém precisa vender para abatedouro para avançar.

Preços de partida: ovo R$ 9, pintinho R$ 165, frango vivo R$ 900, galinha pronta R$ 1.100. Cada galinha bota cerca de 10 ovos por hora de jogo.

## Vagas

| Nível da granja | Vagas no primeiro cercado |
| --- | --- |
| 1 | 12 |
| 4 | 30 |
| 7 | 48 |
| 10 | 66 |

O segundo cercado abre no nível 3 do jogador, com 24 vagas. Pintinho ocupa meia vaga até ficar adulto.

## Raças e cores

- Caipira, branca poedeira, pesada, garnisé e ornamental. Mudam ovos, tamanho e aparência.
- Filhote herda a cor de um dos pais e, às vezes, sai com cor rara para a coleção.
- Trocar o galo com a vizinha traz cores novas. Não há punição por parentesco.

## Com funcionário

O granjeiro segue as regras do lote: recolhe, choca, separa machos e fêmeas, muda de cercado e leva para vender. O capataz avisa quando um lote está cheio ou sem galo.

## As outras espécies

O sistema é o mesmo. Mudam os números, que serão calculados quando cada espécie entrar.

| Espécie | Reprodutor | Destinos |
| --- | --- | --- |
| Codornas e patos | macho no lote | ovos, venda, ornamental |
| Vacas leiteiras | touro ou inseminação pela veterinária | leite, venda, ficar |
| Gado de corte | touro | venda vivo, exposição |
| Ovelhas | carneiro | lã, leite, venda vivo |
| Cavalos | garanhão | passeio, venda, exposição |
| Peixes | berçário | venda vivo, pesque e pague. Tudo na 22 |
| Pavões | macho no viveiro | só exibição |
| Onça e leão | não reproduzem | só exibição, animais resgatados |

## Na versão 0.1

Entram galo, choco natural, pintinhos, dois cercados, pasto aberto, as regras de destino, favorita e venda viva. Chocadeira e raças entram na 0.2.

## Fontes

Proporção de 1 galo para 12 galinhas, choco de 21 dias, ninhada de 12 a 15 ovos, fases de criação, início da postura e briga entre galos: Embrapa, [Criação de galinhas caipiras](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1122469/1/SPOCriacaoGalinhasCaipiras2018.pdf) e [Sistema de produção 4](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/69408/4/sistemaproducao4.PDF). Preços e tempos do jogo são nossos.
