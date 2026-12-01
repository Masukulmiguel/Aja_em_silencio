"""Configuração partilhada do ebook Aja em Silêncio."""
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]

CONTENT_DIR = RAIZ / "conteudo"
RECURSOS = RAIZ / "recursos"
FONTES_DIR = RECURSOS / "fontes"
IMAGENS_DIR = RECURSOS / "imagens"
ORIGINAIS_DIR = IMAGENS_DIR / "originais"
TRATADAS_DIR = IMAGENS_DIR / "tratadas"
MARCAS_DIR = RECURSOS / "marcas"
ENTREGA = RAIZ / "entrega"
SAIDA = RAIZ / "build" / "saida"
TESTES = RAIZ / "testes"

PALETA = {
    "carvao": "#14161A",
    "carvao_2": "#0D0F12",
    "marfim": "#F7F4EE",
    "tinta": "#1A1A1A",
    "ambar": "#B98B3C",
    "ardosia": "#5A5F66",
}

TRIM_MM = (170.0, 240.0)
SANGRIA_MM = 3.0
PAGINA_MM = (176.0, 246.0)
MARGENS_MM = {"interior": 20.0, "exterior": 15.0, "topo": 18.0, "base": 20.0}
COLUNA_MM = 135.0
CORPO_PT = 10.5
ENTRELINHA_PT = 14.0

TITULO = "Aja em Silêncio"
TITULO_CAIXA = "AJA EM SILÊNCIO"
SUBTITULO = "O guia para alcançar os teus objetivos 10 vezes mais rápido que a maioria"
AUTOR = "Adão Xavier H. António"
EDITOR = "Masukulu Miguel"
PRODUCAO = "codinglife-dev"
APOIO = "Visão Futuro"

FONTES = {
    "playfair-400": "PlayfairDisplay-Regular.ttf",
    "playfair-700": "PlayfairDisplay-Bold.ttf",
    "playfair-900": "PlayfairDisplay-Black.ttf",
    "serif-400": "SourceSerif4-Regular.ttf",
    "serif-600": "SourceSerif4-SemiBold.ttf",
    "serif-400i": "SourceSerif4-Italic.ttf",
    "inter-400": "Inter-Regular.ttf",
    "inter-600": "Inter-SemiBold.ttf",
}

LOGO_CODINGLIFE = RAIZ / "logo-horizontal_codinglifedev.jpeg"
LOGO_VISAO = RAIZ / "logo-visaofuturo.png"

# Licenças permitidas para imagens usadas no livro (ver spec §5.2).
LICENCAS_PERMITIDAS = {"cc0", "pdm", "public domain", "cc by", "cc-by", "by", "pd", "attribution"}

TEMAS = [
    "capa", "cala_boca", "disciplina", "permissao", "sonhos", "foco", "medo", "rotina",
    "resposta", "resultado", "10x", "ruido", "solidao", "dizer_nao", "discussao",
    "construir_segredo", "dinheiro", "agricultor", "silencio_acaba", "imparavel",
    "conclusao", "textura",
]


def mm(valor: float) -> float:
    """Converte milímetros em pontos PDF."""
    return valor * 72.0 / 25.4


def px_a_mm(px: int) -> float:
    return px * 25.4 / 300.0


def cor(nome: str) -> tuple[float, float, float]:
    h = PALETA[nome].lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgb(nome: str) -> tuple[int, int, int]:
    h = PALETA[nome].lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
