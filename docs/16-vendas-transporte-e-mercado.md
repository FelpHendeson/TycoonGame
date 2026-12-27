# 16. Vendas, transporte e mercado

Pedido do Felipe em 26/12/2026: o jogador lida com o transporte de tudo, desde a caminhonete do começo até os caminhões grandes e refrigerados. Ele tem uma lista de clientes e descobre o que compensa mais.

## Caminho do produto

**Prédio → depósito → garagem → estrada → cliente → dinheiro.** Na volta, o mesmo veículo pode trazer insumos (21).

Produto e insumo são contados em **cargas**. Uma carga é uma caixa grande: 40 ovos, 10 frangos vivos ou 1 tambor de leite.

## Dentro da fazenda

- Quem trabalha no prédio leva a produção até o depósito pelos caminhos.
- **Distância conta.** Prédio na mesma quadra do depósito rende 100%. Cada quadra a mais tira 2%, até o máximo de 10%. Um segundo depósito resolve, e piso melhor corta a perda pela metade.
- Prédio que transforma recebe do depósito o que precisa, pelo mesmo caminho.
- Tudo aparece na tela: carrinho de mão, carroça, tratorzinho e, no fim, esteira.
- O depósito guarda de 8 a 20 horas de produção. Produto que precisa de frio pede câmara fria.
- Nada estraga com o jogo fechado. Produto fresco vendido logo ganha 10% a mais.

## Frota

| Veículo | Libera | Cargas | Leva |
| --- | --- | --- | --- |
| Caminhonete velha | nível 1, já está no terreno | 10 | caixas e gaiolas |
| Caminhonete nova | nível 6 | 20 | caixas, gaiolas e ração |
| Caixa de peixe vivo, com oxigênio | nível 9 | usa a caminhonete | peixe vivo |
| Furgão refrigerado | nível 10 | 30 | leite, queijo, verdura |
| Caminhão refrigerado | nível 16 | 60 | leite, queijo e conservas em volume |
| Caminhão graneleiro | nível 18 | 80 | grãos, ração e adubo |
| Caminhão boiadeiro | nível 18 | 60 | animais vivos |
| Caminhão-tanque de peixe | nível 18 | 60 | peixe vivo em volume |
| Carreta, seca ou refrigerada | nível 30 | 200 | grandes contratos |

- O veículo só leva o que combina com ele. O jogo mostra qual serve antes de aceitar a venda.
- No começo quem dirige é o seu Anselmo, de graça. Depois, cada veículo a mais pede um motorista.
- A **garagem** é um prédio: começa com 2 vagas e cresce em 4 estágios. Precisa de caminho até a porteira, como todo o resto.
- Combustível é cobrado por minuto rodado e já aparece descontado. Não existe tanque vazio nem carro quebrado na estrada.
- Dá para melhorar carga, velocidade e pintura.

## Clientes

Cada cliente tem uma ficha: o que compra, preço, distância, quantidade por vez e veículo que aceita.

| Cliente | Preço | Viagem de ida | Compra |
| --- | --- | --- | --- |
| Busca na fazenda | 90% | nenhuma | tudo, sem limite |
| Dona Zuleide, na porteira | 100% | nenhuma | pouco de tudo |
| Padaria do Largo | 110% | 1 min | ovos, leite, mel |
| Feira | 120% | 2 min | frescos, em horários do dia |
| Restaurante da estrada | 140% | 4 min | pouco volume, qualidade alta |
| Merenda da escola | 115% | 2 min | verdura, ovo, fruta e leite, com pedido fixo |
| Abatedouro do bairro | 100% | 2 min | aves vivas, até 20 cargas |
| Abatedouro regional | 115% | 8 min | aves, gado e ovelhas vivos, a partir de 30 cargas |
| Peixaria | 110% | 3 min | peixe vivo |
| Pesqueiros da região | 130% | 6 min | peixe vivo, espécies pedidas |
| Laticínio | 105% | 5 min | leite em volume |
| Cooperativa | 95% | 5 min | grãos e leite, sem limite |
| Atacado | 100% | 10 min | tudo, a partir de 60 cargas |
| Exportação | 180% | 30 min | só marca própria, nível 44 |

