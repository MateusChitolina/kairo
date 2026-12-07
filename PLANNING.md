# Kairo — Planejamento e controle do projeto

> Documento vivo e fonte da verdade do projeto. Qualquer sessão nova (com
> contexto zerado) deve conseguir retomar o trabalho lendo só este arquivo.
> Última atualização: 2026-12-06 (Fase 1 e Fase 2 implementadas; falta testar em aparelho).

## Status geral

**Fase atual:** Fase 1 (app local) e Fase 2 (widget Android) implementadas e
verificadas com tsc, lint, Vitest, Playwright (web) e `expo export` dos três
alvos. **Nada foi testado em aparelho real**: notificações, widget, seletor de
arquivo nativo e compartilhamento do backup só foram verificados por
compilação. Próximo passo: build de desenvolvimento no Android
(`npx expo run:android` ou EAS) para testar lembretes e widget; depois a Fase 3.

**Decisão central (2026-12-06):** o app começa **sem banco e sem login**.
Tudo fica salvo no próprio aparelho (AsyncStorage). O código já é organizado
para trocar esse armazenamento pelo Supabase depois sem mexer nas telas.
Compartilhamento de compromissos depende de contas, então vai junto com o
backend (Fase 3).

### Checklist de progresso

**Fase 1 — App local (celular + web), sem login:**

- [x] Plano aprovado pelo usuário
- [x] Setup do projeto (Expo SDK 58 + TypeScript + Expo Router, igual ao SpendWise)
- [x] ESLint + Prettier + Vitest + Playwright configurados
- [x] Camada de dados: tipos, repositórios e implementação local (AsyncStorage) com testes
- [x] Primeira abertura: cria agendas padrão e aparência padrão
- [x] Tema customizável (cor de fundo, cor de destaque, fonte, peso do número do dia)
- [x] Agendas (criar/editar/excluir, cor, mostrar/ocultar)
- [x] Compromissos: CRUD, dia inteiro / com horário, vários dias, cor própria
- [x] Visão de mês no celular (grade + lista do dia selecionado)
- [x] Visão de 2 semanas e visão de agenda (lista) no celular
- [x] Layout de computador (barra lateral + grade do mês, como o print do Google Agenda)
- [x] Feriados nacionais do Brasil (calculados no app, liga/desliga)
- [x] Repetição (diária, semanal, mensal, anual) com exceções
- [x] Lembretes no Android (notificação local, `expo-notifications`)
- [x] Importar do Google Agenda (arquivo `.ics`)
- [x] Backup: exportar e importar todos os dados num arquivo
- [x] README de setup finalizado

**Fase 2 — Widget Android na tela inicial:**

- [x] Migração do Expo Go para development build (`expo-dev-client`)
      (dependência e plugin prontos; build ainda não gerado)
- [x] Snapshot (~100 dias) salvo no aparelho a cada alteração
- [x] Widget Android (`react-native-android-widget`) com período configurável:
      1, 2 ou 3 semanas, mês inteiro, 2 meses
- [x] Tela de configuração por widget com prévia ao vivo (período, detalhe,
      agendas, aparência própria, cabeçalho, feriados)
- [x] Conteúdo adaptado ao tamanho real do widget

**Fase 3 — Backend Supabase, contas e compartilhamento:**

- [ ] Decidir onde fica o banco (D3, ver "Decisões")
- [ ] Migrations SQL (schema + RLS) verificadas com PGlite (`npm run test:sql`)
- [ ] Autenticação (cadastro, login, logout, sessão persistente)
- [ ] Implementação Supabase dos repositórios (troca a local)
- [ ] Envio único dos dados locais para a conta no primeiro login
- [ ] Contatos: conectar pelo e-mail, com pedido e aceite
- [ ] Compromissos em conjunto (convite pendente, Vou/Talvez/Não vou, sair)
- [ ] Permissão de editar: todos ou pessoas selecionadas (inclusive quem criou)

**Fase 4 — Melhorias futuras (ideias, sem compromisso):**

- [ ] Widget no iPhone (WidgetKit via `@bacons/apple-targets`) — exige app nativo e conta paga da Apple
- [ ] Agenda compartilhada inteira (todos os compromissos de uma agenda visíveis para outra pessoa)
- [ ] Assinatura contínua do Google Agenda (link iCal secreto, só leitura)
- [ ] Busca de compromissos
- [ ] Temas prontos (presets) e imagem de fundo

Atualize os checkboxes conforme o trabalho avança. Cada etapa implementada
ganha também uma entrada no "Log de decisões e progresso" ao final deste
arquivo, com data.

---

## Contexto / requisitos originais (literal)

Pedido do usuário em 2026-12-06, exatamente como escrito (não resumir ao
reler — é a especificação):

> Bom o objetivo desse projeto é fazer um calendário customizável.
>
> No pc deve ser semelhante a essa tela. E para celular deve adaptar para
> móbile (vai ser usado principalmente no móbile, então capricha)
>
> quero que o fundo seja customizável para selecionar a cor que eu quiser, e
> a fonte mais elegante, podendo selecionar qual quer, quero os numeros dos
> dias em negrito, ou customizável, que eu possa definir os meus compromissos
> com diferentes cores e que eu consiga ter essa vizuaização de 2 semanas em
> widget na minha tela principal no telefone (tanto para Android, quando para
> iphone)
>
> Utilize exatamente as mesmas tecnologias usadas no projeto spendwise que
> esta uma pasta antes desse projeto.

"Essa tela" = print do Google Agenda no computador (modo escuro, visão de
mês): cabeçalho com "Hoje", setas, "Dezembro de 2026", seletor "Mês";
barra lateral com botão "Criar", mini calendário, "Minhas agendas" (com
checkbox colorido por agenda: pessoal, Aniversários, Tarefas...) e "Outras
agendas" (Feriados no Brasil); grade de 6 semanas começando no domingo, com
o dia de hoje destacado num círculo, compromissos com horário como
"• 7:36pm título" (bolinha da cor da agenda), compromissos de dia inteiro
como barra colorida ("Natal", "Noite HVS") e "Mais N" quando não cabe.

Mensagens seguintes do usuário no mesmo dia (literal, em ordem):

> Do iPhone mantenha sem o widget por enquanto
> Lembretes pode entrar no começo
> Como funcionaria a importação do gogogle agenda?
> Baco de dados vai ser um projeto novo no supabase
> É para mais de uma pessoa, vai ser necessário criar conta, seria
> interessante se desse para uma pessoa criar compromissos em conjunto com
> outras pessoas

