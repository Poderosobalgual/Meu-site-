---
name: relatorio-phd
description: Monta o relatório visual da ph.d sports (um arquivo HTML com a logo, o slogan, as cores azul e amarelo, animações e botão "Salvar em PDF") a partir do relatório que alguém mandou, seja texto colado, mensagem de WhatsApp, áudio transcrito, planilha, PDF, Google Docs ou prints. Use sempre que pedirem para gerar, montar, fazer, organizar, transformar ou deixar bonito um relatório de academia ou de unidade da ph.d sports, como relatório mensal, visita ou suporte de consultor, inauguração, treinamento de equipe, resultado de aluno ou fechamento do mês. Use também quando a pessoa só colar o texto do relatório e disser algo como "faz o relatório", "passa pro modelo da phd" ou "gera o PDF disso", e quando ela pedir para corrigir ou atualizar um relatório ph.d que já foi gerado. Antes de gerar, a skill confere o material e pede à pessoa o que falta e o que não bate; quando há números para comparar, monta gráficos.
---

# Relatório ph.d sports

Esta skill transforma o relatório de uma pessoa (gerente, consultor, professor, dono de unidade) no relatório visual da ph.d sports. O resultado é um único arquivo HTML que abre em qualquer navegador, no computador e no celular. Ele traz a logo, o slogan, as cores da marca, animações, busca, modo escuro e um botão que baixa o PDF em folhas A4.

## O código do projeto vem junto: o relatório entregue é ele, com os dados da pessoa

O código completo do projeto está em `assets/modelo-relatorio.html` (cerca de 2.170 linhas e 570 KB). É o mesmo código de todos os relatórios ph.d:

| linhas (aprox.) | parte do código | muda? |
|---|---|---|
| 1 a 479 | fontes embutidas (o relatório abre igual sem internet) e estilo: cores, áreas arredondadas, gráficos, animações, versão de impressão | não |
| 481 a 530 | estrutura da página: topo, menu de abas, busca, capa, rodapé | não |
| 532 a 629 | **DADOS DO RELATÓRIO**: o `const RELATORIO = { ... };` | **sim: aqui entra o relatório da pessoa** |
| 631 a 639 | imagens da marca (logo e slogan, embutidas) | não |
| 641 a 657 | gerador de PDF (html2canvas-pro, embutido) | não |
| 659 a 2.165 | montagem e animações: monta as áreas e os gráficos a partir dos dados, busca, tema escuro, "Ver mais", botões e o PDF (capa inteira no azul da marca com índice, folhas no visual do projeto, cabeçalho e número de página) | não |

O relatório que você entrega é **sempre esse código inteiro**, com só o bloco DADOS DO RELATÓRIO trocado pelo relatório da pessoa. O visual, as animações, a logo e o PDF ficam idênticos em todo relatório, e a pessoa recebe um arquivo pronto para abrir, mandar e salvar em PDF. Por isso:

- **Não escreva um HTML novo**, nem uma versão "parecida", resumida ou refeita. Ela sairia com outro visual e sem a logo, as animações ou o PDF.
- **Não mostre o relatório como artifact ou como código colado na conversa.** O arquivo tem 570 KB: não cabe numa resposta, e a cópia sairia cortada ou reescrita. Entregue o arquivo.
- **Não entregue só o bloco de dados** quando dá para gerar o arquivo. A pessoa quer o relatório pronto, e não uma peça para montar.
- **Não edite o código à mão.** As fontes, a logo e o gerador de PDF ficam em linhas enormes, e um caractere fora do lugar quebra o arquivo inteiro.

O seu trabalho é só o conteúdo:
1. ler o relatório;
2. escrever os dados em JSON;
3. rodar `scripts/montar.py`. Ele copia o código inteiro do modelo, troca só o bloco de dados e confere que o resto ficou byte a byte igual.

Os caminhos abaixo (`scripts/`, `assets/`, `references/`) ficam dentro da pasta desta skill.

## Primeiro: confira o material e peça o que falta

Antes de montar qualquer coisa, leia todo o material e responda à pessoa com uma **conferência**. Só gere o relatório depois que ela responder. Um relatório com um buraco ou um número errado vai assim para o dono ou para a equipe, e consertar depois custa mais que uma pergunta agora.

Pule a conferência só quando:
- a pessoa pedir para gerar direto ("pode gerar direto", "gera assim mesmo", "sem perguntas");
- ela já respondeu uma conferência nesta conversa;
- for só uma correção de um relatório já gerado.

