# Skills de terceiros deste projeto

Cópias sem alteração, instaladas em 2026-12-26 para Phaser + Capacitor. As licenças estão em `.claude/licencas/`.

| Origem | Versão | Licença | Skills |
|---|---|---|---|
| Pacote npm [`phaser`](https://www.npmjs.com/package/phaser), pasta `skills/` | 4.3.0 | MIT | Todas as pastas não listadas abaixo. Comece por `phaser4-core` |
| [capawesome-team/skills](https://github.com/capawesome-team/skills) | `fff19c1` | MIT | `capacitor-app-creation`, `capacitor-app-development` |
| [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | `2edd54a` | Apache-2.0 | `web-game-playtest`, `create-game-assets`, `game-ui-ux`, `game-feel`, `save-systems` |

## Cuidados

- As skills do Phaser valem para a versão 4.3. Ao atualizar o Phaser, copie de novo a pasta `node_modules/phaser/skills/`.
- Ficaram de fora do pacote do Phaser: `physics-matter`, `world3d`, `custom-rendering` e `v3-to-v4-migration`. Links para elas não abrem aqui.
- As skills do Capacitor sugerem o Capawesome Cloud, um serviço de terceiros com planos pagos. O projeto não precisa dele: o APK sai com `npx cap sync android` e o Gradle, e a web vai para a Vercel.
- O Capacitor 9 pede Node.js 24+, Android Studio 2026.1.4+ e Android 8+ no celular.
- `game-ui-ux`, `game-feel` e `save-systems` trazem exemplos em Godot e Unity. Use as regras e escreva o código em Phaser. No celular, salve com `@capacitor/preferences`, não só com `localStorage`.
- Scripts incluídos: `web-game-playtest/scripts/playtest.mjs` (precisa de Playwright) e `create-game-assets/scripts/*.py` (precisam de Pillow). Nada roda sozinho.