A porcentagem é sobre o preço base do produto. **Rúcula** só vende na Feira, nas encomendas e no caminhão da cooperativa.

### O que compensa mais

O cartão da venda mostra **quanto sobra** e **quanto sobra por minuto de viagem**. Exemplo com 10 cargas de ovos na caminhonete velha:

| Cliente | Sobra, já sem combustível | Ganho por minuto, comparado a "busca na fazenda" |
| --- | --- | --- |
| Busca na fazenda | R$ 3.240 |  |
| Dona Zuleide | R$ 3.600 |  |
| Padaria do Largo | R$ 3.944 | R$ 352 |
| Feira | R$ 4.288 | R$ 262 |
| Restaurante da estrada | R$ 4.976 | R$ 217 |

Com pouca produção, o restaurante vale mais. Com o depósito cheio, várias viagens curtas rendem mais do que uma longa. Conta em `balanceamento/logistica.py`.

- **Confiança:** cada cliente vai de 0 a 5 corações. Entregar certo sobe. Com mais confiança, compra mais por vez e paga até 10% a mais.
- **Clientes novos** aparecem com o nível e com a fama da fazenda.
- **Rota:** a partir do nível 14, um veículo pode visitar até 3 clientes na mesma viagem.
- **Volta carregada:** passar no fornecedor na volta economiza o frete do insumo.

## Preço que se mexe

- Vender muito do mesmo produto ao mesmo cliente derruba o preço até 40%. Volta ao normal em cerca de 6 horas.
- Uma seta verde ou vermelha mostra o momento. Não há gráfico de bolsa.
- "Busca na fazenda" tem preço fixo e nunca acaba. **Ninguém fica preso com o depósito cheio.**

## Animais: só venda viva

O jogador **não abate**. Quem quiser vender para carne manda os animais vivos para um abatedouro, escolhendo na lista de clientes. O caminhão sai e o dinheiro volta. Não existe frigorífico na fazenda, nem cena, nem carne no estoque.

Quem fica só com ovos, leite, lã, lavoura e turismo chega ao fim do jogo do mesmo jeito.

## Encomendas e contratos

- **Encomenda:** três no quadro. Pagam de 30% a 60% acima, sem punição por recusar. Só pede o que a fazenda já produz.
- **Tamanho do pedido:** acompanha a produção da fazenda. Pequeno leva 10 minutos, médio 30 e grande 1 hora e meia. Os grandes dão também um móvel.
- **Guardar:** separa no paiol o que o pedido precisa, para a venda comum não levar.
- **Caminhão da cooperativa:** do nível 4 em diante, vem uma vez por dia e fica 20 horas na porteira. São de 6 a 9 caixas, de uns 45 minutos de produção cada. Cada uma paga 25% acima, na hora. Completar todas dá mais 30% e um prêmio. Ir embora incompleto não tem castigo.
- **Contrato:** a partir do nível 18, entrega diária por 7 dias, com bônus no fim. Falhar só perde o bônus.
- **Marca própria:** no nível 44, o jogador escolhe nome e rótulo.

## Com o jogo fechado e no automático

- Entrega que já saiu chega e paga.
- Veículo com motorista repete a rota escolhida enquanto houver produto.
- O **gerente** (nível 24) escolhe o cliente que compensa mais, dentro das regras do jogador. Antes disso, a escolha é do jogador.

## Na versão 0.1

Caminhonete velha, garagem, cinco clientes (busca na fazenda, Dona Zuleide, padaria, feira e abatedouro do bairro), encomendas, caminhão da cooperativa e compra de insumos. Confiança, preço que se mexe e o segundo veículo entram na 0.2.

## Para onde vai o dinheiro

Terreno, prédios, melhorias, casa, roupas, frota, insumos, equipe, defesas e decoração. A simulação reserva 25% da renda para casa, roupas e decoração.
