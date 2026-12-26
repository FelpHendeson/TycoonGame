# Magnata das Fazendas

Tycoon de fazenda brasileira em pixel art, para Android e web. Phaser 4, TypeScript, Vite e Capacitor.

- **Jogar na web:** <https://magnata-das-fazendas.vercel.app>
- **Baixar o APK de teste:** aba [Releases](https://github.com/FelpHendeson/TycoonGame/releases), a versão mais nova. O APK de cada envio também fica em [Actions](https://github.com/FelpHendeson/TycoonGame/actions/workflows/apk.yml), em Artifacts, com login no GitHub.
- **Rodar na web:** `npm install` e `npm run dev`.
- **Testes:** `npm test`. **Tipos e build:** `npm run build`.
- **APK:** o GitHub Actions monta a cada envio em `versao/**` e `main`. Uma tag `v0.1.0` publica a versão com o texto de `notas/0.1.0.md`.
- **Documentação do jogo:** [`docs/`](docs/README.md), com regras, números, decisões e tarefas.

| Pasta | O que é |
| --- | --- |
| `docs` | documentação do jogo |
| `arte` | imagens aprovadas e folhas de origem |
| `balanceamento` | simuladores da economia |
| `src/data` | números e listas do jogo |
| `src/core` | regras e simulação, sem tela, com testes |
| `src/mundo` | mapa, personagem e câmera |
| `src/ui` | botões, telas e tutorial |
| `src/platform` | salvamento e som |
| `tools/arte` | gera `public/arte` a partir das imagens aprovadas |

`android/app/teste.keystore` é uma chave pública só para APK de teste. Uma versão de loja precisa de outra chave, fora do repositório.
