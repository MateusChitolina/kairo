# Kairo

Calendário customizável (cor de fundo, fontes, peso dos números, cor por
compromisso), com lembretes no Android e importação do Google Agenda
(`.ics`). Uso principal no celular; versão web para computador e para o
iPhone (tela de início, sem widget); widget configurável na tela inicial do
Android (1, 2 ou 3 semanas, mês, 2 meses). Interface em português do Brasil.

**Agora o app é local:** sem login, sem banco, tudo no AsyncStorage do
aparelho, mas com o código organizado para acoplar o Supabase depois (Fase
3, junto com contas e compromissos em conjunto).

**Leia `PLANNING.md` inteiro antes de qualquer trabalho.** Ele é a fonte da
verdade: requisitos literais do usuário, arquitetura de dados, checklist,
decisões e log. Ao terminar uma etapa, atualize o checklist e acrescente
uma entrada datada no log.

## Projeto de referência

A stack, as versões e as convenções são **exatamente as do SpendWise**, em
`C:\Projects\spendwise` (pedido explícito do usuário). Na dúvida sobre como
fazer algo (tema, componentes de formulário, `date-field.web.tsx`,
`webAlert`, `uuid`, exportar arquivo, e2e; na Fase 3 cliente Supabase, gate
de sessão, script PGlite), copie o padrão de lá em vez de inventar outro.
Os problemas já resolvidos estão no log do `../spendwise/PLANNING.md`.

## Stack

Expo SDK 58 · React Native 0.88.1 · React 19.3 · Expo Router (`src/app`,
typed routes, React Compiler) · TypeScript ~6.0 estrito, alias `@/*` →
`src/*` · AsyncStorage · Vitest · Playwright · ESLint 9 + Prettier · EAS
(build e hosting). Supabase e PGlite só na Fase 3.

Dependências fora do SpendWise só com motivo explicado ao usuário. Já
previstas no plano: `@expo-google-fonts/*`, `expo-document-picker`, e na
Fase 2 `expo-dev-client`, `react-native-android-widget`. Não usar
`react-native-reanimated` (o seletor de cor é feito em casa).

## Comandos

- `npm run start` — servidor Expo
- `npx tsc --noEmit` — tipos
- `npm run lint` — ESLint + Prettier
- `npm test` — Vitest (`src/**/*.test.ts`)
- `npm run test:e2e` — Playwright na web (precisa do `npm start` rodando)
- `npx expo export --platform android` / `ios` — confere o bundle

Uma etapa só está pronta com tsc, lint, test e export limpos. Diga com
honestidade o que não foi testado (aparelho real, widget, notificação).

## Regras de código (do usuário)

- Sem comentários óbvios; só o "porquê" não evidente.
- Sem código comentado, TODO genérico, `console.log` de debug, placeholder.
- Sem abstração ou arquivo "para o futuro". **Única exceção, pedida pelo
  usuário:** a camada de repositórios em `src/data` para acoplar o banco.
- Tratamento de erro proporcional (armazenamento, arquivo inválido, validação).
- **Sem emojis** em textos do app, testes e docs; ícones só via `@expo/vector-icons`.
- Respostas diretas, sem resumos longos nem elogio ao próprio código.
- Nenhuma cor fixa nas telas: tudo vem do tema (que aqui é do usuário).

## Camada de dados

- Telas e features **nunca** importam AsyncStorage (nem o Supabase no
  futuro): só os repositórios de `src/data` (`src/data/index.ts` diz qual
  implementação está ativa).
- Métodos dos repositórios são sempre assíncronos e eventos são lidos por
  período (`listInRange`), como será no banco.
- `src/data/types.ts` usa os **nomes de campo das tabelas SQL** planejadas
  (snake_case) e `type`, nunca `interface` (senão o supabase-js colapsa
  insert/update para `never`).
- IDs são UUID gerados no aparelho; `created_at`/`updated_at` em tudo.
- Uma chave do AsyncStorage por coleção (`kairo/<tabela>`) + `kairo/schema_version`.
  Mudou o formato local: suba a versão e escreva a migração (pura, com teste).
- Gravações passam por uma fila única.

## Armadilhas conhecidas (herdadas do SpendWise)

- React Compiler: em handlers de telas que carregam dados, use `x?.campo`, não `x!.campo`.
- `{texto && <Text>}` com string vazia quebra no nativo: use `!!texto`.
- `textTransform: 'capitalize'` gera "Dezembro De 2026"; capitalize na mão.
- `Alert.alert` não funciona no react-native-web: usar `utils/webAlert.ts`.
- Rota nova e `tsc` reclamando: rode `npx expo start` brevemente para
  regenerar `.expo/types/router.d.ts` (e garanta que não há outro `expo start` antigo).
- Scripts que reescrevem arquivos no Windows gravam CRLF e quebram o
  Prettier: grave com `\n` ou rode `npx eslint --fix .`.
- web: `output: "single"` no `app.json` (SSR derruba o dev server).
- react-native-web 0.21 ignora `accessibilityState`: use `aria-selected`,
  `aria-checked` etc. (os testes e2e dependem disso).
- Botão dentro de botão quebra o HTML na web: elemento clicável fica fora
  do `Pressable` pai.
- Arquivo de widget começa com `'use no memo'`: o React Compiler quebra o
  `react-native-android-widget` ("Invalid hook call").

## Específico do Kairo

- Compromisso de dia inteiro usa datas puras (`start_date`/`end_date`,
  `AAAA-MM-DD`); com horário usa instantes ISO (`starts_at`/`ends_at`).
  Nunca converter dia inteiro para meia-noite com fuso.
- Repetição é expandida no cliente (`features/events/expand.ts`), com exceções.
- Feriados do Brasil são calculados no app, não são armazenados.
- Aparência é carregada antes da primeira tela para não piscar.
- Lembretes só no app Android: notificação local (cancela tudo e reagenda
  os próximos 30 dias). Na web (iPhone e computador) não há lembrete.
- Dados não sincronizam entre aparelhos até a Fase 3; o backup JSON é o
  jeito de levar dados de um para outro.
- Widget (Fase 2): configuração por `widgetId` no AsyncStorage; um snapshot
  único (~100 dias) serve todos os widgets; qualquer mudança em
  compromisso, agenda ou aparência regrava o snapshot e pede atualização.
  Não roda no Expo Go.
- Fase 3: decisões de contas, contatos por e-mail, compromissos em conjunto
  e permissão de editar estão no `PLANNING.md`. **Não remover nem resumir
  essa seção** — o usuário pediu para manter esse planejamento. Quando o Supabase entrar,
  **não sobrecarregar** (pedido do usuário): sem Edge Functions, sem
  `pg_cron`, sem tráfego de fundo.
