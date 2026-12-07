# Kairo

Calendário customizável (cor de fundo, fontes, peso dos números, cor por
compromisso), com lembretes no Android, importação do Google Agenda (`.ics`),
backup em JSON e widget configurável na tela inicial do Android. Os dados
ficam no aparelho; não há login nem sincronização ainda (ver `PLANNING.md`).

## Requisitos

- Node.js 22 ou mais recente
- Para o Android com widget e lembretes: Android Studio (SDK e emulador) ou
  uma conta Expo para gerar o APK pelo EAS

## Instalação

```bash
npm install
```

## Rodar

| Onde                       | Como                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Web (computador ou iPhone) | `npm run web` e abrir http://localhost:8081                                                                                           |
| Android, sem widget        | `npm start` e abrir no Expo Go                                                                                                        |
| Android completo           | `npx expo run:android` (build local) ou `npx eas build --profile development --platform android` e instalar o APK; depois `npm start` |

O widget e as notificações dependem de código nativo: no Expo Go o app abre,
mas o widget não existe e o atalho "Widget na tela inicial" mostra só as
instruções manuais.

No iPhone o caminho é a versão web: abrir no Safari e usar "Adicionar à Tela
de Início". Não há widget nem lembretes no iPhone.

### Build Android no Windows

O CMake 3.22.1 que vem com o SDK falha em caminhos longos ("Filename longer
than 260 characters"). Instale um mais novo e aponte para ele:

```bash
sdkmanager "cmake;3.31.6"
```

Em `android/local.properties` (a pasta `android` é gerada; refaça depois de
cada `npx expo prebuild`):

```properties
sdk.dir=C\:/Users/<você>/AppData/Local/Android/Sdk
cmake.dir=C\:/Users/<você>/AppData/Local/Android/Sdk/cmake/3.31.6
```

O caminho longo do Windows também precisa estar ligado
(`LongPathsEnabled` = 1 no registro).

## Verificações

```bash
npx tsc --noEmit          # tipos
npm run lint              # ESLint + Prettier
npm test                  # Vitest (lógica pura e desenho do widget)
npm run test:e2e          # Playwright na web (precisa do npm run web rodando)
npx expo export --platform android   # confere o bundle (também ios e web)
```

## Publicar

- APK para instalar direto: `npx eas build --profile preview --platform android`
- Web: `npx expo export --platform web` e `npx eas deploy`

## Organização

- `src/app` — telas (Expo Router)
- `src/data` — repositórios; a implementação ativa está em `src/data/index.ts`
  (AsyncStorage agora, Supabase na Fase 3)
- `src/features` — lógica por assunto (compromissos, repetição, importação,
  backup, lembretes, widget)
- `e2e` — testes Playwright

Decisões, requisitos e histórico estão no `PLANNING.md`.
