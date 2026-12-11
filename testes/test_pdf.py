"""Testes do PDF interior do ebook Aja em Silêncio."""
import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "build"))

from lib import config, pdf_livro, texto  # noqa: E402

pytestmark = pytest.mark.skipif(
    not (RAIZ / "build" / "lib" / "pdf_livro.py").exists(),
    reason="build/lib/pdf_livro.py ainda não existe",
)


@pytest.fixture(scope="module")
def pdf(tmp_path_factory):
    livro = texto.carregar_livro()
    saida = tmp_path_factory.mktemp("pdf") / "interior.pdf"
    return pdf_livro.compilar(livro, saida)


def test_pagina_176x246_mm(pdf):
    import fitz

    doc = fitz.open(pdf)
    page = doc[0]
    w_mm = page.rect.width * 25.4 / 72
    h_mm = page.rect.height * 25.4 / 72
    doc.close()
    assert w_mm == pytest.approx(176.0, abs=0.5), w_mm
    assert h_mm == pytest.approx(246.0, abs=0.5), h_mm


def test_toc_com_paginacao_real(pdf):
    import fitz

    doc = fitz.open(pdf)
    toc = doc.get_toc()
    doc.close()
    assert len(toc) >= 21, len(toc)
    assert all(nivel > 0 and pagina > 0 for nivel, _, pagina in toc)
    titulos = " | ".join(t for _, t, _ in toc)
    assert "Introdução" in titulos
    assert "Conclusão" in titulos
    for n in range(1, 20):
        assert f"Capítulo {n}" in titulos or any(
            f"{n:02d}" in t or f"Capítulo {n}" in t for _, t, _ in toc
        ), f"capítulo {n} em falta no índice"


def test_fontes_embutidas(pdf):
    dados = Path(pdf).read_bytes()
    assert b"/FontFile2" in dados or b"/FontFile3" in dados
    assert b"Playfair" in dados or b"PlayfairDisplay" in dados


def test_metadados_preenchidos(pdf):
    import fitz

    doc = fitz.open(pdf)
    meta = doc.metadata or {}
    doc.close()
    assert meta.get("title") == config.TITULO
    assert config.AUTOR.split()[-1] in (meta.get("author") or "")


def test_capitulos_presentes(pdf):
    import fitz

    doc = fitz.open(pdf)
    texto_paginas = " ".join(p.get_text() for p in doc)
    doc.close()
    assert "Cala a Boca e Trabalha" in texto_paginas
    assert "Torna-te Imparável" in texto_paginas
    assert "DIA 7" in texto_paginas.replace("Dia 7", "DIA 7")
