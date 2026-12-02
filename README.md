# CertHub

Plataforma pessoal para armazenar, organizar, visualizar e compartilhar certificados, diplomas e documentos.

**Stack:** React 19 + Vite · Firebase Authentication · Cloud Firestore · Cloud Storage · Cloud Functions (2ª geração) · Firebase Hosting.

## Funcionalidades

- **Contas:** cadastro com e-mail e senha, login com Google, recuperação de senha, logout e edição do nome.
- **Certificados:** upload de PDF, PNG ou JPG (até 10 MB) com barra de progresso e cancelamento; título, instituição, emissão, validade, carga horária, código e URL da credencial, descrição e tags; edição com troca de arquivo; exclusão.
- **Organização:** categorias com cor, busca sem acentos, filtro por categoria e ordenação (os filtros ficam na URL).
- **Painel:** totais, horas certificadas, links ativos, certificados vencidos ou a vencer em 60 dias, distribuição por categoria.
- **Visualização:** PDF e imagem dentro do app, abertura em tela cheia e download.
- **Compartilhamento:** link de um certificado ou de uma coleção, com mensagem, data de expiração e opção de permitir ou não o download. Os links podem ser desativados, reativados, editados ou excluídos.
- **Página pública** (`/s/:id`): não exige login, mostra os metadados e o documento, tem o botão de download quando permitido e não é indexada (`noindex`).
- **Layout responsivo:** menu lateral no desktop e menu recolhível no celular. Tema claro e escuro conforme o sistema.

## Como a segurança funciona

| Recurso | Quem acessa |
|---|---|
| `users/{uid}` e as subcoleções `categories` e `certificates` (Firestore) | Somente o dono. Os dados são validados: tipos, tamanhos, campos permitidos e um caminho do arquivo que precisa ficar dentro da pasta do próprio usuário. |
| `shares/{id}` (Firestore) | Qualquer pessoa **lê pelo ID** se o link estiver ativo e não expirado. A **listagem** é permitida só ao dono. Criar, alterar e excluir também é só do dono. |
| `users/{uid}/certificates/{certId}/*` (Storage) | Somente o dono, e apenas PDF, PNG ou JPEG de até 10 MB. **Nenhum arquivo é público.** |
| Arquivo em um link público | Entregue pela Cloud Function `sharedFile`, que a cada requisição confere se o link está ativo, se não expirou, se contém o certificado e se o download é permitido. |

- O app não usa `getDownloadURL` (que gera URLs permanentes que ignoram as regras). O dono baixa os arquivos com `getBlob`, que respeita as regras, e os visitantes passam pela função.
- Quando um link é desativado, o acesso termina na hora: a página mostra "Link indisponível" e a função responde `410`.
- O documento público guarda **uma cópia** só dos metadados exibidos. O caminho do arquivo no Storage não fica nele. Ao editar um certificado, as cópias são atualizadas. Ao excluir, o certificado sai das coleções, e os links individuais dele são removidos.
- O cliente usa apenas a configuração pública do app Web. Nenhuma credencial administrativa fica no frontend: o Admin SDK roda somente na Cloud Function.
- Limitação conhecida: quem pode **ver** um documento consegue, tecnicamente, salvá-lo (por exemplo, com uma captura de tela). A opção "Permitir download" controla o botão e o endpoint de download, mas não impede isso.

## Estrutura

```
├── firestore.rules / storage.rules     Regras de segurança
├── firestore.indexes.json              Índices
├── firebase.json                       Hosting (rewrite /api/shared-file → função), emuladores
├── cors.json                           CORS do bucket (necessário para getBlob)
├── functions/
│   ├── index.js                        Cloud Function sharedFile
│   └── src/shareAccess.js(+ .test.js)  Regras de acesso (puras e testadas)
├── src/
│   ├── firebase/config.js              Inicialização e emuladores
│   ├── contexts/                       Auth, Data (tempo real) e Toast
│   ├── services/                       auth, certificates, categories, shares, storage, publicFiles
│   ├── hooks/                          useBlobUrl, useCertificateActions, ...
│   ├── components/
│   │   ├── ui/                         Button, Modal, Field, ConfirmDialog, ...
│   │   ├── layout/                     AppLayout, AuthLayout, rotas protegidas
│   │   ├── certificates/               Formulário, upload, cartão, visualizador, filtros
│   │   ├── shares/                     Diálogo de compartilhamento, seletor, item
│   │   └── categories/
│   ├── pages/                          Uma página por rota
│   ├── utils/                          Validação, formatação, arquivos, erros
│   └── styles/                         base, layout, components, pages
└── tests/
    ├── rules/                          Testes das regras (emuladores)
    └── e2e/smoke.cjs                   Fluxo completo com Playwright
```

## Rodar localmente (sem conta no Firebase)

Requisitos: Node 22 e Java 11 ou superior (para os emuladores).

```bash
npm install
```

```bash
npm --prefix functions install
```

```bash
npm run emulators
```

Em outro terminal:

```bash
npm run dev:emulators
```

Acesse http://localhost:5173. A interface dos emuladores fica em http://localhost:4000.

## Testes

```bash
npm test             # testes unitários e de componentes (Vitest), incluindo a lógica da função
```

```bash
npm run test:rules   # regras do Firestore e do Storage nos emuladores
```

```bash
npm run test:e2e     # fluxo completo; exige `npm run emulators` e `npm run dev:emulators` rodando
```

```bash
npm run lint
```

## Configurar um projeto Firebase real

1. Crie um projeto no [Console do Firebase](https://console.firebase.google.com/) e ative o plano **Blaze**. Ele é exigido pelo Cloud Storage em projetos novos e pelas Cloud Functions, e o uso pessoal costuma ficar dentro da cota gratuita.
2. **Authentication** → Sign-in method: ative **E-mail/senha** e **Google**. Em *Settings → Authorized domains*, inclua o domínio de produção.
3. **Firestore Database:** crie o banco em modo de produção.
4. **Storage:** crie o bucket padrão.
5. Em **Configurações do projeto → Seus apps**, registre um app **Web** e copie a configuração:
   ```bash
   cp .env.example .env.local
   ```
   Depois, preencha o `.env.local` com os valores `VITE_FIREBASE_*`.
6. Associe o projeto à CLI:
   ```bash
   npx firebase login
   ```
   ```bash
   npx firebase use --add
   ```
7. Configure o CORS do bucket para que o dono consiga visualizar e baixar os próprios arquivos. Edite `cors.json` com seus domínios e rode:
   ```bash
   gcloud storage buckets update gs://SEU-BUCKET --cors-file=cors.json
   ```

## Publicar

```bash
npm run test && npm run test:rules && npm run build
```

```bash
npx firebase deploy
```

O deploy publica o Hosting, as regras e índices do Firestore, as regras do Storage e a função `sharedFile` (região `us-central1`). O Hosting redireciona `/api/shared-file` para a função, então tudo roda na mesma origem.

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `VITE_FIREBASE_*` | Configuração pública do app Web |
| `VITE_SHARED_FILE_ENDPOINT` | Endpoint da função (padrão: `/api/shared-file`) |
| `VITE_USE_EMULATORS` | `true` para conectar nos emuladores locais |

Se as variáveis obrigatórias estiverem ausentes, o app mostra uma tela explicando o que configurar, em vez de quebrar.
