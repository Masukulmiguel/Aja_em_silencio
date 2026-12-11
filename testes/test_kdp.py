"""Testes do pacote KDP do ebook Aja em Silêncio."""
import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "build"))

from lib import kdp  # noqa: E402

pytestmark = pytest.mark.skipif(
    not (RAIZ / "build" / "lib" / "kdp.py").exists(),
    reason="build/lib/kdp.py ainda não existe",
)


def test_metadados_completos():
    m = kdp.metadados()
    for chave in ("titulo", "subtitulo", "autor", "editor", "producao", "apoio", "descricao", "palavras_chave", "categorias"):
        assert m.get(chave), f"metadado em falta: {chave}"
    assert m["titulo"] == "Aja em Silêncio"
    assert "Masukulu Miguel" in m["editor"]
    assert "codinglife-dev" in m["producao"]
    assert "Visão Futuro" in m["apoio"]


def test_sete_palavras_chave():
    chaves = kdp.palavras_chave()
    assert len(chaves) == 7, chaves
    assert all(isinstance(c, str) and c.strip() for c in chaves)
    unicas = {c.lower() for c in chaves}
    assert len(unicas) == 7


def test_descricao_entre_1200_e_2500_caracteres():
    desc = kdp.descricao_venda()
    assert 1200 <= len(desc) <= 2500, len(desc)
    assert "19 capítulos" in desc
    assert "7 dias" in desc
    assert "caderno" in desc.lower()


def test_descricao_pt_pt():
    desc = kdp.descricao_venda().lower()
    for token_br in ("você", "está começando", "está fazendo"):
        assert token_br not in desc
    assert "tu" in desc or "teu" in desc or "teus" in desc


def test_escrever_entrega(tmp_path):
    kdp.escrever_entrega(tmp_path)
    metadados = tmp_path / "KDP" / "metadados.txt"
    creditos = tmp_path / "KDP" / "creditos-imagens.txt"
    assert metadados.is_file()
    assert creditos.is_file()
    conteudo = metadados.read_text(encoding="utf-8")
    for campo in ("Título", "Subtítulo", "Autor", "Descrição", "Palavras-chave"):
        assert campo in conteudo
    assert creditos.read_text(encoding="utf-8").strip()
