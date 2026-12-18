#!/usr/bin/env python3
"""Monta o relatório ph.d sports a partir de um arquivo de dados em JSON.

Uso:
  python3 montar.py dados.json [--saida PASTA_OU_ARQUIVO.html] [--modelo modelo.html]
  python3 montar.py --checar dados.json           (só confere, não salva)
  python3 montar.py --extrair relatorio.html      (mostra o JSON de um relatório já gerado)

O script troca só o bloco de dados do modelo. A logo, o slogan, o visual e o
gerador de PDF ficam exatamente como estão no modelo.

ERRO = nada foi salvo, corrija e rode de novo.
AVISO = o arquivo foi salvo, mas algo está fora das regras do relatório.
"""
import argparse
import datetime
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

PASTA_SKILL = Path(__file__).resolve().parent.parent
MODELO_PADRAO = PASTA_SKILL / "assets" / "modelo-relatorio.html"
MARCA_INICIO = "DADOS DO RELATÓRIO — INÍCIO"
INICIO_BLOCO = "const RELATORIO = "
MARCA_FIM = "/* ===================== DADOS DO RELATÓRIO — FIM"

CAMPOS_CAPA = ["tipo", "titulo", "sobre", "enviadoPor", "periodo", "emitidoEm", "resumo"]
LIMITES_CAPA = {"tipo": 40, "titulo": 30, "sobre": 45, "resumo": 400}
CAMPOS_ITEM = {
    "positivo": {"titulo", "descricao", "nivel", "etiqueta", "detalhe"},
    "negativo": {"titulo", "descricao", "nivel", "etiqueta", "detalhe"},
    "observacao": {"titulo", "descricao", "nivel", "etiqueta", "detalhe"},
    "lista": {"titulo", "descricao", "nivel", "etiqueta", "detalhe"},
    "numeros": {"nome", "valor", "unidade", "variacao", "comparacao", "situacao", "detalhe"},
    "linha-do-tempo": {"quando", "titulo", "descricao", "etiqueta", "detalhe"},
    "plano": {"acao", "responsavel", "prazo", "prioridade", "detalhe"},
    "perguntas": {"pergunta", "resposta"},
}
TIPOS = list(CAMPOS_ITEM) + ["texto"]

EMOJI = re.compile("[\U0001F000-\U0001FAFF\U00002600-\U000027BF\U0001F1E6-\U0001F1FF\uFE0F]")
TAG_HTML = re.compile(r"<\s*/?\s*[a-zA-Z][^>]*>")
MARKDOWN = re.compile(r"\*\*|__|\]\(|^#{1,6} ", re.M)


def sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))


def norm(s):
    return sem_acento(str(s or "")).lower().strip()


def tipo_area(t):
    """Mesma leitura que o modelo faz do campo "tipo"."""
    n = re.sub(r"[\s_]+", "-", norm(t))
    if re.match(r"^(numero|indicador|kpi)", n):
        return "numeros"
    if re.match(r"^(linha|cronolog|timeline|agenda)", n):
        return "linha-do-tempo"
    for prefixo, tipo in (("positiv", "positivo"), ("negativ", "negativo"), ("observ", "observacao"),
                          ("pergunta", "perguntas"), ("pedido", "perguntas"), ("plano", "plano"),
                          ("proxim", "plano"), ("acao", "plano"), ("acoes", "plano"), ("texto", "texto"),
                          ("lista", "lista")):
        if n.startswith(prefixo):
            return tipo
    return None


def nivel(v):
    n = norm(v)
    if n.startswith("alt"):
        return 3
    if n.startswith("med"):
        return 2
    if n.startswith("baix"):
        return 1
    return 0


def slug(s):
    s = re.sub(r"[^a-z0-9]+", "-", norm(s)).strip("-")
    return re.sub(r"-{2,}", "-", s)[:80].strip("-")


def ler_js_com_node(texto):
    node = shutil.which("node")
    if not node:
        return None
    codigo = "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{" \
             "process.stdout.write(JSON.stringify(eval('('+s+')')))})"
    r = subprocess.run([node, "-e", codigo], input=texto, capture_output=True, text=True)
    if r.returncode != 0:
        return None
    return json.loads(r.stdout)


