"""Tratamento de imagens do ebook Aja em Silêncio.

Fornece o duotone (rampa carvão → marfim), o recorte com ponto de foco,
a variante branca dos logótipos e a validação de licenças de imagem.
"""

from pathlib import Path

from PIL import Image, ImageOps

from . import config

VERIFICADO = {"CC0", "Public domain", "CC BY"}


def _rgb(nome):
    """Converte um nome da paleta de config num tuple RGB."""
    hexa = config.PALETA[nome].lstrip("#")
    return tuple(int(hexa[i:i + 2], 16) for i in (0, 2, 4))


def normalizar_licenca(licenca):
    """Devolve a licença canónica ('CC0', 'Public domain', 'CC BY') ou None."""
    if not licenca:
        return None
    texto = " ".join(str(licenca).lower().split())
    if texto.startswith("cc0"):
        return "CC0"
    if "public domain" in texto or texto in {"pd", "dominio publico", "domínio público"}:
        return "Public domain"
    if texto.startswith("cc by"):
        if any(marca in texto for marca in ("-nc", "-nd", "-sa", "noncommercial", "non-commercial")):
            return None
        return "CC BY"
    return None


def licenca_permitida(licenca):
    """True quando a licença pode ser usada numa obra derivada."""
    return normalizar_licenca(licenca) in VERIFICADO


def duotone(origem, destino, forca=1.0):
    """Aplica duotone (carvão → marfim) à imagem de origem e grava no destino."""
    origem = Path(origem)
    destino = Path(destino)
    peso = max(0.0, min(1.0, float(forca)))
    destino.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(origem) as imagem:
        imagem.load()
        base = imagem.convert("RGB")
    cinza = ImageOps.grayscale(base)
    bicromatico = ImageOps.colorize(cinza, black=_rgb("carvao_2"), white=_rgb("marfim"))
    if peso < 1.0:
        resultado = Image.blend(base, bicromatico, peso)
    else:
        resultado = bicromatico
    if destino.suffix.lower() == ".png":
        resultado.save(destino, format="PNG")
    else:
        resultado.save(destino, format="JPEG", quality=92, optimize=True)
    return destino


def recorte(destino, proporcao, foco=(0.5, 0.5)):
    """Recorta a imagem no destino para a proporção pedida, centrado no foco.

    A alteração é feita no próprio ficheiro de destino; devolve o mesmo caminho.
    """
    caminho = Path(destino)
    proporcao = float(proporcao)
    if proporcao <= 0:
        raise ValueError("proporcao tem de ser maior que zero")
    with Image.open(caminho) as imagem:
        imagem.load()
        base = imagem.convert("RGB")
    largura, altura = base.size
    if largura / altura > proporcao:
        nova_largura = max(1, round(altura * proporcao))
        nova_altura = altura
    else:
        nova_altura = max(1, round(largura / proporcao))
        nova_largura = largura
    fx = min(1.0, max(0.0, float(foco[0])))
    fy = min(1.0, max(0.0, float(foco[1])))
    x = round(fx * largura - nova_largura / 2)
    y = round(fy * altura - nova_altura / 2)
    x = max(0, min(largura - nova_largura, x))
    y = max(0, min(altura - nova_altura, y))
    recortada = base.crop((x, y, x + nova_largura, y + nova_altura))
    if caminho.suffix.lower() == ".png":
        recortada.save(caminho, format="PNG")
    else:
        recortada.save(caminho, format="JPEG", quality=92, optimize=True)
    return caminho


def logo_branco(origem, destino):
    """Gera a variante branca e transparente de um logótipo para fundos escuros."""
    origem = Path(origem)
    destino = Path(destino)
    destino.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(origem) as imagem:
        imagem.load()
        base = imagem.convert("RGBA")
    mascara = base.convert("L").point(lambda valor: 0 if valor > 220 else 255)
    branco = Image.new("RGBA", base.size, (255, 255, 255, 255))
    branco.putalpha(mascara)
    branco.save(destino, format="PNG")
    return destino
