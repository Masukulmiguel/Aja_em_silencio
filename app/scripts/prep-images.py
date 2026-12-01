"""Copia e otimiza as imagens dos temas do livro para app/assets/imagens/."""
import os
import sys
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ORIGEM = os.path.join(RAIZ, "recursos", "imagens", "tratadas")
DESTINO = os.path.join(RAIZ, "app", "assets", "imagens")

TEMAS = [
    "capa",
    "cala_boca",
    "disciplina",
    "permissao",
    "sonhos",
    "foco",
    "medo",
    "rotina",
    "resposta",
    "resultado",
    "10x",
    "ruido",
    "solidao",
    "dizer_nao",
    "discussao",
    "construir_segredo",
    "dinheiro",
    "agricultor",
    "silencio_acaba",
    "imparavel",
    "conclusao",
    "textura",
]

LARGURA_MAX = 960


def primeira_imagem(pasta: str) -> str | None:
    if not os.path.isdir(pasta):
        return None
    ficheiros = [
        f
        for f in os.listdir(pasta)
        if f.lower().endswith((".jpg", ".jpeg", ".png"))
    ]
    if not ficheiros:
        return None
    ficheiros.sort()
    return os.path.join(pasta, ficheiros[0])


def main() -> int:
    os.makedirs(DESTINO, exist_ok=True)
    falhas = []
    for tema in TEMAS:
        origem = primeira_imagem(os.path.join(ORIGEM, tema))
        if not origem:
            falhas.append(tema)
            continue
        destino = os.path.join(DESTINO, f"{tema}.jpg")
        with Image.open(origem) as img:
            img = img.convert("RGB")
            if img.width > LARGURA_MAX:
                ratio = LARGURA_MAX / img.width
                img = img.resize(
                    (LARGURA_MAX, max(1, round(img.height * ratio))),
                    Image.LANCZOS,
                )
            img.save(destino, "JPEG", quality=82, optimize=True)
        tamanho = os.path.getsize(destino) // 1024
        print(f"{tema}.jpg  {img.width}x{img.height}  {tamanho} KB")
    if falhas:
        print("SEM IMAGEM: " + ", ".join(falhas), file=sys.stderr)
    return 1 if falhas else 0


if __name__ == "__main__":
    raise SystemExit(main())