def ler_dados(caminho):
    texto = Path(caminho).read_text(encoding="utf-8-sig").strip()
    # aceita também o bloco no formato do modelo: const RELATORIO = { ... };
    texto = re.sub(r"^\s*(const|let|var)\s+RELATORIO\s*=\s*", "", texto).rstrip().rstrip(";")
    try:
        return json.loads(texto)
    except json.JSONDecodeError as e:
        dados = ler_js_com_node(texto)
        if dados is not None:
            return dados
        linhas = texto.splitlines()
        trecho = linhas[e.lineno - 1] if 0 < e.lineno <= len(linhas) else ""
        sair(f"ERRO: {caminho} não é um JSON válido (linha {e.lineno}, coluna {e.colno}: {e.msg}).\n"
             f"  Linha {e.lineno}: {trecho.strip()[:160]}\n"
             "  Dica: textos entre aspas duplas, aspas dentro do texto como \\\", vírgula entre os itens "
             "e nenhuma vírgula depois do último item.")


def sair(msg, codigo=1):
    print(msg, file=sys.stderr)
    sys.exit(codigo)


class Conferencia:
    def __init__(self):
        self.erros, self.avisos = [], []

    def erro(self, onde, msg):
        self.erros.append(f"{onde}: {msg}")

    def aviso(self, onde, msg):
        self.avisos.append(f"{onde}: {msg}")

    def texto(self, onde, valor, limite=None):
        if valor is None:
            return
        if not isinstance(valor, str):
            if isinstance(valor, (int, float)):
                self.aviso(onde, "é número; escreva como texto entre aspas, no formato brasileiro (ex.: \"1.284\").")
            else:
                self.erro(onde, "tinha que ser um texto entre aspas.")
            return
        if limite and len(valor) > limite:
            self.aviso(onde, f"tem {len(valor)} caracteres (o limite é {limite}). Encurte ou mande o resto para \"detalhe\".")
        if TAG_HTML.search(valor):
            self.aviso(onde, "tem HTML. O texto aparece como está, então tire as tags.")
        if MARKDOWN.search(valor):
            self.aviso(onde, "tem markdown (**, __, # ou link). Ele aparece como está; escreva texto simples.")
        if EMOJI.search(valor):
            self.aviso(onde, "tem emoji. O relatório não usa emoji.")