**O que revisar:**
- **Capa:** a unidade (ou equipe, ou aluno), o período e quem mandou.
- **Números sem base:** um número sozinho não diz se foi bom ou ruim. Peça a base de comparação (mês anterior, meta, mesmo mês do ano passado) quando ela mudar a leitura.
- **O que um relatório desse tipo costuma ter e não veio:**
  - mensal: alunos ativos, matrículas, cancelamentos e o motivo deles, faturamento, frequência, metas do mês;
  - visita ou suporte de consultor: data, quem participou, o que foi visto, o que ficou combinado;
  - inauguração ou treinamento: data, participantes, conteúdo, resultado;
  - aluno: datas das avaliações, medidas, objetivo.
- **Combinado sem dono ou sem prazo:** "vamos resolver o chuveiro" sem dizer quem e quando.
- **O que não bate:**
  - soma ou percentual que não fecha;
  - data fora do período;
  - o mesmo número diferente em dois lugares;
  - nome escrito de dois jeitos;
  - "subiu" em cima de um número que caiu.
- **Gráficos:** quais números dão gráfico, e qual (veja "Gráficos"). Veja também que número a mais deixaria um gráfico possível. Seis meses de alunos ativos, por exemplo, viram uma linha de evolução.

**Como responder** (curto, em tópicos, falando com a pessoa):

1. **O que eu entendi:** tipo de relatório, unidade, período e as partes que vão virar áreas, na ordem.
2. **O que falta para ficar completo:** no máximo 6 itens, os que mais mudam o relatório. Cada um diz para que serve, por exemplo: "o faturamento de outubro, para mostrar quanto novembro cresceu". Não peça o que já está no material.
3. **O que não bate:** cada ponto com os dois lados, por exemplo: "você escreveu 61 cancelamentos, mas a lista por motivo soma 58". Se nada estiver errado, diga isso em uma linha.
4. **Gráficos que vou montar:** cada um com o tipo e os números que entram, por exemplo: "comparação outubro x novembro: matrículas 120 → 142, cancelamentos 56 → 61". Diga também quais gráficos ficariam possíveis com o que falta.
5. **Pergunta final:** peça para ela completar a mensagem com o que tiver, do jeito que estiver. Diga que, se ela preferir, você gera agora com o que tem e marca o que faltou.

Quando ela responder, junte o que veio ao material e confira de novo só o que é novo. Depois siga o passo a passo. O que ela não mandou vai para `semDados`, sem inventar.

## Passo a passo

1. **Leia tudo antes de escrever:** todas as abas da planilha, todas as páginas do documento e todos os prints. Descubra:
   - que tipo de relatório é;
   - quem mandou;
   - sobre qual unidade, equipe ou aluno ele é;
   - qual período cobre.
2. **Liste as partes do relatório da pessoa**, na ordem em que ela escreveu. Cada parte vira uma área (veja "A regra principal").
3. **Ache o que a pessoa está pedindo.** Vale pergunta direta e também pedido escondido no texto: "estou preocupada com os cancelamentos" quer dizer que ela quer saber a causa e o que fazer.
4. **Escreva o `dados.json`** seguindo "Campos do JSON". Inclua os gráficos que você listou na conferência, com os números que a pessoa confirmou ou mandou. Para ver um relatório completo já preenchido, com todos os tipos de área, leia `references/exemplo-dados.json`.
5. **Monte o relatório:**
   ```bash
   python3 scripts/montar.py dados.json --saida PASTA_DE_SAIDA
   ```
   O script confere os dados e salva o arquivo como `relatorio-<sobre>-<titulo>.html`: o código inteiro do projeto, já com o relatório da pessoa. Se `emitidoEm` estiver vazio, ele põe a data de hoje. A pasta de saída é onde a pessoa consegue baixar o arquivo:
   - no Claude.ai e no app, `/mnt/user-data/outputs`;
   - no Claude Code, a pasta de trabalho ou a que a pessoa pedir.
   - **ERRO:** nada foi salvo. Corrija o JSON e rode de novo.
   - **AVISO:** o arquivo foi salvo, mas algo saiu das regras: texto longo demais, mais de 2 itens "alto", nome de campo errado, emoji, número sem sinal na variação, gráfico com valor que falta ou com partes demais. Leia cada aviso e corrija o que fizer sentido. Um nome de campo errado, por exemplo, faz o texto sumir do relatório.
