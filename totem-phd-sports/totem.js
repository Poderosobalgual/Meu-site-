/* ==========================================================================
   TOTEM PH.D SPORTS · lógica do autoatendimento
   --------------------------------------------------------------------------
   • Planos, preços, benefícios e tempos: edite somente o objeto CONFIG.
   • Pagamento real (TEF / Pix): edite a função processarPagamento().
   ========================================================================== */
(() => {
  'use strict';

  const CONFIG = {
    academia: 'PH.D Sports',
    segundosInatividade: 60, // sem toque por esse tempo → pergunta "ainda está aí?"
    segundosAviso: 15,       // contagem regressiva antes de apagar tudo e recomeçar
    segundosRetorno: 25,     // tela de sucesso volta sozinha para o início
    idadeMinima: 18,         // menores de idade finalizam na recepção
    minutosPix: 10,          // validade exibida para o QR Code Pix
    modoDemonstracao: true,  // true = simula o pagamento aprovado (para apresentação)

    beneficios: [
      { id: 'musculacao', texto: 'Musculação e cardio' },
      { id: 'aulas', texto: 'Aulas coletivas' },
      { id: 'app', texto: 'App com treino personalizado' },
      { id: 'avaliacao', texto: 'Avaliação física' },
      { id: 'kit', texto: 'Kit boas-vindas' },
      { id: 'amigo', texto: 'Leve um amigo 1x por mês' },
    ],

    // Valores de EXEMPLO: troque pela tabela real da academia.
    planos: [
      {
        id: 'mensal', nome: 'Mensal', meses: 1, preco: 129.90, adesao: 49.90,
        inclui: ['musculacao', 'aulas', 'app'],
      },
      {
        id: 'trimestral', nome: 'Trimestral', meses: 3, preco: 114.90, adesao: 29.90,
        inclui: ['musculacao', 'aulas', 'app', 'avaliacao'],
      },
      {
        id: 'semestral', nome: 'Semestral', meses: 6, preco: 99.90, adesao: 0, selo: 'Mais vendido',
        inclui: ['musculacao', 'aulas', 'app', 'avaliacao', 'kit'],
      },
      {
        id: 'anual', nome: 'Anual', meses: 12, preco: 89.90, adesao: 0, selo: 'Melhor preço', destaque: true,
        inclui: ['musculacao', 'aulas', 'app', 'avaliacao', 'kit', 'amigo'],
      },
    ],

    /* ----- Banners da tela inicial (área de 968 × 540 px) -----
       { tipo: 'preco' }                                → preço "a partir de", calculado dos planos
       { titulo, texto, selo, tema: 'azul' | 'amarelo' } → banner de texto
       { imagem: 'banners/minha-arte.jpg', alt: '…' }    → sua arte pronta, 968 × 540 px
       { espaco: true }                                  → espaço reservado (tire quando tiver a arte)
       Todos aceitam acao: 'planos' | 'unidades' | 'noticias' (o que abre ao tocar). */
    banners: [
      { tipo: 'preco', acao: 'planos' },
      { titulo: 'Adesão grátis', texto: 'nos planos Semestral e Anual. Comece a treinar hoje mesmo.', selo: 'Promoção', tema: 'amarelo', acao: 'planos' },
      { titulo: 'Tem PH.D perto de você', texto: 'Veja no mapa a unidade mais perto de casa ou do trabalho.', selo: 'Unidades', tema: 'azul', acao: 'unidades' },
      { espaco: true },
    ],
    segundosBanner: 6,

    /* ----- Unidades -----
       Onde ESTE totem está instalado ("Você está aqui" no mapa):
       o id de uma unidade, ou { nome: 'Shopping X', lat: -23.5, lng: -46.6 }. */
    totem: { unidade: 'paulista' },

    comodidades: {
      '24h': { nome: '24 horas', icone: 'clock' },
      aulas: { nome: 'Aulas coletivas', icone: 'users' },
      piscina: { nome: 'Piscina', icone: 'wave' },
      estacionamento: { nome: 'Estacionamento', icone: 'car' },
      kids: { nome: 'Espaço kids', icone: 'smile' },
      acessivel: { nome: 'Acessível', icone: 'access' },
    },

    // Unidades de EXEMPLO (São Paulo): troque pelos endereços e coordenadas reais.
    // Dica: no Google Maps, clique com o botão direito no local para copiar latitude e longitude.
    unidades: [
      {
        id: 'paulista', nome: 'Paulista', endereco: 'Av. Paulista, 1500', bairro: 'Bela Vista', cidade: 'São Paulo',
        lat: -23.5617, lng: -46.6560, horario: 'Aberta 24 horas, todos os dias', comodidades: ['24h', 'aulas', 'acessivel'],
      },
      {
        id: 'pinheiros', nome: 'Pinheiros', endereco: 'R. dos Pinheiros, 870', bairro: 'Pinheiros', cidade: 'São Paulo',
        lat: -23.5672, lng: -46.6912, horario: 'Seg a sex 5h30–23h · Sáb 8h–18h · Dom 8h–14h', comodidades: ['aulas', 'estacionamento', 'acessivel'],
      },
      {
        id: 'vila-mariana', nome: 'Vila Mariana', endereco: 'R. Domingos de Morais, 2100', bairro: 'Vila Mariana', cidade: 'São Paulo',
        lat: -23.5893, lng: -46.6367, horario: 'Seg a sex 5h30–23h · Sáb 8h–18h · Dom 8h–14h', comodidades: ['aulas', 'piscina', 'kids', 'estacionamento'],
      },
      {
        id: 'moema', nome: 'Moema', endereco: 'Av. Ibirapuera, 2400', bairro: 'Moema', cidade: 'São Paulo',
        lat: -23.6012, lng: -46.6652, horario: 'Aberta 24 horas, todos os dias', comodidades: ['24h', 'piscina', 'estacionamento', 'acessivel'],
      },
      {
        id: 'tatuape', nome: 'Tatuapé', endereco: 'R. Tuiuti, 1400', bairro: 'Tatuapé', cidade: 'São Paulo',
        lat: -23.5405, lng: -46.5763, horario: 'Seg a sex 5h30–23h · Sáb 8h–18h · Dom 8h–14h', comodidades: ['aulas', 'kids', 'estacionamento'],
      },
      {
        id: 'santana', nome: 'Santana', endereco: 'R. Voluntários da Pátria, 2050', bairro: 'Santana', cidade: 'São Paulo',
        lat: -23.5021, lng: -46.6254, horario: 'Aberta 24 horas, todos os dias', comodidades: ['24h', 'aulas', 'acessivel'],
      },
      {
        id: 'lapa', nome: 'Lapa', endereco: 'R. Doze de Outubro, 300', bairro: 'Lapa', cidade: 'São Paulo',
        lat: -23.5236, lng: -46.7019, horario: 'Seg a sex 5h30–23h · Sáb 8h–18h · Dom 8h–14h', comodidades: ['aulas', 'estacionamento'],
      },
      {
        id: 'santo-andre', nome: 'Santo André', endereco: 'Av. Industrial, 600', bairro: 'Jardim', cidade: 'Santo André',
        lat: -23.6553, lng: -46.5322, horario: 'Aberta 24 horas, todos os dias', comodidades: ['24h', 'piscina', 'kids', 'estacionamento'],
      },
    ],

    mapa: {
      // Em produção, prefira um provedor com licença comercial (MapTiler, Stadia, Mapbox…).
      tiles: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      subdominios: 'abcd',
      atribuicao: '© OpenStreetMap · © CARTO',
    },

    // Busca de CEP (BrasilAPI: gratuita, sem chave). Devolve endereço e, quando tem, as coordenadas.
    apiCep: 'https://brasilapi.com.br/api/cep/v2/',

    /* ----- Notícias fitness -----
       endpoint: sua própria API (opcional), devolvendo [{ titulo, resumo, link, fonte, data, imagem }].
       Sem endpoint, o totem lê os feeds RSS abaixo pelo conversor rss2json. */
    noticias: {
      endpoint: '',
      feeds: [
        'https://news.google.com/rss/search?q=fitness+OR+muscula%C3%A7%C3%A3o+OR+%22atividade+f%C3%ADsica%22+when:7d&hl=pt-BR&gl=BR&ceid=BR:pt-419',
      ],
      conversor: 'https://api.rss2json.com/v1/api.json?rss_url=',
      quantidade: 12,
      minutosAtualizar: 30,
    },
  };

  /* ------------------------------------------------------------------ util */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const stage = $('#stage');
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const fmt = (v) => brl.format(v).replace(/ /g, ' ');
  const fmtCurto = (v) => fmt(v).replace(/,00$/, '');
  const icone = (id) => `<svg class="ic" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const normalizar = (v) => String(v ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const urlSegura = (u) => (typeof u === 'string' && /^https?:\/\//i.test(u.trim()) ? u.trim() : '');

  function fetchComTempo(url, ms = 10000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(t));
  }

  function distanciaKm(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad;
    const dLng = (b.lng - a.lng) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }
  function fmtKm(km) {
    if (km < 0.05) return 'Aqui';
    if (km < 1) return `${Math.round(km * 100) * 10} m`;
    return `${km.toLocaleString('pt-BR', { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;
  }

  function tempoAtras(data) {
    if (!(data instanceof Date) || Number.isNaN(data.getTime())) return '';
    const min = Math.round((Date.now() - data.getTime()) / 60000);
    if (min < 1) return 'agora';
    if (min < 60) return `há ${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return `há ${h} h`;
    const d = Math.round(h / 24);
    if (d < 7) return `há ${d} ${d === 1 ? 'dia' : 'dias'}`;
    return data.toLocaleDateString('pt-BR');
  }

  // QR Code de verdade (biblioteca qrcode-generator, em vendor/)
  function qrSvg(texto) {
    if (!texto || typeof window.qrcode !== 'function') return '';
    const qr = window.qrcode(0, texto.length > 160 ? 'L' : 'M');
    qr.addData(texto);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    }
    return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR Code">
      <rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#0B2559"/></svg>`;
  }

  function abrirQR({ eyebrow = '', titulo, texto = '', url, dica }) {
    $('#qr-eyebrow').textContent = eyebrow;
    $('#qr-title').textContent = titulo;
    $('#qr-text').textContent = texto;
    $('#qr-text').hidden = !texto;
    $('#qr-code').innerHTML = qrSvg(url) || 'QR Code indisponível';
    $('#qr-hint').textContent = dica;
    $('#modal-qr').classList.add('is-open');
  }

  const timers = {};
  function limparTimer(nome) {
    clearTimeout(timers[nome]);
    clearInterval(timers[nome]);
    delete timers[nome];
  }

  function chacoalhar(el) {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
  }

  /* ----------------------------------------------------------------- estado */
  const novoEstado = () => ({
    plano: null,
    dados: { nome: '', cpf: '', nasc: '', tel: '', email: '' },
    tocados: {},
    aceite: false,
    novidades: true,
    metodo: null,
    matricula: null,
    pagando: false,
    unidade: unidadePorId(CONFIG.totem?.unidade) ? CONFIG.totem.unidade : null,
  });
  let estado = novoEstado();
  let telaAtual = 'inicio';

  /* ------------------------------------------------------- escala do palco */
  function ajustarEscala() {
    const s = Math.min(innerWidth / 1080, innerHeight / 1920);
    stage.style.setProperty('--s', s);
  }
  addEventListener('resize', ajustarEscala);
  ajustarEscala();

  /* ----------------------------------------------------------------- relógio */
  const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  function atualizarRelogio() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const txt = `${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]} · ${hh}:${mm}`;
    $$('[data-clock]').forEach((el) => { el.textContent = txt; });
  }
  atualizarRelogio();
  setInterval(atualizarRelogio, 15000);

  /* --------------------------------------------------------------- navegação */
  const PASSO = { planos: 1, dados: 2, pagamento: 3, sucesso: 4 };
  const aoEntrar = {};
  const aoSair = {};

  function irPara(tela) {
    if (tela === telaAtual) return;
    aoSair[telaAtual]?.();
    $(`.screen[data-screen="${telaAtual}"]`).classList.remove('is-active');
    $(`.screen[data-screen="${tela}"]`).classList.add('is-active');
    $(`.screen[data-screen="${tela}"] .screen__body`)?.scrollTo(0, 0);
    telaAtual = tela;
    stage.dataset.screen = tela;
    atualizarStepper();
    aoEntrar[tela]?.();
    agendarInatividade();
  }

  function atualizarStepper() {
    const p = PASSO[telaAtual] || 0;
    $$('#stepper li').forEach((li) => {
      const n = Number(li.dataset.step);
      const feito = n < p || p === 4;
      li.classList.toggle('is-done', feito);
      li.classList.toggle('is-current', n === p && p !== 4);
      li.querySelector('.dot').innerHTML = feito ? icone('check') : String(n);
    });
  }

  /* ============================================================== 0 · INÍCIO */
  const precoMin = Math.min(...CONFIG.planos.map((p) => p.preco));
  $$('[data-preco-min]').forEach((el) => { el.textContent = fmt(precoMin); });

  const listaNomes = (n) => (n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}` : n[0]);
  const espacoBanner = (msg) => `<div class="espaco">${icone('image')}<strong>Espaço para o seu banner</strong>
    <span>Imagem de 968 × 540 px · JPG ou PNG</span><small>${msg || 'Configure em CONFIG.banners, no arquivo totem.js'}</small></div>`;

  function slideHtml(b) {
    const acao = b.acao ? ` data-action="${esc(b.acao)}"` : '';
    if (b.imagem) {
      return `<div class="slide slide--img"${acao}>${espacoBanner('Não foi possível abrir a imagem: confira o caminho')}
        <img src="${esc(b.imagem)}" alt="${esc(b.alt || '')}" onerror="this.remove()"></div>`;
    }
    if (b.espaco) return `<div class="slide slide--espaco"${acao}>${espacoBanner()}</div>`;
    if (b.tipo === 'preco') {
      const [int, dec] = precoMin.toFixed(2).split('.');
      const gratis = CONFIG.planos.filter((p) => !p.adesao).map((p) => p.nome);
      return `<div class="slide slide--preco"${acao}>
        <div class="slide__body">
          <span class="slide__eyebrow">Planos a partir de</span>
          <span class="slide__price"><small>R$</small><b>${Number(int).toLocaleString('pt-BR')}</b><small>,${dec}</small><em>/mês</em></span>
          ${gratis.length ? `<span class="slide__text">Adesão grátis no${gratis.length > 1 ? 's planos' : ' plano'} ${esc(listaNomes(gratis))}</span>` : ''}
          <span class="slide__go">Ver planos ${icone('arrow-right')}</span>
        </div>
        <span class="slide__art">${icone('logo')}</span>
      </div>`;
    }
    const arte = { unidades: 'pin', noticias: 'news' }[b.acao] || 'star';
    return `<div class="slide slide--${b.tema === 'azul' ? 'azul' : 'amarelo'}"${acao}>
      <div class="slide__body">
        ${b.selo ? `<span class="slide__selo">${esc(b.selo)}</span>` : ''}
        <strong class="slide__title">${esc(b.titulo || '')}</strong>
        ${b.texto ? `<span class="slide__text">${esc(b.texto)}</span>` : ''}
        ${b.acao ? `<span class="slide__go">Toque e confira ${icone('arrow-right')}</span>` : ''}
      </div>
      <span class="slide__art">${icone(arte)}</span>
    </div>`;
  }

  let bannerAtual = 0;
  function renderBanners() {
    const lista = CONFIG.banners.length ? CONFIG.banners : [{ espaco: true }];
    $('#banner-track').innerHTML = lista.map(slideHtml).join('');
    $('#banner-dots').innerHTML = lista.length > 1
      ? lista.map((_, i) => `<button type="button" class="banner__dot" data-banner-dot="${i}" aria-label="Banner ${i + 1}"></button>`).join('')
      : '';
    irParaBanner(0);
  }
  function irParaBanner(i) {
    const n = $('#banner-track').children.length;
    bannerAtual = (i + n) % n;
    $('#banner-track').style.transform = `translateX(${-100 * bannerAtual}%)`;
    $$('.banner__dot').forEach((d, k) => d.classList.toggle('is-on', k === bannerAtual));
  }
  function iniciarBanner() {
    limparTimer('banner');
    if ($('#banner-track').children.length > 1) {
      timers.banner = setInterval(() => irParaBanner(bannerAtual + 1), CONFIG.segundosBanner * 1000);
    }
  }
  // Arrastar o banner para o lado troca de slide (sem disparar o toque)
  (function arrastarBanner() {
    const el = $('#banner');
    let x0 = null;
    let arrastou = false;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; arrastou = false; });
    el.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) {
        arrastou = true;
        irParaBanner(bannerAtual + (dx < 0 ? 1 : -1));
        iniciarBanner();
      }
    });
    el.addEventListener('click', (e) => {
      if (arrastou) { e.stopPropagation(); arrastou = false; }
    }, true);
  })();

  function renderTicker() {
    const temNoticias = noticias.itens.length > 0;
    const itens = temNoticias
      ? noticias.itens.map((n) => `<span class="ticker__item"><b>${esc(n.fonte)}</b>${esc(n.titulo)}</span>`)
      : DICAS.map((d) => `<span class="ticker__item"><b>Dica</b>${esc(d.titulo)}</span>`);
    $('#ticker-label').textContent = temNoticias ? 'Notícias fitness' : 'Dicas de treino';
    const html = `${itens.join('<span class="ticker__sep">•</span>')}<span class="ticker__sep">•</span>`;
    const track = $('#ticker-track');
    track.innerHTML = html + html;
    track.style.setProperty('--dur', `${Math.max(30, Math.round((track.textContent.length / 2) * 0.17))}s`);
  }

  /* ============================================================== 1 · PLANOS */
  const precoReferencia = Math.max(...CONFIG.planos.map((p) => p.preco));

  function renderPlanos() {
    $('#plans').innerHTML = CONFIG.planos.map((p) => {
      const [int, dec] = p.preco.toFixed(2).split('.');
      const economia = (precoReferencia - p.preco) * p.meses;
      const tags = [
        p.adesao
          ? `<span class="tag tag--blue">Adesão ${fmt(p.adesao)}</span>`
          : '<span class="tag tag--green">Adesão grátis</span>',
        economia > 0.5 ? `<span class="tag tag--yellow">Economize ${fmtCurto(economia)}</span>` : '',
      ].join('');
      const lista = CONFIG.beneficios.map((b) => {
        const ok = p.inclui.includes(b.id);
        return `<li class="${ok ? '' : 'is-off'}">${icone(ok ? 'check' : 'minus')}${b.texto}</li>`;
      }).join('');

      return `
        <div class="plan ${p.destaque ? 'plan--dark' : ''}" role="radio" tabindex="0"
             aria-checked="false" data-plano="${p.id}" aria-label="Plano ${p.nome}, ${fmt(p.preco)} por mês">
          ${p.selo ? `<span class="plan__badge">${icone('star')}${p.selo}</span>` : ''}
          <span class="plan__radio">${icone('check')}</span>
          <span class="plan__name">${p.nome}</span>
          <span class="plan__term">${p.meses === 1 ? 'Sem fidelidade' : `Fidelidade de ${p.meses} meses`}</span>
          <span class="plan__price">
            <span class="cur">R$</span><span class="int">${Number(int).toLocaleString('pt-BR')}</span><span class="dec">,${dec}</span><span class="per">/mês</span>
          </span>
          <span class="plan__tags">${tags}</span>
          <ul class="plan__list">${lista}</ul>
        </div>`;
    }).join('');
  }

  function selecionarPlano(id) {
    estado.plano = CONFIG.planos.find((p) => p.id === id) || null;
    $$('.plan').forEach((el) => el.setAttribute('aria-checked', String(el.dataset.plano === id)));
    atualizarRodapePlanos();
  }

  function atualizarRodapePlanos() {
    const p = estado.plano;
    $('#planos-info').innerHTML = p
      ? `Plano <b>${p.nome}</b><strong>${fmt(p.preco)}/mês</strong>`
      : 'Toque em um plano para selecionar';
    $('[data-action="avancar-planos"]').classList.toggle('is-off', !p);
  }

  /* =============================================================== 2 · DADOS */
  const CAMPOS = [
    { id: 'nome', label: 'Nome completo', teclado: 'nome', max: 60, largura: 'full', ph: 'Como está no seu documento' },
    { id: 'cpf', label: 'CPF', teclado: 'num', max: 11, largura: 'half', padrao: '###.###.###-##', ph: '000.000.000-00' },
    { id: 'nasc', label: 'Nascimento', teclado: 'num', max: 8, largura: 'half', padrao: '##/##/####', ph: 'DD/MM/AAAA' },
    { id: 'tel', label: 'WhatsApp (com DDD)', teclado: 'num', max: 11, largura: 'full', padrao: '(##) #####-####', ph: '(00) 00000-0000' },
    { id: 'email', label: 'E-mail', teclado: 'email', max: 60, largura: 'full', ph: 'seuemail@exemplo.com' },
  ];

  const PERMITIDO = {
    nome: /^[\p{L}' ]$/u,
    email: /^[a-z0-9@._+-]$/i,
    num: /^\d$/,
    busca: /^[\p{L}\d' -]$/u,
  };

  function cpfValido(c) {
    if (!/^\d{11}$/.test(c) || /^(\d)\1{10}$/.test(c)) return false;
    for (let t = 9; t < 11; t++) {
      let soma = 0;
      for (let i = 0; i < t; i++) soma += Number(c[i]) * (t + 1 - i);
      if (((soma * 10) % 11) % 10 !== Number(c[t])) return false;
    }
    return true;
  }

  function validarNascimento(v) {
    if (v.length < 8) return 'Use o formato DD/MM/AAAA.';
    const d = Number(v.slice(0, 2));
    const m = Number(v.slice(2, 4));
    const a = Number(v.slice(4));
    const data = new Date(a, m - 1, d);
    const hoje = new Date();
    if (data.getFullYear() !== a || data.getMonth() !== m - 1 || data.getDate() !== d || a < 1900 || data > hoje) {
      return 'Data inválida. Confira dia, mês e ano.';
    }
    let idade = hoje.getFullYear() - a;
    if (hoje.getMonth() < m - 1 || (hoje.getMonth() === m - 1 && hoje.getDate() < d)) idade--;
    if (idade < CONFIG.idadeMinima) {
      return `Menores de ${CONFIG.idadeMinima} anos finalizam a matrícula na recepção, com um responsável.`;
    }
    return '';
  }

  const VALIDAR = {
    nome: (v) => {
      const partes = v.trim().split(/\s+/).filter(Boolean);
      return partes.length >= 2 && v.trim().length >= 5 ? '' : 'Digite seu nome e sobrenome.';
    },
    cpf: (v) => (v.length < 11 ? 'O CPF tem 11 números.' : cpfValido(v) ? '' : 'CPF inválido. Confira os números.'),
    nasc: validarNascimento,
    tel: (v) => (v.length < 11 ? 'Informe o DDD + os 9 dígitos do celular.'
      : /^[1-9]{2}9\d{8}$/.test(v) ? '' : 'Número de celular inválido.'),
    email: (v) => (/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(v) ? '' : 'E-mail inválido. Exemplo: nome@gmail.com'),
  };

  const erroDe = (id) => VALIDAR[id](estado.dados[id]);

  function aplicarPadrao(digitos, padrao) {
    let out = '';
    let i = 0;
    for (const ch of padrao) {
      if (i >= digitos.length) break;
      out += ch === '#' ? digitos[i++] : ch;
    }
    return out;
  }

  const PARTICULAS = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  function formatarNome(v) {
    return v.split(' ').map((w, i) => {
      if (!w) return w;
      const l = w.toLocaleLowerCase('pt-BR');
      if (i > 0 && PARTICULAS.has(l)) return l;
      return l.charAt(0).toLocaleUpperCase('pt-BR') + l.slice(1);
    }).join(' ');
  }

  function valorExibido(c) {
    const v = estado.dados[c.id];
    if (c.padrao) return aplicarPadrao(v, c.padrao);
    if (c.id === 'nome') return formatarNome(v);
    return v;
  }

  function renderCampos() {
    $('#form').innerHTML = CAMPOS.map((c) => `
      <div class="field-wrap field-wrap--${c.largura}">
        <button type="button" class="field" data-field="${c.id}">
          <span class="field__label">${c.label}</span>
          <span class="field__value"><span class="field__text" data-ph="${c.ph}"></span><span class="field__caret"></span></span>
          <span class="field__ok">${icone('check')}</span>
        </button>
        <span class="field__error" data-error="${c.id}"></span>
      </div>`).join('');
  }

  function atualizarCampo(id) {
    const c = CAMPOS.find((x) => x.id === id);
    const el = $(`.field[data-field="${id}"]`);
    const erro = erroDe(id);
    const mostrarErro = estado.tocados[id] ? erro : '';
    $('.field__text', el).textContent = valorExibido(c);
    el.classList.toggle('is-valid', !erro);
    el.classList.toggle('is-error', Boolean(mostrarErro));
    const msg = $(`[data-error="${id}"]`);
    msg.textContent = mostrarErro;
    msg.classList.toggle('is-on', Boolean(mostrarErro));
  }

  function atualizarRodapeDados() {
    const faltam = CAMPOS.filter((c) => erroDe(c.id)).length;
    const ok = faltam === 0 && estado.aceite;
    $('[data-action="avancar-dados"]').classList.toggle('is-off', !ok);
    $('#dados-info').innerHTML = ok
      ? '<b>Tudo certo!</b>'
      : faltam ? `Faltam <b>${faltam} ${faltam === 1 ? 'campo' : 'campos'}</b>` : 'Aceite o <b>contrato</b> para seguir';
  }

  /* ------------------------------------------------------- teclado virtual */
  const TECLADOS = {
    nome: [
      ['Á', 'Â', 'Ã', 'É', 'Ê', 'Í', 'Ó', 'Ô', 'Õ', 'Ú'],
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ç'],
      ['Z', 'X', 'C', 'V', 'B', 'N', 'M', "'", { k: 'apagar', w: 2 }],
      [{ k: 'espaco', w: 4 }, { k: 'proximo', w: 2 }],
    ],
    email: [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '@'],
      ['z', 'x', 'c', 'v', 'b', 'n', 'm', '.', { k: 'apagar', w: 2 }],
      ['-', '_', { t: '@gmail.com', w: 2.4 }, { t: '@hotmail.com', w: 2.8 }, { t: '.com', w: 1.3 }, { t: '.br', w: 1 }, { k: 'proximo', w: 2.4 }],
    ],
    num: [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      [{ k: 'apagar' }, '0', { k: 'proximo' }],
    ],
    busca: [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ç'],
      ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '-', { k: 'apagar', w: 2 }],
      [{ k: 'espaco', w: 4 }, { k: 'proximo', w: 2 }],
    ],
  };

  // A busca de unidades usa o mesmo teclado, como se fosse mais um campo
  const BUSCA = { id: 'busca', label: 'Buscar unidade', teclado: 'busca', max: 40 };
  let buscaTexto = '';
  let campoAtivo = null;

  const lerValor = (c) => (c === BUSCA ? buscaTexto : estado.dados[c.id]);
  function gravarValor(c, v) {
    if (c === BUSCA) {
      buscaTexto = v;
      busca.refCep = null;
      busca.status = '';
      atualizarBusca();
      return;
    }
    estado.dados[c.id] = v;
    estado.tocados[c.id] = false;
    atualizarCampo(c.id);
    atualizarRodapeDados();
  }

  function renderTeclado() {
    const c = campoAtivo;
    const ultimo = CAMPOS.indexOf(c) === CAMPOS.length - 1;
    const keys = $('#kb-keys');
    keys.className = `kb__keys kb__keys--${c.teclado}`;
    keys.innerHTML = TECLADOS[c.teclado].map((linha) => `<div class="kb__row">${linha.map((k) => {
      if (typeof k === 'string') return `<button type="button" class="key" data-key="${k}">${k}</button>`;
      const w = k.w ? ` style="flex-grow:${k.w}"` : '';
      if (k.t) return `<button type="button" class="key key--text" data-key="${k.t}"${w}>${k.t}</button>`;
      if (k.k === 'apagar') return `<button type="button" class="key key--fn" data-kb="apagar" aria-label="Apagar"${w}>${icone('backspace')}</button>`;
      if (k.k === 'espaco') return `<button type="button" class="key key--fn" data-kb="espaco"${w}>Espaço</button>`;
      if (c === BUSCA) return `<button type="button" class="key key--go" data-kb="proximo"${w}>Buscar${icone('search')}</button>`;
      return `<button type="button" class="key key--go" data-kb="proximo"${w}>${ultimo ? 'Concluir' : 'Próximo'}${icone(ultimo ? 'check' : 'arrow-right')}</button>`;
    }).join('')}</div>`).join('');
    $('#kb-label').textContent = c.label;
  }

  function focarCampo(id) {
    limparTimer('auto');
    if (campoAtivo && campoAtivo.id !== id) {
      estado.tocados[campoAtivo.id] = true;
      atualizarCampo(campoAtivo.id);
    }
    campoAtivo = CAMPOS.find((c) => c.id === id);
    $$('.field').forEach((f) => f.classList.toggle('is-focus', f.dataset.field === id));
    renderTeclado();
    stage.classList.add('kb-open');
    $('#kb').setAttribute('aria-hidden', 'false');

    // Rola só o necessário para o campo não ficar escondido atrás do teclado
    const body = $('#dados-body');
    const campo = $(`.field[data-field="${id}"]`).parentElement;
    requestAnimationFrame(() => {
      const topoTeclado = 1920 - $('#kb').offsetHeight;
      const areaVisivel = topoTeclado - body.offsetTop - 30;
      const topo = campo.offsetTop;
      const base = topo + campo.offsetHeight;
      let alvo = body.scrollTop;
      if (base > alvo + areaVisivel) alvo = base - areaVisivel;
      if (topo - 20 < alvo) alvo = Math.max(0, topo - 20);
      if (alvo !== body.scrollTop) body.scrollTo({ top: alvo, behavior: menosMovimento ? 'auto' : 'smooth' });
    });
  }

  function abrirBusca() {
    limparTimer('auto');
    campoAtivo = BUSCA;
    $('#search').classList.add('is-focus');
    renderTeclado();
    stage.classList.add('kb-open');
    $('#kb').setAttribute('aria-hidden', 'false');
    $('#unidades-body').scrollTo({ top: 0, behavior: menosMovimento ? 'auto' : 'smooth' });
  }

  function fecharTeclado() {
    if (campoAtivo && campoAtivo !== BUSCA) {
      estado.tocados[campoAtivo.id] = true;
      atualizarCampo(campoAtivo.id);
    }
    campoAtivo = null;
    $$('.field').forEach((f) => f.classList.remove('is-focus'));
    $('#search').classList.remove('is-focus');
    stage.classList.remove('kb-open');
    $('#kb').setAttribute('aria-hidden', 'true');
    atualizarRodapeDados();
  }

  function digitar(texto) {
    const c = campoAtivo;
    if (!c) return;
    const regra = PERMITIDO[c.teclado];
    if (![...texto].every((ch) => regra.test(ch))) return;

    let v = lerValor(c);
    let t = texto;
    if (c.id === 'nome' || c === BUSCA) {
      t = t.toLocaleLowerCase('pt-BR');
      if (t === ' ' && (v === '' || v.endsWith(' '))) return;
    }
    if (c.id === 'email') {
      t = t.toLowerCase();
      if (t.includes('@') && v.includes('@')) return;
    }
    if (v.length + t.length > c.max) return;

    v += t;
    gravarValor(c, v);

    // Campos numéricos: ao completar, valida e avança sozinho
    if (c.teclado === 'num' && v.length === c.max) {
      estado.tocados[c.id] = true;
      atualizarCampo(c.id);
      if (!erroDe(c.id)) timers.auto = setTimeout(proximoCampo, 260);
      else chacoalhar($(`.field[data-field="${c.id}"]`));
    }
  }

  function apagar() {
    const c = campoAtivo;
    if (!c) return;
    gravarValor(c, lerValor(c).slice(0, -1));
  }

  function proximoCampo() {
    const c = campoAtivo;
    if (!c) return;
    if (c === BUSCA) {
      fecharTeclado();
      executarBusca();
      return;
    }
    estado.tocados[c.id] = true;
    atualizarCampo(c.id);
    if (erroDe(c.id)) {
      chacoalhar($(`.field[data-field="${c.id}"]`));
      return;
    }
    const pendente = CAMPOS.find((x) => x !== c && erroDe(x.id) && CAMPOS.indexOf(x) > CAMPOS.indexOf(c))
      || CAMPOS.find((x) => x !== c && erroDe(x.id));
    if (pendente) focarCampo(pendente.id);
    else fecharTeclado();
  }

  // Teclado físico (útil para testar no computador)
  document.addEventListener('keydown', (e) => {
    if (!campoAtivo) return;
    if (e.key === 'Backspace') { e.preventDefault(); apagar(); }
    else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); proximoCampo(); }
    else if (e.key === 'Escape') fecharTeclado();
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { e.preventDefault(); digitar(e.key); }
  });

  /* =========================================================== 3 · PAGAMENTO */
  const NOME_METODO = { pix: 'Pix', credito: 'Cartão de crédito', debito: 'Cartão de débito' };
  const totalHoje = () => estado.plano.preco + estado.plano.adesao;

  function dataProximaCobranca() {
    const hoje = new Date();
    const alvo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1);
    const ultimoDia = new Date(alvo.getFullYear(), alvo.getMonth() + 1, 0).getDate();
    alvo.setDate(Math.min(hoje.getDate(), ultimoDia));
    return alvo.toLocaleDateString('pt-BR');
  }

  function renderResumo() {
    const p = estado.plano;
    const adesaoBase = Math.max(...CONFIG.planos.map((x) => x.adesao));
    $('#summary').innerHTML = `
      <div class="summary__plan">
        <span class="summary__eyebrow">Seu plano</span>
        <strong>Plano ${p.nome}</strong>
        <span>${p.meses === 1 ? 'Sem fidelidade' : `${p.meses} meses`} · <b class="nowrap">${fmt(p.preco)}/mês</b></span>
        ${unidadePorId(estado.unidade) ? `<span class="summary__unit">${icone('pin')}Unidade ${esc(unidadePorId(estado.unidade).nome)}</span>` : ''}
        <button type="button" class="summary__change" data-action="trocar-plano">${icone('refresh')}Trocar plano</button>
      </div>
      <dl class="summary__lines">
        <div><dt>1ª mensalidade</dt><dd>${fmt(p.preco)}</dd></div>
        <div><dt>Taxa de adesão</dt>${p.adesao
          ? `<dd>${fmt(p.adesao)}</dd>`
          : `<dd class="is-free">${adesaoBase ? `<s>${fmt(adesaoBase)}</s>` : ''}Grátis</dd>`}</div>
        <div><dt>Próxima mensalidade</dt><dd>${dataProximaCobranca()}</dd></div>
        <div class="total"><dt>Total hoje</dt><dd>${fmt(totalHoje())}</dd></div>
      </dl>`;
  }

  function gerarQR() {
    const N = 29;
    let seed = (Date.now() % 2147483646) + 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cantos = [[0, 0], [0, N - 7], [N - 7, 0]];
    const meio = (N - 1) / 2;
    let rects = '';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        let on = null;
        for (const [fr, fc] of cantos) {
          if (r >= fr && r < fr + 7 && c >= fc && c < fc + 7) {
            const y = r - fr;
            const x = c - fc;
            on = y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4);
          }
        }
        if (on === null) {
          const separador = (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
          const centro = Math.abs(r - meio) <= 4 && Math.abs(c - meio) <= 4;
          on = !separador && !centro && rnd() > 0.5;
        }
        if (on) rects += `<rect x="${c}" y="${r}" width="1.04" height="1.04"/>`;
      }
    }
    return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" aria-label="QR Code Pix"><g fill="#0B2559">${rects}</g></svg>`;
  }

  function renderPainel() {
    const m = estado.metodo;
    const painel = $('#pay-panel');
    limparTimer('pix');

    if (!m) {
      painel.innerHTML = `<div class="pay-empty">${icone('hand')}Escolha uma forma de pagamento acima</div>`;
    } else if (m === 'pix') {
      painel.innerHTML = `
        <div class="pay-grid">
          <div class="qr">${gerarQR()}<span class="qr__logo">${icone('logo')}</span></div>
          <div class="pay-steps">
            <h3>Pague com Pix</h3>
            <ol>
              <li><b>1</b><span>Abra o app do seu banco</span></li>
              <li><b>2</b><span>Escolha <strong>Pix › Pagar com QR Code</strong></span></li>
              <li><b>3</b><span>Aponte a câmera para o código ao lado</span></li>
            </ol>
            <div class="pay-note">${icone('clock')}<span>Código válido por <strong data-pix-timer></strong></span></div>
            ${CONFIG.modoDemonstracao ? '<span class="demo-tag">QR Code ilustrativo · modo demonstração</span>' : ''}
          </div>
        </div>`;
      let restante = CONFIG.minutosPix * 60;
      const el = $('[data-pix-timer]');
      const tick = () => {
        el.textContent = `${String(Math.floor(restante / 60)).padStart(2, '0')}:${String(restante % 60).padStart(2, '0')}`;
        if (restante-- <= 0) { limparTimer('pix'); renderPainel(); }
      };
      tick();
      timers.pix = setInterval(tick, 1000);
    } else {
      const credito = m === 'credito';
      painel.innerHTML = `
        <div class="pay-grid">
          <div class="pos">
            <span class="pos__waves">${icone('tap')}</span>
            <div class="pos__device">
              <div class="pos__screen">${icone('card')}</div>
              <div class="pos__keys">${'<i></i>'.repeat(12)}</div>
            </div>
            <span class="pos__card"></span>
          </div>
          <div class="pay-steps">
            <h3>${NOME_METODO[m]}</h3>
            <ol>
              <li><b>1</b><span>Toque em <strong>Pagar</strong> aqui embaixo</span></li>
              <li><b>2</b><span>Insira ou aproxime o cartão na <strong>maquininha ao lado</strong></span></li>
              <li><b>3</b><span>Digite a senha, se for pedida</span></li>
            </ol>
            <div class="pay-note">${icone('shield')}<span>${credito
              ? `Cobrança <strong>recorrente</strong>: só ${fmt(estado.plano.preco)} por mês no seu limite.`
              : 'As próximas mensalidades chegam por <strong>Pix no seu WhatsApp</strong>.'}</span></div>
          </div>
        </div>`;
    }

    const btn = $('#btn-pagar');
    btn.classList.toggle('is-off', !m);
    btn.innerHTML = m === 'pix'
      ? `Já fiz o Pix${icone('check')}`
      : `Pagar ${m ? fmt(totalHoje()) : ''}${icone('arrow-right')}`;
    $('#pagamento-info').innerHTML = m ? `<b>${NOME_METODO[m]}</b>` : 'Selecione a forma de pagamento';
  }

  function selecionarMetodo(m) {
    estado.metodo = m;
    $$('.method').forEach((el) => el.setAttribute('aria-checked', String(el.dataset.metodo === m)));
    renderPainel();
  }

  /**
   * Integração de pagamento.
   * No modo demonstração, aprova automaticamente após alguns segundos.
   * Para produção, troque o trecho abaixo pela chamada ao seu TEF
   * (Stone, Cielo, PagBank, SiTef...) ou à API Pix do seu banco/gateway,
   * resolvendo a Promise com { aprovado: true } ou rejeitando com um Error.
   */
  function processarPagamento(pedido) {
    if (CONFIG.modoDemonstracao) {
      return new Promise((resolve) => {
        timers.pagamento = setTimeout(() => resolve({ aprovado: true, pedido }), pedido.metodo === 'pix' ? 2200 : 4200);
      });
    }
    return fetch('/api/pagamentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido),
    }).then((r) => {
      if (!r.ok) throw new Error('Pagamento não autorizado.');
      return r.json();
    });
  }

  function overlay({ anim, titulo, texto, acoes = '' }) {
    $('#overlay-anim').innerHTML = anim;
    $('#overlay-title').textContent = titulo;
    $('#overlay-text').innerHTML = texto;
    $('#overlay-actions').innerHTML = acoes;
    $('#overlay').classList.add('is-open');
  }
  const fecharOverlay = () => $('#overlay').classList.remove('is-open');

  async function pagar() {
    const m = estado.metodo;
    estado.pagando = true;
    limparTimer('idle');

    overlay(m === 'pix'
      ? { anim: '<div class="spinner"></div>', titulo: 'Confirmando seu Pix…', texto: 'Isso leva só alguns segundos.' }
      : {
        anim: `<div class="pos" style="transform:scale(.62);height:240px">${$('.pos')?.innerHTML || ''}</div>`,
        titulo: 'Use a maquininha ao lado',
        texto: `Insira ou aproxime seu cartão de <strong>${m === 'credito' ? 'crédito' : 'débito'}</strong> e siga as instruções.`,
      });

    try {
      await processarPagamento({
        plano: estado.plano.id,
        unidade: estado.unidade,
        valor: Number(totalHoje().toFixed(2)),
        metodo: m,
        cliente: { ...estado.dados, nome: formatarNome(estado.dados.nome.trim()) },
        novidades: estado.novidades,
      });
      overlay({
        anim: `<div class="result result--ok">${icone('check')}</div>`,
        titulo: 'Pagamento aprovado!',
        texto: 'Preparando sua matrícula…',
      });
      timers.pagamento = setTimeout(() => {
        fecharOverlay();
        estado.pagando = false;
        irPara('sucesso');
      }, 1500);
    } catch (err) {
      estado.pagando = false;
      overlay({
        anim: `<div class="result result--fail">${icone('close')}</div>`,
        titulo: 'Pagamento não aprovado',
        texto: `${err.message || 'Algo deu errado.'} Tente novamente ou escolha outra forma de pagamento.`,
        acoes: `<button type="button" class="btn btn--ghost" data-action="fechar-overlay">Outra forma</button>
                <button type="button" class="btn btn--primary" data-action="pagar">Tentar de novo</button>`,
      });
    }
  }

  /* ============================================================= 4 · SUCESSO */
  function renderSucesso() {
    const p = estado.plano;
    const d = estado.dados;
    const set = (k, v) => { $(`[data-s="${k}"]`).textContent = v; };
    estado.matricula = estado.matricula || String(Math.floor(100000 + Math.random() * 900000));

    set('nome', formatarNome(d.nome.trim()).split(' ')[0]);
    set('matricula', estado.matricula);
    set('plano', `Plano ${p.nome}`);
    set('unidade', unidadePorId(estado.unidade) ? `Unidade ${unidadePorId(estado.unidade).nome}` : '');
    set('mensal', `${fmt(p.preco)}`);
    set('pago', fmt(totalHoje()));
    set('metodo', NOME_METODO[estado.metodo]);
    set('proxima', dataProximaCobranca());
    set('tel', `(${d.tel.slice(0, 2)}) ${d.tel[2]}••••-${d.tel.slice(7)}`);

    const avaliacao = p.inclui.includes('avaliacao');
    $('#next').innerHTML = [
      ['scan', 'Cadastre sua biometria', 'Passe na recepção para liberar seu acesso na catraca.'],
      ['phone', 'Baixe o app', 'Seu treino e a agenda de aulas na palma da mão.'],
      avaliacao
        ? ['clipboard', 'Agende sua avaliação', 'A avaliação física já está inclusa no seu plano.']
        : ['heart', 'Conheça o espaço', 'Um professor apresenta a academia no seu 1º treino.'],
    ].map(([ic, t, s]) => `<li><span class="next__ic">${icone(ic)}</span><strong>${t}</strong><p>${s}</p></li>`).join('');

    // Contagem para voltar ao início
    let n = CONFIG.segundosRetorno;
    set('count', n);
    const ring = $('.mini-ring');
    ring.classList.remove('is-running');
    ring.style.setProperty('--dur', `${n}s`);
    void ring.offsetWidth;
    ring.classList.add('is-running');
    timers.retorno = setInterval(() => {
      n -= 1;
      set('count', Math.max(n, 0));
      if (n <= 0) reiniciar();
    }, 1000);

    confete();
  }

  function confete() {
    if (menosMovimento) return;
    const cv = $('#confete');
    const ctx = cv.getContext('2d');
    const cores = ['#1F5FD6', '#3478F0', '#93B8FF', '#FFC21A', '#FFD23F', '#0B2559'];
    const pecas = Array.from({ length: 170 }, () => ({
      x: 540 + (Math.random() - 0.5) * 240,
      y: 420,
      vx: (Math.random() - 0.5) * 30,
      vy: -Math.random() * 30 - 12,
      g: 0.65 + Math.random() * 0.35,
      w: 10 + Math.random() * 12,
      h: 6 + Math.random() * 10,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      c: cores[Math.floor(Math.random() * cores.length)],
    }));
    const inicio = performance.now();
    (function quadro(t) {
      const passou = t - inicio;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.globalAlpha = Math.max(0, Math.min(1, (4200 - passou) / 900));
      for (const p of pecas) {
        p.vy += p.g;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 2);
        ctx.restore();
      }
      if (passou < 4200 && telaAtual === 'sucesso') requestAnimationFrame(quadro);
      else ctx.clearRect(0, 0, cv.width, cv.height);
    })(inicio);
  }

  /* ============================================================ UNIDADES */
  function unidadePorId(id) {
    return CONFIG.unidades.find((u) => u.id === id) || null;
  }

  function pontoTotem() {
    const t = CONFIG.totem || {};
    const u = unidadePorId(t.unidade);
    if (u) return { lat: u.lat, lng: u.lng, nome: `Unidade ${u.nome}`, unidade: u.id };
    if (Number.isFinite(t.lat) && Number.isFinite(t.lng)) return { lat: t.lat, lng: t.lng, nome: t.nome || 'este totem' };
    const c = CONFIG.unidades[0];
    return { lat: c.lat, lng: c.lng, nome: 'este totem' };
  }

  const busca = { refCep: null, filtros: new Set(), foco: null, status: '' };
  const referencia = () => busca.refCep || pontoTotem();
  const aquiId = () => (busca.refCep ? null : pontoTotem().unidade);

  function unidadesVisiveis() {
    const termos = normalizar(buscaTexto).split(/\s+/).filter(Boolean);
    const soNumeros = /^[\d-]+$/.test(buscaTexto.trim());
    const ref = referencia();
    return CONFIG.unidades
      .filter((u) => [...busca.filtros].every((f) => u.comodidades.includes(f)))
      .filter((u) => {
        if (!termos.length || soNumeros) return true;
        const alvo = normalizar(`unidade ${u.nome} ${u.bairro} ${u.cidade} ${u.endereco}`);
        return termos.every((t) => alvo.includes(t));
      })
      .map((u) => ({ u, km: distanciaKm(ref, u) }))
      .sort((a, b) => a.km - b.km);
  }

  function rotuloUnidade(id, lista) {
    if (id === aquiId()) return { txt: 'Você está aqui', cls: 'aqui' };
    const maisPerto = lista.find((x) => x.u.id !== aquiId());
    if (maisPerto && maisPerto.u.id === id) {
      return { txt: busca.refCep ? 'Mais perto de você' : 'Mais perto daqui', cls: 'perto' };
    }
    return null;
  }

  function renderFiltros() {
    const usadas = new Set(CONFIG.unidades.flatMap((u) => u.comodidades));
    $('#filters').innerHTML = Object.entries(CONFIG.comodidades)
      .filter(([id]) => usadas.has(id))
      .map(([id, c]) => `<button type="button" class="filter" data-filtro="${esc(id)}" aria-pressed="${busca.filtros.has(id)}">${icone(c.icone)}${esc(c.nome)}</button>`)
      .join('');
  }

  function atualizarBusca() {
    const v = buscaTexto;
    $('#search-text').textContent = /^\d+$/.test(v) ? aplicarPadrao(v, '#####-###') : formatarNome(v);
    $('#search-clear').hidden = !v && !busca.refCep && !busca.filtros.size;
    renderUnidades();
  }

  function renderUnidades({ ajustarMapa = false, manterFoco = false } = {}) {
    const lista = unidadesVisiveis();
    const temBusca = buscaTexto.trim() || busca.refCep || busca.filtros.size;

    if (!manterFoco || !lista.some((x) => x.u.id === busca.foco)) {
      const alvo = lista.find((x) => x.u.id !== aquiId()) || lista[0];
      busca.foco = alvo ? alvo.u.id : null;
    }

    // Linha de status abaixo da busca
    const st = $('#search-status');
    st.classList.toggle('is-erro', busca.status.startsWith('!'));
    st.innerHTML = busca.status ? busca.status.replace(/^!/, '')
      : temBusca ? `<b>${lista.length}</b> ${lista.length === 1 ? 'unidade encontrada' : 'unidades encontradas'} · distâncias a partir de <b>${esc(referencia().nome)}</b>`
        : `${icone('pin')} Você está na <b>${esc(pontoTotem().nome)}</b> · ${CONFIG.unidades.length} unidades no mapa`;

    // Lista
    $('#unit-count').textContent = lista.length ? (temBusca ? 'Resultado da busca' : 'Todas as unidades, da mais perto para a mais longe') : '';
    $('#unit-list').innerHTML = lista.map(({ u, km }) => {
      const rot = rotuloUnidade(u.id, lista);
      return `<li><button type="button" class="unit-row ${u.id === busca.foco ? 'is-sel' : ''} ${rot?.cls === 'aqui' ? 'is-aqui' : ''}" data-unidade="${esc(u.id)}">
        <span class="unit-row__ic">${icone(rot?.cls === 'aqui' ? 'pin' : 'logo')}</span>
        <span class="unit-row__txt">
          <strong>Unidade ${esc(u.nome)}${rot ? `<em class="unit-badge unit-badge--${rot.cls}">${rot.txt}</em>` : ''}</strong>
          <span>${esc(u.endereco)} · ${esc(u.bairro)}, ${esc(u.cidade)}</span>
        </span>
        <span class="unit-row__dist">${fmtKm(km)}</span>
        ${icone('chevron')}
      </button></li>`;
    }).join('');

    renderFoco(lista);
    atualizarMarcadores(lista, ajustarMapa);

    const foco = unidadePorId(busca.foco);
    $('#unidades-info').innerHTML = foco ? `Selecionada<strong>Unidade ${esc(foco.nome)}</strong>` : 'Nenhuma unidade';
  }

  function renderFoco(lista) {
    const el = $('#unit-focus');
    const item = lista.find((x) => x.u.id === busca.foco);
    if (!item) {
      el.innerHTML = `<div class="unit-empty">${icone('search')}<strong>Nenhuma unidade encontrada</strong>
        <span>Tente outro bairro, cidade ou CEP, ou tire os filtros.</span>
        <button type="button" class="btn btn--ghost btn--md" data-action="limpar-busca">${icone('refresh')}Limpar busca</button></div>`;
      return;
    }
    const { u, km } = item;
    const rot = rotuloUnidade(u.id, lista);
    const aqui = rot?.cls === 'aqui';
    el.innerHTML = `
      <div class="unit-focus__top">
        <div>
          ${rot ? `<span class="unit-badge unit-badge--${rot.cls}">${icone(aqui ? 'pin' : 'star')}${rot.txt}</span>` : ''}
          <h3>Unidade ${esc(u.nome)}</h3>
        </div>
        <div class="unit-dist"><strong>${fmtKm(km)}</strong><span>${aqui ? 'você já está nela' : busca.refCep ? 'do seu CEP' : 'daqui'}</span></div>
      </div>
      <p class="unit-line">${icone('pin')}<span>${esc(u.endereco)} · ${esc(u.bairro)}, ${esc(u.cidade)}</span></p>
      <p class="unit-line">${icone('clock')}<span>${esc(u.horario)}</span></p>
      <div class="unit-tags">${u.comodidades.map((c) => (CONFIG.comodidades[c]
        ? `<span class="tag tag--blue">${icone(CONFIG.comodidades[c].icone)}${esc(CONFIG.comodidades[c].nome)}</span>` : '')).join('')}</div>
      <div class="unit-actions">
        ${aqui ? '' : `<button type="button" class="btn btn--ghost btn--md" data-action="rota">${icone('route')}Rota no celular</button>`}
        <button type="button" class="btn btn--primary btn--md" data-action="matricular-unidade">Matricular ${aqui ? 'aqui' : 'nesta unidade'}${icone('arrow-right')}</button>
      </div>`;
  }

  /* ----- Mapa (Leaflet + OpenStreetMap) ----- */
  let mapa = null;
  let marcadorRef = null;
  const marcadores = {};

  function iconePin(tipo, rotulo) {
    return L.divIcon({
      className: 'pin-root',
      html: `<div class="pin-holder pin--${tipo}">${rotulo ? `<span class="pin-label">${rotulo}</span>` : ''}<div class="pin">${icone('logo')}</div></div>`,
      iconSize: [64, 78],
      iconAnchor: [32, 75],
    });
  }
  function iconeRef(texto, tipo) {
    return L.divIcon({
      className: 'ref-root',
      html: `<div class="ref ref--${tipo}"><span class="ref__pulse"></span><span class="ref__dot"></span><span class="ref__label">${esc(texto)}</span></div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });
  }

  function iniciarMapa() {
    if (mapa) return true;
    const wrap = $('#map-wrap');
    if (!window.L) { wrap.classList.add('sem-mapa'); return false; }
    mapa = L.map('map', { zoomControl: false, zoomSnap: 0.5, minZoom: 9, maxZoom: 18, attributionControl: true });
    mapa.attributionControl.setPrefix(false);
    let carregou = false;
    L.tileLayer(CONFIG.mapa.tiles, { subdomains: CONFIG.mapa.subdominios || 'abc', attribution: CONFIG.mapa.atribuicao, maxZoom: 19 })
      .on('tileload', () => { carregou = true; wrap.classList.remove('is-offline'); })
      .on('tileerror', () => { if (!carregou) wrap.classList.add('is-offline'); })
      .addTo(mapa);
    CONFIG.unidades.forEach((u) => {
      marcadores[u.id] = L.marker([u.lat, u.lng], { icon: iconePin('normal'), keyboard: false, title: `Unidade ${u.nome}` })
        .on('click', () => selecionarUnidade(u.id))
        .addTo(mapa);
    });
    return true;
  }

  function atualizarMarcadores(lista, ajustar) {
    if (!mapa) return;
    const visiveis = new Set(lista.map((x) => x.u.id));
    CONFIG.unidades.forEach((u) => {
      const tipo = u.id === busca.foco ? 'sel' : u.id === aquiId() ? 'aqui' : visiveis.has(u.id) ? 'normal' : 'dim';
      marcadores[u.id]
        .setIcon(iconePin(tipo, u.id === aquiId() ? 'Você está aqui' : ''))
        .setZIndexOffset({ sel: 1000, aqui: 500, normal: 0, dim: -500 }[tipo]);
    });

    // Ponto de referência quando ele não é uma unidade (CEP buscado ou totem fora de unidade)
    const ref = referencia();
    const mostrarRef = !aquiId();
    if (mostrarRef) {
      const icon = iconeRef(busca.refCep ? 'Seu CEP' : 'Você está aqui', busca.refCep ? 'cep' : 'aqui');
      if (!marcadorRef) marcadorRef = L.marker([ref.lat, ref.lng], { icon, interactive: false, keyboard: false, zIndexOffset: 2000 }).addTo(mapa);
      else marcadorRef.setLatLng([ref.lat, ref.lng]).setIcon(icon);
    } else if (marcadorRef) {
      marcadorRef.remove();
      marcadorRef = null;
    }

    if (ajustar) {
      const pontos = lista.map((x) => [x.u.lat, x.u.lng]);
      // Com CEP: enquadra o CEP e as 3 unidades mais perto
      const alvo = busca.refCep ? pontos.slice(0, 3) : pontos;
      alvo.push([ref.lat, ref.lng]);
      if (alvo.length === 1) mapa.setView(alvo[0], 15, { animate: !menosMovimento });
      else mapa.fitBounds(alvo, { padding: [110, 110], maxZoom: 15, animate: !menosMovimento });
    }
  }

  function enquadrar(id) {
    const u = unidadePorId(id);
    if (!mapa || !u) return;
    const ref = referencia();
    const pontos = [[u.lat, u.lng]];
    if (distanciaKm(ref, u) > 0.05) pontos.push([ref.lat, ref.lng]);
    if (pontos.length === 1) mapa.setView(pontos[0], 15, { animate: !menosMovimento });
    else mapa.fitBounds(pontos, { padding: [130, 130], maxZoom: 15, animate: !menosMovimento });
  }

  function selecionarUnidade(id, rolarAteMapa = false) {
    busca.foco = id;
    renderUnidades({ manterFoco: true });
    enquadrar(id);
    if (rolarAteMapa) {
      const body = $('#unidades-body');
      body.scrollTo({ top: Math.max(0, $('#map-wrap').offsetTop - 30), behavior: menosMovimento ? 'auto' : 'smooth' });
    }
  }

  async function executarBusca() {
    const digitos = buscaTexto.replace(/\D/g, '');
    if (/^[\d\s-]+$/.test(buscaTexto.trim()) && digitos.length === 8) {
      await buscarCep(digitos);
      return;
    }
    busca.refCep = null;
    busca.status = '';
    renderUnidades({ ajustarMapa: true });
  }

  async function buscarCep(cep) {
    const cepFmt = aplicarPadrao(cep, '#####-###');
    busca.status = `${icone('search')} Procurando o CEP <b>${cepFmt}</b>…`;
    renderUnidades();
    try {
      const r = await fetchComTempo(CONFIG.apiCep + cep, 9000);
      if (!r.ok) throw new Error('CEP não encontrado');
      const d = await r.json();
      const lat = parseFloat(d?.location?.coordinates?.latitude);
      const lng = parseFloat(d?.location?.coordinates?.longitude);
      const onde = [d.street, d.neighborhood, d.city].filter(Boolean).join(', ');
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        busca.refCep = { lat, lng, nome: `CEP ${cepFmt}` };
        busca.status = `${icone('pin')} Distâncias a partir do CEP <b>${cepFmt}</b>${onde ? ` · ${esc(onde)}` : ''}`;
        renderUnidades({ ajustarMapa: true });
      } else {
        // CEP sem coordenadas: mostra as unidades do bairro ou, se não houver, da cidade
        const doBairro = CONFIG.unidades.some((u) => normalizar(u.bairro) === normalizar(d.neighborhood));
        buscaTexto = (doBairro ? d.neighborhood : d.city) || '';
        $('#search-text').textContent = formatarNome(buscaTexto);
        busca.status = `${icone('pin')} CEP <b>${cepFmt}</b>: unidades em <b>${esc(buscaTexto)}</b>`;
        renderUnidades({ ajustarMapa: true });
      }
    } catch (err) {
      busca.status = `!Não encontramos o CEP <b>${cepFmt}</b> agora. Confira os números ou busque pelo nome do bairro.`;
      renderUnidades();
    }
  }

  function limparBusca() {
    buscaTexto = '';
    busca.refCep = null;
    busca.status = '';
    busca.filtros.clear();
    renderFiltros();
    atualizarBusca();
    renderUnidades({ ajustarMapa: true });
  }

  /* ============================================================ NOTÍCIAS */
  // Aparecem quando não há conexão com as notícias (não são notícias, são dicas fixas)
  const DICAS = [
    { icone: 'heart', titulo: 'Hidrate-se antes, durante e depois do treino', resumo: 'Pequenos goles ao longo da aula ajudam a manter o rendimento.' },
    { icone: 'bolt', titulo: 'Aqueça de 5 a 10 minutos antes de começar', resumo: 'Movimentos leves preparam músculos e articulações para o esforço.' },
    { icone: 'clock', titulo: 'Constância vence intensidade', resumo: 'Treinar 3 vezes por semana, toda semana, rende mais do que exagerar de vez em quando.' },
    { icone: 'dumbbell', titulo: 'Capriche na execução do movimento', resumo: 'Carga certa e movimento bem feito protegem as articulações. Na dúvida, chame um professor.' },
    { icone: 'users', titulo: 'Treine acompanhado', resumo: 'Aulas coletivas e um parceiro de treino ajudam a manter a motivação.' },
    { icone: 'star', titulo: 'Durma bem', resumo: 'É no descanso que o corpo se recupera e fica mais forte.' },
  ];

  const noticias = { itens: [], carregadoEm: 0, buscando: false };

  const parser = new DOMParser();
  const textoDe = (html) => (html ? (parser.parseFromString(String(html), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim() : '');
  const imagemDe = (html) => (html ? parser.parseFromString(String(html), 'text/html').querySelector('img')?.getAttribute('src') : '');
  function lerData(v) {
    if (!v) return null;
    let d = new Date(String(v).replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(v) ? '' : 'Z'));
    if (Number.isNaN(d.getTime())) d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function lerItemRss(item, feed) {
    let titulo = textoDe(item.title);
    let fonte = textoDe(item.author);
    // Google Notícias e outros agregadores: "Título da matéria - Nome do veículo"
    const m = titulo.match(/^(.{20,}?)\s+[-–—|]\s+([^-–—|]{2,60})$/);
    if (m) { titulo = m[1]; fonte = m[2]; }
    if (!fonte && feed?.title && !/google/i.test(feed.title)) fonte = textoDe(feed.title);
    let resumo = textoDe(item.description);
    if (!resumo || normalizar(resumo).startsWith(normalizar(titulo).slice(0, 30))) resumo = '';
    if (resumo.length > 220) resumo = `${resumo.slice(0, 217).replace(/\s+\S*$/, '')}…`;
    const enc = item.enclosure && (!item.enclosure.type || /^image/.test(item.enclosure.type)) ? item.enclosure.link : '';
    return {
      titulo,
      fonte: fonte || 'Notícia',
      resumo,
      link: urlSegura(item.link),
      imagem: urlSegura(item.thumbnail || enc || imagemDe(item.content || item.description)),
      data: lerData(item.pubDate),
    };
  }

  async function carregarNoticias(forcar = false) {
    const cfg = CONFIG.noticias;
    if (noticias.buscando) return;
    if (!forcar && noticias.itens.length && Date.now() - noticias.carregadoEm < cfg.minutosAtualizar * 60000) return;
    noticias.buscando = true;
    if (telaAtual === 'noticias') renderNoticias();
    let itens = [];
    try {
      if (cfg.endpoint) {
        const r = await fetchComTempo(cfg.endpoint);
        const lista = await r.json();
        itens = (Array.isArray(lista) ? lista : lista.itens || []).map((n) => ({
          titulo: textoDe(n.titulo), fonte: textoDe(n.fonte) || 'Notícia', resumo: textoDe(n.resumo),
          link: urlSegura(n.link), imagem: urlSegura(n.imagem), data: lerData(n.data),
        }));
      } else {
        const respostas = await Promise.allSettled(cfg.feeds.map((f) => fetchComTempo(cfg.conversor + encodeURIComponent(f)).then((r) => r.json())));
        respostas.forEach((x) => {
          if (x.status === 'fulfilled' && x.value?.status === 'ok') itens.push(...(x.value.items || []).map((i) => lerItemRss(i, x.value.feed)));
        });
      }
    } catch (err) {
      itens = [];
    }
    const vistos = new Set();
    itens = itens
      .filter((n) => n.titulo && !vistos.has(normalizar(n.titulo)) && vistos.add(normalizar(n.titulo)))
      .sort((a, b) => (b.data?.getTime() || 0) - (a.data?.getTime() || 0))
      .slice(0, cfg.quantidade);
    if (itens.length) {
      noticias.itens = itens;
      noticias.carregadoEm = Date.now();
    }
    noticias.buscando = false;
    renderNoticias();
    renderTicker();
  }

  function renderNoticias() {
    const el = $('#news');
    const sub = $('#news-sub');
    if (noticias.buscando && !noticias.itens.length) {
      el.innerHTML = `<div class="news-skel news-skel--hero"></div>${'<div class="news-skel"></div>'.repeat(4)}`;
      sub.textContent = 'Buscando as últimas notícias…';
      return;
    }
    $('#news-info').innerHTML = noticias.itens.length ? 'Toque numa notícia para <b>ler no celular</b>' : 'Dicas da equipe para <b>treinar melhor</b>';
    if (!noticias.itens.length) {
      sub.textContent = 'Dicas para treinar melhor';
      el.innerHTML = `<div class="news-notice">${icone('cloud-off')}<span>Não foi possível carregar as notícias agora. Enquanto isso, veja algumas dicas de treino.</span></div>
        ${DICAS.map((d) => `<div class="news-card news-card--dica"><span class="news-thumb">${icone(d.icone)}</span>
          <span class="news-card__txt"><h4>${esc(d.titulo)}</h4><p>${esc(d.resumo)}</p></span></div>`).join('')}`;
      return;
    }
    const hora = new Date(noticias.carregadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    sub.innerHTML = `Saúde, treino e bem-estar pelo mundo · atualizado às <b>${hora}</b>`;
    el.innerHTML = noticias.itens.map((n, i) => {
      const meta = `<span class="news-meta"><span class="news-source">${esc(n.fonte)}</span><span>${tempoAtras(n.data)}</span></span>`;
      if (i === 0) {
        return `<div class="news-hero ${n.imagem ? 'has-img' : ''}" role="button" tabindex="0" data-noticia="0">
          ${n.imagem ? `<img src="${esc(n.imagem)}" alt="" onerror="this.parentNode.classList.remove('has-img');this.remove()">` : `<span class="news-hero__art">${icone('news')}</span>`}
          ${meta}<h3>${esc(n.titulo)}</h3>${n.resumo ? `<p>${esc(n.resumo)}</p>` : ''}
          <span class="news-read">${icone('qr')}Ler no celular</span>
        </div>`;
      }
      return `<div class="news-card" role="button" tabindex="0" data-noticia="${i}">
        <span class="news-thumb">${n.imagem ? `<img src="${esc(n.imagem)}" alt="" onerror="this.remove()">` : icone('news')}</span>
        <span class="news-card__txt"><h4>${esc(n.titulo)}</h4>${meta}</span>
        ${icone('qr')}
      </div>`;
    }).join('');
  }

  function abrirNoticia(i) {
    const n = noticias.itens[i];
    if (!n) return;
    abrirQR({
      eyebrow: [n.fonte, tempoAtras(n.data)].filter(Boolean).join(' · '),
      titulo: n.titulo,
      texto: n.resumo,
      url: n.link,
      dica: n.link ? 'Aponte a câmera do celular para ler a matéria completa.' : 'Esta notícia não tem link disponível.',
    });
  }

  /* ========================================================== INATIVIDADE */
  function agendarInatividade() {
    limparTimer('idle');
    if (telaAtual === 'inicio' || telaAtual === 'sucesso' || estado.pagando) return;
    if ($('#modal-ajuda').classList.contains('is-open')) return;
    timers.idle = setTimeout(avisarInatividade, CONFIG.segundosInatividade * 1000);
  }

  function avisarInatividade() {
    if (campoAtivo) fecharTeclado();
    let n = CONFIG.segundosAviso;
    const num = $('#idle-count');
    const ring = $('#countdown');
    num.textContent = n;
    ring.classList.remove('is-running');
    ring.style.setProperty('--dur', `${n}s`);
    $('#modal-inativo').classList.add('is-open');
    void ring.offsetWidth;
    ring.classList.add('is-running');
    timers.aviso = setInterval(() => {
      n -= 1;
      num.textContent = Math.max(n, 0);
      if (n <= 0) reiniciar();
    }, 1000);
  }

  document.addEventListener('pointerdown', () => {
    if (!$('#modal-inativo').classList.contains('is-open')) agendarInatividade();
  }, true);

  /* ============================================================= REINICIAR */
  function reiniciar() {
    Object.keys(timers).forEach(limparTimer);
    campoAtivo = null;
    stage.classList.remove('kb-open');
    $$('.modal.is-open').forEach((m) => m.classList.remove('is-open'));
    fecharOverlay();

    estado = novoEstado();
    renderPlanos();
    atualizarRodapePlanos();
    renderCampos();
    CAMPOS.forEach((c) => atualizarCampo(c.id));
    $$('.check').forEach((el) => el.setAttribute('aria-checked', String(Boolean(estado[el.dataset.check]))));
    atualizarRodapeDados();
    $$('.method').forEach((el) => el.setAttribute('aria-checked', 'false'));
    $('.mini-ring').classList.remove('is-running');

    buscaTexto = '';
    busca.refCep = null;
    busca.status = '';
    busca.filtros.clear();
    busca.foco = null;
    $('#search').classList.remove('is-focus');
    renderFiltros();
    atualizarBusca();

    const jaNoInicio = telaAtual === 'inicio';
    irPara('inicio');
    if (jaNoInicio) aoEntrar.inicio();
  }

  /* ======================================================= ENTRADA/SAÍDA */
  aoEntrar.pagamento = () => { renderResumo(); renderPainel(); };
  aoSair.pagamento = () => limparTimer('pix');
  aoSair.dados = () => { if (campoAtivo) fecharTeclado(); };
  aoEntrar.sucesso = renderSucesso;
  aoSair.sucesso = () => limparTimer('retorno');
  aoEntrar.inicio = () => { irParaBanner(0); iniciarBanner(); };
  aoSair.inicio = () => limparTimer('banner');
  aoEntrar.unidades = () => {
    renderUnidades();
    // O mapa só é criado com a tela visível, para o Leaflet medir o tamanho certo
    setTimeout(() => {
      if (telaAtual !== 'unidades' || !iniciarMapa()) return;
      mapa.invalidateSize();
      renderUnidades({ ajustarMapa: true, manterFoco: true });
    }, 80);
    setTimeout(() => mapa?.invalidateSize(), 600);
  };
  aoSair.unidades = () => { if (campoAtivo) fecharTeclado(); };
  aoEntrar.noticias = () => { renderNoticias(); carregarNoticias(); };

  /* ============================================================== CLIQUES */
  const VOLTAR = { planos: 'inicio', dados: 'planos', pagamento: 'dados', unidades: 'inicio', noticias: 'inicio' };

  const ACOES = {
    comecar: () => irPara('planos'),
    voltar: () => irPara(VOLTAR[telaAtual] || 'inicio'),
    'trocar-plano': () => irPara('planos'),
    'avancar-planos': () => {
      if (estado.plano) irPara('dados');
      else chacoalhar($('#plans'));
    },
    'avancar-dados': () => {
      const invalido = CAMPOS.find((c) => erroDe(c.id));
      if (invalido) {
        CAMPOS.forEach((c) => { estado.tocados[c.id] = true; atualizarCampo(c.id); });
        focarCampo(invalido.id);
        chacoalhar($(`.field[data-field="${invalido.id}"]`));
        return;
      }
      if (!estado.aceite) {
        chacoalhar($('[data-check="aceite"]'));
        return;
      }
      irPara('pagamento');
    },
    pagar: () => {
      if (!estado.metodo) { chacoalhar($('#methods')); return; }
      pagar();
    },
    'fechar-overlay': () => { fecharOverlay(); agendarInatividade(); },
    finalizar: () => reiniciar(),
    ajuda: () => {
      // Ponto de integração: avise a recepção (WebSocket, API, campainha…)
      limparTimer('idle');
      $('#modal-ajuda').classList.add('is-open');
    },
    'fechar-ajuda': () => { $('#modal-ajuda').classList.remove('is-open'); agendarInatividade(); },
    continuar: () => {
      limparTimer('aviso');
      $('#modal-inativo').classList.remove('is-open');
      agendarInatividade();
    },
    recomecar: () => reiniciar(),

    inicio: () => irPara('inicio'),
    planos: () => irPara('planos'),
    unidades: () => irPara('unidades'),
    noticias: () => irPara('noticias'),
    'buscar-unidade': () => abrirBusca(),
    'executar-busca': () => { if (campoAtivo === BUSCA) fecharTeclado(); executarBusca(); },
    'limpar-busca': () => { if (campoAtivo === BUSCA) fecharTeclado(); limparBusca(); },
    'zoom-in': () => mapa?.zoomIn(),
    'zoom-out': () => mapa?.zoomOut(),
    centralizar: () => renderUnidades({ ajustarMapa: true, manterFoco: true }),
    rota: () => {
      const u = unidadePorId(busca.foco);
      if (!u) return;
      const ref = referencia();
      abrirQR({
        eyebrow: `Unidade ${u.nome} · ${fmtKm(distanciaKm(ref, u))}`,
        titulo: 'Leve a rota no seu celular',
        texto: `${u.endereco} · ${u.bairro}, ${u.cidade}`,
        url: `https://www.google.com/maps/dir/?api=1&origin=${ref.lat},${ref.lng}&destination=${u.lat},${u.lng}`,
        dica: 'Aponte a câmera do celular para o código e abra a rota no seu app de mapas.',
      });
    },
    'matricular-unidade': () => { estado.unidade = busca.foco; irPara('planos'); },
    'atualizar-noticias': () => carregarNoticias(true),
    'fechar-qr': () => $('#modal-qr').classList.remove('is-open'),
  };

  stage.addEventListener('click', (e) => {
    if (e.target.id === 'modal-qr') { ACOES['fechar-qr'](); return; }

    const dot = e.target.closest('[data-banner-dot]');
    if (dot) { irParaBanner(Number(dot.dataset.bannerDot)); iniciarBanner(); return; }

    const unidade = e.target.closest('[data-unidade]');
    if (unidade) { selecionarUnidade(unidade.dataset.unidade, true); return; }

    const filtro = e.target.closest('[data-filtro]');
    if (filtro) {
      const f = filtro.dataset.filtro;
      if (busca.filtros.has(f)) busca.filtros.delete(f); else busca.filtros.add(f);
      filtro.setAttribute('aria-pressed', String(busca.filtros.has(f)));
      $('#search-clear').hidden = !buscaTexto && !busca.refCep && !busca.filtros.size;
      renderUnidades({ ajustarMapa: true });
      return;
    }

    const noticia = e.target.closest('[data-noticia]');
    if (noticia) { abrirNoticia(Number(noticia.dataset.noticia)); return; }

    const plano = e.target.closest('[data-plano]');
    if (plano) { selecionarPlano(plano.dataset.plano); return; }

    const metodo = e.target.closest('[data-metodo]');
    if (metodo) { selecionarMetodo(metodo.dataset.metodo); return; }

    const campo = e.target.closest('[data-field]');
    if (campo) { focarCampo(campo.dataset.field); return; }

    const check = e.target.closest('[data-check]');
    if (check) {
      const k = check.dataset.check;
      estado[k] = !estado[k];
      check.setAttribute('aria-checked', String(estado[k]));
      atualizarRodapeDados();
      return;
    }

    const tecla = e.target.closest('[data-key]');
    if (tecla) { digitar(tecla.dataset.key); return; }

    const fn = e.target.closest('[data-kb]');
    if (fn) {
      const k = fn.dataset.kb;
      if (k === 'apagar') apagar();
      else if (k === 'espaco') digitar(' ');
      else if (k === 'proximo') proximoCampo();
      else if (k === 'fechar') fecharTeclado();
      return;
    }

    const acao = e.target.closest('[data-action]');
    if (acao && ACOES[acao.dataset.action]) ACOES[acao.dataset.action]();
  });

  // Tocar fora dos campos (na área do formulário) fecha o teclado
  $('#dados-body').addEventListener('click', (e) => {
    if (campoAtivo && !e.target.closest('[data-field]') && !e.target.closest('[data-check]')) fecharTeclado();
  });
  $('#unidades-body').addEventListener('click', (e) => {
    if (campoAtivo === BUSCA && !e.target.closest('#search')) fecharTeclado();
  });

  // Teclas Enter/Espaço nos cards (acessibilidade com teclado físico)
  stage.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-plano]')) {
      e.preventDefault();
      selecionarPlano(e.target.dataset.plano);
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-noticia]')) {
      e.preventDefault();
      abrirNoticia(Number(e.target.dataset.noticia));
    }
  });

  // Tocar nas teclas não tira o foco de nada (evita a tela "pular" enquanto o teclado sobe)
  $('#kb').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  // O palco nunca rola; só a área interna de cada tela
  stage.addEventListener('scroll', () => { if (stage.scrollTop || stage.scrollLeft) stage.scrollTo(0, 0); });

  // Modo quiosque: sem menu de contexto e sem zoom por gesto
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  /* ================================================================ INÍCIO */
  renderBanners();
  renderTicker();
  reiniciar();
  carregarNoticias();
  setInterval(() => carregarNoticias(true), CONFIG.noticias.minutosAtualizar * 60000);

  // Exposto para integrações e testes
  window.TOTEM = {
    CONFIG, irPara, reiniciar, carregarNoticias,
    estado: () => estado,
    mapa: () => mapa,
    noticias: () => noticias.itens,
  };
})();