> É importante que o widget seja configurável, como ah, quero que exiba 1
> semana, 2 semanas, 3 semanas ou até mesmo o mês inteiro ou 2 meses. Enfim

> Os lembretes no iPhone não precisam funcionar. Não quero que sobrecarregar
> o supabase

> A importação do Google pode ser por arquivo
> Pessoa se conecta com o e-mail
> No momento de virar agenda em conjunto tenha a opção de todos podem editar
> ou apenas pessoas selecionadas (isso inclui quem criou)
> O convite aparece na hora como pendente

> Já tenho 2 banco projetos criados no supabase e agora?

> Vamos fazer o seguinte. Vamos armazenar tudo local por enquanto. Mas já
> estrutura para que seja acoplado no bando de dados quando for feito. Mas de
> começo não vai precisar de login e não vai precisar de compartilhamento de
> tarefas por conta disso.

### Requisitos derivados

- Uso principal no **celular**; computador via versão web, mesmo código.
- Fundo com **qualquer cor** escolhida pelo usuário (não só uma lista fixa).
- Fonte **elegante por padrão** e **escolhível** numa lista.
- Número dos dias **em negrito por padrão**, com peso ajustável.
- Cada compromisso pode ter **sua própria cor** (além da cor da agenda).
- **Widget** na tela inicial: Android agora; iPhone adiado (no iPhone o
  app é usado pela versão web na tela de início). O widget é
  **configurável**: 1, 2 ou 3 semanas, mês inteiro ou 2 meses ("Enfim" —
  o usuário quer liberdade de configuração, não só o período).
- **Lembretes** já no começo, **só no Android**.
- **Importar** os compromissos do Google Agenda por arquivo.
- **Por enquanto: tudo local, sem login, sem compartilhamento.** Código
  estruturado para acoplar o Supabase depois.
- Mais tarde (Fase 3): várias pessoas com conta, compromissos em conjunto,
  conexão pelo e-mail, permissão de editar escolhível, convite pendente.
- **Não sobrecarregar o Supabase** quando ele entrar: sem Edge Functions,
  sem cron, sem tráfego de fundo.
- Interface em português do Brasil; fuso padrão `America/Sao_Paulo`.

### Stack (a mesma do SpendWise, versões iguais)

- React Native 0.88.1 + React 19.3 com **Expo SDK 58**, **Expo Router**
  (`src/app` como raiz, typed routes, React Compiler) + TypeScript ~6.0 estrito.
- Armazenamento: `@react-native-async-storage/async-storage` (no SpendWise
  guarda sessão, cache e fila offline; aqui guarda todos os dados).
- `@expo/vector-icons` (Ionicons) para ícones; `react-native-svg`,
  `react-native-gesture-handler`, `react-native-safe-area-context`,
  `react-native-screens`, `@react-native-community/datetimepicker`,
  `expo-font`, `expo-notifications`, `expo-file-system` + `expo-sharing`
  (exportar backup, como o CSV do SpendWise).
- Qualidade: ESLint 9 (`eslint-config-expo` flat) + Prettier, Vitest (lógica
  pura e repositórios locais), Playwright (e2e na versão web, perfil Pixel 7, pt-BR).
