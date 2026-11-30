# Totem de autoatendimento · PH.D Sports

Modelo de totem touch para **vender planos de academia** direto na recepção, com fundo suave em azul e amarelo.
Feito para tela vertical Full HD (**1080 × 1920**). Em telas de outro tamanho, o layout é escalado automaticamente.

## Fluxo de atendimento

1. **Tela inicial**: título, **espaço de banner** (carrossel), botão *Toque para começar*, atalhos para
   **Unidades** e **Notícias fitness** e uma faixa com as últimas notícias rolando no rodapé.
2. **Planos**: Mensal, Trimestral, Semestral e Anual, com benefícios, adesão e economia de cada um.
3. **Seus dados**: nome, CPF, nascimento, WhatsApp e e-mail, digitados em **teclado virtual próprio**
   (letras com acento, numérico e atalhos de e-mail). Valida CPF, celular, e-mail e idade mínima.
4. **Pagamento**: Pix (QR Code com tempo de validade), crédito recorrente ou débito na maquininha.
5. **Pronto!**: número da matrícula, resumo e próximos passos. Volta ao início sozinho.

Telas extras (abertas pelos atalhos da tela inicial):

- **Unidades**: mapa com **"Você está aqui"** (onde o totem está) e a **unidade mais perto** em destaque.
  Busca por nome, bairro, cidade ou **CEP** (com CEP, as distâncias passam a contar a partir dele),
  filtros por comodidade (24 horas, piscina, estacionamento…), lista da mais perto para a mais longe,
  **QR Code com a rota** para abrir no celular e botão *Matricular nesta unidade*.
- **Notícias fitness**: as últimas notícias de treino, saúde e bem-estar. Ao tocar numa notícia,
  aparece um **QR Code** para ler a matéria completa no celular. Atualiza sozinha a cada 30 min.

Também tem:

- botão **"Precisa de ajuda?"** em todas as etapas (chama um consultor);
- **aviso de inatividade**: sem toque por 60 s, pergunta se a pessoa ainda está ali e, se não responder, **apaga os dados** e recomeça (LGPD);
- relógio, etapas numeradas e animações suaves (reduzidas se o sistema pedir menos movimento).

## Como abrir

Basta abrir `index.html` no navegador. Para usar no totem, rode o Chrome em modo quiosque:

```bash
chrome --kiosk --disable-pinch --overscroll-history-navigation=0 "file:///caminho/para/totem-phd-sports/index.html"
```

> A fonte Montserrat vem do Google Fonts. Sem internet, o totem usa a fonte do sistema e continua funcionando.

## Como personalizar

Tudo que muda com frequência está no objeto `CONFIG`, no começo do `totem.js`:

| O quê | Onde |
| --- | --- |
| Planos, preços, adesão, selos ("Mais vendido") | `CONFIG.planos` |
| Lista de benefícios | `CONFIG.beneficios` (cada plano marca os seus em `inclui`) |
| Tempos de inatividade e retorno | `segundosInatividade`, `segundosAviso`, `segundosRetorno` |
| Idade mínima para matrícula no totem | `idadeMinima` |
| Simular pagamento (apresentação) | `modoDemonstracao: true` |
| Banners da tela inicial | `CONFIG.banners` |
| Unidades (endereço, coordenadas, horário, comodidades) | `CONFIG.unidades` |
| Onde este totem está ("Você está aqui") | `CONFIG.totem` |
| Fontes das notícias | `CONFIG.noticias` |

- **Cores**: variáveis no topo do `totem.css` (`--navy`, `--blue-*`, `--yellow-*`).
- **Logo**: o logo atual é provisório (ícone de haltere + "PH.D Sports"). Troque o conteúdo de `.logo` no `index.html` pela imagem oficial.
- **Preços**: os valores atuais são **exemplos**. Ajuste para a tabela real antes de usar.

## Banner da tela inicial

O espaço do banner tem **968 × 540 px**. Para colocar a sua arte:

1. Salve a imagem (JPG ou PNG, 968 × 540 px) numa pasta `banners/` ao lado do `index.html`.
2. Em `CONFIG.banners`, troque `{ espaco: true }` por `{ imagem: 'banners/minha-arte.jpg', acao: 'planos' }`.

Pode ter vários banners: eles se revezam sozinhos (a cada 6 s) e também trocam ao arrastar para o lado.
Os banners de texto (`titulo`, `texto`, `selo`, `tema`) e o de preço (`tipo: 'preco'`) não precisam de imagem.

## Unidades e mapa

- As **unidades atuais são exemplos** (São Paulo). Troque por nome, endereço, **latitude/longitude**,
  horário e comodidades reais. No Google Maps, clique com o botão direito no local para copiar as coordenadas.
- Em cada totem, ajuste `CONFIG.totem.unidade` para o id da unidade onde ele está instalado.
- O mapa usa [Leaflet](https://leafletjs.com) (já incluído em `vendor/`) com mapas do OpenStreetMap/CARTO.
  **Para uso comercial**, troque `CONFIG.mapa.tiles` pelo endereço de um provedor com licença
  (MapTiler, Stadia Maps, Mapbox…).
- A busca de **CEP** usa a [BrasilAPI](https://brasilapi.com.br) (gratuita, sem chave). Quando o CEP não tem
  coordenadas, o totem mostra as unidades do bairro ou da cidade.

## Notícias fitness

- Por padrão, o totem lê o RSS do Google Notícias (busca por *fitness*, *musculação* e *atividade física*)
  pelo conversor gratuito rss2json. Dá para trocar ou somar feeds em `CONFIG.noticias.feeds`.
- Para produção, o ideal é ter uma API própria em `CONFIG.noticias.endpoint`, devolvendo
  `[{ titulo, resumo, link, fonte, data, imagem }]`; assim você controla as fontes e não depende de terceiros.

## Sem internet

O totem continua vendendo planos normalmente. O mapa mostra as unidades mesmo sem o fundo do mapa,
e a área de notícias passa a mostrar **dicas de treino** fixas até a conexão voltar.

## Integrações (produção)

- **Pagamento**: troque o corpo de `processarPagamento()` em `totem.js` pela chamada ao TEF da maquininha
  (Stone, Cielo, PagBank, SiTef…) ou à API Pix do seu banco/gateway. Basta resolver a Promise quando aprovar
  e rejeitar com um `Error` quando recusar; a tela de erro já está pronta.
- **Chamar consultor**: a ação `ajuda` em `totem.js` é o ponto para avisar a recepção (API, WebSocket, campainha).
- `window.TOTEM` expõe `CONFIG`, `irPara()`, `reiniciar()`, `estado()`, `mapa()` e `noticias()` para testes e integrações.

## Bibliotecas incluídas (`vendor/`)

- Leaflet 1.9.4 (licença BSD-2-Clause), para o mapa.
- qrcode-generator 1.4.4 (licença MIT), para os QR Codes de rota e de notícias.