6. **Gere o PDF e confira o visual, se o ambiente permitir:**
   ```bash
   node scripts/gerar_pdf.js CAMINHO_DO_RELATORIO.html --fotos
   ```
   - O script aperta o próprio botão "Salvar em PDF" num navegador sem tela e salva o PDF ao lado do HTML.
   - Com `--fotos`, ele também salva uma foto da página inteira no computador (`-pc.png`) e no celular (`-celular.png`). Olhe as duas antes de entregar.
   - Ele precisa de Node e Playwright. Se sair com código 2, pule este passo: a pessoa baixa o PDF pelo botão quando abrir o HTML.
7. **Entregue o arquivo HTML** gerado pelo script, e o PDF se ele foi gerado, como arquivo para baixar. Não converta o HTML em artifact e não cole o código na conversa. Depois escreva no máximo 5 linhas:
   - as áreas que você montou, na ordem;
   - o que você entendeu que a pessoa pediu;
   - os gráficos que entraram;
   - o que ainda faltou no material.

Os relatórios costumam ter nomes de funcionários e de alunos e números da unidade. Não publique o relatório e não o coloque num lugar aberto, como um repositório público ou um link para qualquer pessoa, a menos que a pessoa peça.

**Sem Python?** Faça a mesma troca com Node:
```bash
node -e 'const fs=require("fs");const[m,d,s]=process.argv.slice(1);const t=fs.readFileSync(m,"utf8");const a=t.indexOf("const RELATORIO = ")+18,b=t.indexOf("/* ===================== DADOS DO RELATÓRIO — FIM");fs.writeFileSync(s,t.slice(0,a)+JSON.stringify(JSON.parse(fs.readFileSync(d,"utf8")),null,2).replace(/<\//g,"<\\/")+";\n"+t.slice(b))' assets/modelo-relatorio.html dados.json relatorio.html
```
Isso produz o mesmo arquivo, mas sem as conferências do `montar.py`. Releia o checklist com mais cuidado.

**Nada roda aqui, nem Python nem Node?** Último recurso: entregue o conteúdo do `dados.json` num bloco de código e explique como montar o arquivo: "Abra o modelo-relatorio.html num editor de texto e cole isto no lugar do que fica entre `const RELATORIO = ` e o `;` que vem logo antes de DADOS DO RELATÓRIO — FIM." Isso funciona porque JSON também é JavaScript válido. Diga também que, num Claude com execução de código ligada, a skill entrega o arquivo pronto.

**Corrigir ou atualizar um relatório já gerado:**
```bash
python3 scripts/montar.py --extrair relatorio-antigo.html > dados.json
```
Edite o `dados.json` e monte de novo. O relatório volta com o modelo mais novo da skill.

## A regra principal: siga o relatório da pessoa

Quem recebe o relatório compara com o que mandou. Ela precisa se reconhecer nele e achar cada coisa onde colocou. Por isso o relatório final tem as mesmas partes do relatório dela:

- **Mesmos nomes e mesma ordem.** Cada parte do relatório dela vira uma área. Se ela escreveu "O que deu certo", a área se chama "O que deu certo", e não "Pontos positivos".
- **Itens no lugar e com o mesmo sentido.** Cada item fica na parte em que ela colocou.
- **Pode encurtar, não pode perder.** Você pode deixar a descrição mais curta e clara e corrigir erros de digitação, mas mantenha as palavras e os termos dela. O que ela escreveu e não coube na descrição vai inteiro no campo `detalhe`. Esse texto abre no "Ver mais" do cartão e sai completo no PDF.
- **Relatório sem divisão:** texto corrido, áudio transcrito ou planilha solta. Organize você em áreas com nomes simples, como "O que foi feito", "O que deu certo", "O que precisa melhorar", "Observações" e "Próximos passos". Use só as que tiverem conteúdo.
- **Cada coisa aparece uma vez.** Se uma frase tem um lado bom e um ruim ("a Julia vai bem no atendimento, mas esquece o plano anual"), separe: o lado bom vai para a área positiva e o lado ruim para a negativa, sem repetir a frase inteira nas duas.
- **Não crie área que a pessoa não tinha.** Há duas exceções:
  - Se ela fez perguntas ou pediu ajuda ("por que caiu?", "vale abrir turma?", "me ajuda a montar o plano"), crie uma área do tipo `perguntas` chamada "O que você pediu", com as respostas. Se as perguntas já vêm numa parte dela, como "Dúvidas", essa parte vira a área `perguntas` com o nome que ela deu. Se ela pediu um plano, crie também uma área do tipo `plano`.
  - O que faltou no material vai em `semDados`. O modelo mostra isso sozinho como a última área, "O que faltou no material".
