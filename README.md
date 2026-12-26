# Magnata das Fazendas

Tycoon de fazenda brasileira em pixel art, para Android e web. Phaser 4, TypeScript, Vite e Capacitor.

- **Baixar o APK de teste:** aba [Releases](https://github.com/FelpHendeson/TycoonGame/releases).
- **Rodar na web:** `npm install` e `npm run dev`.
- **Testes:** `npm test`. **Tipos e build:** `npm run build`.
- **APK:** o GitHub Actions monta a cada envio em `versao/**` e `main`. Uma tag `v0.1.0` publica a versão com o texto de `notas/0.1.0.md`.

| Pasta | O que é |
| --- | --- |
| `src/data` | números e listas do jogo |
| `src/core` | regras e simulação, sem tela, com testes |
| `src/mundo` | mapa, personagem e câmera |
| `src/ui` | botões, telas e tutorial |
| `src/platform` | salvamento e som |
| `tools/arte` | gera `public/arte` a partir das imagens aprovadas |

`android/app/teste.keystore` é uma chave pública só para APK de teste. Uma versão de loja precisa de outra chave, fora do repositório.
