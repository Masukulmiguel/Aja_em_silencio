"""Descarrega as fontes Google (TTF, OFL) usadas no livro."""
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from lib import config  # noqa: E402

UA_LEGADO = "Mozilla/5.0 (Windows; U; Windows NT 5.1; rv:1.8.1) Gecko/20060101 Firefox/2.0.0.1"

REQUISICOES = {
    "playfair-400": "Playfair+Display:wght@400",
    "playfair-700": "Playfair+Display:wght@700",
    "playfair-900": "Playfair+Display:wght@900",
    "serif-400": "Source+Serif+4:wght@400",
    "serif-600": "Source+Serif+4:wght@600",
    "serif-400i": "Source+Serif+4:ital,wght@1,400",
    "inter-400": "Inter:wght@400",
    "inter-600": "Inter:wght@600",
}

LICENCAS = """# Licenças das fontes

| Família | Ficheiro | Licença |
|---|---|---|
| Playfair Display | PlayfairDisplay-Regular/Bold/Black.ttf | SIL Open Font License 1.1 |
| Source Serif 4 | SourceSerif4-Regular/SemiBold/Italic.ttf | SIL Open Font License 1.1 |
| Inter | Inter-Regular/SemiBold.ttf | SIL Open Font License 1.1 |

Todas as famílias provêm do Google Fonts e são publicadas sob SIL OFL 1.1,
que permite uso comercial, incluindo a venda do livro e a impressão.

Fonte: https://fonts.google.com/
"""


def url_ttf(familia: str) -> str:
    consulta = "family=" + urllib.parse.quote(familia, safe="+:@")
    req = urllib.request.Request(
        "https://fonts.googleapis.com/css2?" + consulta,
        headers={"User-Agent": UA_LEGADO},
    )
    with urllib.request.urlopen(req, timeout=40) as r:
        css = r.read().decode("utf-8")
    m = re.search(r"url\((https://[^)]+)\)", css)
    if not m:
        raise RuntimeError(f"Sem URL de fonte para {familia}")
    return m.group(1)


def descarregar():
    config.FONTES_DIR.mkdir(parents=True, exist_ok=True)
    obtidos = []
    for chave, familia in REQUISICOES.items():
        destino = config.FONTES_DIR / config.FONTES[chave]
        if destino.exists() and destino.stat().st_size > 20000:
            print(f"  já existe: {destino.name}")
            obtidos.append(chave)
            continue
        url = url_ttf(familia)
        req = urllib.request.Request(url, headers={"User-Agent": UA_LEGADO})
        with urllib.request.urlopen(req, timeout=60) as r:
            dados = r.read()
        if len(dados) < 20000 or dados[:4] not in (b"\x00\x01\x00\x00", b"true", b"OTTO"):
            raise RuntimeError(f"Ficheiro de fonte inválido para {chave}: {len(dados)} bytes")
        destino.write_bytes(dados)
        print(f"  {chave:14s} -> {destino.name} ({len(dados)//1024} KB)")
        obtidos.append(chave)
    (config.FONTES_DIR / "licencas.md").write_text(LICENCAS, encoding="utf-8")
    return obtidos


if __name__ == "__main__":
    print("Descarregando fontes...")
    resultado = descarregar()
    print(f"{len(resultado)}/{len(REQUISICOES)} fontes prontas em {config.FONTES_DIR}")