- **"Próximos passos" é o que a pessoa combinou ou escreveu.** Nessa área entram só as ações que estão no relatório, como "combinei com o Marcos de registrar a partir de segunda" ou "já pedi pro dono resolver o chuveiro". Uma ideia sua que ninguém combinou, mesmo que boa, não entra ali: quem lê vai achar que foi acordada. Sugestão sua só aparece quando a pessoa pediu ajuda, e aí vai na resposta da área `perguntas` ou no plano que ela pediu.

## Como escolher o tipo de cada área

O tipo decide o visual da área. Escolha pelo conteúdo, não pelo nome que a pessoa deu:

| tipo | quando usar | visual |
|---|---|---|
| `positivo` | o que deu certo, pontos fortes, conquistas | verde |
| `negativo` | problemas, pontos fracos, o que precisa melhorar | vermelho |
| `observacao` | observações, recados, avisos, comentários soltos | azul |
| `numeros` | indicadores com valor: alunos, matrículas, faturamento, frequência, peso, carga | cartões com o número contando |
| `linha-do-tempo` | acontecimentos com data, em ordem | linha que se desenha |
| `plano` | próximos passos, metas, ações a fazer | passos numerados, amarelo |
| `perguntas` | perguntas da pessoa com as suas respostas | pergunta e resposta |
| `texto` | texto corrido, como conclusão ou mensagem final | parágrafos |
| `lista` | qualquer outra coisa em itens (equipe, treinamento, tarefas feitas) | cartões neutros |
| `graficos` | uma parte da pessoa que é só tabela ou números para comparar | só os gráficos |

Qualquer área também pode ter gráficos no fim, no campo `graficos` (veja "Gráficos").

## Gráficos

Quando o material tem números que se comparam, mostre a comparação em gráfico. Escolha o gráfico pelo que os números contam:

| o que os números mostram | gráfico | exemplo |
|---|---|---|
| um valor ao longo do tempo, com 3 pontos ou mais | `linha` | alunos ativos de junho a novembro; peso da aluna em cada avaliação |
| os mesmos indicadores em dois momentos | `comparacao` | matrículas, cancelamentos e NPS em outubro e em novembro; medidas na 1ª e na última avaliação |
| o que foi feito contra a meta | `meta` | 102 matrículas para uma meta de 90 |
| as partes de um total (as partes somam o todo) | `rosca` | planos vendidos por tipo; motivos de cancelamento |
| categorias lado a lado, até umas 7 | `barras` | check-ins por turno; receita mês a mês |
| ranking, nomes longos ou muitas categorias | `barras-horizontais` | ocupação de cada aula; vendas por consultor |

**Regras:**
- **Só com números do material**, ou com contas conferidas feitas com eles. Nunca estime um valor para completar o gráfico. Valor que falta vai como `null`, e a falta entra na conferência ou em `semDados`.
- **Um gráfico precisa de pelo menos 2 números para comparar.** Um número sozinho fica num cartão da área `numeros`.
- **Não repita o que o cartão já diz.** O gráfico tem que mostrar algo a mais: a evolução, a divisão do total, a distância da meta ou indicadores que não estão nos cartões.
- **O mesmo número é igual em todo lugar.** Se um indicador aparece no cartão e no gráfico, o valor e a variação têm que bater ("+18%" no cartão e "+18,3%" no gráfico confundem quem lê). O `montar.py` dá ERRO quando não batem.
- **Uma unidade por gráfico.** Reais e alunos não vão no mesmo gráfico: faça dois.
- **Limites:**
  - até 3 séries (2 na `comparacao`, 1 na `meta` e na `rosca`);
  - até 12 categorias;
  - a rosca mostra até 5 partes, e o resto vira "Outros" sozinho.
- **Rosca só quando as partes fecham o total.** Percentuais que não somam 100% (como a ocupação de cada aula) vão em `barras-horizontais`.
- **Na `comparacao`, diga o que é bom:** `"melhor": "maior"` ou `"menor"` vale para o gráfico todo. Se cada linha for diferente (cancelamento subir é ruim, matrícula subir é bom), use `"situacoes": ["bom", "ruim", ...]`, um valor por linha.
- **Onde pôr:** na área de onde os números vieram, quase sempre a área `numeros`. Use no máximo 4 gráficos por área.

