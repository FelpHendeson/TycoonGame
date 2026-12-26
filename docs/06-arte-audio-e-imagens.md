# 06. Arte, áudio e geração de imagens

> ✅ Decidido pelo Felipe em 26/12/2026: pixel art, mais detalhada em alguns pontos e menos em outros. Ambientação no interior do Brasil. Dentro do jogo, a arte puxa para Stardew Valley, com um pouco dos jogos da Kairosoft. As construções começam pequenas e crescem muito.

> 🎨 Desde a 0.1.2, vale o visual novo aprovado em 26/12/2026: arte com 32 pixels por bloco, mostrada pela metade, e todas as peças geradas no mesmo estilo. Onde esta página diz outra coisa sobre tamanho de peça ou desenho por código, vale o que está na [10](10-versoes-plano-e-testes.md#012-visual-novo-no-jogo-inteiro-26122026).

## O que aproveitar das referências

| De onde | O que levar | O que não levar |
| --- | --- | --- |
| Stardew Valley | câmera de cima inclinada, blocos de 16, chão com textura e variação, cores naturais, estações bem marcadas | personagens, construções e móveis de lá |
| Kairosoft | bonequinhos cabeçudos e cheios de expressão, balões de ícone, muita gente andando, prédios com cara de brinquedo, comemoração a cada conquista | a vista isométrica e o visual das telas |

São inspirações de clima e técnica. Todos os desenhos são originais, e os prompts descrevem características, sem citar nome de jogo ou artista.

A imagem **06-criacao-galinhas** é a referência da arte dentro do jogo, aprovada pelo Felipe em 26/12. A organização muda: tudo alinhado na malha, com caminhos retos e quadras. A planta de exemplo está em [`arte/2026-12-26-quadras/planta-quadras.png`](../arte/2026-12-26-quadras/planta-quadras.png). As imagens 01 a 04 são arte conceitual e servem para abertura, divulgação e telas de fase nova.

## Imagens de teste

Estão nas pastas `arte/2026-12-26-teste` (01 a 04) e `arte/2026-12-26-estilo-jogo` (05 a 07). Os prompts estão na 13.

| Arquivo | O que mostra |
| --- | --- |
| 01-sitio-brasil | começo do jogo no interior do Brasil |
| 02-sitio-neutro | a mesma cena em uma fazenda de fantasia sem país |
| 03-personagens | jogador, jogadora e Jussara, em versão detalhada e bonequinho |
| 04-fazenda-final | a fazenda do fim do jogo |
| 05-jogo-inicio | primeiro teste da arte de dentro do jogo. Personagens bons como base, chão descartado por ser chapado e forte demais |
| 06-criacao-galinhas | arte de dentro do jogo, com cercados, galo e pasto |
| 07-evolucao-construcoes | granja e casa em quatro tamanhos |

São ilustrações de direção, não peças prontas para o jogo. Os blocos não caem exatamente na grade de 16 pixels e cada imagem tem centenas de milhares de cores. As peças finais passam pelo processo abaixo.

## Especificação

| Item | Regra |
| --- | --- |
| Câmera | de cima, com leve inclinação, sem perspectiva. Não isométrica. |
| Bloco | 16 × 16, ampliado 3 ou 4 vezes na tela |
| Personagem no mapa | 16 × 32, cabeça grande, em 4 direções |
| Retrato e guarda-roupa | 96 × 144, com bem mais detalhe |
| Prédios | em 4 estágios, só nos cinco tamanhos da 02. O desenho pode subir além da base, mas nunca para os lados |
| Caminho | 2 blocos de largura, reto, com esquina, cruzamento e ponta |
| Balões de ícone | 16 × 16, em cima da cabeça |
| Luz | de cima, à esquerda |
| Contorno | marrom escuro, 1 pixel, nunca preto puro |
| Paleta | até 48 cores no mapa e mais 16 para pele e roupa |
| Escala | sempre inteira, sem suavizar |

### Onde ter mais e menos detalhe

- **Mais:** guarda-roupa, retratos em conversa, historinha de abertura, tela de fase nova.
- **Médio:** prédios e animais.
- **Menos:** chão, mato, cercas e tudo o que se repete.

## Paleta da interface

| Uso | Cor | Contraste conferido |
| --- | --- | --- |
| Fundo dos painéis, creme | #FFF6E0 | base |
| Texto, café | #3B2A1E | 12,7:1 sobre o creme |
| Texto secundário | #6B5444 | 6,6:1 sobre o creme |
| Confirmar, folha | #2F7D32 | 5,1:1 com texto branco |
| Destaque, barro | #A8452A | 5,9:1 com texto branco |
| Dinheiro e nível, sol | #F6C445 | 8,4:1 com texto café |
| Desativado, palha | #E6D9BF | 5,1:1 com texto secundário |

Letra: Baloo 2 nos títulos e números, Nunito nos textos. Conferir a licença ao baixar.

## Processo com o GPT

1. Usar o **aplicativo do ChatGPT** no computador do Felipe, como o Felipe pediu. Não usar navegador.
2. Manter tudo na mesma conversa, porque o estilo se mantém melhor.
3. Gerar em lotes de até 8. Se aparecer limite, login ou verificação, parar e avisar.
4. Reduzir para o tamanho real, travar na paleta e limpar à mão.
5. Testar dentro do jogo, em escala inteira, ao lado das peças aprovadas.
6. Mostrar uma folha com o lote ao Felipe. Só entra o que ele aprovar.

### O que a IA faz bem e mal

| Faz bem | Faz mal |
| --- | --- |
| cenas de direção, retratos, prédios isolados, ícones | encaixe perfeito de blocos, animação quadro a quadro, a mesma roupa em 4 direções |

Por isso o chão e as cercas serão desenhados por código ou à mão, e as animações do bonequinho partem de uma base única com camadas. Detalhes na 17.

## Quantidade da 0.1

| Tipo | Quantidade |
| --- | --- |
| Chão, caminho, cerca e água | 1 conjunto com cerca de 60 blocos |
| Casa por fora, 2 obras | 2 |
| Casa por dentro, piso, parede e móveis | 20 |
| Granja, horta, milharal, 2 estágios de tamanho | 6 |
| Galinha em 3 cores, galo, pintinho, cachorro, teiú | 7, com andar e parado. Galinha também choca e cisca |
| Cercado, portão, ninho, poleiro e cocho | 8 |
| Garagem, depósito, composteira e caminhonete em 3 direções | 6 |
| Corpos, 2, e peças de roupa | 14, em 4 direções |
| Retratos: jogador, jogadora, Jussara com 4 expressões | 6 |
| Árvores, mato e pedras | 12 |
| Ícones | 30 |
| Quadros da historinha | 4 |

## Critérios de aceite

- [ ] Reconhecível no zoom mais distante
- [ ] Mesma câmera, luz e contorno
- [ ] Dentro da paleta e da grade
- [ ] Sem texto, marca ou elemento estranho
- [ ] Original: sem personagem existente, pessoa real ou nome de artista no prompt

## Arquivos

- Original em `assets/raw/`, final em `public/assets/` como folha PNG.
- Registro em `assets/MANIFEST.json`: arquivo, prompt, data e situação.

> No repositório ficou assim: originais em `arte/`, peças finais em `public/arte/` e a montagem em `tools/arte/montar.py`. O registro em MANIFEST.json não foi feito.

## Áudio

Viola e percussão leve de dia, grilos à noite, sanfona nas festas. Cada animal tem som próprio, curto e baixo. Som com licença que permita uso comercial, guardada no repositório. O jogo precisa ser bom também no mudo.

## Orçamento de tamanho

Até 15 MB de imagem e som na 0.1. A web carrega primeiro a fase 1.
