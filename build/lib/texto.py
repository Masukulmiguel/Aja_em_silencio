"""Parser do Markdown editorial -> modelo do livro."""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

from . import config

ORDEM = (
    ["frontmatter.md", "introducao.md"]
    + [f"cap{i:02d}.md" for i in range(1, 20)]
    + ["conclusao.md", "desafio7dias.md", "caderno.md"]
)


@dataclass
class Dia:
    numero: int
    titulo: str
    texto: str = ""


@dataclass
class Bloco:
    tipo: str
    texto: str = ""
    itens: list[str] = field(default_factory=list)
    tema: str = ""
    legenda: str = ""


@dataclass
class Secao:
    titulo: str
    blocos: list[Bloco] = field(default_factory=list)


@dataclass
class Capitulo:
    tipo: str = "capitulo"
    numero: int | None = None
    titulo: str = ""
    epigrafe: str = ""
    epigrafe_autor: str = ""
    imagem: str = ""
    fecho: str = ""
    secoes: list[Secao] = field(default_factory=list)
    caso: str = ""
    exercicio: list[Dia] = field(default_factory=list)
    exercicio_titulo: str = ""
    caminho: Path | None = None


def _frontmatter(linhas: list[str]) -> tuple[dict[str, str], list[str]]:
    dados: dict[str, str] = {}
    if not linhas or linhas[0].strip() != "---":
        return dados, linhas
    fim = None
    for i in range(1, len(linhas)):
        if linhas[i].strip() == "---":
            fim = i
            break
    if fim is None:
        return dados, linhas
    for linha in linhas[1:fim]:
        if ":" in linha:
            chave, _, valor = linha.partition(":")
            dados[chave.strip()] = valor.strip().strip('"').strip("'")
    return dados, linhas[fim + 1:]


def _dia_de(linha: str) -> tuple[int, str] | None:
    m = re.match(r"^DIA\s+(\d+)\s*[—–\-:]\s*(.+)$", linha.strip(), re.IGNORECASE)
    if not m:
        return None
    return int(m.group(1)), m.group(2).strip()


def carregar(caminho: Path) -> Capitulo:
    meta, corpo = _frontmatter(caminho.read_text(encoding="utf-8").splitlines())

    cap = Capitulo(
        tipo=meta.get("tipo", "capitulo"),
        numero=int(meta["numero"]) if meta.get("numero", "").isdigit() else None,
        titulo=meta.get("titulo", ""),
        epigrafe=meta.get("epigrafe", ""),
        epigrafe_autor=meta.get("epigrafe_autor", ""),
        imagem=meta.get("imagem", ""),
        fecho=meta.get("fecho", ""),
        caminho=caminho,
    )

    sec_atual: Secao | None = None
    par: list[str] = []
    bloco: list[str] = []
    tipo_bloco: str | None = None
    dia_atual: Dia | None = None

    def secao() -> Secao:
        nonlocal sec_atual
        if sec_atual is None:
            sec_atual = Secao(titulo="")
            cap.secoes.append(sec_atual)
        return sec_atual

    def fechar_par() -> None:
        nonlocal par
        if not par:
            return
        texto = " ".join(p.strip() for p in par).strip()
        par = []
        if not texto:
            return
        if tipo_bloco == "destaque":
            bloco.append(texto)
        elif tipo_bloco == "caso":
            cap.caso = (cap.caso + " " + texto).strip()
        elif tipo_bloco == "exercicio":
            if dia_atual is not None:
                dia_atual.texto = (dia_atual.texto + " " + texto).strip()
        else:
            secao().blocos.append(Bloco(tipo="p", texto=texto))

    def fechar_bloco() -> None:
        nonlocal bloco, tipo_bloco
        if tipo_bloco == "destaque" and bloco:
            secao().blocos.append(Bloco(tipo="destaque", texto=" ".join(bloco).strip()))
        elif tipo_bloco == "exercicio" and not cap.exercicio_titulo and bloco:
            cap.exercicio_titulo = " ".join(bloco).strip()
        bloco = []
        tipo_bloco = None

    for linha in corpo:
        s = linha.strip()

        if s.startswith(":::"):
            fechar_par()
            fechar_bloco()
            nome = s[3:].strip()
            if nome in ("destaque", "caso", "exercicio"):
                tipo_bloco = nome
                if nome == "exercicio":
                    dia_atual = None
            continue

        if tipo_bloco == "exercicio":
            d = _dia_de(s)
            if d:
                dia_atual = Dia(numero=d[0], titulo=d[1])
                cap.exercicio.append(dia_atual)
            elif s:
                if dia_atual is None:
                    if not cap.exercicio:
                        cap.exercicio_titulo = s
                    else:
                        dia_atual = Dia(numero=len(cap.exercicio) + 1, titulo="")
                        cap.exercicio.append(dia_atual)
                        dia_atual.texto = s
                else:
                    dia_atual.texto = (dia_atual.texto + " " + s).strip()
            continue

        if s.startswith("[[imagem:"):
            fechar_par()
            interior = s[len("[[imagem:"):].rstrip("]").strip()
            tema, _, legenda = interior.partition("|")
            secao().blocos.append(Bloco(tipo="imagem", tema=tema.strip(), legenda=legenda.strip()))
            continue

        if s.startswith("## ") or s.startswith("### "):
            fechar_par()
            titulo = s.lstrip("#").strip()
            sec_atual = Secao(titulo=titulo)
            cap.secoes.append(sec_atual)
            continue

        if s.startswith("> "):
            fechar_par()
            secao().blocos.append(Bloco(tipo="quote", texto=s[2:].strip()))
            continue

        if re.match(r"^-\s+", s):
            fechar_par()
            secao().blocos.append(Bloco(tipo="bullet", itens=[re.sub(r"^-\s+", "", s)]))
            continue

        if re.match(r"^\d+\.\s+", s):
            fechar_par()
            secao().blocos.append(Bloco(tipo="num", itens=[re.sub(r"^\d+\.\s+", "", s)]))
            continue

        if not s:
            fechar_par()
            continue

        par.append(s)

    fechar_par()
    fechar_bloco()
    for sec in cap.secoes:
        titulo = sec.titulo.strip().lower()
        if titulo.startswith("o caso ") or titulo.startswith("caso "):
            if not cap.caso:
                cap.caso = " ".join(
                    b.texto for b in sec.blocos if b.tipo == "p"
                ).strip()
            break
    return cap


def carregar_livro(diretorio: Path | None = None) -> list[Capitulo]:
    diretorio = diretorio or config.CONTENT_DIR
    return [carregar(diretorio / nome) for nome in ORDEM if (diretorio / nome).exists()]


def texto_bruto(livro: list[Capitulo]) -> str:
    partes: list[str] = []
    for c in livro:
        partes += [c.titulo, c.epigrafe, c.epigrafe_autor, c.fecho, c.caso]
        for sec in c.secoes:
            partes.append(sec.titulo)
            for b in sec.blocos:
                partes.append(b.texto)
                partes.extend(b.itens)
                partes.append(b.legenda)
        for d in c.exercicio:
            partes += [d.titulo, d.texto]
    return "\n".join(partes)
