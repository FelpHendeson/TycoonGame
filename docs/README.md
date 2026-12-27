# Central do jogo: Magnata das Fazendas

Jogo de fazenda para celular (APK Android), com versão web feita do mesmo código. Uma pessoa comum da cidade compra um terreno no mato com uma casa caindo aos pedaços e vira magnata das fazendas. Pixel art, com personagem que anda pela fazenda e visão de cima à escolha.

**Situação em 27/12/2026:** a versão atual é a 0.1.5. As versões ficam na [web](https://magnata-das-fazendas.vercel.app) e em [APK](https://github.com/FelpHendeson/TycoonGame/releases). Falta testar em celular de verdade.

Esta pasta é a documentação oficial. Até 26/12/2026 ela ficava no Notion.

## Por onde começar

- **Para conhecer o jogo:** [11](11-nome-historia-e-personagens.md), [01](01-visao-pilares-e-escopo.md), [02](02-laco-de-jogo-e-sistemas.md) e [04](04-progressao-metas-e-conteudo.md).
- **Para construir:** [10](10-versoes-plano-e-testes.md) (versões), [08](08-arquitetura-tecnica.md) (arquitetura) e [Tarefas](tarefas.md).
- **Para mudar uma regra:** alterar só a página do assunto e anotar o motivo em [Decisões](decisoes.md).

## Páginas

Nas páginas, "ver 16" quer dizer a página de número 16.

| Página | O que decide |
| --- | --- |
| [01. Visão, pilares e escopo](01-visao-pilares-e-escopo.md) | tipo de jogo, público, o que entra e o que não entra |
| [02. Laço de jogo e sistemas](02-laco-de-jogo-e-sistemas.md) | regras de cada sistema |
| [03. Economia e balanceamento](03-economia-e-balanceamento.md) | fórmulas e ritmo |
| [04. Progressão, metas e conteúdo](04-progressao-metas-e-conteudo.md) | ordem de desbloqueio, tutorial, metas |
| [05. Interface e experiência no celular](05-interface-e-experiencia-no-celular.md) | telas e toque |
| [06. Arte, áudio e geração de imagens](06-arte-audio-e-imagens.md) | imagens, sons e processo com o GPT |
| [07. Monetização e regras legais](07-monetizacao-e-regras-legais.md) | dinheiro e lei |
| [08. Arquitetura técnica](08-arquitetura-tecnica.md) | código, save e desempenho |
| [09. Publicação: APK, Play Store e web](09-publicacao-apk-play-store-e-web.md) | APK, Play Store e web |
| [10. Versões, plano e testes](10-versoes-plano-e-testes.md) | versões, o que entra em cada uma, testes e riscos |
| [11. Nome, história e personagens](11-nome-historia-e-personagens.md) | nome, história, personagens e tom |
| [12. Conteúdo da fazendinha](12-conteudo-da-fazendinha.md) | nomes, textos, encomendas e conquistas |
| [13. Prompts das imagens](13-prompts-das-imagens.md) | prompt de cada imagem |
| [14. Funcionários e automação](14-funcionarios-e-automacao.md) | funcionários e automação |
| [15. Pragas, predadores e eventos](15-pragas-predadores-e-eventos.md) | pragas, predadores e eventos |
| [16. Vendas, transporte e mercado](16-vendas-transporte-e-mercado.md) | clientes, frota, preços e transporte |
| [17. Casa, personagem e guarda-roupa](17-casa-personagem-e-guarda-roupa.md) | casa, personagem e roupas |
| [18. Contas, nuvem e ranking](18-contas-nuvem-e-ranking.md) | login, nuvem, jogo offline e ranking |
| [19. Pesquisa: como se começa um sítio](19-pesquisa-como-se-comeca-um-sitio.md) | como a vida real virou regra |
| [20. Criação de animais](20-criacao-de-animais.md) | galo, cercados, reprodução e destino |
| [21. Insumos](21-insumos-racao-adubo-e-fertilizante.md) | ração, adubo, fertilizante e composteira |
| [22. Peixes](22-peixes-lago-e-pesque-e-pague.md) | lago de peixes e pesque e pague |
| [23. Melhorias de fluxo e sistemas](23-melhorias-de-fluxo-e-sistemas.md) | o que trazer de outros jogos: 1 a 4 na 0.1.5, 5 a 9 em proposta |

## Listas

- [Catálogo](catalogo.md): as 24 produções, com custo, renda e versão.
- [Decisões](decisoes.md): o que foi decidido, quando e por quê.
- [Tarefas](tarefas.md): o que está feito e o que falta.
- [Ideia antiga](arquivo-ideia-antiga.md): só registro, não vale mais.

## Fora desta pasta

- [`arte/`](../arte): imagens de referência aprovadas e folhas de onde saem as peças do jogo.
- [`balanceamento/`](../balanceamento): simuladores de onde vieram os números.
- [`notas/`](../notas): o que mudou em cada versão.

## Como ler

- **Decidida** é o que o Felipe pediu ou aprovou. **Proposta** é recomendação ainda não confirmada.
- Onde a página 10 diz "como ficou no código", ela vale sobre as outras para a 0.1.
