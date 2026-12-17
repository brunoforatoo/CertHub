<div align="center">

<img src="public/favicon.svg" width="72" alt="Logo do CertHub">

# CertHub

**Seus certificados, diplomas e documentos em um só lugar.**

Plataforma pessoal para guardar, organizar, visualizar e compartilhar certificados, no computador e no celular.
Links de compartilhamento com prazo, coleções de certificados e controle total sobre o que fica público.

[**Acessar o CertHub**](https://certhub-arq.web.app) · [Funcionalidades](#funcionalidades) · [Tecnologias](#tecnologias) · [Como rodar](#como-rodar)

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![React Router](https://img.shields.io/badge/React_Router-CA4245?style=flat-square&logo=reactrouter&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) ![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white) ![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white) ![Lucide](https://img.shields.io/badge/Lucide-F56565?style=flat-square&logo=lucide&logoColor=white)

</div>

<br>

<img src="docs/prints/inicio.jpg" alt="Painel do CertHub com totais, certificados recentes e distribuição por categoria">

> As imagens usam dados de exemplo.

## Sobre o projeto

Criei o CertHub para reunir meus certificados de cursos, diplomas e documentos, que ficavam espalhados entre e-mails,
pastas do computador e fotos no celular. Quando precisava mandar um certificado para alguém, tinha que procurar o arquivo
e enviar por mensagem, sem nenhum controle de quem continuava com acesso.

No CertHub, cada documento fica guardado com título, categoria, carga horária e período do curso. Para mostrar a alguém,
basta gerar um **link**, de um certificado ou de uma coleção inteira, que pode ter data de expiração e ser desativado a
qualquer momento. Tudo roda no **plano gratuito (Spark) do Firebase**, sem Cloud Storage e sem servidor próprio.

## Funcionalidades

### Certificados
- Envio de **PDF, PNG ou JPG** (até 10 MB) arrastando o arquivo ou escolhendo do aparelho, com barra de progresso e opção de cancelar
- **Título, categoria, carga horária, início e término do curso** (só o término também vale), tags e descrição
- **Visualização** do PDF ou da imagem dentro do app, abertura em tela cheia e download
- Edição com **troca de arquivo** e exclusão

<table>
  <tr>
    <td width="50%"><img src="docs/prints/certificados.jpg" alt="Lista de certificados com busca e filtros"></td>
    <td width="50%"><img src="docs/prints/detalhe.jpg" alt="Detalhes de um certificado com o documento aberto"></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/prints/novo-certificado.jpg" alt="Formulário de novo certificado"></td>
  </tr>
</table>

### Organização
- **Categorias** com cor, usadas nos filtros e no painel
- **Busca** por título, descrição ou tag, sem diferenciar acentos
- Filtro por categoria e ordenação (mais recentes, mais antigos, título ou término mais recente)
- **Painel** com total de certificados, horas certificadas, links ativos e distribuição por categoria

<img src="docs/prints/categorias.jpg" alt="Tela de categorias">

### Compartilhamento
- **Link de um certificado** ou de uma **coleção** com vários certificados
- Mensagem opcional, **data de expiração** e opção de mostrar ou esconder o botão de download
- Links podem ser **desativados, reativados, editados ou excluídos** a qualquer momento
- **Página pública** sem login, que não aparece em buscadores, com pesquisa, abas **Todos / Recentes / Mais Acessados** e filtros por ano e tag
- **Contador de acessos**: cada certificado aberto pelo link conta uma vez por visita, e o dono vê o total de cada link

<table>
  <tr>
    <td width="50%"><img src="docs/prints/compartilhar.jpg" alt="Janela de nova coleção compartilhada"></td>
    <td width="50%"><img src="docs/prints/compartilhamentos.jpg" alt="Lista de links compartilhados, ativos e desativados"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/prints/publico-colecao.jpg" alt="Página pública de uma coleção"></td>
    <td width="50%"><img src="docs/prints/publico-documento.jpg" alt="Página pública de um certificado"></td>
  </tr>
</table>

### E também
- **Login** com conta Google ou e-mail e senha, com "Lembrar de mim" e recuperação de senha
- **Tema escuro** com arcos azuis e superfícies de vidro
- **Layout responsivo**, do celular pequeno a monitores 2K e 4K

<table>
  <tr>
    <td width="25%"><img src="docs/prints/celular-inicio.jpg" alt="Painel no celular"></td>
    <td width="25%"><img src="docs/prints/celular-certificados.jpg" alt="Certificados no celular"></td>
    <td width="25%"><img src="docs/prints/celular-publico.jpg" alt="Página pública no celular"></td>
    <td width="25%"><img src="docs/prints/login.jpg" alt="Tela de login"></td>
  </tr>
</table>

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Linguagens | JavaScript (JSX), HTML e CSS |
| Interface | [React 19](https://react.dev) com [React Router 7](https://reactrouter.com) |
| Ícones e fonte | [Lucide](https://lucide.dev) e Roboto ([Fontsource](https://fontsource.org)), servidos pelo próprio site |
| Login | Firebase Authentication (Google e e-mail/senha) |
| Banco de dados e arquivos | Cloud Firestore, com atualização em tempo real |
| Hospedagem | Firebase Hosting |
| Build e desenvolvimento | [Vite](https://vite.dev) e [Node.js](https://nodejs.org) |
| Testes | [Vitest](https://vitest.dev), Testing Library, Firebase Emulators e [Playwright](https://playwright.dev) |
| Qualidade | ESLint |

### Decisões do projeto
- **Plano gratuito**: sem Cloud Storage, cada arquivo é dividido em pedaços de 768 KiB e salvo no próprio Firestore.
- **Segurança no servidor**: as regras do Firestore garantem que cada usuário só lê e grava os próprios dados e validam cada campo gravado. As senhas ficam com o Firebase Authentication, nunca no app.
- **Arquivos nunca são públicos por padrão**: um visitante só consegue ler um arquivo enquanto existir um link **ativo e dentro do prazo** com aquele certificado. Desativar ou deixar expirar o link bloqueia o arquivo nas regras, e não só na tela.
- **Proteções do navegador**: Content-Security-Policy, HSTS e outros cabeçalhos de segurança no Hosting.
- **Código organizado em camadas**: telas em `pages/`, peças reutilizáveis em `components/`, acesso ao Firebase em `services/` e regras de negócio em `utils/`.

## Estrutura do código

```
certhub/
├── firebase.json            hospedagem, cabeçalhos de segurança e emuladores
├── firestore.rules          regras de segurança do banco
├── firestore.indexes.json   índices do Firestore
├── index.html               página base
├── src/
│   ├── main.jsx / App.jsx   entrada do app e rotas
│   ├── firebase/config.js   conexão com o Firebase (ou com os emuladores)
│   ├── contexts/            login, dados em tempo real e avisos (toasts)
│   ├── services/            tudo que lê ou grava no Firebase: auth, certificates,
│   │                        categories, shares e fileStore (arquivos em pedaços)
│   ├── hooks/               lógica reutilizável das telas
│   ├── components/          ui/, layout/, certificates/, shares/, categories/
│   ├── pages/               uma tela por arquivo (painel, certificados, categorias,
│   │                        compartilhamentos, configurações, página pública, login...)
│   ├── utils/               validação, formatação, arquivos e regras de acesso
│   └── styles/              visual (base, layout, componentes e páginas)
├── tests/
│   ├── rules/               testes das regras de segurança
│   └── e2e/smoke.cjs        fluxo completo no navegador
└── docs/prints/             imagens deste README
```

### Dados no Firestore

```
users/{uid}                                          perfil
users/{uid}/categories/{id}                          categorias
users/{uid}/certificates/{id}                        dados do certificado e do arquivo
users/{uid}/certificates/{id}/chunks/{arquivo}-000   pedaços do arquivo
shares/{id}                                          links compartilhados (públicos por ID) e contador de acessos
```

## Como rodar

Requisitos: [Node.js](https://nodejs.org) 22 ou superior e Java 11 ou superior (para os emuladores do Firebase).

```bash
npm install
```

### Testar no computador, sem conta no Firebase

Em um terminal, os emuladores (deixe aberto):
```bash
npm run emulators
```
Em outro terminal, o app:
```bash
npm run dev:emulators
```
Acesse http://localhost:5173. A interface dos emuladores fica em http://localhost:4000.

### Testes

```bash
npm test             # testes unitários e de componentes
npm run test:rules   # regras de segurança (usa o emulador)
npm run test:e2e     # fluxo completo (com os dois terminais acima rodando)
npm run lint
```

### Publicar

1. Crie um projeto no [Firebase](https://console.firebase.google.com) e ative **Authentication** (Google e E-mail/senha) e **Firestore**. Não precisa do plano pago.
2. Copie `.env.example` para `.env.local` e preencha com a configuração do app Web do seu projeto.
3. Associe o projeto e publique:
   ```bash
   npx firebase login
   npx firebase use --add
   npm run deploy
   ```

> O `npm run deploy` gera o site e envia junto as regras e os índices do Firestore. Para publicar uma alteração, rode o mesmo comando de novo.

### Limites do plano gratuito
- 1 GiB no Firestore (centenas de certificados), 20 mil gravações e 50 mil leituras por dia.
- "Permitir download" só esconde o botão: quem pode ver o documento consegue salvá-lo.
- O cadastro é aberto. Outras contas não veem nada seu, mas usam a mesma cota.
- O contador de acessos é registrado pelo navegador do visitante: as regras só permitem somar 1 por vez, mas não impedem alguém de inflar o número de propósito.

## Autor

Feito por **Bruno Forato** · [GitHub](https://github.com/brunoforatoo)
