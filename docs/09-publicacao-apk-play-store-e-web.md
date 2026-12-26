# 09. Publicação: APK, Play Store e web

## Três saídas do mesmo código

| Saída | Para quê |
| --- | --- |
| APK | instalar direto no celular do Felipe e de testadores |
| AAB | formato de envio para a Play Store, só se um dia for publicado lá |
| Web | jogar pelo navegador e mostrar versões rapidamente |

## Caminho das primeiras versões

Como não há intenção de comercializar no começo, a proposta é **APK direto e web, sem Play Store**. Isso dispensa a taxa da loja, o teste com 12 pessoas e a página da loja. Dá para publicar lá depois, com o mesmo código.

1. O código entra na branch principal do GitHub.
2. A Vercel publica a versão web sozinha.
3. O GitHub gera o APK assinado e guarda em uma versão numerada.
4. O link da versão vai para o celular do Felipe.

A chave de assinatura é criada uma vez, fica nos segredos do GitHub e em uma cópia guardada pelo Felipe. Sem ela, não dá para atualizar o aplicativo por cima do instalado.

## Instalar o APK direto

O Android começou a exigir [verificação de desenvolvedor](https://developer.android.com/developer-verification) em 30/09/2026, e o Brasil está no primeiro grupo. O alcance inicial citado pelo Google é a instalação por lojas participantes, em aparelhos certificados com Android 8 ou mais novo, com expansão global a partir de 2027.

Há uma conta de distribuição limitada para estudantes e hobby, sem taxa e sem documento oficial, para até 50 aparelhos. Ela pode servir para a fase de testes. Conferir a situação antes de mandar o APK para outras pessoas.

## Play Store, se for publicar depois

- **Versão do Android:** aplicativos novos precisam [mirar a API 36 ou superior](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) desde 31 de agosto de 2026. O limite costuma subir todo ano.
- **Teste obrigatório:** conta pessoal criada depois de 13 de novembro de 2023 precisa de um [teste fechado com 12 pessoas por 14 dias seguidos](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) antes de publicar. Depois, o Google analisa o pedido, em geral em até 7 dias.
- **Consequência para o plano:** juntar os 12 testadores cedo. Quem sai antes dos 14 dias não conta.

### Lista para enviar

- [ ] Conta de desenvolvedor criada e verificada pelo Felipe
- [ ] Nome definitivo e identificador do pacote (não muda depois de publicado)
- [ ] Chave de assinatura guardada em dois lugares, fora do repositório
- [ ] Ícone, imagem de destaque e capturas de tela
- [ ] Descrição curta e longa em português
- [ ] Política de privacidade em endereço público
- [ ] Segurança dos dados, público-alvo e classificação indicativa preenchidos
- [ ] Teste fechado concluído
- [ ] Instalação e atualização conferidas em aparelho real, com o save preservado

## Web

- Página estática. Conta e ranking, a partir da 0.3, usam o Supabase e não a Vercel. Vercel, decidido pelo Felipe, com uma versão de teste para cada mudança.
- O [plano gratuito](https://vercel.com/docs/limits/fair-use-guidelines) inclui os primeiros 100 GB de tráfego por mês. Com 15 MB por primeira visita, são cerca de 6.600 visitas novas.
- Instalável como aplicativo pelo navegador e capaz de abrir sem internet depois da primeira visita.
- Até a 0.2 o progresso é separado do Android, e se leva com exportar e importar. A partir da 0.3, a conta leva sozinha.
- Avisar que limpar os dados do navegador apaga o progresso.

## Versões

Número no formato 0.1.0. O mesmo número sai na web e no Android, e aparece nas configurações. Cada versão tem uma nota curta do que mudou.
