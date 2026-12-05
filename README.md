# CertHub

Plataforma pessoal para armazenar, organizar, visualizar e compartilhar certificados, diplomas e documentos.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) ![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white) ![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white) ![Lucide](https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white)

**Funciona no plano gratuito (Spark) do Firebase**: não usa Cloud Storage nem Cloud Functions.

## Tecnologias

**Linguagens**, em que o código foi escrito:

| Linguagem | Uso |
|---|---|
| JavaScript (JSX) | Telas, lógica, integração com o Firebase e testes |
| HTML | Página base que carrega o app (`index.html`) |
| CSS | Visual: tema escuro, efeitos e layout responsivo |
| Firebase Security Rules | Regras de segurança do banco (`firestore.rules`) |
| JSON | Configurações (`package.json`, `firebase.json`) |

**Bibliotecas**, código pronto usado no app:

| Biblioteca | Uso |
|---|---|
| [React 19](https://react.dev) | Construção da interface em componentes |
| [React Router 7](https://reactrouter.com) | Navegação entre as páginas |
| [Lucide](https://lucide.dev) | Ícones |
| [Fontsource Roboto](https://fontsource.org) | Fonte Roboto hospedada no próprio site |

**Serviços**, na nuvem do Google:

| Serviço | Uso |
|---|---|
| Firebase Authentication | Login com e-mail/senha e com Google |
| Cloud Firestore | Banco de dados e armazenamento dos arquivos |
| Firebase Hosting | Hospedagem do site |

**Ferramentas de desenvolvimento**, que não vão para o site:

| Ferramenta | Uso |
|---|---|
| [Node.js](https://nodejs.org) e npm | Executar as ferramentas e instalar dependências |
| [Vite](https://vite.dev) | Servidor de desenvolvimento e geração do site final |
| [Vitest](https://vitest.dev) + Testing Library | Testes unitários, de componentes e das regras |
| [Playwright](https://playwright.dev) | Teste do fluxo completo no navegador |
| Firebase CLI e Emulators | Publicação e testes locais sem conta |
| ESLint | Verificação da qualidade do código |

## Funcionalidades

- **Contas:** cadastro com e-mail e senha, login com Google, "Lembrar de mim", recuperação de senha, logout e edição do nome.
- **Certificados:** upload de PDF, PNG ou JPG (até 10 MB) com barra de progresso e cancelamento; título (obrigatório), categoria, carga horária, início e término do curso, tags e descrição; edição com troca de arquivo; exclusão.
- **Organização:** categorias com cor, busca sem acentos, filtro por categoria e ordenação (os filtros ficam na URL).
- **Painel:** totais, horas certificadas, links ativos, adicionados recentemente e distribuição por categoria.
- **Visualização:** PDF e imagem dentro do app, abertura em tela cheia e download.
- **Compartilhamento:** link de um certificado ou de uma coleção, com mensagem, data de expiração e opção de mostrar ou não o botão de download. Os links podem ser desativados, reativados, editados ou excluídos.
- **Página pública** (`/s/:id`): não exige login e não é indexada (`noindex`).
- **Layout responsivo** (celular, tablet, notebook e monitores 2K/4K), com tema escuro de arcos azuis e superfícies de vidro.

## Como os arquivos são guardados

Para caber no plano gratuito, cada arquivo é dividido em pedaços de 768 KiB e salvo no Firestore:

```
users/{uid}/certificates/{certId}                     metadados + file { id, chunks, ... } + publicUntil
users/{uid}/certificates/{certId}/chunks/{fileId}-000  pedaços do arquivo (tipo bytes)
shares/{shareId}                                       link público (cópia dos metadados exibidos)
```

## Segurança

| Recurso | Quem acessa |
|---|---|
| Perfil, categorias e certificados | Somente o dono. Os dados são validados: tipos, tamanhos, campos permitidos e a quantidade de pedaços, que precisa ser coerente com o tamanho do arquivo. |
| Pedaços do arquivo | O dono. Um visitante só lê **por ID** (sem listar) enquanto `publicUntil` do certificado estiver no futuro. |
| `shares/{id}` | Qualquer pessoa **lê pelo ID** se o link estiver ativo e não expirado. A listagem é permitida só ao dono. |

- `publicUntil` é recalculado **no mesmo lote** em que um link é criado, editado, ativado, desativado ou excluído. Ele recebe o maior prazo entre os links ativos que contêm o certificado, ou fica nulo quando não há nenhum. Assim, desativar ou deixar expirar o último link do certificado bloqueia a leitura do arquivo nas regras do Firestore, e não apenas na tela.
- Nenhuma credencial administrativa é usada. O cliente tem apenas a configuração pública do app Web.
- O e-mail salvo no perfil precisa ser o da própria conta.
- A página pública não expõe o nome original do arquivo enviado: o download usa o título do certificado.
- Cabeçalhos do Hosting: Content-Security-Policy (só carrega scripts do próprio site e do Google), HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy` e `Permissions-Policy`.
- "Lembrar de mim" desmarcado encerra a sessão quando o navegador é fechado.
- As dependências que vão para o site não têm vulnerabilidades conhecidas (`npm audit --omit=dev`).

**Limitações aceitas para o plano gratuito:**
- "Permitir download" só controla a exibição do botão. Quem pode ver o documento consegue salvá-lo, já que sem servidor não há como separar "ver" de "baixar".
- O acesso é por certificado, não por link. Se um certificado está em dois links ativos e um deles é desativado, quem tinha o link desativado e guardou os IDs internos ainda conseguiria ler o arquivo enquanto o outro link estiver ativo.
- O cadastro é aberto: qualquer pessoa pode criar uma conta. Ela não vê nada dos outros usuários, mas usa a cota gratuita do projeto.
- Cotas do Spark: 1 GiB no Firestore (centenas de certificados), 20 mil gravações e 50 mil leituras por dia. Enviar um arquivo de 10 MB usa 14 gravações, e abrir um usa 14 leituras.

## Estrutura

```
├── firestore.rules / firestore.indexes.json   Regras de segurança e índices
├── firebase.json                              Hosting e emuladores
├── .env.example / .env.emulators              Variáveis de ambiente
├── src/
│   ├── firebase/config.js                     Inicialização e emuladores
│   ├── contexts/                              Auth, Data (tempo real) e Toast
│   ├── services/                              auth, certificates, categories, shares, fileStore
│   ├── hooks/                                 useBlobUrl, useCertificateActions, ...
│   ├── components/{ui,layout,certificates,shares,categories}/
│   ├── pages/                                 Uma página por rota
│   ├── utils/                                 Validação, formatação, arquivos, regras de acesso
│   └── styles/
└── tests/
    ├── rules/                                 Testes das regras (emulador)
    └── e2e/smoke.cjs                          Fluxo completo com Playwright
```

## Rodar localmente (sem conta no Firebase)

Requisitos: Node 22 ou superior e Java 11 ou superior (para os emuladores). Os comandos funcionam no CMD, no PowerShell e no terminal do Mac e do Linux.

```bash
npm install
```

Terminal 1, os emuladores (deixe aberto):

```bash
npm run emulators
```

Terminal 2, o app:

```bash
npm run dev:emulators
```

Acesse http://localhost:5173. A interface dos emuladores fica em http://localhost:4000.

## Testes

```bash
npm test             # testes unitários e de componentes (Vitest)
```

```bash
npm run test:rules   # regras do Firestore no emulador
```

```bash
npm run test:e2e     # fluxo completo; exige os dois terminais acima rodando
```

```bash
npm run lint
```

## Publicar no Firebase (plano gratuito)

1. Em https://console.firebase.google.com, crie o projeto. **Não** precisa fazer upgrade para o Blaze.
2. **Authentication** → Método de login: ative **E-mail/senha** e **Google**.
3. **Firestore Database** → Criar banco de dados → local `southamerica-east1` → modo de produção.
4. **Configurações do projeto → Seus apps → `</>` (Web)**: registre o app e copie a configuração.
5. No terminal, dentro da pasta do projeto, crie o arquivo de configuração:
   ```bash
   copy .env.example .env.local
   ```
   (No Mac ou Linux, use `cp` no lugar de `copy`.) Depois, preencha o `.env.local` com os valores `VITE_FIREBASE_*`.
6. Associe o projeto à CLI:
   ```bash
   npx firebase login
   ```
   ```bash
   npx firebase use --add
   ```
7. Publique:
   ```bash
   npm run deploy
   ```

O deploy envia o site (Hosting), as regras e os índices do Firestore. O endereço fica em `https://SEU-PROJETO.web.app`.

**Para publicar uma alteração depois**, edite os arquivos e rode `npm run deploy` de novo.
