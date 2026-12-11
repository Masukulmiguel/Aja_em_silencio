"""Testes da capa do ebook Aja em Silêncio."""
import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "build"))

from lib import capa  # noqa: E402

FRENTE = (2079, 2906)
DPI = 300


def test_largura_lomo_formula_kdp():
    assert capa.largura_lomo(100) == 100 * 0.002252 * DPI
    assert capa.largura_lomo(240) == 240 * 0.002252 * DPI
    assert capa.largura_lomo(0) == 0


def test_gerar_capa(tmp_path):
    rutas = capa.gerar(n_paginas=180, saida=tmp_path)

    for chave in ("frente", "verso", "completa", "thumbnail"):
        assert chave in rutas, f"chave em falta: {chave}"
        assert Path(rutas[chave]).is_file(), f"ficheiro em falta: {chave}"

    with Image.open(rutas["frente"]) as img:
        assert img.size == FRENTE, img.size

    with Image.open(rutas["verso"]) as img:
        assert img.size == FRENTE, img.size

    lomo_px = round(180 * 0.002252 * DPI)
    esperado_w = FRENTE[0] * 2 + lomo_px
    with Image.open(rutas["completa"]) as img:
        assert img.size[1] == FRENTE[1], img.size
        assert abs(img.size[0] - esperado_w) <= 2, (img.size, esperado_w)

    with Image.open(rutas["thumbnail"]) as img:
        assert img.size == (2560, 3600), img.size


def test_frente_tem_titulo_legivel(tmp_path):
    rutas = capa.gerar(n_paginas=180, saida=tmp_path)
    with Image.open(rutas["frente"]) as img:
        assert img.mode in ("RGB", "L")
        cores = img.convert("RGB").getcolors(maxcolors=1000000)
        assert cores is not None and len(cores) > 50