def conferir(d):
    c = Conferencia()
    if not isinstance(d, dict):
        c.erro("dados", "o arquivo tem que ser um objeto { ... } com os campos do relatório.")
        return c
    conhecidos = set(CAMPOS_CAPA) | {"areas", "semDados"}
    for k in d:
        if k not in conhecidos:
            c.aviso(k, f"campo desconhecido, o modelo ignora. Campos da capa: {', '.join(CAMPOS_CAPA)}, areas, semDados.")
    for k in CAMPOS_CAPA:
        c.texto(k, d.get(k), LIMITES_CAPA.get(k))
    for k in ("tipo", "titulo", "sobre", "resumo"):
        if not str(d.get(k) or "").strip():
            c.aviso(k, "está vazio.")
    em = str(d.get("emitidoEm") or "")
    if em and not re.fullmatch(r"\d{2}/\d{2}/\d{4}", em):
        c.aviso("emitidoEm", f"\"{em}\" não está no formato dd/mm/aaaa.")

    areas = d.get("areas")
    if not isinstance(areas, list) or not areas:
        c.erro("areas", "precisa ser uma lista com pelo menos uma área.")
        areas = []
    abas = []
    for n, a in enumerate(areas, 1):
        onde = f"areas[{n}]"
        if not isinstance(a, dict):
            c.erro(onde, "cada área tem que ser um objeto { ... }.")
            continue
        titulo = str(a.get("titulo") or "").strip()
        onde = f"área {n} \"{titulo or a.get('aba') or '?'}\""
        if not titulo:
            c.erro(onde, "falta o \"titulo\" da área.")
        aba = str(a.get("aba") or "").strip()
        if not aba:
            c.aviso(onde, "falta \"aba\" (o nome curto do menu do topo).")
        c.texto(onde + " aba", a.get("aba"), 18)
        c.texto(onde + " titulo", a.get("titulo"))
        c.texto(onde + " descricao", a.get("descricao"))
        if aba:
            if norm(aba) in abas:
                c.aviso(onde, f"a aba \"{aba}\" aparece mais de uma vez no menu.")
            abas.append(norm(aba))
        for k in a:
            if k not in {"aba", "titulo", "descricao", "tipo", "itens", "texto"}:
                c.aviso(onde, f"campo \"{k}\" desconhecido na área, o modelo ignora.")

        tipo = tipo_area(a.get("tipo"))
        if tipo is None:
            c.aviso(onde, f"tipo \"{a.get('tipo')}\" não existe e vai aparecer como \"lista\". Tipos: {', '.join(TIPOS)}.")
            tipo = "lista"
        if tipo == "texto":
            txt = a.get("texto")
            if not str(txt or "").strip():
                c.aviso(onde, "área \"texto\" sem o campo \"texto\": ela não vai aparecer.")
            c.texto(onde + " texto", txt)
            continue
        itens = a.get("itens")
        if not isinstance(itens, list) or not itens:
            c.aviso(onde, "área sem itens: ela não vai aparecer.")
            continue
        altos = 0
        for i, it in enumerate(itens, 1):
            oi = f"{onde} item {i}"
            if isinstance(it, str):
                c.aviso(oi, "é só um texto; use { \"titulo\": ..., \"descricao\": ... }.")
                continue
            if not isinstance(it, dict):
                c.erro(oi, "cada item tem que ser um objeto { ... }.")
                continue
            for k in it:
                if k not in CAMPOS_ITEM[tipo]:
                    c.aviso(oi, f"campo \"{k}\" não é usado em área \"{tipo}\". Campos: {', '.join(sorted(CAMPOS_ITEM[tipo]))}.")
            if tipo in ("positivo", "negativo", "observacao", "lista", "linha-do-tempo"):
                if not str(it.get("titulo") or it.get("descricao") or "").strip():
                    c.erro(oi, "precisa de \"titulo\" ou \"descricao\".")
                c.texto(oi + " titulo", it.get("titulo"), 60)
                c.texto(oi + " descricao", it.get("descricao"), 160)
                c.texto(oi + " detalhe", it.get("detalhe"), 700)
                c.texto(oi + " etiqueta", it.get("etiqueta"), 24)
                if tipo == "linha-do-tempo":
                    c.texto(oi + " quando", it.get("quando"), 20)
                    if not str(it.get("quando") or "").strip():
                        c.aviso(oi, "sem \"quando\" (a data do acontecimento).")
                else:
                    nv = it.get("nivel")
                    if str(nv or "").strip() and nivel(nv) == 0:
                        c.aviso(oi, f"nivel \"{nv}\" não existe. Use \"alto\", \"médio\", \"baixo\" ou \"\".")
                    if nivel(nv) == 3:
                        altos += 1
            elif tipo == "numeros":
                for k in ("nome", "valor"):
                    if not str(it.get(k) or "").strip():
                        c.erro(oi, f"falta \"{k}\".")
                for k in ("nome", "valor", "unidade", "variacao", "comparacao"):
                    c.texto(oi + " " + k, it.get(k), 60 if k != "valor" else 20)
                c.texto(oi + " detalhe", it.get("detalhe"), 80)
                var = str(it.get("variacao") or "").strip()
                if var and var[0] not in "+-−±":
                    c.aviso(oi, f"variacao \"{var}\" sem sinal. Escreva \"+18%\" ou \"-0,2\".")
                sit = norm(it.get("situacao"))
                if sit not in ("bom", "ruim", "neutro", ""):
                    c.aviso(oi, f"situacao \"{it.get('situacao')}\" não existe. Use \"bom\", \"ruim\" ou \"neutro\".")
            elif tipo == "plano":
                if not str(it.get("acao") or "").strip():
                    c.erro(oi, "falta \"acao\".")
                for k in ("acao", "responsavel", "prazo"):
                    c.texto(oi + " " + k, it.get(k), 120 if k == "acao" else 60)
                c.texto(oi + " detalhe", it.get("detalhe"), 700)
                pr = it.get("prioridade")
                if str(pr or "").strip() and nivel(pr) == 0:
                    c.aviso(oi, f"prioridade \"{pr}\" não existe. Use \"alta\", \"média\", \"baixa\" ou \"\".")
            elif tipo == "perguntas":
                for k in ("pergunta", "resposta"):
                    if not str(it.get(k) or "").strip():
                        c.erro(oi, f"falta \"{k}\".")
                c.texto(oi + " pergunta", it.get("pergunta"), 200)
                c.texto(oi + " resposta", it.get("resposta"), 400)
        if altos > 2:
            c.aviso(onde, f"{altos} itens com nivel \"alto\". Deixe no máximo 2, só os que mais pesam.")
        if tipo == "numeros" and len(itens) > 8:
            c.aviso(onde, f"{len(itens)} números. O modelo mostra bem até 8.")
        if tipo == "plano" and len(itens) > 5:
            c.aviso(onde, f"{len(itens)} ações. Se o plano foi você que criou, deixe no máximo 5. Se veio da pessoa, pode manter.")

    sd = d.get("semDados", [])
    if not isinstance(sd, list):
        c.erro("semDados", "tem que ser uma lista de frases (ou []).")
    else:
        for i, t in enumerate(sd, 1):
            c.texto(f"semDados {i}", t, 220)
        if len(sd) > 4:
            c.aviso("semDados", f"{len(sd)} frases. Deixe no máximo 4, com as faltas que mais pesam.")
    return c


