"""Testes do conteúdo editorial: estrutura, pt-PT e integridade dos exercícios."""
import re
import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "build"))
from lib import config  # noqa: E402
from lib import ortografia  # noqa: E402
from lib import texto  # noqa: E402

TITULOS_ESPERADOS = [
    "Cala a Boca e Trabalha",
    "A Disciplina do Silêncio",
    "Não Peças Permissão",
    "Protege os Teus Sonhos",
    "Foco: Uma Coisa de Cada Vez",
    "Aja Mesmo Com Medo",
    "A Rotina dos Vencedores",
    "O Silêncio Também É Resposta",
    "Deixa o Resultado Falar",
    "10 Vezes Mais Rápido",
    "Corta o Ruído",
    "A Solidão Que Constrói",
    "O Poder de Dizer Não",
    "Não Discutas Com Quem Não Quer Entender",
    "Constrói em Segredo",
    "Dinheiro em Silêncio",
    "A Paciência do Agricultor",
    "Quando o Silêncio Acaba",
    "Torna-te Imparável",
]

VESTIGIOS_PT_BR = [
    "você", "não veja", "registre", "celular", "aplicativo", "ônibus",
    "time de futebol",
]

GRALHAS = [
    r"faz de menos",
    r"PROTECÃO",
    r"profundida\b",
    r"2 dia seguidos",
    r"é o tem mapa",
    r"acontece três transformação",
    r"Dois anos transcorrerão",
    r"começaram a procura-la",
    r"Foco Tota\b",
    r"EXERCÍCIO DE 7 DIA\b",
    r"Lê 10 página\b",
    r"Bebe água e agradece por 3\b",
    r"O tempo é único recurso",
]

CARACTERES_ESTRANHOS = re.compile(
    "["
    "\u0600-\u06ff"
    "\u0900-\u097f"
    "\u0e00-\u0e7f"
    "\u3040-\u30ff"
    "\u3100-\u312f"
    "\uac00-\ud7af"
    "\u0400-\u04ff"
    "\u0370-\u03ff"
    "\u00ad"
    "\u200b-\u200d"
    "\ufeff"
    "]"
)


PALAVRAS_ESTRANGEIRAS = [
    "the", "and", "your", "were", "they", "have", "this", "that", "with", "from",
    "Buyer", "incapable", "choisir", "peer", "engine", "comprehensive", "order",
    "back", "come", "made", "more", "people", "research", "study", "about",
]


@pytest.fixture(scope="module")
def livro():
    return texto.carregar_livro()


def test_livro_tem_todos_os_blocos(livro):
    tipos = [c.tipo for c in livro]
    assert tipos[0] == "frontmatter"
    assert tipos[1] == "introducao"
    assert tipos.count("capitulo") == 19
    assert tipos[-3:] == ["conclusao", "desafio", "caderno"]


def test_titulos_dos_capitulos_exatos(livro):
    caps = [c for c in livro if c.tipo == "capitulo"]
    assert [c.titulo for c in caps] == TITULOS_ESPERADOS


def test_todos_os_capitulos_tem_epigrafe_e_imagem(livro):
    for c in livro:
        if c.tipo != "capitulo":
            continue
        assert c.epigrafe, f"{c.titulo} sem epígrafe"
        assert c.imagem in config.TEMAS, f"{c.titulo} aponta para tema desconhecido: {c.imagem}"


def test_todo_o_capitulo_tem_minimo_de_secoes_e_caso(livro):
    for c in livro:
        if c.tipo != "capitulo":
            continue
        assert len(c.secoes) >= 3, f"{c.titulo} tem só {len(c.secoes)} secções"
        assert c.caso is not None, f"{c.titulo} sem caso real"


def test_todo_o_capitulo_tem_exercicio_de_sete_dias(livro):
    for c in livro:
        if c.tipo != "capitulo":
            continue
        assert c.exercicio is not None, f"{c.titulo} sem exercício"
        assert [d.numero for d in c.exercicio] == [1, 2, 3, 4, 5, 6, 7], c.titulo
        for d in c.exercicio:
            assert d.texto.strip(), f"{c.titulo}, dia {d.numero} sem texto"
            assert d.titulo.strip(), f"{c.titulo}, dia {d.numero} sem título"


def test_sem_vestigios_de_portugues_do_brasil(livro):
    texto_livro = texto.texto_bruto(livro).lower()
    for v in VESTIGIOS_PT_BR:
        assert not re.search(r"\b" + re.escape(v.lower()) + r"\b", texto_livro), \
            f"vestígio pt-BR encontrado: {v}"


def test_sem_gralhas_conhecidas(livro):
    texto_livro = texto.texto_bruto(livro)
    for g in GRALHAS:
        assert not re.search(g, texto_livro), f"gralha encontrada: {g}"


def test_sem_caracteres_de_outros_sistemas_de_escrita(livro):
    bruto = texto.texto_bruto(livro)
    achados = sorted(set(CARACTERES_ESTRANHOS.findall(bruto)))
    assert not achados, f"caracteres estranhos: {achados}"


def test_sem_palavras_de_outros_idiomas(livro):
    bruto = texto.texto_bruto(livro)
    for p in PALAVRAS_ESTRANGEIRAS:
        assert not re.search(r"\b" + re.escape(p) + r"\b", bruto), f"palavra estrangeira: {p}"


def test_vocabulario_ao_portugues(livro):
    bruto = texto.texto_bruto(livro)
    achados = ortografia.palavras_estrangeiras(bruto)
    assert not achados, f"vocabulário estrangeiro: {achados}"


def test_creditos_completos_no_frontmatter(livro):
    fm = livro[0]
    bruto = texto.texto_bruto([fm])
    for credito in (config.AUTOR, config.EDITOR, config.PRODUCAO, config.APOIO):
        assert credito in bruto, f"credito em falta: {credito}"


def test_frases_de_fecho_com_a_marca_do_livro(livro):
    for c in livro:
        if c.tipo != "capitulo":
            continue
        assert c.fecho, f"{c.titulo} sem frase de fecho"


def test_nenhum_emoji_no_texto(livro):
    bruto = texto.texto_bruto(livro)
    emojis = re.findall(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]", bruto)
    assert not emojis, f"emojis encontrados: {set(emojis)}"


def test_titulos_de_seccao_sem_pontuacao_final(livro):
    for c in livro:
        for sec in c.secoes:
            titulo = sec.titulo.strip()
            if not titulo:
                continue
            assert not titulo.endswith((".", "?", "!", ":")), titulo
            assert not (len(titulo) > 8 and titulo.isupper()), f"caixa errada: {titulo}"
