# PLANO — "Aja em Silêncio" (ebook + app mobile)

> Plano de topo, legível por humanos, que resume e substitui a leitura do plano técnico
> (`docs/superpowers/plans/2026-12-12-aja-em-silencio-ebook.md`). O plano técnico continua a
> ser a referência de interfaces; este ficheiro é a **fonte da verdade do progresso**.
> Execução: inline, task-by-task, TDD (RED → GREEN) em cada task, sem pausas entre tasks.

**Objectivo:** transformar `Aja em silêncio.pdf` num ebook profissional de venda — interior PDF
pronto a imprimir, EPUB 3, capa de alta resolução e pacote KDP — e depois o mesmo conteúdo
numa app mobile (Android + iPhone).

**Prazo do utilizador:** urgente. Cada task termina em artefactos verificados em disco.

---

## 1. Estado actual (verificado)

| Task | Estado | Artefactos |
|---|---|---|
| 1 — Fundações (config, fontes, logos) | **parcial** | `build/lib/config.py` OK; **faltam 8 TTF + 2 logos brancos** |
| 2 — Texto pt-PT (parser + cap. 1–13) | **completa** | `build/lib/texto.py`, 14 testes PASS |
| 3 — Texto cap. 14–19 + extras | **completa** | `conteudo/cap14.md`…`cap19.md`, `conclusao.md`, `desafio7dias.md`, `caderno.md` |
| 4 — Imagens (selecção → duotone → créditos) | **em curso** | teste RED escrito (13 falhas esperadas); falta `build/lib/imagens.py`, `selecao.json`, `creditos.json` |
| 5 — Capa | pendente | `build/lib/capa.py` |
| 6 — PDF do interior | pendente | `build/lib/pdf_livro.py` |
| 7 — EPUB 3 | pendente | `build/lib/epub.py` |
| 8 — Pacote KDP + verificação | pendente | `build/lib/kdp.py`, `entrega/` |
| 9 — App mobile Android + iPhone | pendente (desenho depois do ebook) | — |

Baseline da suite: `python -m pytest -v` → **14 passed** (antes dos testes de imagens).

---

## 2. Estrutura do livro (fonte de verdade: `conteudo/`)

- `frontmatter.md` · `introducao.md`
- 19 capítulos (`cap01.md`…`cap19.md`) — cada um com epígrafe, ≥3 secções, caso e exercício de 7 dias
- `conclusao.md` · `desafio7dias.md` · `caderno.md`
- Título: **Aja em Silêncio** · Subtítulo: *O guia para alcançar os teus objetivos 10 vezes mais rápido que a maioria*
- Autor: Adão Xavier H. António · Editor: Masukulu Miguel · Produção: codinglife-dev · Apoio: Visão Futuro

## 3. Pipeline (3 camadas)

```
conteudo/*.md
   │  build/lib/texto.py  (parser Markdown → modelo)
   ├──► build/lib/pdf_livro.py ──► build/scripts/04_pdf.py  ──► entrega/Aja-em-Silencio-interior.pdf
   ├──► build/lib/epub.py      ──► build/scripts/05_epub.py ──► entrega/Aja-em-Silencio.epub
   └──► build/lib/kdp.py       ──► build/scripts/06_kdp.py  ──► entrega/KDP/

recursos/imagens/pool.json + filtros.json
   │  build/lib/imagens.py (duotone · recorte · logo_branco)
   ├──► build/scripts/02_imagens.py ──► recursos/imagens/selecao.json · tratadas/ · creditos.json
   └──► build/lib/capa.py     ──► build/scripts/03_capa.py  ──► entrega/capa_frente.* · capa_completa.jpg
```

## 4. Ordem de execução (com as dependências reais)

1. **Task 4 (GREEN)** — `build/lib/imagens.py` (`duotone`, `recorte`, `logo_branco`, `VERIFICADO`,
   `normalizar_licenca`, `licenca_permitida`) → `02_imagens.py` gera `selecao.json` (22 temas),
   descarrega/usa os originais, aplica duotone (`forca=0.85`), escreve `creditos.json`, folhas de
   contacto. Testes → 27 passed.
