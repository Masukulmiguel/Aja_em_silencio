"""Detecção de palavras estrangeiras no texto editorial."""
from __future__ import annotations

import re

from wordfreq import zipf_frequency

# Palavras que o verificador não deve assinalar por serem nomes próprios,
# termos técnicos ou estrangeirismos aceites em português.
EXCECOES = {
    "codinglife", "dev", "visao", "futuro", "miguel", "adão", "antónio", "xavier",
    "pedro", "rosalina", "amélia", "boa", "ventura", "luís", "cessar", "léo",
    "aurora", "cândido", "zua", "maria", "conceição", "deus", "eclesiastes",
    "jesucristo", "wa", "kwanzas", "kz", "cazenga", "talatona", "luanda",
    "kwanza", "b. j.", "thornton", "weijers", "leeuwarden", "noruega",
    "lorne", "whitehead", "american", "journal", "physics", "solidworks",
    "youtube", "whatsapp", "instagram", "tiktok", "facebook", "linkedin",
    "email", "chat", "online", "marketing", "web", "internet", "dna", "tv",
    "álcool", "chef", "design", "marketing", "startup", "feedback", "networking",
    "whey", "webinar", "workshop", "laptop", "software", "hardware", "stress",
    "super", "machine", "team", "leader", "review", "check", "feedback",
    "slogan", "target", "ticket", "status", "staff", "menu", "puro",
    "adão", "x.", "h.", "pdf", "epub", "kdp", "isbn", "pt", "s",
}

# Expressões de contacto e formais que contêm partículas estrangeiras.
PADROES_IGNORADOS = re.compile(r"^(?:[A-ZÀ-Ý][a-zà-ÿ]+)(?:-[A-ZÀ-Ý][a-zà-ÿ]+)*$")


def _tokens(texto: str) -> list[str]:
    return re.findall(r"[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]+", texto)


def palavras_estrangeiras(texto: str) -> list[tuple[str, float, float]]:
    """Devolve (palavra, frequência pt, frequência en) das palavras estrangeiras."""
    achados: list[tuple[str, float, float]] = []
    for token in _tokens(texto):
        palavra = token.lower().replace("’", "'")
        if palavra in EXCECOES or len(palavra) < 4:
            continue
        if PADROES_IGNORADOS.match(token) and not any(c.islower() for c in token[1:]):
            continue
        pt = zipf_frequency(palavra, "pt")
        en = zipf_frequency(palavra, "en")
        if en >= 3.0 and pt < 2.2:
            achados.append((palavra, round(pt, 2), round(en, 2)))
    vistos: dict[str, tuple[float, float]] = {}
    for palavra, pt, en in achados:
        vistos.setdefault(palavra, (pt, en))
    return [(p, v[0], v[1]) for p, v in sorted(vistos.items())]


def verificar(texto: str) -> list[str]:
    return [p for p, _, _ in palavras_estrangeiras(texto)]
