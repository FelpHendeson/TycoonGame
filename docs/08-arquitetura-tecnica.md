# 08. Arquitetura técnica

## Ferramentas

> ✅ **Decidido pelo Felipe em 25/12/2026:** Phaser com Capacitor e deploy na Vercel. Dá para gerar APK: o próprio Phaser publica um [tutorial de Android com Capacitor](https://phaser.io/tutorials/bring-your-phaser-game-to-ios-and-android-with-capacitor), e o Capacitor [recomenda motores como o Phaser](https://capacitorjs.com/docs/v8/guides/games) para jogos.

**TypeScript + Phaser + Vite, com Capacitor para gerar o Android.** Um código só gera a versão web e o APK.

| Opção | A favor | Contra |
| --- | --- | --- |
| **Phaser + Capacitor** | Web leve, testes rápidos no navegador, código em texto fácil de revisar | Roda dentro de um WebView no Android, então o desempenho precisa ser medido em aparelho simples |
| Godot | Editor visual, livre, exporta para Android e web | A versão web carrega o motor inteiro, e as listas e textos longos do tycoon exigem mais trabalho |
| Unity | O Felipe já tem um projeto nela | Pesada para um jogo 2D de interface e menos prática na web de celular |

Versões conferidas no npm em 25/12/2026: Phaser 4.3.0, Capacitor 9.2.1, Vite 8.4.6, TypeScript 7.1.2 e Vitest 5.1.2. O arquivo minificado do Phaser tem 1,56 MB, ou cerca de 0,41 MB compactado.

O [Capacitor 9](https://capacitorjs.com/docs/updating/9-0) pede Node 24, Android Studio 2026.1.4 e Android 8 (API 26) ou mais novo no aparelho. Ele [mira a API 37](https://capacitorjs.com/docs/android/setting-target-sdk), acima da API 36 exigida hoje pela Play.

## Divisão do código

A regra mais importante: **a economia não sabe que existe tela.** Ela recebe estado e tempo e devolve novo estado. Assim dá para testar e simular sem abrir o jogo.

```txt
src/
  core/      regras puras: produção, criação, mercado, equipe, eventos, nível, tempo
  data/      producoes.json, clientes.json, veiculos.json, insumos.json, funcionarios.json, eventos.json, casa.json, roupas.json
  mundo/     mapa, lotes, colisão, caminho e construção
  modos/     fazendeiro (personagem) e gestor (visão de cima)
  theme/     nomes, textos, cores e caminhos das imagens
  scenes/    fazenda, interior da casa e historinha, em Phaser
  ui/        painéis e listas em HTML e CSS sobre o jogo
  platform/  save, vibração, ciclo de vida
  nuvem/     conta, sincronização e ranking, a partir da 0.3
  i18n/      pt-BR.json
tools/       simulador e processamento de imagens
tests/
android/     projeto gerado pelo Capacitor
```

> Este é o plano original. As pastas que existem hoje estão no [README do repositório](../README.md).

Painéis em HTML dão rolagem, texto nítido e acessibilidade de graça. O Phaser cuida do mapa, das partículas e dos personagens.

## Mapa e modos

- Mapa ortográfico de blocos de 16 × 16, até 122 × 122, ou 14.884 blocos por camada. Fica bem abaixo do limite de 4096 × 4096 da camada do Phaser.
- O chão, que quase não muda, pode usar o `TilemapGPULayer` do Phaser 4, que desenha a camada de uma vez. Ele só funciona com WebGL e não aceita mapa isométrico, outro motivo para a vista escolhida. Sem WebGL, usar a camada comum.
- **Ligação por caminho:** busca em largura a partir da porteira, pelos blocos de caminho. Recalcula só quando algo é construído, movido ou apagado. O resultado fica em `core/`, porque prédio isolado não produz, nem com o jogo fechado.
- O desenho do caminho escolhe a emenda certa olhando os vizinhos (autotile), então basta salvar onde ele existe.
- Prédios, animais e pessoas são objetos ordenados pela posição vertical.
- Os dois modos leem o mesmo estado. Cada um troca só câmera, controles e botões.
- Animais são guardados por grupo (espécie, sexo, fase e nascimento), e não um por um. Assim, centenas de aves não pesam no save. Só favoritos e reprodutores têm ficha própria. Na tela aparecem no máximo 12 por cercado.
- Funcionários e animais fora da tela não são desenhados nem calculam caminho. A produção continua, porque vive em `core/`.
- Zoom em passos inteiros, com filtro de imagem desligado.

**Troca de tema:** tudo o que depende do tema fica em `src/theme/` e `public/assets/`. Se uma regra em `core/` citar algo do tema, está no lugar errado.

## Tempo e simulação

- Passo fixo de 100 ms na economia. O desenho é independente.
- Aba escondida ou aplicativo em segundo plano: para o passo e guarda a hora.
- Ao voltar, calcula o período de uma vez: produção até o depósito encher, entregas que chegaram e no máximo um evento.

## Save

```json
{
  "versao": 1,
  "salvoEm": 1766700000000,
  "revisao": 42,
  "aparelho": "a1b2",
  "fazenda": { "nome": "Boa Vista", "dinheiro": 12500, "experiencia": 48000 },
  "personagem": { "nome": "Lipe", "corpo": "m", "pele": 3, "roupa": [4, 2, 1, 7] },
  "lotes": [12, 13, 19],
  "caminhos": [{ "x": 0, "y": 24, "largura": 26, "altura": 2, "piso": "terra" }],
  "predios": [{ "id": "p1", "tipo": "granja", "x": 8, "y": 5, "nivel": 3, "guardado": 40, "funcionario": "f1" }],
  "rebanhos": [{ "id": "r1", "predio": "p1", "especie": "galinha", "solto": false, "grupos": [{ "fase": "adulto", "sexo": "f", "raca": "caipira", "quantidade": 10, "nasceuEm": 0 }, { "fase": "adulto", "sexo": "m", "raca": "caipira", "quantidade": 1, "nasceuEm": 0 }], "reproducao": "encher", "destinos": { "f": "ficar", "m": "perguntar" }, "favoritos": [] }],
  "equipe": [{ "id": "f1", "nome": "Cida", "funcao": "granjeiro", "nivel": 2, "atributos": [3, 4, 2] }],
  "estoque": { "ovo": 40 },
  "insumos": { "racao_aves": 12, "adubo": 3 },
  "frota": [{ "id": "v1", "tipo": "caminhonete_velha", "motorista": "anselmo" }],
  "clientes": { "padaria": { "confianca": 2 } },
  "entregas": [{ "veiculo": "v1", "cliente": "padaria", "carga": { "ovo": 400 }, "chegaEm": 1766700060000, "voltaCom": { "racao_aves": 5 } }],
  "casa": { "obra": 2, "moveis": [], "exterior": "caiada" },
  "encomendas": [],
  "conquistas": [],
  "config": { "som": true, "musica": true, "vibracao": true, "menosAnimacao": false }
}
```

- Salva a cada 10 segundos, depois de compra importante e ao sair.
- Mantém duas cópias. Se a mais nova estiver corrompida, usa a anterior.
- Todo formato novo tem migração a partir do antigo, com teste.
- Android: Capacitor Preferences. Web: armazenamento do navegador.
- Exportar e importar por texto. É assim que se leva o progresso da web para o celular até a 0.3.
- Nuvem, conta e conflito entre aparelhos: página 18. Os campos `revisao` e `aparelho` existem desde a 0.1 para isso.

## Metas de desempenho

| Medida | Meta |
| --- | --- |
| Quadros por segundo | 60, nunca abaixo de 30 em aparelho simples |
| Abrir até poder jogar | até 3 s no Android e 5 s na web em 4G |
| Primeiro carregamento web | até 5 MB |
| Tamanho do APK | até 40 MB |

São metas, ainda sem medição. O marco M1 confere em um celular real.

## Qualidade

- Testes automáticos para fórmulas, depósito, salários, mercado, tempo fora, construção no mapa, ligação por caminho e migração de save.
- O simulador de 200 dias roda sobre o mesmo código de `core/` e avisa se o ritmo sair da faixa.
- A cada envio ao GitHub: tipos, testes e geração da versão web.

## Convenções do repositório

- Código, arquivos e dados em português, sem acento.
- Identificador do Android proposto: `com.felpzone.magnatadasfazendas`. Confirmar junto com o nome, porque não muda depois de publicado.
- Uma mudança por pull request, com a versão de teste da Vercel no próprio pull request.
- Gerador de pacotes: npm, com Node 24 fixado no projeto.
- Chaves e senhas nunca entram no repositório.