2. **Task 1 (fecho)** — descarregar os 8 TTF (Playfair 400/700/900, Source Serif 4 400/600/400i,
   Inter 400/600) para `recursos/fontes/` + `licencas.md`; gerar os 2 logos brancos. **Bloqueia a
   Task 5** (a capa usa Playfair e os logos no verso).
3. **Task 5 — Capa** — frente 2079×2906 px (gradiente sobre duotone, título, subtítulo, autor),
   verso (resumo + logos brancos), lomo (`páginas × 0.002252 pol`), capa completa = verso+lomo+frente.
4. **Task 6 — PDF interior** — `BaseDocTemplate`, 3 templates (frontmatter / abertura / corpo),
   TOC em 2 passagens (`multiBuild`), capitular, caixas destaque/caso/exercício, imagens com
   legenda, página de créditos. Página 176×246 mm com marcas de corte.
5. **Task 7 — EPUB 3** — mimetype stored primeiro, `container.xml`, OPF com metadados, `nav.xhtml`,
   CSS tipográfico, capa, imagens referenciadas.
6. **Task 8 — KDP + verificação** — metadados, 7 keywords, descrição de venda (1200–2500 car.),
   `entrega/KDP/metadados.txt` + `creditos-imagens.txt`, script de verificação (tamanho, dpi,
   fontes, metadados, EPUB) sem erros.
7. **Task 9 — App mobile** — brainstorming primeiro; alvo Expo/React Native (EAS), conteúdo
   embutido, TOC, progresso de leitura, modo escuro, paleta do livro.

## 5. Entregáveis (nomes estáveis — consumidos pelas tasks seguintes)

| Ficheiro | Requisito |
|---|---|
| `entrega/Aja-em-Silencio-interior.pdf` | 176×246 mm, sangria 3 mm, marcas de corte, fontes embutidas |
| `entrega/Aja-em-Silencio.epub` | EPUB 3 válido (mimetype stored primeiro) |
| `entrega/capa_frente.jpg` / `.png` | 2079×2906 px |
| `entrega/capa_completa.jpg` | verso + lomo + frente, 300 dpi, marcas de corte |
| `entrega/capa_thumbnail.jpg` | 2560×3600 px |
| `entrega/KDP/metadados.txt` | metadados + descrição + keywords |
| `entrega/KDP/creditos-imagens.txt` | crédito por imagem (legenda + página final) |

## 6. Regras que nunca se quebram

- Sem emojis, sem ícones/ilustrações gerados por IA — apenas fotografia real e tipografia.
- Português europeu em todo o texto visível.
- Paleta exacta: `carvao #14161A` · `carvao_2 #0D0F12` · `marfim #F7F4EE` · `tinta #1A1A1A` ·
  `ambar #B98B3C` · `ardosia #5A5F66`.
- Tipografia exacta: Playfair Display (display) · Source Serif 4 (corpo 10.5/14 pt) · Inter
  (rótulos/folios/legendas).
- Imagens: só CC0, Public Domain ou **CC BY** (BY-SA, BY-NC, BY-ND excluídas de obra derivada).
- Toda a imagem tem legenda sob a foto **e** entrada na página final de créditos.
- Acabamento 170×240 mm, sangria 3 mm.
- A pasta não é um repositório Git: **nenhuma task cria commits**; cada task termina com
  artefactos verificados em disco.

## 7. Como verificamos cada task (gate)

1. Escrever o teste que falha (RED).
2. Correr `python -m pytest -v` e confirmar que falha pelo motivo certo.
3. Implementar o mínimo (GREEN) — `python -m pytest -v` → tudo PASS.
4. Correr o script da task e confirmar os artefactos em disco.
5. Registar a task e os rulings em `.superpowers/sdd/2026-12-12-aja-em-silencio-ebook/progress.md`.
6. Actualizar a tabela do §1 deste ficheiro.

## 8. Riscos conhecidos

- Pools de imagem fracos em **disciplina**, **medo** e **rotina** → fallback: cinzas + tipografia.
- Vários originais locais são thumbnails de 1024 px (`editor_1024`) → a largura de origem (`w`) é a
  metrica de qualidade registada; o download do original maior é tentado, com fallback ao ficheiro
  local.
- O e-reader EPUB não garante fontes: o EPUB usa stack de sistema equivalente, não TTF embutidas.
- ÍNDICE com paginação errada destrói a percepção de profissionalidade → TOC só em `multiBuild`.