## Regras de conteúdo

- **Nunca invente número, nome, data ou fato.** Um número inventado num relatório de gestão leva a uma decisão errada. Se faltou algo importante, registre em `semDados`.
- **Contas são permitidas, se baterem.** Você pode calcular variação, média ou percentual com os números do relatório. Confira cada conta.
- **Formato brasileiro.** Use 1.284 | R$ 186,4 mil | 3,1% | datas como 17/12/2026 ou "2 nov". Os números vão como texto, entre aspas.
- **Variação sempre com sinal:** "+18%", "-0,2", "+5 pts". Sem base de comparação, deixe `variacao` e `comparacao` vazias.
- **`situacao` diz se o resultado é bom ou ruim, e não se subiu ou caiu.**
  - Cancelamento subindo é "ruim".
  - Faturamento subindo é "bom".
  - Sem como julgar, use "neutro".
- **Respostas começam pela resposta.** Primeiro vem o sim, o não ou a causa. Depois vem o porquê, com números do relatório, e por fim o que fazer.
- **Frases curtas.** Escreva sem jargão, sem enrolação e sem elogio vazio. Seja honesto nos pontos negativos, sem ser duro.
- **Só texto simples.** Os textos aparecem exatamente como estão, então não use HTML, markdown nem emoji.
- **Tom e idioma.** Escreva em português do Brasil, falando com quem mandou o relatório ("você"). O ponto de vista é o de um analista de academia, que entende de gestão (matrículas, cancelamentos, faturamento, equipe, vendas, estrutura) e de treino.

## Como deixar fácil de ler

- **O mais importante vem primeiro.** A primeira frase do resumo é a principal mensagem do período.
- **Cartão curto, texto completo guardado.** Cada item mostra um título e uma descrição curta. O resto vai em `detalhe`.
- **Se tudo chama atenção, nada chama.** Use nivel "alto" em no máximo 2 itens por área, só nos que mais pesam. Use etiqueta só quando ela ajuda a agrupar os itens.
- **Menos opções, escolha mais rápida.**
  - O plano que você criar tem no máximo 5 ações, com a mais importante primeiro.
  - Cada resposta recomenda um caminho, e não uma lista de opções.
  - `semDados` tem no máximo 4 frases, com as faltas que mais pesam.

## Campos do JSON

```json
{
  "tipo": "Relatório mensal da academia",
  "titulo": "Novembro de 2026",
  "sobre": "Unidade Centro",
  "enviadoPor": "Carla Menezes, gerente da unidade",
  "periodo": "1 a 30 de novembro de 2026",
  "emitidoEm": "",
  "resumo": "Duas ou três frases: como foi o período, o principal ganho e o principal problema.",
  "areas": [
    { "aba": "Deu certo", "titulo": "O que deu certo", "descricao": "", "tipo": "positivo",
      "itens": [ { "titulo": "...", "descricao": "...", "nivel": "alto", "etiqueta": "", "detalhe": "" } ] },
    { "aba": "Conclusão", "titulo": "Conclusão", "descricao": "", "tipo": "texto",
      "texto": "Primeiro parágrafo.\n\nSegundo parágrafo." }
  ],
  "semDados": ["O relatório não trouxe o motivo de cada cancelamento."]
}
```

**Capa:**
- `tipo`: até 40 caracteres.
- `titulo`: o período ou um nome curto, até 30 caracteres.
- `sobre`: a unidade, a equipe ou o aluno, até 45 caracteres.
- `enviadoPor`: nome e função de quem mandou, só se aparecer no relatório.
- `periodo`.
- `emitidoEm`: dd/mm/aaaa, ou vazio para usar a data de hoje.
- `resumo`: até 400 caracteres. Se a pessoa mandou um resumo, use as palavras dela.

**Cada área:**
- `aba`: nome curto do menu do topo, até 18 caracteres.
- `titulo`: o nome da parte como a pessoa escreveu.
- `descricao`: uma frase opcional, ou "".
- `tipo`.
- `itens` (ou `texto`, na área do tipo `texto`).

