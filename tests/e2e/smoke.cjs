/**
 * Teste ponta a ponta do fluxo principal (cadastro → upload → compartilhamento →
 * página pública → desativação). Requer os emuladores e o app rodando:
 *   npm run emulators          (terminal 1)
 *   npm run dev:emulators      (terminal 2)
 *   npm run test:e2e           (terminal 3)
 */
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
// Arquivos de apoio e capturas de tela ficam em uma pasta temporária.
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'certhub-e2e-'));
const BASE = process.env.E2E_BASE_URL || 'http://localhost:5173';

/** Abre um certificado da coleção pública pelo botão "Visualizar Certificado" do cartão. */
const openCard = (p, title) => p.locator('.share-card', { hasText: title })
  .getByRole('button', { name: /Visualizar Certificado/ }).click();

// PDF mínimo válido
const pdf = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 44>>stream
BT /F1 18 Tf 40 100 Td (Certificado Teste) Tj ET
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`;
fs.writeFileSync(`${OUT}/certificado.pdf`, pdf);

// E-mail único por execução, para poder repetir o teste sem limpar os emuladores.
const EMAIL = `maria.${Date.now()}@example.com`;
const log = (...a) => console.log('•', ...a);
const errors = [];

(async () => {
  const browser = await chromium.launch();
  const owner = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  const page = await owner.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push('[owner] ' + m.text()));
  page.on('pageerror', (e) => errors.push('[owner pageerror] ' + e.message));

  // PNG gerado a partir de uma página simples
  const tmp = await owner.newPage();
  await tmp.setContent('<div style="width:600px;height:400px;background:#eef;display:grid;place-items:center;font:32px sans-serif">Diploma PNG</div>');
  await tmp.screenshot({ path: `${OUT}/diploma.png`, clip: { x: 0, y: 0, width: 600, height: 400 } });
  await tmp.close();

  // 1. Rota protegida redireciona
  await page.goto(`${BASE}/certificados`);
  await page.waitForURL('**/login');
  log('rota protegida redireciona para /login');

  // 2. Cadastro
  await page.click('text=Cadastre-se');
  await page.getByLabel(/^Nome/).fill('Maria Souza');
  await page.getByLabel(/^E-mail/).fill(EMAIL);
  await page.getByLabel(/^Senha/).fill('senhaForte123');
  await page.getByLabel(/^Confirmar senha/).fill('senhaForte123');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByRole('heading', { name: 'Olá, Maria' }).waitFor();
  log('cadastro OK e painel exibido');
  await page.screenshot({ path: `${OUT}/01-dashboard-vazio.png` });

  // 3. Categoria
  await page.getByRole('link', { name: 'Categorias' }).first().click();
  await page.getByRole('button', { name: 'Nova categoria' }).first().click();
  await page.getByLabel('Nome').fill('Tecnologia');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await page.getByText('Tecnologia').first().waitFor();
  log('categoria criada');

  // 3b. "Cancelar" com o formulário aberto direto por um link (sem página anterior) fica no app
  await page.goto(`${BASE}/certificados/novo`);
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.waitForURL(/\/certificados$/);
  log('cancelar sem histórico volta para a lista de certificados');

  // 4. Certificado PDF
  await page.goto(`${BASE}/certificados/novo`);
  await page.getByLabel('Selecionar arquivo do certificado').setInputFiles(`${OUT}/certificado.pdf`);
  await page.getByLabel(/^Título/).fill('Desenvolvimento Web com React');
  await page.getByLabel('Carga horária (horas)').fill('40');
  await page.getByLabel('Início do curso').fill('2024-03-10');
  await page.getByLabel('Término do curso').fill('2024-06-20');
  await page.getByLabel('Categoria').selectOption({ label: 'Tecnologia' });
  await page.getByLabel('Tags').fill('react, frontend');
  await page.getByRole('button', { name: 'Salvar certificado' }).click();
  await page.waitForURL(/\/certificados\/[A-Za-z0-9]+$/);
  await page.locator('iframe.viewer__frame').waitFor();
  const src = await page.locator('iframe.viewer__frame').getAttribute('src');
  log('certificado PDF salvo; visualizador usa', src.slice(0, 5));
  await page.screenshot({ path: `${OUT}/02-detalhe.png` });

  // 5. Certificado PNG
  await page.goto(`${BASE}/certificados/novo`);
  await page.getByLabel('Selecionar arquivo do certificado').setInputFiles(`${OUT}/diploma.png`);
  await page.getByLabel(/^Título/).fill('Bacharelado em Sistemas');
  await page.getByLabel('Carga horária (horas)').fill('07:30');
  await page.getByRole('button', { name: 'Salvar certificado' }).click();
  await page.waitForURL(/\/certificados\/[A-Za-z0-9]+$/);
  await page.locator('img.viewer__image').waitFor();
  await page.getByText(/7\s*h\s*30\s*min/).first().waitFor();
  log('certificado PNG salvo e exibido; carga horária 07:30 -> 7 h 30 min');

  // 6. Upload inválido
  await page.goto(`${BASE}/certificados/novo`);
  fs.writeFileSync(`${OUT}/nota.txt`, 'texto');
  await page.getByLabel('Selecionar arquivo do certificado').setInputFiles(`${OUT}/nota.txt`);
  await page.getByText('Formato não suportado').waitFor();
  log('arquivo .txt rejeitado no cliente');

  // 7. Lista + busca
  await page.goto(`${BASE}/certificados`);
  await page.getByPlaceholder(/Buscar por título/).fill('react');
  await page.waitForTimeout(300);
  const cards = await page.locator('.cert-card').count();
  log('busca "react" ->', cards, 'card(s)');
  await page.getByPlaceholder(/Buscar por título/).fill('');
  await page.screenshot({ path: `${OUT}/03-lista.png` });

  // 8. Compartilhar certificado individual
  await page.locator('.cert-card', { hasText: 'Desenvolvimento Web' }).getByRole('button', { name: /Compartilhar/ }).click();
  await page.getByRole('button', { name: 'Gerar link' }).click();
  const singleUrl = await page.getByLabel('Link de compartilhamento').inputValue();
  await page.getByRole('button', { name: 'Concluir' }).click();
  log('link individual:', singleUrl);

  // 9. Coleção
  await page.goto(`${BASE}/compartilhamentos`);
  await page.getByRole('button', { name: 'Nova coleção' }).click();
  await page.getByLabel('Título exibido').fill('Meu portfólio');
  await page.getByRole('button', { name: 'Selecionar exibidos' }).click();
  await page.getByLabel('Permitir download').uncheck();
  await page.getByRole('button', { name: 'Gerar link' }).click();
  const collectionUrl = await page.getByLabel('Link de compartilhamento').inputValue();
  await page.getByRole('button', { name: 'Concluir' }).click();
  log('link coleção:', collectionUrl);
  await page.screenshot({ path: `${OUT}/04-compartilhamentos.png` });

  // 9b. Edição: altera metadados de um certificado e troca o arquivo de outro
  await page.goto(`${BASE}/certificados`);
  await page.locator('.cert-card', { hasText: 'Desenvolvimento Web' }).getByRole('link', { name: /Editar/ }).click();
  await page.getByLabel(/^Título/).fill('Desenvolvimento Web com React 19');
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await page.getByRole('heading', { name: 'Desenvolvimento Web com React 19' }).waitFor();
  await page.goto(`${BASE}/certificados`);
  await page.locator('.cert-card', { hasText: 'Bacharelado' }).getByRole('link', { name: /Editar/ }).click();
  await page.getByLabel('Selecionar arquivo do certificado').setInputFiles(`${OUT}/certificado.pdf`);
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await page.locator('iframe.viewer__frame').waitFor();
  log('edição de metadados e substituição de arquivo OK');

  // 10. Visitante anônimo
  const visitor = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const vpage = await visitor.newPage();
  vpage.on('console', (m) => m.type() === 'error' && errors.push('[visitor] ' + m.text()));
  await vpage.goto(singleUrl);
  await vpage.getByRole('heading', { name: 'Desenvolvimento Web com React' }).first().waitFor();
  await vpage.locator('iframe.viewer__frame').waitFor();
  await vpage.getByRole('heading', { name: 'Desenvolvimento Web com React 19' }).waitFor();
  await vpage.getByText('Período').waitFor();
  log('compartilhamento reflete o título editado e mostra o período do curso');
  const [download] = await Promise.all([
    vpage.waitForEvent('download'),
    vpage.getByRole('button', { name: 'Baixar documento' }).click(),
  ]);
  const downloaded = fs.readFileSync(await download.path(), 'latin1');
  log('visitante vê certificado; download ->', download.suggestedFilename(), downloaded.startsWith('%PDF') ? '(PDF íntegro)' : '(CONTEÚDO INVÁLIDO)');
  await vpage.screenshot({ path: `${OUT}/05-publico-individual.png` });

  await vpage.goto(collectionUrl);
  await vpage.getByRole('heading', { name: 'Meu portfólio' }).waitFor();
  const items = await vpage.locator('.share-card').count();
  await vpage.screenshot({ path: `${OUT}/06-publico-colecao.png` });
  await vpage.getByPlaceholder('Pesquisar certificado...').fill('bacharel');
  const found = await vpage.locator('.share-card').count();
  await vpage.getByPlaceholder('Pesquisar certificado...').fill('');
  log('pesquisa na coleção "bacharel" ->', found, 'card(s)');
  await vpage.getByRole('button', { name: 'Filtros' }).click();
  await vpage.getByLabel('Tag').selectOption('react');
  const byTag = await vpage.locator('.share-card').count();
  await vpage.getByRole('button', { name: 'Limpar filtros' }).click();
  log('filtro por tag "react" ->', byTag, 'card(s)');
  await openCard(vpage, 'Bacharelado');
  await vpage.locator('iframe.viewer__frame').waitFor();
  const hasDownload = await vpage.getByRole('button', { name: 'Baixar documento' }).count();
  log('coleção com', items, 'itens; arquivo substituído carregado; botão de download visível?', hasDownload > 0);

  // 11. Dono desativa link individual
  await page.goto(`${BASE}/compartilhamentos`);
  await page.locator('.share-item', { hasText: 'Desenvolvimento Web' }).getByRole('button', { name: /Desativar/ }).click();
  await page.locator('.share-item', { hasText: 'Desenvolvimento Web' }).getByText('Desativado').waitFor();
  log('link individual desativado');
  await vpage.goto(singleUrl);
  await vpage.getByRole('heading', { name: 'Link indisponível' }).waitFor();
  log('visitante após desativação: página "Link indisponível"');

  // O certificado continua na coleção ativa, então o arquivo segue acessível por ela.
  await vpage.goto(collectionUrl);
  await openCard(vpage, 'Desenvolvimento Web');
  await vpage.locator('iframe.viewer__frame').waitFor();
  log('mesmo certificado continua visível pela coleção ativa');

  // Visitante com a página já aberta: depois que o dono desativa a coleção,
  // as regras bloqueiam a leitura do arquivo.
  await vpage.goto(collectionUrl);
  await vpage.getByRole('heading', { name: 'Meu portfólio' }).waitFor();
  await page.locator('.share-item', { hasText: 'Meu portfólio' }).getByRole('button', { name: /Desativar/ }).click();
  await page.locator('.share-item', { hasText: 'Meu portfólio' }).getByText('Desativado').waitFor();
  await openCard(vpage, 'Desenvolvimento Web');
  await vpage.getByText('Este documento não está disponível').waitFor();
  log('coleção desativada: leitura do arquivo bloqueada pelas regras');
  await page.locator('.share-item', { hasText: 'Meu portfólio' }).getByRole('button', { name: /Reativar/ }).click();
  await page.locator('.share-item', { hasText: 'Meu portfólio' }).getByText('Ativo').waitFor();
  await vpage.screenshot({ path: `${OUT}/07-link-desativado.png` });

  // 11b. Contador de acessos: o visitante abriu dois certificados da coleção (cada um conta uma vez).
  await vpage.goto(collectionUrl);
  await vpage.getByRole('button', { name: 'Mais Acessados' }).click();
  await vpage.locator('.share-card').first().getByText('1 acesso').waitFor();
  await page.goto(`${BASE}/compartilhamentos`);
  await page.locator('.share-item', { hasText: 'Meu portfólio' }).getByText(/2 acessos/).waitFor();
  log('contador de acessos: aba "Mais Acessados" e total para o dono OK');

  // 12. Mobile
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, storageState: await owner.storageState() });
  const mpage = await mobile.newPage();
  // Auth do Firebase fica no IndexedDB; faz login novamente no contexto móvel.
  await mpage.goto(`${BASE}/login`);
  await mpage.getByLabel('E-mail').fill(EMAIL);
  await mpage.getByLabel('Senha').fill('senhaForte123');
  await mpage.getByRole('button', { name: 'Entrar', exact: true }).click();
  await mpage.getByRole('heading', { name: 'Olá, Maria' }).waitFor();
  await mpage.waitForTimeout(500);
  const overflow = await mpage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  log('mobile: overflow horizontal?', overflow);
  await mpage.screenshot({ path: `${OUT}/08-mobile-painel.png` });
  await mpage.getByRole('button', { name: 'Abrir menu' }).click();
  await mpage.screenshot({ path: `${OUT}/09-mobile-menu.png` });
  await mpage.goto(collectionUrl);
  await mpage.getByRole('heading', { name: 'Meu portfólio' }).waitFor();
  await mpage.waitForTimeout(500);
  log('mobile: overflow na página pública?', await mpage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth));
  await mpage.screenshot({ path: `${OUT}/10-mobile-publico.png` });
  for (const path of ['/certificados', '/compartilhamentos', '/categorias', '/certificados/novo', '/configuracoes']) {
    await mpage.goto(BASE + path);
    await mpage.waitForTimeout(800);
    const o = await mpage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (o) log('OVERFLOW em', path);
  }

  // 13. Excluir certificado remove do compartilhamento
  await page.goto(`${BASE}/certificados`);
  await page.locator('.cert-card', { hasText: 'Bacharelado' }).getByRole('button', { name: /Excluir/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
  await page.getByText('Certificado excluído.').waitFor();
  await vpage.goto(collectionUrl);
  await vpage.getByRole('heading', { name: 'Meu portfólio' }).waitFor();
  log('após excluir, coleção tem', await vpage.locator('.share-card').count(), 'item(ns)');

  // 14. Logout
  await page.getByRole('button', { name: 'Sair' }).click();
  await page.waitForURL('**/login');
  log('logout OK');

  console.log('\nERROS DE CONSOLE:', errors.length ? errors : 'nenhum');
  console.log('Capturas de tela em', OUT);
  if (errors.length) process.exitCode = 1;
  await browser.close();
})().catch((e) => { console.error('FALHA:', e.message); console.log(errors); process.exit(1); });