- Distribuição: EAS (perfil `preview` gera APK) e EAS Hosting para a web.
- **Fase 3:** `@supabase/supabase-js`, Supabase (Postgres + Auth + RLS),
  `@electric-sql/pglite` para `npm run test:sql`, `.env` com
  `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Nada disso é
  instalado antes da Fase 3.

Dependências que o SpendWise **não** tinha (cada uma por necessidade real,
a confirmar no momento de instalar):

- `@expo-google-fonts/*` — só as famílias da lista de fontes (abaixo). Sem
  isso seria preciso baixar e versionar os `.ttf` à mão.
- `expo-document-picker` — escolher o `.ics` do Google ou o arquivo de
  backup no celular (na web basta um `<input type="file">`).
- `expo-dev-client` (Fase 2) — widgets são código nativo e não rodam no Expo Go.
- `react-native-android-widget` (Fase 2) — widget Android escrito em JSX
  com plugin do Expo, sem precisar abrir o Android Studio.

Leitura do `.ics`: parser próprio (função pura com teste), sem lib.

Seletor de cor: **sem dependência nova** (as libs comuns exigem
`react-native-reanimated`, que o SpendWise removeu). Feito em casa com
paleta de amostras + sliders de matiz/saturação/luminosidade usando
`react-native-gesture-handler` + `react-native-svg` (gradientes), e campo
para digitar o hex.

---

## Arquitetura de dados (local agora, Supabase depois)

### Camadas

```
telas (src/app)  ->  features/*  ->  src/data/repositories  ->  src/data/local (AsyncStorage)
                                                             \-> src/data/supabase (Fase 3)
```

- **Telas e features nunca importam AsyncStorage** (nem, no futuro, o
  cliente Supabase). Só chamam os repositórios.
- `src/data/types.ts`: tipos dos registros com **os mesmos nomes de campo
  das tabelas SQL planejadas** (snake_case: `calendar_id`, `starts_at`...).
  Na Fase 3 o mapeamento é direto. Usar `type`, não `interface` (armadilha
  do supabase-js registrada no SpendWise).
- `src/data/repositories.ts`: um contrato por domínio —
  `CalendarsRepository`, `EventsRepository` (inclui exceções),
  `RemindersRepository`, `AppearanceRepository`. **Todos os métodos são
  assíncronos** mesmo localmente, para a troca pelo Supabase não mudar
  quem chama. Leitura de eventos sempre **por período** (`listInRange`),
  como será no banco.
- `src/data/local/`: implementação atual. `src/data/index.ts` exporta qual
  implementação está ativa — trocar para o Supabase é mudar esse arquivo.
- Na Fase 3, `src/data/supabase/` implementa os mesmos contratos. Nenhuma
  tela muda.

Isto é uma exceção consciente à regra "não preparar para o futuro": o
usuário pediu explicitamente que o código já fique pronto para o banco.

### Armazenamento local

- Uma chave do AsyncStorage por coleção, espelhando as tabelas:
  `kairo/calendars`, `kairo/events`, `kairo/event_exceptions`,
  `kairo/event_reminders`, `kairo/appearance`, mais `kairo/schema_version`.
- Na abertura, as coleções são lidas uma vez para a memória; consultas são
  feitas em memória; cada gravação persiste a coleção afetada. Gravações
  passam por uma fila única para não haver duas escrevendo ao mesmo tempo.
- IDs são **UUID gerados no aparelho** (`utils/uuid.ts`, já existe no
  SpendWise) — os mesmos IDs vão para o banco na Fase 3.
- `created_at`/`updated_at` em ISO em todos os registros.
- `schema_version` começa em 1; se o formato local mudar, uma função de
  migração pura (com teste) converte os dados na abertura.
- Sem `owner_id` localmente: o dono é o aparelho. Ele é preenchido no envio
  para a conta (Fase 3).
- Limite da web: no navegador o AsyncStorage usa o `localStorage` (~5 MB,
  ~10 mil compromissos). A importação do Google oferece "importar a partir
  de" (padrão: 1 ano atrás) para não estourar com anos de histórico.

### Consequências de ser local (o usuário precisa saber)

- **Celular e computador não compartilham dados** até a Fase 3: cada
  aparelho/navegador tem o seu calendário. O backup serve para levar os
  dados de um para outro manualmente.
- Desinstalar o app ou limpar os dados do navegador apaga tudo. Por isso o
  backup entra já na Fase 1.
- No iPhone, a versão web instalada na tela de início guarda os dados
  normalmente (o limite de 7 dias do Safari não vale para apps na tela de início).

### Passagem para o Supabase (Fase 3)

Sem sincronização contínua entre local e nuvem (seria complexo e geraria
tráfego). No **primeiro login**, o app envia uma vez tudo o que está no
aparelho para a conta (upsert pelos mesmos UUIDs, então repetir não
duplica) e passa a usar a implementação Supabase. Se o usuário já tiver
dados na conta, o app pergunta se quer juntar os locais a eles.

---

## Fase 1 — App local (especificação)

### 1. Primeira abertura

Sem login. Na primeira abertura o app cria as agendas "Pessoal" (padrão),
"Aniversários" e "Tarefas" e a aparência padrão, e abre direto no mês atual.

### 2. Agendas (equivalente a "Minhas agendas")

- Agendas com nome, cor e visível (checkbox).
- Esconder uma agenda some com os compromissos dela de todas as visões e do widget.
- Excluir uma agenda pergunta se move os compromissos para a agenda padrão
  ou exclui junto. A agenda padrão não pode ser excluída.
- "Feriados no Brasil" aparece como agenda especial, não editável, só liga/desliga.

### 3. Compromissos

Campos:

- `título` — obrigatório
- `agenda` — padrão: a agenda padrão
- `cor` — opcional; se vazia, usa a cor da agenda (amostras + "Outra cor")
- `dia inteiro` — liga/desliga
  - dia inteiro: data de início e data de fim (pode durar vários dias)
  - com horário: data + hora de início e de fim (padrão: 1 hora)
- `repetir` — não repete / todo dia / toda semana / todo mês / todo ano,
  com intervalo ("a cada 2 semanas") e data final opcional
- `local` — texto livre, opcional
- `observação` — texto livre, opcional
- `lembretes` — nenhum, ou um ou mais (no horário, 5 min, 10 min, 30 min,
  1 h, 1 dia antes; dia inteiro: no dia às 9h, 1 dia antes às 9h). Padrão
  configurável em Ajustes.

Editar/excluir compromisso que se repete pergunta: "Só este" ou "Este e os
seguintes" ou "Todos" (mesmo conceito de exceções das recorrências do SpendWise).

### 4. Visões no celular (prioridade de design)

Navegação por abas embaixo (padrão do SpendWise): **Mês**, **2 semanas**,
**Agenda** (lista), **Ajustes**. Botão flutuante "+" para novo compromisso
nas três primeiras.

- **Mês**: cabeçalho com nome do mês na fonte escolhida, setas e "Hoje";
  deslizar para os lados troca o mês. Grade de 6 semanas começando no
  domingo, número do dia com o peso configurado, hoje num círculo da cor de
  destaque. Em cada célula, até 2–3 "chips" com o título curto na cor do
  compromisso; o resto vira "+N". Tocar num dia seleciona e mostra abaixo a
  lista do dia (horário, título, bolinha de cor, local). Tocar no
  compromisso abre a edição.
- **2 semanas**: semana atual + a próxima, células maiores com mais
  compromissos visíveis. Serve também para validar o desenho do widget
  antes da Fase 2.
- **Agenda**: lista contínua por dia a partir de hoje, cabeçalho de dia
  fixo ao rolar, dias vazios omitidos.
- **Ajustes**: aparência, agendas, feriados, primeiro dia da semana, formato
  de hora (24h / 12h — o print usa 12h, o padrão será 24h, comum no Brasil),
  lembretes padrão, importar do Google, backup.

### 5. Layout de computador (web, largura >= 1024px)

Reproduz a estrutura do print, com o tema do usuário: barra superior (menu,
nome do app, "Hoje", setas, mês/ano, seletor Mês / 2 semanas / Agenda),
barra lateral (botão "Criar", mini calendário, "Minhas agendas" com
checkbox colorido, "Outras agendas" com feriados) e grade do mês ocupando o
resto, com "Mais N". Criar/editar abre em painel modal em vez de tela cheia.
Mesmo código das telas do celular; o layout muda por `useWindowDimensions`.

### 6. Aparência customizável

Salva localmente (`AppearanceRepository`) e aplicada antes da primeira
tela, para abrir já com o tema certo, sem piscar.

- **Cor de fundo** — qualquer cor (seletor descrito acima).
- **Cor de destaque** — círculo do "hoje", botões, seleção.
- **Cor do texto** — automática pelo contraste com o fundo (luminância
  WCAG), com opção de forçar clara/escura. Superfícies (células, cards) são
  derivadas do fundo (um pouco mais claras/escuras), não fixas.
- **Fonte** — lista curada, com prévia ao vivo:
  Cormorant Garamond, Playfair Display, Lora, DM Serif Display (serifadas,
  elegantes), Inter, DM Sans, Montserrat, Poppins, Nunito, Quicksand (sem
  serifa). Padrão: **Playfair Display** nos títulos + **DM Sans** no texto
  corrido (fonte dos títulos e fonte do texto escolhidas separadamente).
- **Peso do número do dia** — Normal / Médio / Negrito (padrão) / Extra negrito.
- **Tamanho do texto** — Pequeno / Médio / Grande.
- Prévia em tempo real numa miniatura do calendário na própria tela de ajustes.

### 7. Feriados do Brasil

Calculados no app (função pura com teste), sem armazenamento:
fixos (1/1, 21/4, 1/5, 7/9, 12/10, 2/11, 15/11, 20/11, 25/12) e móveis a
partir da Páscoa (Carnaval, Sexta-feira Santa, Corpus Christi). Aparecem
como compromisso de dia inteiro numa cor própria.

### 8. Lembretes

- **Android (app nativo):** notificações locais agendadas pelo próprio
  aparelho com `expo-notifications`. A cada abertura do app e a cada
  alteração, o app recalcula os lembretes dos próximos 30 dias e
  reagenda (cancelar tudo + agendar de novo — simples e idempotente).
  Funciona sem internet. Notificação local funciona no Expo Go.
- **iPhone e computador (versão web):** **sem lembretes** (decisão do
  usuário). O campo aparece com o aviso "Lembretes tocam só no app Android".

### 9. Importar do Google Agenda

Importação por arquivo (D5):

1. No Google Agenda (computador): Configurações → Importar e exportar →
   **Exportar**. O Google baixa um `.zip` com um `.ics` por agenda.
2. No Kairo: Ajustes → **Importar do Google** → escolher o `.ics` (ou vários)
   → escolher em qual agenda do Kairo cada um entra (ou "criar agenda nova
   com o mesmo nome") e "importar a partir de" (padrão: 1 ano atrás).
3. Prévia: "312 compromissos, 4 repetidos, 2 ajustados" → Importar.

Regras:

- Lê VEVENT: título, início/fim (dia inteiro ou com horário, convertendo o
  fuso), local, descrição, RRULE e EXDATE.
- Repetições que o modelo cobre (diária/semanal/mensal/anual + intervalo +
  fim) entram como repetição. As que não cabem (ex.: "toda segunda e quarta",
  "2ª terça do mês") são **expandidas em compromissos avulsos** até 1 ano à
  frente, e a prévia avisa.
- Guarda o `UID` do Google (`import_uid`): importar o mesmo arquivo de novo
  **atualiza** em vez de duplicar.
- É uma cópia: o que mudar depois no Google não aparece no Kairo. Importar
  de novo traz as mudanças.

### 10. Backup

Ajustes → **Backup**:

- **Exportar**: gera `kairo-backup-AAAA-MM-DD.json` com todas as coleções e
  a `schema_version`. No celular abre o compartilhamento do sistema (salvar
  no Drive, mandar no WhatsApp...); na web baixa o arquivo.
- **Importar**: escolhe o arquivo, mostra o resumo e pergunta **substituir
  tudo** ou **juntar** (junta pelo ID; o registro com `updated_at` mais
  recente vence).
- Serve também para levar os dados do celular para o computador e vice-versa.

---

## Fase 2 — Widget Android (especificação)

Objetivo: na tela inicial do telefone, uma grade de calendário **com o
período configurável** (padrão: 2 semanas) e o tema do usuário (cor de
fundo, cor de destaque, fonte, número do dia no peso escolhido), hoje
destacado e compromissos nas cores de cada um. Tocar num dia abre o app
naquele dia (`kairo://day/AAAA-MM-DD`); tocar no cabeçalho abre o app na
visão correspondente.

### Configuração do widget

Cada widget colocado na tela tem a **própria configuração** (dá para ter,
por exemplo, um de 1 semana e outro do mês). A tela de configuração abre
sozinha quando o widget é adicionado e pode ser reaberta depois (tocar e
segurar → Configurações, ou pelo app em Ajustes → Widgets). Mostra uma
**prévia ao vivo** do widget (`WidgetPreview` da própria lib).

Opções:

- **Período**: 1 semana, 2 semanas (padrão), 3 semanas, mês inteiro, 2 meses.
- **Começo** (para 1–3 semanas): na semana atual (padrão, colunas
  domingo–sábado) ou em hoje (hoje na primeira coluna e os dias seguintes
  em sequência). Mês e 2 meses sempre mostram o mês atual (e o seguinte),
  com a grade completa.
- **Disposição dos 2 meses**: um embaixo do outro ou lado a lado.
- **Detalhe dos compromissos**: automático (padrão), títulos, só bolinhas
  coloridas, nenhum. No automático o widget escolhe pelo espaço de cada
  célula: 1–2 semanas mostram chips com título e "+N"; 3 semanas e mês
  mostram 1 chip curto ou bolinhas; 2 meses mostram só bolinhas (até 3 por
  dia, na cor do compromisso).
- **Agendas exibidas**: todas as visíveis no app (padrão) ou escolher quais.
- **Aparência**: igual ao app (padrão) ou própria do widget (cor de fundo,
  transparência do fundo, cor de destaque, peso do número do dia).
- **Cabeçalho**: mostrar ou não o nome do mês / intervalo e o botão "+".
- **Feriados**: seguir o app ou esconder.

O conteúdo se adapta ao tamanho real do widget (o Android informa largura e
altura a cada redimensionamento): o mesmo período num widget maior mostra
mais compromissos por dia. Tamanhos sugeridos ao adicionar: 1 semana 4×1
ou 4×2, 2 semanas 4×2, 3 semanas 4×3, mês 4×4, 2 meses 4×5 (empilhado) ou
5×4 (lado a lado). Se o widget estiver pequeno demais para o período, cai
para o nível de detalhe menor em vez de cortar dias.

A configuração fica no AsyncStorage por `widgetId` (é do aparelho) e é
apagada quando o widget é removido da tela.

### Como os dados chegam ao widget

O widget não roda o app; ele lê um **snapshot** em JSON gravado pelo app:
tema + compromissos já expandidos (repetições e feriados resolvidos) desde
o início da grade do mês atual até o fim do mês seguinte ao próximo (cerca
de 100 dias, o suficiente para "2 meses" continuar certo na virada de mês
sem abrir o app). Um snapshot só serve a todos os widgets; cada um recorta
o período e filtra as agendas da sua configuração na hora de desenhar. O
app regrava o snapshot e pede atualização de todos os widgets sempre que um
compromisso, agenda ou aparência muda, e ao abrir o app.

- **Android** (`react-native-android-widget`): o widget é desenhado em JSX
  (primitivas `FlexWidget`/`TextWidget`) por uma tarefa JS em segundo plano
  que lê o snapshot do AsyncStorage. Atualização periódica (mínimo do
  Android: 30 min) só para redesenhar na virada do dia, sem rede. Fontes
  customizadas entram pelo plugin. Tela de configuração registrada pela lib
  (`widgetConfiguration`), redimensionável.
- **iPhone**: adiado (Fase 4). Se voltar, o caminho é `@bacons/apple-targets`
  (WidgetKit em SwiftUI) lendo o mesmo snapshot pelo App Group.

### Consequências

- No Android o Expo Go deixa de servir: passa a ser `npx expo run:android` /
  build de desenvolvimento do EAS. A versão web continua igual (sem widget).
- **iPhone** sem widget: widget exige app nativo instalado, que exige o
  Apple Developer Program (US$ 99/ano). O atalho "Adicionar à Tela de
  Início" (PWA, como no SpendWise) não tem widget no iOS.

---

## Fase 3 — Supabase, contas e compartilhamento (especificação)

**Planejamento completo e aprovado pelo usuário — manter.** Não implementar
antes de o usuário liberar, mas também não remover nem resumir esta seção
ao editar o arquivo: o usuário pediu explicitamente para não perder este
planejamento ("Mantenhas essas informações como fase posterior. Não vamos
perder esse planejamento"). As decisões já orientam os tipos locais.

### Contas

Igual ao SpendWise: e-mail e senha, cadastro com nome, sessão persistente,
logout, gate de navegação nos layouts `(auth)` / `(app)` esperando a sessão
carregar. No primeiro login, envio único dos dados locais (ver "Passagem
para o Supabase").

### Contatos (D6)

- Em **Ajustes → Pessoas → Adicionar**, digita-se o e-mail da outra pessoa.
  Se não houver conta com esse e-mail, o app diz "Nenhuma conta do Kairo
  com esse e-mail" (o usuário aceitou que isso revela quem tem conta).
- A outra pessoa vê o pedido em **Pessoas** e aceita ou recusa. Sem e-mail
  enviado de verdade: o pedido aparece dentro do app.
- Conexão exige aceite para que um desconhecido que saiba seu e-mail não
  consiga colocar compromissos no seu calendário. Qualquer um desfaz.
- Conectadas, aparecem uma para a outra na lista de Pessoas e podem se
  chamar para compromissos.
- Ninguém vê a agenda do outro por estar conectado — só os compromissos
  para os quais foi chamado.
- Desfazer uma conexão não tira ninguém dos compromissos já combinados.

### Compromissos em conjunto (D7, D8)

- No compromisso, campo **Pessoas**: escolhe entre os contatos. Ao
  adicionar a primeira pessoa, o compromisso **vira em conjunto** e aparece
  a escolha de **quem pode editar**:
  - **Todos podem editar** (padrão), ou
  - **Apenas pessoas selecionadas** — lista com todos, **inclusive quem
    criou**, cada um com a chave "Pode editar". Quem criou começa marcado,
    mas pode se desmarcar; pelo menos uma pessoa precisa ficar marcada.
- "Editar" = mudar título, data, hora, local, observação, repetição, quem
  participa e quem pode editar. Quem não pode editar vê esses campos só
  para leitura.
- O compromisso aparece **na hora** no calendário dos convidados como
  **pendente**: chip tracejado/translúcido e um aviso em **Convites**.
- Cada participante responde **Vou** / **Talvez** / **Não vou**. Quem recusa
  deixa de ver o compromisso (pode desfazer em Convites).
- Cada um escolhe só para si **a agenda** onde o compromisso aparece, **a
  cor** e **os lembretes**, mesmo sem poder editar — o tema e as cores de
  cada um continuam pessoais.
- Na tela do compromisso aparece a lista de participantes com a resposta de
  cada um e um selo "Pode editar" em quem pode.
- **Excluir para todos**: só quem pode editar. Qualquer um (inclusive quem
  criou) pode **sair**, e o compromisso some só do próprio calendário. Se
  quem criou sair, o compromisso continua para os demais.
- Mudanças de data/hora feitas por qualquer editor valem para todos (o
  compromisso é um registro só, nada é copiado).
- Lembretes de cada participante são reagendados na próxima abertura do
  app Android dele (sem tráfego de fundo).

### Onde fica o banco (D3, em aberto)

O usuário já tem 2 projetos no Supabase (limite do plano gratuito).
Opções: pausar um projeto que não usa e criar o do Kairo; usar o projeto do
SpendWise com um schema separado `kairo` (mesmo login nos dois apps, dados
isolados); ou plano pago. Decidir ao iniciar a Fase 3.

### Schema SQL

Decisões de modelagem:

- Compromisso **com horário** guarda `starts_at`/`ends_at` em `timestamptz`.
  Compromisso **de dia inteiro** guarda `start_date`/`end_date` em `date`
  (inclusivo), sem hora — evita o "aniversário que muda de dia" por fuso.
  Constraint garante que só um dos dois pares está preenchido. **Os tipos
  locais seguem a mesma regra desde a Fase 1.**
- Cor sempre em hex `#RRGGBB` (`check` com regex).
- Repetição no estilo RRULE simplificado (frequência + intervalo + até),
  expandida **no cliente**. Exceções em tabela própria.
- Aparência em tabela 1:1 com o usuário (`appearance_settings`).
- Compromisso em conjunto: **uma linha só em `events`** (de quem criou) e
  uma linha por pessoa em `event_participants` — **inclusive quem criou**
  (`role = 'creator'`), para a permissão de editar e o "sair" funcionarem
  igual para todos. Agenda e cor de quem criou ficam em
  `events.calendar_id/cor`; as dos convidados na linha deles.
- Permissão: `events.edit_policy` (`all`/`selected`) +
  `event_participants.can_edit`. Campos compartilhados de compromisso em
  conjunto **só mudam pela RPC `update_shared_event`**; o `authenticated`
  só tem UPDATE direto em `calendar_id`/`cor` de `events` (grant por coluna,
  como em `groups` no SpendWise).
- O convidado lê pela função `participant_events(p_start, p_end)`
  (`security definer`), mesmo padrão do `group_expenses()` do SpendWise.
- Conexão pelo e-mail: busca pela RPC `request_connection(p_email)`
  (`security definer`), que só devolve "pedido criado" ou "não encontrado".
- Lembretes por usuário (`event_reminders`), não no evento.
- `events.import_uid` + unique `(owner_id, import_uid)` para reimportação.

Tabelas:

1. **`profiles`**: `id` (PK, FK → `auth.users.id`), `nome`, `created_at`.
2. **`calendars`**: `id`, `owner_id`, `nome`, `cor`, `visible boolean`,
   `is_default boolean` (único por usuário, índice parcial), `position`,
   `created_at`, `updated_at`.
3. **`events`**: `id`, `owner_id`, `calendar_id`, `title`, `cor` (nullable),
   `all_day boolean`, `start_date`/`end_date` (date, nullable),
   `starts_at`/`ends_at` (timestamptz, nullable), `location`, `note`,
   `recurrence_freq` (`daily`/`weekly`/`monthly`/`yearly`, nullable),
   `recurrence_interval int default 1`, `recurrence_until date` (nullable),
   `import_uid text` (nullable), `edit_policy` (`all`/`selected`, default
   `all`), `created_at`, `updated_at`.
4. **`event_exceptions`**: `id`, `event_id`, `occurrence_date date`,
   `kind` (`skipped`/`overridden`), campos sobrescritos (título, cor,
   horários, local, nota — nullable), unique `(event_id, occurrence_date)`.
   "Este e os seguintes" = encerra a série (`recurrence_until`) e cria outra.
5. **`appearance_settings`**: `user_id` (PK), `background_color`,
   `accent_color`, `text_mode` (`auto`/`light`/`dark`), `heading_font`,
   `body_font`, `day_number_weight` (400/500/700/800), `text_scale`
   (`sm`/`md`/`lg`), `week_starts_on` (0/1), `time_format` (`24h`/`12h`),
   `show_holidays boolean`, `default_reminders int[]`, `updated_at`.
6. **`connections`**: `user_a`, `user_b` (par ordenado `user_a < user_b`,
   PK composta), `requested_by`, `status` (`pending`/`accepted`),
   `created_at`, `accepted_at`. Vale nos dois sentidos depois de aceita.
   Recusar ou desfazer apaga a linha.
7. **`event_participants`**: `event_id`, `user_id` (PK composta), `role`
   (`creator`/`guest`), `status`
   (`pending`/`accepted`/`tentative`/`declined`/`left`), `can_edit boolean`,
   `calendar_id` e `cor` (só convidados; nulos → agenda padrão e cor da
   agenda), `responded_at`, `created_at`. Convidado só entra se estiver
   conectado a quem está adicionando (checado na RPC). Com `edit_policy =
   'selected'`, pelo menos uma linha com `can_edit` (checado na RPC).
8. **`event_reminders`**: `event_id`, `user_id`, `minutes_before int`, PK
   com os três. Só é lida pelo app Android para agendar as notificações.

Criação das agendas e da aparência padrão: hoje é feita pelo app na
primeira abertura; com contas, quem chega sem dados locais recebe as
mesmas agendas padrão no primeiro login (feito pelo app, sem trigger, para
que o envio dos dados locais não duplique agendas).

RLS: `owner_id = auth.uid()` (ou `user_id`) em todas as tabelas;
`event_exceptions` via `exists` no evento; `event_participants` — cada um
vê as linhas dos compromissos de que participa e atualiza só a própria
(status, agenda, cor); incluir/remover/`can_edit` só por RPC;
`connections` — cada um vê as suas, criar/aceitar só por RPC.
RPCs `security definer` com `execute` revogado de `anon` (padrão SpendWise):
`request_connection(p_email)`, `respond_connection`, `remove_connection`,
`list_connections` (nome + e-mail dos contatos aceitos e dos pedidos),
`participant_events(p_start, p_end)`, `update_shared_event`,
`set_event_participants` (convidados, `edit_policy` e `can_edit`),
`leave_event`, `delete_shared_event`.

Busca por período (igual à local): eventos não repetidos que tocam o
intervalo + todos os repetidos que começaram antes do fim e não terminaram
antes do início; expansão e exceções aplicadas no cliente.

Processo da Fase 3 (padrão SpendWise): migrations numeradas em
`supabase/migrations/`, rodadas à mão pelo usuário no SQL Editor, cada uma
verificada antes com `npm run test:sql` (PGlite com stubs de `auth`; o stub
de `auth.users` precisa da coluna `email` por causa de `request_connection`).
README lista as migrations em ordem. Variáveis `EXPO_PUBLIC_SUPABASE_*` no
`.env` (nunca commitado) e no EAS para os builds.

Lembretes continuam locais no Android mesmo com o backend; Web Push para o
iPhone foi descartado (exigiria Edge Function + cron, contra o pedido de
não sobrecarregar o Supabase).

Índices: `events(owner_id, start_date)`, `events(owner_id, starts_at)`,
`events(calendar_id)`, `event_exceptions(event_id, occurrence_date)` único,
`calendars(owner_id) where is_default` único, `events(owner_id, import_uid)`
único parcial, `event_participants(user_id, status)`.

---

## Estrutura de pastas (Fase 1, proposta)

```
kairo/
├── src/
│   ├── app/                          # Expo Router
│   │   ├── _layout.tsx               # providers: Data (carrega coleções), Appearance
│   │   ├── (tabs)/_layout.tsx, index.tsx (Mês), fortnight.tsx, agenda.tsx, settings.tsx
│   │   ├── event/new.tsx, [id].tsx
│   │   ├── calendars/index.tsx, new.tsx, [id].tsx
│   │   ├── appearance.tsx
│   │   ├── import.tsx                # importar .ics do Google
│   │   ├── backup.tsx
│   │   ├── widgets.tsx               # configuração dos widgets (Fase 2)
│   │   └── day/[date].tsx            # destino do toque no widget
│   ├── components/                   # UI reutilizável (kebab-case, como no SpendWise)
│   │   ├── month-grid.tsx, week-row.tsx, day-cell.tsx, event-chip.tsx
│   │   ├── color-picker.tsx, color-swatches.tsx, font-picker.tsx
│   │   ├── mini-calendar.tsx, sidebar.tsx (computador)
│   │   └── button, field, text-field, date-field(.web), switch-row, screen...
│   ├── data/
│   │   ├── types.ts                  # registros com nomes de campo do SQL
│   │   ├── repositories.ts           # contratos
│   │   ├── local/                    # implementação AsyncStorage + testes
│   │   └── index.ts                  # implementação ativa
│   ├── features/                     # lógica por domínio
│   │   ├── appearance/               # AppearanceProvider, contraste, fontes
│   │   ├── calendars/
│   │   ├── events/                   # form, expansão de repetição, layout na grade
│   │   ├── holidays/                 # feriados BR (puro + teste)
│   │   ├── reminders/                # agendamento local (só Android)
│   │   ├── import/                   # parser .ics + conversão para o modelo
│   │   ├── backup/                   # exportar/importar JSON
│   │   └── widget/                   # snapshot e handler Android (Fase 2)
│   ├── constants/                    # fontes disponíveis, paleta de amostras, tokens
│   ├── hooks/
│   └── utils/                        # datas, cores (hex/hsl/luminância), uuid, webAlert
├── e2e/                              # Playwright
├── public/                           # index.html e manifest da web (PWA)
├── CLAUDE.md
├── PLANNING.md                       # este arquivo
└── README.md
```

Na Fase 3 entram `src/app/(auth)`, `src/data/supabase/`, `src/lib/supabase.ts`,
`supabase/migrations/` e `scripts/verify-migrations.mjs`.

---

## Lógica pura (com teste Vitest)

- `utils/date.ts` — grade de 6 semanas, início da semana, chave de dia,
  virada de mês/ano (o teste fixa o fuso).
- `features/events/expand.ts` — expansão de repetição com intervalo, dia 31
  em meses curtos, 29/2 em anos não bissextos (aniversário cai em 28/2),
  exceções skip/override.
- `features/events/layout.ts` — distribui compromissos nas células: ordem
  (dia inteiro/vários dias primeiro, depois por hora), barras de vários dias
  que atravessam a semana, quantos cabem e o "+N".
- `features/holidays/brazil.ts` — Páscoa (algoritmo de Meeus) e derivados.
- `utils/color.ts` — hex ↔ HSL, luminância, contraste, cor do texto
  automática, superfícies derivadas do fundo.
- `features/import/ics.ts` — parser `.ics` (linhas dobradas, escapes,
  `TZID`, `VALUE=DATE`, RRULE suportada x não suportada, EXDATE).
- `features/reminders/schedule.ts` — quais lembretes disparam nos próximos
  N dias (expansão + minutos antes + dia inteiro às 9h).
- `features/backup/backup.ts` — validação do arquivo, substituir x juntar
  (vence o `updated_at` mais recente).
- `data/local/*` — repositórios testados com um AsyncStorage em memória
  (busca por período, fila de gravação, migração de `schema_version`).
- `features/widget/snapshot.ts` e `features/widget/layout.ts` (Fase 2) —
  dias do período, linhas, nível de detalhe, quantos cabem por célula.

---

## Padrões de código (regras do usuário, herdadas do SpendWise)

- Sem comentários óbvios; comentar só o "porquê" não evidente.
- Sem código comentado, TODOs genéricos, `console.log` de debug ou placeholders.
- Sem abstrações, arquivos ou helpers não usados agora. **Exceção pedida
  pelo usuário:** a camada de repositórios, para acoplar o banco depois.
- Não adicionar dependência sem necessidade clara; se adicionar, explicar o motivo.
- Nomes claros o bastante para dispensar comentário.
- Tratamento de erros proporcional (armazenamento cheio, arquivo inválido, validação).
- ESLint + Prettier respeitados; padrão consistente.
- **Sem emojis** em nenhum texto do app, testes ou docs (pedido do usuário no SpendWise).
- Respostas diretas: sem resumos longos do que foi feito, sem elogio ao próprio código.

## Como o trabalho é conduzido

1. Plano completo antes do código (este arquivo) e aprovação do usuário.
2. Implementar em etapas pequenas, uma funcionalidade por vez, explicando
   como testar cada uma (Expo Go na Fase 1, build de desenvolvimento na Fase 2).
3. Antes de dar uma etapa por pronta: `npx tsc --noEmit`, `npm run lint`,
   `npm test` e `npx expo export` (android e ios). Na Fase 3 entra também
   `npm run test:sql`.
4. README explica o setup do zero; este arquivo ganha entrada no log.

### Ordem de implementação proposta (Fase 1)

1. Setup copiando a configuração do SpendWise (package.json sem Supabase,
   eslint, prettier, tsconfig, vitest, playwright, app.json com `kairo`,
   `.gitignore`, `public/`).
2. Camada de dados: `types.ts`, contratos, implementação local, testes;
   primeira abertura com agendas e aparência padrão.
3. `utils/date.ts`, `utils/color.ts` e AppearanceProvider com tema padrão
   e fontes carregadas — antes das telas, porque todas dependem dele.
4. Grade do mês no celular com alguns compromissos de exemplo, para validar
   o visual com o usuário cedo (é o ponto que ele mais pediu capricho).
5. Agendas + CRUD de compromissos + grade com dados reais.
6. Tela de aparência (seletor de cor, fontes, peso, prévia).
7. Visões 2 semanas e Agenda.
8. Feriados.
9. Repetição e exceções.
10. Lembretes no Android.
11. Layout de computador; publicar a web (EAS Hosting).
12. Importar `.ics` do Google.
13. Backup (exportar/importar).
14. e2e Playwright dos fluxos principais (na web, sem backend nenhum).

---

## Decisões

Todas de 2026-12-06.

- **D1 — Widget no iPhone:** sem widget por enquanto; iPhone usa a versão
  web na tela de início. Widget iOS na Fase 4.
- **D2 — Usuários:** várias pessoas com conta e compromissos em conjunto —
  **adiado para a Fase 3** junto com o backend.
- **D3 — Banco:** primeiro quis projeto novo no Supabase; o usuário já tem 2
  projetos (limite gratuito). **Decisão: começar tudo local, sem banco e
  sem login**, com o código pronto para acoplar o Supabase. Onde o banco vai
  ficar será decidido na Fase 3.
- **D4 — Lembretes:** entram na Fase 1, **só no Android** (notificação
  local). No iPhone/web não precisam funcionar. Regra para a Fase 3: nada
  de Edge Functions nem cron no Supabase.
- **D5 — Importação do Google:** por arquivo `.ics`.
- **D6 — Conexão entre pessoas (Fase 3):** pelo e-mail, com aceite no app.
- **D7 — Quem edita (Fase 3):** ao virar compromisso em conjunto, escolhe-se
  "todos podem editar" ou "apenas pessoas selecionadas", e a seleção inclui
  quem criou.
- **D8 — Convite (Fase 3):** aparece na hora como pendente.

Nenhuma decisão em aberto para a Fase 1.

---

## Log de decisões e progresso

Formato: `[data] decisão ou progresso — detalhe`

- **2026-12-06** — Plano inicial escrito a partir do pedido do usuário e do
  projeto SpendWise (`../spendwise`), de onde vêm a stack, as versões, as
  convenções de código e o processo de trabalho. Repositório tem só o
  README vazio.
- **2026-12-06** — Respostas D1–D4: widget só Android; lembretes no começo;
  várias pessoas com compromissos em conjunto; projeto Supabase novo.
- **2026-12-06** — Widget configurável (pedido do usuário): 1, 2 ou 3
  semanas, mês ou 2 meses, configuração por widget com prévia, detalhe
  automático conforme o espaço, filtro de agendas, aparência própria
  opcional. Snapshot de ~100 dias. A aba "2 semanas" do app continua fixa.
- **2026-12-06** — Lembretes no iPhone/web removidos (não sobrecarregar o
  Supabase): saíram Web Push, Edge Function e cron.
- **2026-12-06** — D5–D8: importação por `.ics`; conexão por e-mail com
  aceite; permissão de editar (todos ou selecionados, inclusive quem
  criou); convite pendente na hora.
- **2026-12-06** — **Pivô para local primeiro.** O usuário já tem 2 projetos
  no Supabase e decidiu armazenar tudo no aparelho por enquanto, sem login
  e sem compartilhamento, com o código pronto para o banco. Plano
  reorganizado: Fase 1 local (camada `src/data` com repositórios e
  implementação AsyncStorage, tipos com os nomes de campo do SQL, UUIDs no
  aparelho, backup JSON), Fase 2 widget, Fase 3 Supabase + contas +
  compartilhamento (schema e decisões D6–D8 preservados), Fase 4 ideias.
  `@supabase/supabase-js` e PGlite só entram na Fase 3.
- **2026-12-06** — Usuário pediu para manter o planejamento do backend como
  fase posterior, sem perder nada. Fase 3 marcada como "não remover nem
  resumir"; detalhes que tinham sido condensados no pivô voltaram (sair do
  compromisso por quem criou, selo "Pode editar", conexão desfeita não tira
  ninguém dos compromissos, regras de `connections`/`event_participants`,
  RPCs, processo de migrations e PGlite, motivo de não haver Web Push).

- **2026-12-06** — **Fase 1 implementada.** Camada `src/data` (repositórios
  locais com fila única de gravação e aviso de mudança), primeira abertura,
  tema derivado da cor de fundo, agendas, compromissos (dia inteiro, horário,
  vários dias, cor própria, repetição com escopo "só este / este e os
  seguintes / todos"), visões de mês, 2 semanas e agenda no celular, layout
  de computador (barra superior, barra lateral com mini calendário e
  agendas, formulários em modal), feriados, lembretes Android, importação
  `.ics`, backup JSON. Campos novos no schema local: `holiday_color` e
  `default_all_day_reminders` em `appearance_settings` (entram no SQL da
  Fase 3).
- **2026-12-06** — Importação `.ics` com prévia: mostra quantos entram,
  repetições mantidas, repetições ajustadas (regras que o app não suporta,
  como "2ª terça do mês", viram avulsos até 1 ano) e quantos ficam de fora
  pela data. Sugere a agenda de mesmo nome (`X-WR-CALNAME`) ou cria uma.
  Reimportar o mesmo arquivo atualiza os compromissos pelo UID em vez de
  duplicar.
- **2026-12-06** — Bugs achados nos testes Playwright e corrigidos: o
  react-native-web 0.21 ignora `accessibilityState` (seleção passou a usar
  `aria-selected`/`aria-checked`); botão "Mais N" ficava dentro do botão do
  dia (HTML inválido); `Switch` na web ficava com a cor padrão (agora
  `ThemedSwitch`); reimportação criava agenda duplicada. Playfair Display
  tem números antigos: dia do mês usa `fontVariant: ['lining-nums']`.
- **2026-12-06** — **Fase 2 implementada (sem teste em aparelho).** Snapshot
  e configuração por `widgetId` ficam em `src/data/device.ts` (sempre local,
  não vão para o banco). Lógica pura de período e detalhe em
  `features/widget/layout.ts`; o desenho é testado no Vitest montando a
  árvore com o `buildWidgetTree` da lib para os cinco períodos. O arquivo do
  widget precisa de `'use no memo'` (o React Compiler quebra a lib). Ponto
  de entrada passou a ser `index.ts` (registra a tarefa do widget e a tela
  de configuração no Android). Em Ajustes, "Widget na tela inicial" pede ao
  launcher para fixar o widget; para reconfigurar, tocar e segurar no
  widget. As 34 fontes vão para o APK pelo plugin (cerca de 7 MB a mais).
  Na virada do dia o widget refaz o snapshot sozinho ao redesenhar. A lib lança
  erro já ao ser importada no Expo Go, então só é carregada fora dele
  (`features/widget/widgetApi.android.ts`): no Expo Go o app abre sem widget.
  Criado `eas.json` com o perfil `development` (dev client) e `preview` (APK).

- **2026-12-06** — **Teste no emulador Android** (Pixel 10 Pro, API 36,
  build de desenvolvimento com `npx expo run:android`). Funcionou: abertura,
  criar/editar/excluir compromisso (inclusive repetido com "este e os
  seguintes" e "só este"), lembrete disparado na hora (canal "lembretes"),
  widget fixado por Ajustes, toque no dia e no "+" do widget abrindo o app,
  tela de configuração com prévia, widget de mês com aparência própria e
  transparência, atualização do widget após importar/editar, seletor de cor
  arrastando, backup pela folha de compartilhamento, importação `.ics` pelo
  seletor de arquivos. Corrigido no teste: anel do dia selecionado ficava
  quadrado no Android ao trocar de dia (borda adicionada depois perde o
  arredondamento; agora a borda é sempre presente e transparente); no modo
  "aparência própria" do widget as linhas usavam a cor do texto cheia e os
  dias de fora do mês não ficavam apagados; linhas do widget com alturas
  diferentes; chaves da configuração do widget com a cor padrão do Android
  e título colado no topo (faltava área segura); ícone monocromático
  quebrado (era só um ponto), que também virava o ícone da notificação (agora
  há `notification-icon.png`); seletores nativos de data/hora em verde-azulado
  (agora dourados pelo plugin; os botões OK/Cancelar do relógio continuam na
  cor do sistema, o plugin não expõe essa cor); concordância "1 anterior
  fica" / "1 repetição... ela vira" na prévia da importação; faixa de matiz
  do seletor de cor quase preta com cor escura.
- **2026-12-06** — Build Android no Windows: o CMake 3.22.1 do SDK traz um
  `ninja` que não aceita caminhos longos e a compilação C++ falha
  ("Filename longer than 260 characters"). Solução: instalar `cmake;3.31.6`
  pelo `sdkmanager` e apontar `cmake.dir` no `android/local.properties`
  (refazer depois de cada `expo prebuild`, que recria a pasta).
  Lembretes usam alarme inexato (o Android pode atrasar até ~3 min).

- **2026-12-06** — "Widget na tela inicial" agora pergunta o período antes
  de fixar (o Android não devolve o id do widget novo: a escolha fica
  pendente por 2 minutos e o widget a assume ao ser adicionado). "2 meses"
  empilhado num widget baixo cortava os números: passa a ficar lado a lado
  sozinho quando não cabe. Testado no emulador.

<!--
Ao continuar em uma nova sessão: leia este arquivo inteiro primeiro
(especialmente "Contexto / requisitos originais" e "Arquitetura de dados"),
confira o checklist e o log acima, e só então confirme com o usuário se o
escopo/decisões ainda valem antes de seguir.
-->
