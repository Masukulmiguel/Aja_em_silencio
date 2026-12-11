"""Testes do EPUB 3 do ebook Aja em Silêncio."""
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "build"))

from lib import epub, texto  # noqa: E402

pytestmark = pytest.mark.skipif(
    not (RAIZ / "build" / "lib" / "epub.py").exists(),
    reason="build/lib/epub.py ainda não existe",
)

CONTAINER_NS = {"c": "urn:oasis:names:tc:opendocument:xmlns:container"}
OPF_NS = {"o": "http://www.idpf.org/2007/opf"}
XHTML_NS = {"x": "http://www.w3.org/1999/xhtml"}


@pytest.fixture(scope="module")
def ficheiro(tmp_path_factory):
    livro = texto.carregar_livro()
    saida = tmp_path_factory.mktemp("epub") / "livro.epub"
    return epub.compilar(livro, saida)


def test_mimetype_primeiro_e_stored(ficheiro):
    with zipfile.ZipFile(ficheiro) as zf:
        nomes = zf.namelist()
        assert nomes[0] == "mimetype"
        info = zf.getinfo("mimetype")
        assert info.compress_type == zipfile.ZIP_STORED
        assert zf.read("mimetype") == b"application/epub+zip"


def test_container_xml(ficheiro):
    with zipfile.ZipFile(ficheiro) as zf:
        raiz = ElementTree.fromstring(zf.read("META-INF/container.xml"))
    raiz_opf = raiz.find("c:rootfiles/c:rootfile", CONTAINER_NS)
    assert raiz_opf is not None
    assert raiz_opf.get("full-path") == "OEBPS/content.opf"


def test_opf_com_metadados_e_manifest(ficheiro):
    with zipfile.ZipFile(ficheiro) as zf:
        raiz = ElementTree.fromstring(zf.read("OEBPS/content.opf"))
    metadados = {m.tag.split("}")[-1]: m.text for m in raiz.findall("o:metadata/*", OPF_NS)}
    assert metadados.get("title") == "Aja em Silêncio"
    assert "Adão" in (metadados.get("creator") or "")
    assert metadados.get("publisher")
    assert metadados.get("language") == "pt"
    itens = raiz.findall("o:manifest/o:item", OPF_NS)
    assert any(i.get("id") == "nav" for i in itens)
    assert any(i.get("id") == "cover-image" for i in itens)


def test_nav_navegavel(ficheiro):
    with zipfile.ZipFile(ficheiro) as zf:
        raiz = ElementTree.fromstring(zf.read("OEBPS/nav.xhtml"))
    ligacoes = raiz.findall(".//x:nav[@epub:type='toc']//x:a", {"x": XHTML_NS["x"], "epub": "http://www.idpf.org/2007/ops"})
    assert len(ligacoes) >= 21, len(ligacoes)
    textos = " ".join(a.text or "" for a in ligacoes)
    assert "Introdução" in textos
    assert "Conclusão" in textos


def test_xhtml_validos(ficheiro):
    with zipfile.ZipFile(ficheiro) as zf:
        xhtmls = [n for n in zf.namelist() if n.endswith(".xhtml")]
        assert len(xhtmls) >= 22
        for nome in xhtmls:
            ElementTree.fromstring(zf.read(nome))


def test_imagens_referenciadas_existem(ficheiro):
    with zipfile.ZipFile(ficheiro) as zf:
        nomes = set(zf.namelist())
        raiz = ElementTree.fromstring(zf.read("OEBPS/content.opf"))
        recursos = {i.get("href") for i in raiz.findall("o:manifest/o:item", OPF_NS)}
        imagens = {r for r in recursos if r.endswith((".jpg", ".jpeg", ".png"))}
        assert imagens, "sem imagens no manifest"
        for img in imagens:
            assert f"OEBPS/{img}" in nomes, f"imagem em falta: {img}"