def achar_bloco(html, origem):
    m = html.find(MARCA_INICIO)
    a = html.find(INICIO_BLOCO, m if m >= 0 else 0)
    b = html.find(MARCA_FIM)
    if m < 0 or a < 0 or b < 0 or not (m < a < b):
        sair(f"ERRO: não achei o bloco de dados em {origem}. O arquivo precisa ter "
             f"\"{MARCA_INICIO}\", \"{INICIO_BLOCO}\" e \"DADOS DO RELATÓRIO — FIM\".")
    return a + len(INICIO_BLOCO), b


def json_para_script(d):
    s = json.dumps(d, ensure_ascii=False, indent=2)
    # dentro de <script>, "</" fecharia a tag antes da hora
    return s.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def extrair(caminho):
    html = Path(caminho).read_text(encoding="utf-8")
    a, b = achar_bloco(html, caminho)
    bloco = html[a:b].strip().rstrip(";").strip()
    try:
        d = json.loads(bloco)
    except json.JSONDecodeError:
        d = ler_js_com_node(bloco)
        if d is None:
            sair("ERRO: o bloco de dados desse relatório não é JSON e não há Node aqui para ler o JavaScript. "
                 "Copie à mão o que está entre \"const RELATORIO = \" e o \";\" antes de DADOS DO RELATÓRIO — FIM.")
    print(json.dumps(d, ensure_ascii=False, indent=2))


def main():
    p = argparse.ArgumentParser(description="Monta o relatório ph.d sports a partir de um JSON de dados.")
    p.add_argument("dados", help="dados.json (ou o relatório .html com --extrair)")
    p.add_argument("--saida", help="pasta ou arquivo .html de saída (padrão: pasta atual)")
    p.add_argument("--modelo", default=str(MODELO_PADRAO), help="modelo HTML (padrão: o da skill)")
    p.add_argument("--checar", action="store_true", help="só confere os dados, não salva nada")
    p.add_argument("--extrair", action="store_true", help="mostra o JSON de dados de um relatório já gerado")
    args = p.parse_args()

    if args.extrair:
        extrair(args.dados)
        return

    d = ler_dados(args.dados)
    if isinstance(d, dict) and not str(d.get("emitidoEm") or "").strip():
        d["emitidoEm"] = datetime.date.today().strftime("%d/%m/%Y")
    c = conferir(d)
    for e in c.erros:
        print("ERRO  " + e, file=sys.stderr)
    for a in c.avisos:
        print("AVISO " + a)
    if c.erros:
        sair(f"\n{len(c.erros)} erro(s). Nada foi salvo: corrija o JSON e rode de novo.")

    areas = [f"{a.get('titulo')} ({tipo_area(a.get('tipo')) or 'lista'})" for a in d["areas"] if isinstance(a, dict)]
    if args.checar:
        print(f"\nOK: dados conferidos, {len(areas)} áreas: " + " | ".join(areas))
        return

    modelo = Path(args.modelo)
    if not modelo.exists():
        sair(f"ERRO: modelo não encontrado em {modelo}.")
    html = modelo.read_text(encoding="utf-8")
    a, b = achar_bloco(html, modelo)
    novo = html[:a] + json_para_script(d) + ";\n" + html[b:]

    nome = "relatorio-" + "-".join(x for x in (slug(d.get("sobre")), slug(d.get("titulo"))) if x) + ".html"
    if nome == "relatorio-.html":
        nome = "relatorio-phd.html"
    saida = Path(args.saida) if args.saida else Path.cwd()
    if saida.suffix.lower() != ".html":
        saida.mkdir(parents=True, exist_ok=True)
        saida = saida / nome
    else:
        saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(novo, encoding="utf-8")

    # confere o que foi salvo: fora do bloco, nada mudou; o bloco abre de novo
    salvo = saida.read_text(encoding="utf-8")
    a2, b2 = achar_bloco(salvo, saida)
    assert salvo[:a2] == html[:a] and salvo[b2:] == html[b:], "o arquivo salvo mudou fora do bloco de dados"
    json.loads(salvo[a2:b2].strip().rstrip(";"))

    print(f"\nOK: relatório salvo em {saida}")
    print(f"{len(areas)} áreas, nesta ordem: " + " | ".join(areas))
    if d.get("semDados"):
        print(f"O que faltou no material: {len(d['semDados'])} frase(s), aparece como a última área.")
    if c.avisos:
        print(f"{len(c.avisos)} aviso(s) acima: leia e corrija o que fizer sentido.")


if __name__ == "__main__":
    main()
