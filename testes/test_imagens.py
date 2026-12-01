"""Testes do pipeline de imagens do ebook Aja em Silêncio."""

import json
import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "build"))

from lib import config  # noqa: E402

if (RAIZ / "build" / "lib" / "imagens.py").exists():
    from lib import imagens
else:
    imagens = None

POOL = config.IMAGENS_DIR / "pool.json"
SELECAO = config.IMAGENS_DIR / "selecao.json"
CREDITOS = config.IMAGENS_DIR / "creditos.json"


def _modulo():
    assert imagens is not None, "build/lib/imagens.py ainda não existe"
    return imagens


def _rgb(nome):
    hexa = config.PALETA[nome].lstrip("#")
    return tuple(int(hexa[i:i + 2], 16) for i in (0, 2, 4))


def _ler_json(caminho):
    return json.loads(caminho.read_text(encoding="utf-8"))


def _selecao():
    return _ler_json(SELECAO)


def test_pool_tem_temas_conhecidos():
    pool = _ler_json(POOL)
    selecao = _selecao()
    assert len(pool) == 22
    assert set(pool) == set(selecao)


def test_selecao_cobre_todos_os_temas():
    selecao = _selecao()
    assert len(selecao) == 22
    for tema, entradas in selecao.items():
        assert entradas, f"tema sem imagem seleccionada: {tema}"


def test_licencas_permitidas():
    modulo = _modulo()
    for tema, entradas in _selecao().items():
        for entrada in entradas:
            assert modulo.licenca_permitida(entrada["licenca"]), (
                f"licença não permitida em {tema}: {entrada['licenca']}"
            )


def test_largura_minima():
    for tema, entradas in _selecao().items():
        for entrada in entradas:
            assert entrada["w"] >= 1400, (
                f"largura insuficiente em {tema}: {entrada['w']}"
            )


def test_atribuicao_presente():
    for tema, entradas in _selecao().items():
        for entrada in entradas:
            assert entrada.get("atribuicao"), f"atribuição ausente em {tema}"


def test_ficheiros_originais_existem():
    for tema, entradas in _selecao().items():
        for entrada in entradas:
            caminho = config.ORIGINAIS_DIR / tema / entrada["arquivo"]
            assert caminho.is_file(), f"original em falta: {caminho}"


def test_creditos_cobrem_a_selecao():
    selecao = _selecao()
    creditos = _ler_json(CREDITOS)
    assert isinstance(creditos, list)
    total = sum(len(entradas) for entradas in selecao.values())
    assert len(creditos) == total
    assert {credito["tema"] for credito in creditos} == set(selecao)


def test_normalizar_licenca():
    modulo = _modulo()
    assert modulo.normalizar_licenca("cc0 1.0") == "CC0"
    assert modulo.normalizar_licenca("CC0") == "CC0"
    assert modulo.normalizar_licenca("Public domain") == "Public domain"
    assert modulo.normalizar_licenca("cc by 4.0") == "CC BY"
    assert modulo.normalizar_licenca("editorial only") is None


def test_duotone_extremos(tmp_path):
    modulo = _modulo()
    origem = tmp_path / "origem.png"
    destino = tmp_path / "destino.png"
    Image.new("RGB", (8, 8), (0, 0, 0)).save(origem)
    resultado = modulo.duotone(origem, destino, 1.0)
    assert resultado == destino
    with Image.open(destino) as imagem:
        imagem.load()
        cor = imagem.getpixel((4, 4))
        assert imagem.size == (8, 8)
    esperado = _rgb("carvao_2")
    assert all(abs(cor[i] - esperado[i]) <= 3 for i in range(3)), cor


def test_duotone_branco(tmp_path):
    modulo = _modulo()
    origem = tmp_path / "origem.png"
    destino = tmp_path / "destino.png"
    Image.new("RGB", (8, 8), (255, 255, 255)).save(origem)
    modulo.duotone(origem, destino, 1.0)
    with Image.open(destino) as imagem:
        imagem.load()
        cor = imagem.getpixel((4, 4))
    esperado = _rgb("marfim")
    assert all(abs(cor[i] - esperado[i]) <= 3 for i in range(3)), cor


def test_duotone_forca_zero(tmp_path):
    modulo = _modulo()
    origem = tmp_path / "origem.png"
    destino = tmp_path / "destino.png"
    Image.new("RGB", (8, 8), (10, 200, 30)).save(origem)
    modulo.duotone(origem, destino, 0.0)
    with Image.open(destino) as imagem:
        imagem.load()
        cor = imagem.getpixel((4, 4))
    assert cor == (10, 200, 30)


def test_recorte_centrado_foco(tmp_path):
    modulo = _modulo()
    caminho = tmp_path / "recorte.png"
    imagem = Image.new("RGB", (200, 100), (255, 255, 255))
    for x in range(5, 16):
        for y in range(45, 56):
            imagem.putpixel((x, y), (255, 0, 0))
    imagem.save(caminho)
    resultado = modulo.recorte(caminho, 1.0, (0.0, 0.5))
    assert resultado == caminho
    with Image.open(caminho) as recortada:
        recortada.load()
        assert recortada.size == (100, 100)
        assert recortada.getpixel((7, 50)) == (255, 0, 0)


def test_recorte_respeita_proporcao(tmp_path):
    modulo = _modulo()
    caminho = tmp_path / "recorte.png"
    Image.new("RGB", (200, 100), (255, 255, 255)).save(caminho)
    modulo.recorte(caminho, 0.5)
    with Image.open(caminho) as recortada:
        recortada.load()
        assert recortada.size == (50, 100)
