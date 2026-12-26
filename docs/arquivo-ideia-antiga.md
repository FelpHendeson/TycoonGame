# Arquivo: ideia antiga

Guarda o que valia antes de 26/12/2026, quando o jogo era uma lista de dez produções com recomeço (Nova Safra) e se chamava Sítio do Farofa. **Nada daqui vale para o jogo atual.** O texto antigo de cada página continua só no histórico de versões do Notion.

O simulador dessa ideia é `balanceamento/antigo/simulador.py`.

## Negócios

| Ordem | Negócio | Estágio | Ciclo (s) | Custo base | Receita por ciclo | Crescimento |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Horta | 1 Começo | 1 | 4 | 1 | 1,07 |
| 2 | Galinheiro | 1 Começo | 3 | 30 | 10 | 1,15 |
| 3 | Milharal | 1 Começo | 6 | 500 | 60 | 1,14 |
| 4 | Curral | 2 Crescimento | 12 | 8.600 | 360 | 1,13 |
| 5 | Apiário | 2 Crescimento | 20 | 104.000 | 1.800 | 1,12 |
| 6 | Pomar | 2 Crescimento | 30 | 1.240.000 | 8.100 | 1,11 |
| 7 | Queijaria | 3 Expansão | 45 | 14.900.000 | 36.450 | 1,10 |
| 8 | Cafezal | 3 Expansão | 60 | 179.000.000 | 145.800 | 1,09 |
| 9 | Casa de doces | 4 Império | 60 | 2.150.000.000 | 437.400 | 1,08 |
| 10 | Pousada rural | 4 Império | 60 | 25.800.000.000 | 1.312.200 | 1,07 |

## Tarefas daquela época

| Marco | Tarefa | Área | Situação | Pronto quando |
| --- | --- | --- | --- | --- |
| M0 Documentação | Estruturar a documentação do jogo | Design | Feito | Central e páginas 01 a 11 escritas |
| M0 Documentação | Simular com pedidos, impulso e vantagens | Design | Feito | Primeira Nova Safra no dia 6 para quem joga 1 vez por dia |
| M0 Documentação | Responder às decisões propostas e abertas | Design | Aguardando Felipe | Nada em Proposta ou Aberta na base Decisões |
| M0 Documentação | Confirmar nome, personagens e conteúdo da fazendinha | Design | Aguardando Felipe | Felipe confirma ou troca as propostas das páginas 11 e 12 |
| M0 Documentação | Testar 3 estilos visuais da mesma peça | Arte | A fazer | Galinheiro gerado nos 3 estilos da página 13 e Felipe escolhe um |
| M1 Base técnica | Criar o projeto com TypeScript, Phaser e Vite | Código | A fazer | Abre no navegador e os testes rodam no GitHub |
| M1 Base técnica | Publicar a versão web de teste | Publicação | A fazer | Um link abre o jogo no celular e no computador |
| M1 Base técnica | Gerar o primeiro APK de teste | Código | A fazer | Instala e abre no celular do Felipe |
| M1 Base técnica | Medir desempenho em um celular simples | Código | A fazer | Quadros por segundo e tempo de abertura anotados na 08 |
| M2 Núcleo jogável | Escrever a economia como código puro, com testes | Código | A fazer | Todas as fórmulas da 03 têm teste |
| M2 Núcleo jogável | Levar o simulador para o código do jogo | Código | A fazer | Reproduz a tabela de 30 dias da 03 |
| M2 Núcleo jogável | Fazer a tela principal com formas simples | Design | A fazer | 4 negócios compráveis, com compra em quantidade |
| M2 Núcleo jogável | Fazer gerentes e marcos | Código | A fazer | Negócio com gerente anda sozinho e dobra no nível 25 |
| M2 Núcleo jogável | Fazer save e ganho com o jogo fechado | Código | A fazer | Passa nos testes de tempo fora e relógio alterado |
| M3 Tema e arte | Aplicar a arte final em uma tela completa | Arte | A fazer | Felipe aprova a tela no celular |
| M4 Jogo completo | Completar os 10 negócios e as 50 melhorias | Código | A fazer | Todos vêm dos arquivos de dados |
| M4 Jogo completo | Fazer pedidos e impulso | Código | A fazer | 12 modelos de pedido e impulso com recarga |
| M4 Jogo completo | Fazer recomeço, Legado e vantagens | Código | A fazer | Comparação antes e depois confere com a 03 |
| M4 Jogo completo | Fazer tutorial e trilha de metas | Design | A fazer | Uma pessoa joga sem explicação |
| M5 Acabamento | Gerar todas as imagens em lotes | Arte | A fazer | Lista da 06 aprovada pelo Felipe |
| M5 Acabamento | Escolher sons e músicas com licença | Áudio | A fazer | 8 efeitos e 2 faixas com licença guardada |
| M6 Teste com pessoas | Combinar com 5 testadores | Publicação | A fazer | 5 pessoas com Android confirmadas |
| M6 Teste com pessoas | Rodar o teste de uma semana | Publicação | A fazer | Problemas graves resolvidos |
| M7 Lançamento | Avaliar notificações, save na nuvem e outros idiomas | Design | Depois | Decidido depois do lançamento |
| M7 Lançamento | Avaliar publicação na Play Store | Publicação | Depois | Decidido depois da versão 1.0 |
