# 18. Contas, nuvem e ranking

## Resposta curta sobre ficar logado sem internet

**É certo e é seguro, desde que feito assim:** o celular guarda uma chave de renovação da sessão em área protegida, e o jogo salva tudo no próprio aparelho. Sem internet, o jogo nem pergunta de conta. Quando a internet volta, ele renova a sessão e envia o progresso.

O que não se faz: guardar a senha no aparelho.

## Como funciona

1. O jogador começa como **visitante**, sem cadastro. O jogo fica completo.
2. Quando quiser, cria conta para proteger o progresso e entrar no ranking. Proposta: Google e e-mail com código.
3. O progresso de visitante passa para a conta.
4. Depois disso, continua logado até sair por vontade própria.

Proposta de serviço: **Supabase**. As sessões [não vencem por padrão](https://supabase.com/docs/guides/auth/sessions). O token de acesso dura 1 hora e é renovado por outro, de uso único, que não expira.

| Item | Plano gratuito |
| --- | --- |
| Usuários ativos por mês | 50.000 |
| Banco de dados | 500 MB |
| Tráfego | 5 GB por mês |
| Pausa | após 1 semana sem uso |

A pausa não atrapalha o jogo, que funciona sem servidor, mas para o ranking e a nuvem até alguém reativar. O plano pago começa em US$ 25 por mês. [Preços](https://supabase.com/pricing).

## Segurança

- Android: chave de renovação no Android Keystore. Web: armazenamento do navegador, com regras de conteúdo que bloqueiam script de fora.
- Uma renovação por vez. Usar a mesma chave de renovação duas vezes derruba a sessão.
- Cada pessoa só lê e grava o próprio save, com regra no banco (RLS) e não só na tela.
- Botões de sair, sair de todos os aparelhos e apagar conta e dados.

## Salvamento

- O aparelho manda. Salva a cada 10 segundos e ao sair.
- A nuvem recebe cópia ao fechar, a cada 5 minutos com internet e depois de compra importante.
- Cada save tem número de versão, hora e aparelho.
- **Conflito:** se dois aparelhos avançaram separados, o jogo mostra os dois lado a lado (nível, dinheiro, última vez) e o jogador escolhe. O outro fica guardado por 30 dias.
- A nuvem guarda as 5 últimas cópias.

## Ranking

| Alcance | Quem aparece |
| --- | --- |
| Municipal | fazendas da mesma cidade |
| Estadual | mesmo estado |
| Nacional | Brasil |
| Global | todos |

- O jogador **escolhe** estado e cidade em uma lista, que vem do [IBGE](https://servicodados.ibge.gov.br/api/docs/localidades). O jogo não pede localização do aparelho. Troca a cada 30 dias.
- Fora do Brasil: país e depois global.
- Aparecem só o nome da fazenda, o apelido e o nível. Nunca nome real ou e-mail. Participar é opcional.
- Cidade com menos de 10 participantes mostra também o estado, para ninguém ficar sozinho na lista.

### Tabelas

1. **Magnata:** valor total produzido.
2. **Semana:** produção da semana dividida pela média do próprio jogador, por faixa de nível. Dá chance a quem começou depois.
3. **Fazenda mais bonita:** depois da 1.0, porque precisa de votação e moderação.

### Trapaça

O jogo roda no aparelho, então alguém vai tentar mudar o save. O servidor compara o avanço com o máximo possível no tempo passado e tira do ranking o que não fecha. O jogador suspeito continua jogando normalmente. É proteção razoável, não perfeita.

## Menores de idade e dados

Conta e ranking mudam as obrigações legais. Proposta para manter simples:

- Guardar só o necessário: e-mail, apelido, cidade escolhida e save.
- Sem conversa entre jogadores e sem mensagem livre.
- Filtro de palavras em apelido e nome da fazenda, com botão de denúncia.
- Perguntar a faixa de idade ao criar conta. Menor de 16 joga como visitante até existir vínculo com responsável.
- Política de privacidade publicada antes de ligar as contas.

Isto orienta o design e não é parecer jurídico. Revisar antes da 0.3.
