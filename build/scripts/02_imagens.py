"""Descarrega candidatas fotográficas, aplica duotone e prepara folhas de contacto."""
import json
import os
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from lib import config  # noqa: E402

UA = {"User-Agent": "Aja-em-Silencio-EbookBuilder/1.0 (editorial layout, local run)"}
MAX_POR_TEMA = 12
CANDIDATOS = config.RAIZ / "recursos" / "imagens" / "pool.json"
FILTROS = config.IMAGENS_DIR / "filtros.json"

BUSCASAS_EXTRA = {
    "capa": ["man standing dark window", "portrait night city man", "man shadow wall"],
    "cala_boca": ["man working laptop night", "office worker late", "silhouette office"],
    "disciplina": ["barbell gym", "running alone road", "man lifting weights"],
    "permissao": ["summit view mountain", "lone hiker mountain"],
    "sonhos": ["young plant greenhouse", "hands planting seedling"],
    "foco": ["dominoes", "domino chain reaction"],
    "medo": ["dark forest fog", "empty road fog night"],
    "rotina": ["morning coffee notebook", "writing desk morning"],
    "resposta": ["person alone staircase", "walking alone tunnel"],
    "resultado": ["blacksmith hammer", "woodworking workshop"],
    "10x": ["athletics sprint", "runners stadium race"],
    "ruido": ["crowd blurred people", "person headphones street"],
    "solidao": ["man reading book", "woman reading alone", "library reading"],
    "dizer_nao": ["wooden door closed", "empty corridor"],
    "discussao": ["people discussion table", "two men talking"],
    "construir_segredo": ["carpenter workbench", "tools workshop wall"],
    "dinheiro": ["piggy bank coins", "banknotes stack"],
    "agricultor": ["wheat field sunset", "farmer working field"],
    "silencio_acaba": ["man speaking microphone", "speaker audience"],
    "imparavel": ["trail runner mountain", "athlete sunrise"],
    "conclusao": ["sunrise road", "horizon sunrise sea"],
    "textura": ["black paper texture", "dark stone wall texture"],
}