**Itens, conforme o tipo da área:**
- **`positivo`, `negativo`, `observacao` e `lista`:** `{ titulo, descricao, nivel, etiqueta, detalhe }`.
  - `nivel` é "alto", "médio", "baixo" ou "". No positivo, "alto" vira "Impacto alto"; no negativo, vira "Gravidade alta".
  - `etiqueta` é uma palavra que agrupa o item, como "Equipe" ou "Estrutura".
- **`numeros`:** `{ nome, valor, unidade, variacao, comparacao, situacao, detalhe }`.
  - De 1 a 8 números.
  - `situacao` é "bom", "ruim" ou "neutro".
  - `detalhe` tem até 80 caracteres.
- **`linha-do-tempo`:** `{ quando, titulo, descricao, etiqueta, detalhe }`, em ordem de data.
- **`plano`:** `{ acao, responsavel, prazo, prioridade, detalhe }`.
  - As ações vão na ordem em que devem ser feitas, e toda ação começa com verbo.
  - `prioridade` é "alta", "média" ou "baixa".
- **`perguntas`:** `{ pergunta, resposta }`.
  - A pergunta vai como a pessoa diria, em primeira pessoa.
  - A resposta tem até 400 caracteres.

**`graficos`** (opcional, em qualquer área, ou na área do tipo `graficos`): uma lista de gráficos.
```json
"graficos": [
  { "grafico": "comparacao", "titulo": "Check-ins por turno", "descricao": "", "unidade": "",
    "categorias": ["Manhã", "Tarde", "Noite"],
    "series": [ { "nome": "Outubro", "valores": [3120, 1980, 4410] }, { "nome": "Novembro", "valores": [3390, 2010, 4720] } ],
    "melhor": "maior" },
  { "grafico": "meta", "titulo": "Metas do mês", "categorias": ["Matrículas", "Avaliações físicas"],
    "series": [ { "nome": "Feito", "valores": [102, 48] } ], "metas": [90, 60] },
  { "grafico": "rosca", "titulo": "Quem cancelou", "total": "cancelamentos",
    "categorias": ["Menos de 90 dias", "90 dias ou mais"], "series": [ { "nome": "Cancelamentos", "valores": [43, 18] } ] }
]
```
- `grafico`: "barras", "barras-horizontais", "linha", "comparacao", "meta" ou "rosca".
- `titulo` diz o que o gráfico mostra, até 70 caracteres. `descricao` é opcional.
- `unidade`:
  - "R$" vai antes do número;
  - "%" e unidades curtas como "kg" ou "cm" vão depois;
  - uma palavra como "alunos" aparece como "Valores em alunos.";
  - vazio quando é só contagem.
- `categorias`: os rótulos, na ordem (meses, turnos, planos).
- `series`: `{ nome, valores }`, com um valor por categoria. Os valores vão como número, sem aspas e com ponto decimal (`186.4`, `1284`). O modelo mostra no formato brasileiro (186,4 e 1.284). Use `null` onde não houver valor.
- `metas` (só na `meta`): um valor por categoria.
- `situacoes` e `melhor` (só na `comparacao`).
- `total` (só na `rosca`): o texto que aparece embaixo do total, como "alunos" ou "planos".

**Limites e campos vazios:**
- Título de item: até 60 caracteres.
- Descrição: até 160 caracteres.
- `detalhe`: até 700 caracteres. Use `\n\n` para separar parágrafos.
- Campo sem informação fica "" e lista sem itens fica [].
- Área vazia não aparece.

Use exatamente esses nomes de campo, sem acento: `descricao`, `acao`, `situacao`. Campo com nome diferente é ignorado pelo modelo, e o texto some.

## Checklist antes de entregar

- As áreas têm os mesmos nomes e a mesma ordem do relatório da pessoa.
- Nenhum item mudou de área nem de sentido, e nada do que ela escreveu se perdeu: o que não coube está em `detalhe`.
- Todo número está no relatório ou é uma conta conferida feita com os números dele.
- Toda ação em "Próximos passos" foi combinada ou escrita pela pessoa. Sugestão sua só aparece se ela pediu ajuda.
- Toda pergunta da pessoa tem resposta, e cada resposta começa pela resposta.
- Nenhuma área tem mais de 2 itens com nivel "alto".
- O tipo de cada área combina com o conteúdo.
- A conferência foi feita e respondida, ou a pessoa pediu para gerar direto.
- Todo valor de gráfico está no material ou é uma conta conferida, e cada gráfico é o tipo certo para o que os números mostram.
- O `montar.py` rodou sem ERRO, e você leu os AVISOS.
