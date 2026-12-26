# 13. Prompts das imagens

Prompts usados e prompts prontos para a 0.1. O processo e a especificação estão na 06. Usar o aplicativo do ChatGPT no computador do Felipe, na conversa "Imagem de fazenda em pixel art".

## Prefixo padrão

```txt
Pixel art para jogo de fazenda, visão de cima levemente inclinada (top-down 3/4, ortográfica, NÃO isométrica), blocos de 16x16 pixels, pixels grandes e nítidos, poucas cores por objeto, contorno escuro colorido. Bonequinhos cabeçudos e fofos, olhos de pontinho, com balões de ícone. Grama natural em 3 ou 4 tons, com textura, sem verde neon. Terra avermelhada, sombras suaves, luz de cima à esquerda, interior do Brasil. Sem texto, sem logotipo, sem marca d'água.
```

Para peças que serão recortadas, acrescentar:

```txt
Objeto único centralizado, com margem, sobre fundo liso magenta #FF00FF, sem sombra no fundo.
```

## Imagens de teste já geradas

Em 26/12/2026, na ordem.

**01-sitio-brasil**

```txt
Mockup de uma tela de jogo mobile de fazenda. Começo do jogo, um terreno pequeno no meio do mato, no interior do Brasil. No canto superior esquerdo, uma casinha de roça velha e quase em ruínas, de alvenaria caiada descascada, telhado de telha de barro com buracos, janela azul quebrada e varandinha torta. À direita, um galinheiro pequeno de madeira e tela com umas dez galinhas caipiras e ninhos. Embaixo, uma hortinha com canteiros de alface e couve. Chão de terra vermelha com capim alto, cerca de arame com mourões, uma bananeira, um ipê-amarelo e uma mangueira. Um personagem pequeno de chapéu de palha andando na trilha.
```

**02-sitio-neutro**

```txt
Mesma câmera, composição, estilo e escala, numa fazendinha de fantasia genérica, sem ser de nenhum país. Casinha de madeira velha com telhado de tábuas e chaminé torta, galinheiro, hortinha de cenouras e repolhos, grama verde viçosa, trilha marrom, cerca de madeira, carvalhos, pinheiros e flores do campo.
```

**03-personagens**

```txt
Folha de personagens para a tela de guarda-roupa. Três adultos originais de corpo inteiro: jogador homem de uns 30 anos com camisa xadrez, jeans, botina e chapéu de palha; jogadora mulher de uns 30 anos com camiseta clara, jardineira jeans, galocha e cabelo preso; Jussara, uns 25 anos, técnica agrícola, pele morena, cabelo cacheado escuro com lenço amarelo, camisa verde, calça cáqui, botas e prancheta. Embaixo de cada um, a versão bonequinho 32x48 de frente, de lado e de costas.
```

**04-fazenda-final**

```txt
Mesma propriedade no fim do jogo, vista de mais longe: sede reformada, granja grande, curral, ovelhas, lavouras de milho e café, pomar, silo, queijaria, caminhonete e caminhão, alojamento, pousada, viveiro de pavões, recintos seguros com onça-pintada e leão, visitantes nas trilhas.
```

### Arte de dentro do jogo

**05-jogo-inicio:** começo do jogo no estilo do prefixo novo, com casa e galinheiro minúsculos e muito terreno vazio. O chão saiu verde demais.

**06-criacao-galinhas**

```txt
Mesmo estilo, com a grama corrigida. Três áreas de galinhas: um cercado só de poedeiras com ninhos; um cercado de reprodução com galo, galinha chocando e pintinhos; e galinhas soltas no pasto com outro galo em cima do mourão. Galinheiro médio, casinha arrumada, o jogador com cesta de ovos e a guia de lenço amarelo com prancheta.
```

**07-evolucao-construcoes**

```txt
Folha mostrando como as construções começam pequenas e crescem muito, com o mesmo tamanho de pixel. Fileira de cima, a granja: galinheirinho minúsculo; galinheiro médio com rampa e cercado; granja comprida com silo; complexo avícola enorme com galpões ligados, silos, esteira e doca. Fileira de baixo, a casa: casinha em ruínas; casa de sítio com varanda; sede de dois andares; casarão com mirante, alas e piscina. O mesmo bonequinho ao lado de cada estágio para mostrar a escala.
```

### Visual novo, da 0.1.2

As folhas 08 a 18, em `arte/2026-12-26-visual-novo`, saíram da mesma conversa. Os pedidos não foram guardados palavra por palavra. A receita que funcionou:

- pedir as peças "EXATAMENTE no mesmo traço" da imagem 08-referencia;
- fundo liso `#FF00FF`, sem sombra no fundo;
- grade fixa, dizendo quantas colunas e linhas e o que vai em cada casa;
- uma folha por assunto: construções, natureza, objetos, chão, ícones, gente, roupas, cabeças, móveis e historinha.

## Lote 1 da 0.1: prédios

| Arquivo | Descrição após o prefixo |
| --- | --- |
| casa-1 | casinha de roça em ruínas, 4 × 4 blocos |
| casa-2 | a mesma casinha com telhado fechado e porta nova, ainda 4 × 4 blocos |
| granja-1 | galinheiro pequeno de madeira velha e tela, 4 × 4 blocos |
| granja-2 | galinheiro médio com rampa, ninhos e bebedouro, 10 × 4 blocos |
| horta-1 | dois canteiros de terra, vazios, 4 × 4 blocos |
| horta-2 | cinco canteiros com borda de madeira e regador, 10 × 4 blocos |
| milho-1 | quadra de milho baixo, 4 × 4 blocos |
| milho-2 | quadra de milho alto com espantalho, 10 × 4 blocos |
| garagem-1 | garagem simples de madeira com 2 vagas, 4 × 4 blocos |
| caminhonete-1 | caminhonete velha e simpática, de lado, de frente e de costas, vazia e com caixas |
| deposito-1 | paiol pequeno com sacos de ração, 4 × 4 blocos |
| composteira-1 | três baias de madeira com adubo, 4 × 4 blocos |
| animais-1 | galinha branca, vermelha e carijó, galo, pintinho e galinha chocando no ninho |

## Lote 2 da 0.1: retratos

Jogador, jogadora e Jussara feliz, preocupada, rindo e explicando. Usar a imagem 03 como referência na mesma conversa.

## Lote 3 da 0.1: historinha

Os quatro quadros da 11, com 480 × 270 pixels, mais detalhados que o mapa.

## Lote 4 da 0.1: ícones

Ovo, frango, alface, couve, rúcula, milho, ração, moeda, experiência, casa, equipe, vender, construir, coletar, regar, plantar, defesa, encomenda, bicicleta, terreno. Também galo, choco, pintinho, favorita e balões de aviso. Fundo magenta e leitura em 16 × 16.

## O que não pedir à IA

Blocos de chão que se repetem, cercas com encaixe, animações completas e peças de roupa em 4 direções. São feitos à mão ou por código sobre a base aprovada.