def normalizar(txt: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", txt) if not unicodedata.combining(c)).lower()


def e_share_alike(lic: str) -> bool:
    l = normalizar(lic).replace("-", " ")
    return "by sa" in l or "by sa" in l.replace(" ", "") or "bysa" in l.replace(" ", "")


def aceitar(lic: str) -> bool:
    l = normalizar(lic).replace("-", " ")
    if e_share_alike(lic):
        return False
    return any(k in l for k in ("cc0", "cc by", "public domain", "attribution", "pd ", "pdm"))


def get(url, tries=4):
    espera = 6
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or i == tries - 1:
                raise
            print(f"      {e.code}; aguenta {espera}s")
            time.sleep(espera)
            espera *= 2
        except Exception:
            if i == tries - 1:
                raise
            time.sleep(espera)
            espera *= 2
    return None


def commons_extra(termo):
    params = {"action": "query", "format": "json", "generator": "search",
              "gsrsearch": f"filetype:bitmap {termo}", "gsrnamespace": "6", "gsrlimit": "8",
              "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime", "iiurlwidth": "1920"}
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    data = json.loads(get(url).decode("utf-8"))
    pages = (data.get("query") or {}).get("pages") or {}
    out = []
    for p in pages.values():
        ii = (p.get("imageinfo") or [{}])[0]
        ext = ii.get("extmetadata") or {}
        lic = re.sub(r"<[^>]+>", "", str(ext.get("LicenseShortName", {}).get("value", "")))
        w, h = ii.get("width", 0), ii.get("height", 0)
        autor = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", str(ext.get("Artist", {}).get("value", "")))).strip()[:110]
        out.append({
            "source": "commons", "title": (p.get("title") or "")[5:], "creator": autor,
            "license": lic, "page": ii.get("descriptionurl"),
            "full": ii.get("url"), "thumb": ii.get("thumburl"), "w": w, "h": h,
        })
    return out


def duotone(origem, destino, proporcao=4 / 3, forca=0.78):
    im = Image.open(origem).convert("RGB")
    w, h = im.size
    if w / h > proporcao:
        nw = int(h * proporcao)
        x = (w - nw) // 2
        im = im.crop((x, 0, x + nw, h))
    elif w / h < proporcao:
        nh = int(w / proporcao)
        y = (h - nh) // 2
        im = im.crop((0, y, w, y + nh))
    g = ImageOps.grayscale(im)
    escuro = config.rgb("carvao_2")
    claro = config.rgb("marfim")
    lut = []
    for ch in range(3):
        lut += [int(escuro[ch] + (claro[ch] - escuro[ch]) * (i / 255)) for i in range(256)]
    duo = g.convert("RGB").point(lut)
    if forca < 1.0:
        duo = Image.blend(im, duo, forca)
    duo.save(destino, quality=92)


def folha(grupo, temas, destino):
    try:
        fonte = ImageFont.truetype("arialbd.ttf", 24)
    except Exception:
        fonte = ImageFont.load_default()
    cel_w, cel_h = 260, 215
    cols = 10
    altura = 36
    for tema in temas:
        n = len(grupo.get(tema, []))
        altura += 36 + ((n + cols - 1) // cols) * cel_h
    img = Image.new("RGB", (cols * cel_w, altura), (250, 250, 250))
    d = ImageDraw.Draw(img)
    y = 0
    for tema in temas:
        d.text((8, y + 6), f"== {tema} ==", fill=(150, 0, 0), font=fonte)
        y += 36
        for i, (idx, caminho) in enumerate(grupo.get(tema, [])):
            im = Image.open(caminho).convert("RGB")
            im.thumbnail((cel_w - 12, cel_h - 44))
            x = (i % cols) * cel_w + 6
            yy = y + (i // cols) * cel_h
            img.paste(im, (x, yy))
            d.rectangle([x, yy, x + im.width, yy + im.height], outline=(185, 185, 185))
            d.text((x + 2, yy + im.height + 4), f"[{idx}]", fill=(0, 0, 0), font=fonte)
        y += ((len(grupo.get(tema, [])) + cols - 1) // cols) * cel_h
    img.save(destino, quality=88)


def main():
    pool_bruto = json.loads(CANDIDATOS.read_text(encoding="utf-8"))
    pool = {}
    for k, v in pool_bruto.items():
        pool[normalizar(k)] = v

    config.ORIGINAIS_DIR.mkdir(parents=True, exist_ok=True)
    config.TRATADAS_DIR.mkdir(parents=True, exist_ok=True)

    for tema, termos in BUSCASAS_EXTRA.items():
        extra = []
        for t in termos:
            try:
                extra.extend(commons_extra(t))
            except Exception as exc:
                print(f"  busca {tema}/{t}: {exc}")
            time.sleep(2.5)
        pool.setdefault(tema, [])
        vistos = {c.get("full") for c in pool[tema]}
        for c in extra:
            if c.get("full") not in vistos:
                vistos.add(c.get("full"))
                pool[tema].append(c)
        print(f"pool {tema}: {len(pool[tema])}")

    grupo = {}
    filtros = {}
    for tema in config.TEMAS:
        aceitas = [c for c in pool.get(tema, []) if (c.get("w") or 0) >= 1200 and (c.get("h") or 0) >= 800]
        preferidas = [c for c in aceitas if aceitar(c.get("license", ""))]
        resto = [c for c in aceitas if not aceitar(c.get("license", ""))]
        ordenadas = (preferidas + resto)[:MAX_POR_TEMA]
        filtros[tema] = [
            {"idx": i, "titulo": c.get("title"), "autor": c.get("creator"),
             "licenca": c.get("license"), "fonte": c.get("source"), "pagina": c.get("page"),
             "url": c.get("full"), "thumb": c.get("thumb"), "w": c.get("w"), "h": c.get("h"),
             "aceitavel": aceitar(c.get("license", ""))}
            for i, c in enumerate(ordenadas)
        ]
        pasta_o = config.ORIGINAIS_DIR / tema
        pasta_t = config.TRATADAS_DIR / tema
        pasta_o.mkdir(parents=True, exist_ok=True)
        pasta_t.mkdir(parents=True, exist_ok=True)
        grupo[tema] = []
        for i, c in enumerate(ordenadas):
            o = pasta_o / f"{i:02d}.jpg"
            t = pasta_t / f"{i:02d}.jpg"
            if not o.exists():
                url = c.get("thumb") or c.get("full")
                try:
                    dados = get(url)
                    if not dados or len(dados) < 15000:
                        continue
                    o.write_bytes(dados)
                except Exception:
                    continue
                time.sleep(1.4)
            if not t.exists():
                try:
                    duotone(o, t)
                except Exception:
                    continue
            grupo[tema].append((i, t))
        n_ok = sum(1 for x in filtros[tema] if x["aceitavel"])
        print(f"{tema:18s} {len(grupo[tema]):2d} tratadas ({n_ok} com licença sem partilha)")
    FILTROS.parent.mkdir(parents=True, exist_ok=True)
    FILTROS.write_text(json.dumps(filtros, ensure_ascii=False, indent=1), encoding="utf-8")

    folhas = config.RAIZ / "build" / "saida" / "folhas"
    folhas.mkdir(parents=True, exist_ok=True)
    blocos = [config.TEMAS[i:i + 4] for i in range(0, len(config.TEMAS), 4)]
    for n, bloco in enumerate(blocos, 1):
        folha(grupo, bloco, folhas / f"folha_{n}.png")
    print("folhas em", folhas)


if __name__ == "__main__":
    main()
