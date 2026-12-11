"""Capa do ebook Aja em Silêncio.

Constrói frente, verso, lomo, capa completa (com marcas de corte) e
thumbnail, a partir da fotografia duotone seleccionada para o tema 'capa'.
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from . import config, imagens

GERAR_CAPA = True

DPI = 300
FRENTE_PX = (2079, 2906)          # 176 × 246 mm com sangria
THUMB_PX = (2560, 3600)
LARGURA_LMM_POL = 0.002252        # KDP: por página (papel branco)
MARGEM = 170

RESUMO_VERSO = (
    "Todos os dias gastas tempo com ruído, com opiniões dos outros, com o teu "
    "próprio medo. Este livro é um convite à disciplina silenciosa: dezanove "
    "capítulos curtos, um caso real por capítulo e um exercício prático que "
    "podes aplicar ainda hoje. Aja em Silêncio mostra-te como trabalhar sem "
    "anunciar, como dizer não sem culpa e como construir os teus objetivos "
    "enquanto os outros ainda estão a falar."
)

BENEFICIOS = [
    "Foco diário sem ruído nem distrações.",
    "Dizer não sem culpa nem justificações.",
    "Rotinas que constroem em silêncio.",
    "Disciplina que aguenta os sete dias do desafio.",
    "Resultados que se veem — e se medem.",
]


def largura_lomo(n_paginas: int) -> float:
    """Largura do lomo em pixels @300 dpi pela fórmula KDP."""
    return n_paginas * LARGURA_LMM_POL * DPI


def _fonte(chave: str, tamanho: int) -> ImageFont.FreeTypeFont:
    caminho = config.FONTES_DIR / config.FONTES[chave]
    return ImageFont.truetype(str(caminho), tamanho)


def _largura_texto(texto: str, fonte, tracking: float = 0.0) -> float:
    if not texto:
        return 0.0
    caixa = fonte.getbbox(texto)
    return (caixa[2] - caixa[0]) + tracking * max(0, len(texto) - 1)


def _desenhar_tracking(draw, xy, texto, fonte, tracking, fill):
    x, y = xy
    for caractere in texto:
        draw.text((x, y), caractere, font=fonte, fill=fill)
        x += draw.textlength(caractere, font=fonte) + tracking


def _quebrar(texto: str, fonte, max_largura: float) -> list[str]:
    palavras = texto.split()
    linhas: list[str] = []
    atual = ""
    for palavra in palavras:
        candidata = f"{atual} {palavra}".strip()
        if atual and _largura_texto(candidata, fonte) > max_largura:
            linhas.append(atual)
            atual = palavra
        else:
            atual = candidata
    if atual:
        linhas.append(atual)
    return linhas


def _foto_capa() -> Path:
    """Devolve a fotografia duotone do tema 'capa' (selecao → tratadas → originais)."""
    selecao = config.IMAGENS_DIR / "selecao.json"
    candidatos: list[Path] = []
    if selecao.is_file():
        dados = json.loads(selecao.read_text(encoding="utf-8"))
        for entrada in dados.get("capa", []):
            idx = entrada.get("idx", 0)
            arquivo = entrada.get("arquivo") or f"{int(idx):02d}.jpg"
            candidatos.append(config.TRATADAS_DIR / "capa" / arquivo)
            candidatos.append(config.ORIGINAIS_DIR / "capa" / arquivo)
    for pasta in (config.TRATADAS_DIR / "capa", config.ORIGINAIS_DIR / "capa"):
        if pasta.is_dir():
            candidatos.extend(sorted(pasta.glob("*.jpg")))
    for caminho in candidatos:
        if caminho.is_file():
            return caminho
    raise FileNotFoundError(
        "sem fotografia do tema 'capa' — corre build/scripts/02_imagens.py "
        "e escreve recursos/imagens/selecao.json"
    )


def _preencher(imagem: Image.Image, tamanho: tuple[int, int]) -> Image.Image:
    """Amplia/recorta a imagem para cobrir 'tamanho' (cover), centrado."""
    largura, altura = tamanho
    escala = max(largura / imagem.width, altura / imagem.height)
    nova = imagem.resize(
        (round(imagem.width * escala), round(imagem.height * escala)),
        Image.LANCZOS,
    )
    esquerda = (nova.width - largura) // 2
    topo = (nova.height - altura) // 2
    return nova.crop((esquerda, topo, esquerda + largura, topo + altura))


def _gradiente(imagem: Image.Image, topo: float = 0.92, base: float = 0.45) -> Image.Image:
    """Sobreposição linear carvão: opacidade 'topo' no topo → 'base' em baixo."""
    largura, altura = imagem.size
    rampa = Image.new("L", (1, altura))
    for y in range(altura):
        fracao = y / max(1, altura - 1)
        opacidade = topo + (base - topo) * fracao
        rampa.putpixel((0, y), round(opacidade * 255))
    rampa = rampa.resize((largura, altura))
    camada = Image.new("RGBA", (largura, altura), config.rgb("carvao") + (255,))
    camada.putalpha(rampa)
    fundo = imagem.convert("RGBA")
    return Image.alpha_composite(fundo, camada).convert("RGB")


def _frente() -> Image.Image:
    foto = Image.open(_foto_capa()).convert("RGB")
    base = _preencher(foto, FRENTE_PX)
    imagem = _gradiente(base)
    draw = ImageDraw.Draw(imagem, "RGBA")

    largura_util = FRENTE_PX[0] - 2 * MARGEM
    titulo = config.TITULO_CAIXA
    tamanho = 170
    fonte_titulo = _fonte("playfair-900", tamanho)
    tracking = 0.02 * tamanho
    while tamanho > 90 and _largura_texto(titulo, fonte_titulo, tracking) > largura_util:
        tamanho -= 4
        fonte_titulo = _fonte("playfair-900", tamanho)
        tracking = 0.02 * tamanho
    largura_titulo = _largura_texto(titulo, fonte_titulo, tracking)
    x_titulo = (FRENTE_PX[0] - largura_titulo) / 2
    y_titulo = 940

    filete_altura = max(4, round(0.5 * DPI / 25.4))
    draw.rectangle(
        [x_titulo, y_titulo - 40 - filete_altura, x_titulo + largura_titulo, y_titulo - 40],
        fill=config.rgb("ambar") + (255,),
    )
    _desenhar_tracking(
        draw, (x_titulo, y_titulo), titulo, fonte_titulo, tracking,
        config.rgb("marfim") + (255,),
    )

    fonte_sub = _fonte("serif-400i", 54)
    linhas_sub = _quebrar(config.SUBTITULO, fonte_sub, largura_util - 120)
    y_sub = y_titulo + tamanho + 90
    for linha in linhas_sub:
        largura = _largura_texto(linha, fonte_sub)
        _desenhar_tracking(
            draw, ((FRENTE_PX[0] - largura) / 2, y_sub), linha, fonte_sub, 0,
            config.rgb("marfim") + (204,),
        )
        y_sub += 76

    fonte_autor = _fonte("inter-600", 52)
    tracking_autor = 0.18 * 52
    autor = config.AUTOR.upper()
    largura_autor = _largura_texto(autor, fonte_autor, tracking_autor)
    _desenhar_tracking(
        draw, ((FRENTE_PX[0] - largura_autor) / 2, FRENTE_PX[1] - 330),
        autor, fonte_autor, tracking_autor, config.rgb("marfim") + (255,),
    )
    return imagem


def _logos_brancos() -> list[Path]:
    config.MARCAS_DIR.mkdir(parents=True, exist_ok=True)
    pares = [
        (config.LOGO_CODINGLIFE, config.MARCAS_DIR / "logo_codinglife_branco.png"),
        (config.LOGO_VISAO, config.MARCAS_DIR / "logo_visao_branco.png"),
    ]
    prontos: list[Path] = []
    for origem, destino in pares:
        if not origem.is_file():
            continue
        if not destino.is_file():
            imagens.logo_branco(origem, destino)
        prontos.append(destino)
    return prontos


def _verso() -> Image.Image:
    imagem = Image.new("RGBA", FRENTE_PX, config.rgb("carvao") + (255,))
    draw = ImageDraw.Draw(imagem)

    fonte_rotulo = _fonte("inter-600", 34)
    rotulo = "UM LIVRO SOBRE TRABALHAR EM SILÊNCIO"
    tracking_rotulo = 0.18 * 34
    largura_rotulo = _largura_texto(rotulo, fonte_rotulo, tracking_rotulo)
    _desenhar_tracking(
        draw, (MARGEM, 210), rotulo, fonte_rotulo, tracking_rotulo,
        config.rgb("ambar") + (255,),
    )
    draw.rectangle(
        [MARGEM, 280, MARGEM + round(largura_rotulo), 286],
        fill=config.rgb("ambar") + (255,),
    )

    fonte_resumo = _fonte("serif-400", 46)
    y = 380
    for linha in _quebrar(RESUMO_VERSO, fonte_resumo, FRENTE_PX[0] - 2 * MARGEM):
        draw.text((MARGEM, y), linha, font=fonte_resumo, fill=config.rgb("marfim") + (235,))
        y += 68

    fonte_benef = _fonte("inter-400", 42)
    y += 70
    for item in BENEFICIOS:
        draw.ellipse([MARGEM, y + 16, MARGEM + 14, y + 30], fill=config.rgb("ambar") + (255,))
        draw.text((MARGEM + 44, y), item, font=fonte_benef, fill=config.rgb("marfim") + (220,))
        y += 74

    fonte_autor = _fonte("inter-600", 46)
    tracking_autor = 0.18 * 46
    autor = config.AUTOR.upper()
    largura_autor = _largura_texto(autor, fonte_autor, tracking_autor)
    y_rodape = FRENTE_PX[1] - 470
    _desenhar_tracking(
        draw, (MARGEM, y_rodape), autor, fonte_autor, tracking_autor,
        config.rgb("marfim") + (255,),
    )

    fonte_pe = _fonte("inter-400", 30)
    pe = (
        f"Editor: {config.EDITOR}  ·  Produção editorial: {config.PRODUCAO}"
        f"  ·  Apoio: {config.APOIO}"
    )
    for linha in _quebrar(pe, fonte_pe, FRENTE_PX[0] - 2 * MARGEM):
        y_rodape += 56
        draw.text((MARGEM, y_rodape), linha, font=fonte_pe, fill=config.rgb("ardosia") + (255,))

    logos = _logos_brancos()
    if logos:
        y_logo = FRENTE_PX[1] - 240
        x = MARGEM
        for caminho in logos:
            logo = Image.open(caminho).convert("RGBA")
            escala = min(460 / logo.width, 150 / logo.height)
            logo = logo.resize(
                (round(logo.width * escala), round(logo.height * escala)), Image.LANCZOS
            )
            imagem.paste(logo, (x, y_logo), logo)
            x += logo.width + 90
    return imagem.convert("RGB")


def _lomo(n_paginas: int) -> Image.Image:
    largura = max(40, round(largura_lomo(n_paginas)))
    imagem = Image.new("RGBA", (largura, FRENTE_PX[1]), config.rgb("carvao") + (255,))

    tam_titulo = max(26, min(52, round(largura * 0.34)))
    tam_autor = max(18, min(34, round(largura * 0.23)))
    fonte_titulo = _fonte("playfair-700", tam_titulo)
    fonte_autor = _fonte("inter-600", tam_autor)

    def rotacionar(texto, fonte, tracking, fill):
        caixa = fonte.getbbox(texto)
        w = (caixa[2] - caixa[0]) + tracking * max(0, len(texto) - 1) + 40
        h = caixa[3] - caixa[1] + 40
        temp = Image.new("RGBA", (round(w), round(h)), (0, 0, 0, 0))
        tdraw = ImageDraw.Draw(temp)
        _desenhar_tracking(tdraw, (20, 20 - caixa[1]), texto, fonte, tracking, fill)
        return temp.rotate(90, expand=True)

    titulo = rotacionar(
        config.TITULO_CAIXA, fonte_titulo, 0.02 * tam_titulo,
        config.rgb("marfim") + (255,),
    )
    autor = rotacionar(
        config.AUTOR.upper(), fonte_autor, 0.18 * tam_autor,
        config.rgb("marfim") + (210,),
    )
    espaco = max(8, round(largura * 0.08))
    total = titulo.width + espaco + autor.width
    x = max(0, (largura - total) // 2)
    y_centro = (FRENTE_PX[1] - titulo.height) // 2
    imagem.paste(titulo, (x, y_centro), titulo)
    imagem.paste(autor, (x + titulo.width + espaco, y_centro + (titulo.height - autor.height) // 2), autor)
    return imagem.convert("RGB")


def _marcas_corte(desenho: ImageDraw.ImageDraw, origem_x: int, largura_face: int) -> None:
    """Ticks de corte aos cantos da face (sangria de 3 mm a 300 dpi)."""
    sangria = round(3 * DPI / 25.4)
    comprimento = 24
    esquerda = origem_x + sangria
    direita = origem_x + largura_face - sangria
    topo, base = sangria, FRENTE_PX[1] - sangria
    cor = (210, 210, 210, 255)
    for x in (esquerda, direita):
        desenho.line([x, 0, x, sangria - 4], fill=cor, width=2)
        desenho.line([x, FRENTE_PX[1] - sangria + 4, x, FRENTE_PX[1]], fill=cor, width=2)
    for y in (topo, base):
        desenho.line([origem_x, y, origem_x + comprimento, y], fill=cor, width=2)
        desenho.line(
            [origem_x + largura_face - comprimento, y, origem_x + largura_face, y],
            fill=cor, width=2,
        )


def _completa(verso: Image.Image, lomo: Image.Image, frente: Image.Image) -> Image.Image:
    largura = verso.width + lomo.width + frente.width
    altura = FRENTE_PX[1]
    imagem = Image.new("RGB", (largura, altura), config.rgb("carvao_2"))
    imagem.paste(verso, (0, 0))
    imagem.paste(lomo, (verso.width, 0))
    imagem.paste(frente, (verso.width + lomo.width, 0))
    draw = ImageDraw.Draw(imagem, "RGBA")
    _marcas_corte(draw, 0, verso.width)
    _marcas_corte(draw, verso.width + lomo.width, frente.width)
    draw.line(
        [verso.width, 0, verso.width, altura], fill=(90, 90, 90, 255), width=2
    )
    draw.line(
        [verso.width + lomo.width, 0, verso.width + lomo.width, altura],
        fill=(90, 90, 90, 255), width=2,
    )
    return imagem


def gerar(n_paginas: int, saida: Path) -> dict[str, Path]:
    """Gera frente, verso, lomo, capa completa e thumbnail em 'saida'."""
    saida = Path(saida)
    saida.mkdir(parents=True, exist_ok=True)

    frente = _frente()
    verso = _verso()
    lomo = _lomo(n_paginas)
    completa = _completa(verso, lomo, frente)

    razao = THUMB_PX[0] / THUMB_PX[1]
    larg, alt = FRENTE_PX
    if larg / alt > razao:
        nova_larg = round(alt * razao)
        esq = (larg - nova_larg) // 2
        thumb_base = frente.crop((esq, 0, esq + nova_larg, alt))
    else:
        nova_alt = round(larg / razao)
        topo = (alt - nova_alt) // 2
        thumb_base = frente.crop((0, topo, larg, topo + nova_alt))
    thumbnail = thumb_base.resize(THUMB_PX, Image.LANCZOS)

    rotas = {
        "frente": saida / "capa_frente.jpg",
        "verso": saida / "capa_verso.jpg",
        "lomo": saida / "capa_lomo.jpg",
        "completa": saida / "capa_completa.jpg",
        "thumbnail": saida / "capa_thumbnail.jpg",
    }
    frente.save(rotas["frente"], format="JPEG", quality=93, optimize=True)
    frente.save(saida / "capa_frente.png", format="PNG")
    verso.save(rotas["verso"], format="JPEG", quality=93, optimize=True)
    lomo.save(rotas["lomo"], format="JPEG", quality=93, optimize=True)
    completa.save(rotas["completa"], format="JPEG", quality=93, optimize=True)
    thumbnail.save(rotas["thumbnail"], format="JPEG", quality=93, optimize=True)
    return rotas
