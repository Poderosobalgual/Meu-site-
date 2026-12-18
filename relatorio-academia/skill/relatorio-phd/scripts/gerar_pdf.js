#!/usr/bin/env node
// Gera o PDF do relatório ph.d apertando o próprio botão "Salvar em PDF" num navegador sem tela.
//
// Uso:
//   node gerar_pdf.js relatorio.html [saida.pdf] [--fotos]
//
// --fotos  também salva relatorio-pc.png e relatorio-celular.png (a página inteira, tudo visível),
//          para conferir o visual antes de entregar.
//
// Precisa de Node e do Playwright com o Chromium. Sem eles, o script avisa e sai com código 2:
// nesse caso, o PDF sai do botão "Salvar em PDF" quando a pessoa abrir o HTML.

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

function carregarPlaywright() {
  for (const nome of ['playwright', 'playwright-core', '@playwright/test']) {
    try { return require(nome); } catch (e) { /* tenta o próximo */ }
  }
  return null;
}

function contarPaginas(arquivo) {
  const s = fs.readFileSync(arquivo).toString('latin1');
  return (s.match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
}

(async () => {
  const args = process.argv.slice(2);
  const fotos = args.includes('--fotos');
  const [entrada, saidaArg] = args.filter(a => !a.startsWith('--'));
  if (!entrada || !fs.existsSync(entrada)) {
    console.error('Uso: node gerar_pdf.js relatorio.html [saida.pdf] [--fotos]');
    process.exit(1);
  }
  const pw = carregarPlaywright();
  if (!pw) {
    console.error('Sem Playwright aqui. Pule este passo: o PDF sai do botão "Salvar em PDF" quando a pessoa abrir o HTML.');
    process.exit(2);
  }
  const html = path.resolve(entrada);
  const base = html.replace(/\.html?$/i, '');
  const url = pathToFileURL(html).href;
  const opcoes = process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {};
  let navegador;
  try {
    navegador = await pw.chromium.launch(opcoes);
  } catch (e) {
    console.error('O Chromium do Playwright não abriu (' + e.message.split('\n')[0] + ').');
    console.error('Pule este passo: o PDF sai do botão "Salvar em PDF" quando a pessoa abrir o HTML.');
    process.exit(2);
  }

  const erros = [];
  async function abrir(contexto) {
    const pagina = await contexto.newPage();
    pagina.on('pageerror', e => erros.push(e.message));
    await pagina.goto(url, { waitUntil: 'domcontentloaded' });
    // as fontes vêm do Google Fonts; sem internet, segue com a fonte reserva
    await pagina.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]));
    await pagina.waitForTimeout(500);
    return pagina;
  }

  // PDF: o mesmo caminho de quem clica no botão
  const ctx = await navegador.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const pagina = await abrir(ctx);
  let destino = saidaArg ? path.resolve(saidaArg) : null;
  let jeito = 'botão "Salvar em PDF"';
  try {
    const [baixado] = await Promise.all([
      pagina.waitForEvent('download', { timeout: 90000 }),
      pagina.click('#pdfBtn'),
    ]);
    destino = destino || path.join(path.dirname(html), baixado.suggestedFilename());
    await baixado.saveAs(destino);
  } catch (e) {
    // reserva: a versão de impressão do próprio relatório
    jeito = 'impressão (o botão não baixou: ' + e.message.split('\n')[0] + ')';
    destino = destino || base + '.pdf';
    await pagina.emulateMedia({ media: 'print' });
    await pagina.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await pagina.pdf({ path: destino, format: 'A4', printBackground: true });
  }
  await ctx.close();
  console.log(`PDF salvo em ${destino} (${contarPaginas(destino)} páginas, pelo ${jeito}).`);

  if (fotos) {
    for (const [nome, opc] of [
      ['pc', { viewport: { width: 1280, height: 900 } }],
      ['celular', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }],
    ]) {
      const c = await navegador.newContext(opc);
      const p = await abrir(c);
      // mostra tudo de uma vez, como na impressão: sem esperar a rolagem para as áreas entrarem
      await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
      await p.waitForTimeout(1300);
      const arq = `${base}-${nome}.png`;
      await p.screenshot({ path: arq, fullPage: true });
      const largura = await p.evaluate(() => document.documentElement.scrollWidth);
      console.log(`Foto ${nome}: ${arq}` + (largura > opc.viewport.width + 1 ? ` (ATENÇÃO: a página passou da largura da tela: ${largura}px)` : ''));
      await c.close();
    }
  }
  await navegador.close();
  if (erros.length) {
    console.log('Erros na página: ' + erros.join(' | '));
    process.exit(3);
  }
})();
