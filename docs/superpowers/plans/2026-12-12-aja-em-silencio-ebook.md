# Aja em Silêncio — Ebook Profissional: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar `Aja em silêncio.pdf` num ebook profissional de venda: interior PDF pronto a imprimir, EPUB 3, capa de alta resolução e pacote KDP, com texto revisto em pt-PT, capítulos 14–19 escritos de raiz e fotografia real de licença comercial.

**Architecture:** Pipeline em Python com três camadas. Camada 1 — `conteudo/`: o livro em Markdown, fonte única de verdade, editável pelo autor. Camada 2 — `build/lib/`: parsers e renderizadores (texto → modelo → PDF/EPUB; imagem → duotone → capa). Camada 3 — `build/scripts/`: scripts executáveis por ordem, cada um produzindo artefactos verificáveis. Testes pytest por tarefa.

**Tech Stack:** Python 3.14 · reportlab 5.0.1 (PDF) · Pillow 12.3 (imagem/capa) · pymupdf + pypdf (verificação) · lxml (EPUB) · pytest 9.2 · ReportLab TTFont (Google Fonts, OFL)

**Spec:** `docs/superpowers/specs/2026-12-12-aja-em-silencio-ebook-design.md`

## Global Constraints

- Sem emojis. Sem ícones gerados por IA. Sem ilustrações de IA — apenas fotografia real e tipografia.
- Português europeu em todo o texto visível, incluindo subtitles, metadados e descrições de venda.
- Paleta exacta: `carvao #14161A` · `carvao_2 #0D0F12` · `marfim #F7F4EE` · `tinta #1A1A1A` · `ambar #B98B3C` · `ardosia #5A5F66`.
- Tipografia exacta: Playfair Display (display) · Source Serif 4 (corpo, 10.5 pt / 14 pt) · Inter (rótulos, folios, legendas).
- Acabamento 170 × 240 mm, sangria 3 mm, PDF interior 176 × 246 mm com marcas de corte.
- Imagens: apenas CC0, Public Domain ou CC BY. **CC BY-SA excluída** de qualquer obra derivada (duotone/recorte).
- Toda a imagem tem legenda de crédito sob a foto **e** entrada na página final de créditos.
- Créditos: Autor `Adão Xavier H. António` · Editor `Masukulu Miguel` · Produção editorial `codinglife-dev` · Apoio `Visão Futuro`.
- Logótipos do projecto: `logo-horizontal_codinglifedev.jpeg`, `logo-visaofuturo.png`. Variante monocromática branca gerada para fundos escuros.
- A pasta não é um repositório git e o utilizador não pediu versionamento: **nenhuma tarefa cria commits**. Cada tarefa termina com artefactos verificados em disco.

## Review Focus

- Texto com vestígios de pt-BR (`você`, `não veja`, `adotou`, `registre`) — deve ser pt-PT integral.
- Gralhas herdadas do Word (`faz de menos`, `PROTECÃO`, `profundida`, `2 dia seguidos`, `tem mapa`) — nenhuma pode sobreviver.
- Licença BY-SA usada com duotone — viola a restrição de Partilha pela Mesma Licença.
- Foto com marca de água ou texto legível — quebra a ilusão editorial.
- Índice com paginação errada por não fazer a segunda passagem — destrói a percepção de profissionalismo.

---

## File Structure

```
ebook/
├── Aja em silêncio.pdf                    # fonte original (não modificado)
├── logo-horizontal_codinglifedev.jpeg     # logótipo CodingLife Dev
├── logo-visaofuturo.png                   # logótipo Visão Futuro
├── conteudo/                              # Markdown do livro — fonte de verdade
│   ├── frontmatter.md  introducao.md  conclusao.md  desafio7dias.md  caderno.md
│   └── cap01.md … cap19.md
├── build/
│   ├── lib/
│   │   ├── config.py       # paleta, geometria, caminhos, constantes tipográficas
│   │   ├── texto.py        # parser Markdown → modelo do documento
│   │   ├── imagens.py      # duotone, recorte, variante branca de logótipos
│   │   ├── capa.py         # frente, verso, lomo, capa completa
│   │   ├── pdf_livro.py    # BaseDocTemplate, TOC, paginação em 2 passagens
│   │   ├── epub.py         # empacotamento EPUB 3
│   │   └── kdp.py          # metadados e pacote de venda
│   └── scripts/            # 01_fontes.py … 08_verificar.py
├── recursos/
│   ├── fontes/  imagens/originais/  imagens/tratadas/  marcas/
├── testes/                  # pytest
└── entrega/                # artefactos finais
```

---

### Task 1: Fundações — configuração, fontes, logótipos

**Files:**
- Create: `build/lib/config.py`
- Create: `build/lib/imagens.py` (parte: variante de logótipo)
- Create: `build/scripts/01_fontes.py`
- Test: `testes/test_config.py`, `testes/test_fontes.py`

**Interfaces:**
- Produces: `config.PALETA: dict[str, str]`, `config.TRIM_MM: tuple[float,float]`, `config.SANGRIA_MM: float`, `config.PAGINA_MM: tuple[float,float]`, `config.FONTES: dict[str, str]`, `config.TITULO`, `config.AUTOR`, `config.EDITOR`, `config.PRODUCAO`, `config.APOIO`, `config.CAMINHO_*`
- Produces: `imagens.logo_branco(origem: Path, destino: Path) -> Path`

- [ ] Step 1: teste que verifica paleta, geometria e presença dos 6 ficheiros TTF
- [ ] Step 2: correr `pytest testes/test_config.py testes/test_fontes.py -v` → FAIL
- [ ] Step 3: implementar `config.py` com os valores exactos do spec
- [ ] Step 4: implementar `01_fontes.py` — descarrega os 7 TTF (Playfair 400/700/900, SourceSerif4 400/600 + itálico, Inter 400/600) via CSS API com UA legado, grava em `recursos/fontes/`, grava `recursos/fontes/licencas.md`
- [ ] Step 5: implementar `logo_branco()` — converte o branco de fundo em transparente, pixels escuros em branco puro
- [ ] Step 6: correr os testes → PASS
- [ ] Step 7: correr `python build/scripts/01_fontes.py` → 7 TTF + 2 logótipos brancos

### Task 2: Texto — revisão pt-PT dos capítulos existentes

**Files:**
- Create: `conteudo/frontmatter.md`, `conteudo/introducao.md`, `conteudo/cap01.md` … `conteudo/cap13.md`
- Create: `build/lib/texto.py`
- Test: `testes/test_texto.py`

**Interfaces:**
- Produces: `texto.BLOCOS: list[str]`, `texto.SECAO`, `texto.CASO`, `texto.EXERCICIO`, `texto.DIA`, `texto.Capitulo`, `texto.carregar(caminho: Path) -> Capitulo`, `texto.carregar_livro() -> list[Capitulo]`

- [ ] Step 1: teste — parser round-trip, 19 capítulos presentes, sem tokens pt-BR, sem gralhas do spec, exercícios com dias 1–7
- [ ] Step 2: correr → FAIL
- [ ] Step 3: implementar `texto.py` — front-matter `---`, `#`, `##`, `###`, `>`, listas, `:::destaque`, `:::caso`, `:::exercicio`, `[[imagem: tema]]`
- [ ] Step 4: escrever os 13 capítulos revistos + frontmatter + introdução, aplicando a lista de correções do spec §3.1
- [ ] Step 5: correr testes → PASS
- [ ] Step 6: `python build/scripts/00_texto_relatorio.py` → relatório de palavras por capítulo

### Task 3: Texto — capítulos 14–19, Conclusão, Desafio e Caderno

**Files:**
- Create: `conteudo/cap14.md` … `conteudo/cap19.md`, `conteudo/conclusao.md`, `conteudo/desafio7dias.md`, `conteudo/caderno.md`

- [ ] Step 1: teste — 19 capítulos presentes com títulos exactos do spec §3.2; cada um com epígrafe, ≥3 secções, caso e exercício de 7 dias; 700–950 palavras
- [ ] Step 2: correr → FAIL
- [ ] Step 3: escrever os 6 capítulos, Conclusão, Desafio de 7 Dias e Caderno
- [ ] Step 4: correr testes → PASS

### Task 4: Imagens — selecção, descarregamento, tratamento

**Files:**
- Create: `build/lib/imagens.py` (completo), `build/scripts/02_imagens.py`
- Create: `recursos/imagens/selecao.json`
- Test: `testes/test_imagens.py`

**Interfaces:**
- Produces: `imagens.duotone(origem: Path, destino: Path, forca: float) -> Path`, `imagens.recorte(destino: Path, proporcao: float, foco: tuple[float,float]) -> Path`, `imagens.VERIFICADO = {"CC0","Public domain","CC BY"}`

- [ ] Step 1: teste — cada tema tem ≥1 imagem, licença na lista permitida, largura ≥ 1400, atribuição presente
- [ ] Step 2: correr → FAIL
- [ ] Step 3: implementa `duotone()` (luminância → rampa `carvao_2`→`marfim`) e `recorte()`
- [ ] Step 4: rever folhas de contactos, escrever `selecao.json` com 22 entradas
- [ ] Step 5: `python build/scripts/02_imagens.py` — descarrega originais, aplica duotone, grava `creditos.json`
- [ ] Step 6: correr testes → PASS

### Task 5: Capa

**Files:**
- Create: `build/lib/capa.py`, `build/scripts/03_capa.py`
- Test: `testes/test_capa.py`

**Interfaces:**
- Produces: `capa.GERAR_CAPA`, `capa.largura_lomo(n_paginas: int) -> float` (fórmula KDP: páginas × 0.002252 pol), `capa.gerar(n_paginas: int, saida: Path) -> dict[str, Path]`

- [ ] Step 1: teste — frente 2079 × 2906 px, lomo conforme fórmula, verso presente, capa completa = verso+lomo+frente
- [ ] Step 2: correr → FAIL
- [ ] Step 3: implementar frente (gradiente + título + subtítulo + autor), verso (resumo + logótipos brancos), lomo, capa completa
- [ ] Step 4: correr testes → PASS
- [ ] Step 5: renderizar e inspeccionar visualmente a capa

### Task 6: PDF do interior

**Files:**
- Create: `build/lib/pdf_livro.py`, `build/scripts/04_pdf.py`
- Test: `testes/test_pdf.py`

**Interfaces:**
- Produces: `pdf_livro.compilar(documento: list[Capitulo], saida: Path) -> Path`

- [ ] Step 1: teste — página 176 × 246 mm, TOC com 21 entradas e números > 0, fontes embutidas, metadados preenchidos
- [ ] Step 2: correr → FAIL
- [ ] Step 3: implementar `BaseDocTemplate` com 3 templates (frontmatter, abertura de capítulo, corpo), estilos, capitular, caixas de destaque/caso/exercício, imagens, `multiBuild` para TOC
- [ ] Step 4: correr testes → PASS
- [ ] Step 5: renderizar páginas e inspeccionar: capa interna, abertura, texto, exercício, caderno, créditos

### Task 7: EPUB 3

**Files:**
- Create: `build/lib/epub.py`, `build/scripts/05_epub.py`
- Test: `testes/test_epub.py`

**Interfaces:**
- Produces: `epub.compilar(documento: list[Capitulo], saida: Path) -> Path`

- [ ] Step 1: teste — mimetype primeiro e stored, `container.xml`, OPF, `nav.xhtml`, todos os XHTML parseiam, imagens referenciadas existem
- [ ] Step 2: correr → FAIL
- [ ] Step 3: implementar empacotamento com CSS tipográfico, capa, TOC navegável, metadados com editor/produção/apoio
- [ ] Step 4: correr testes → PASS

### Task 8: Pacote KDP e verificação final

**Files:**
- Create: `build/lib/kdp.py`, `build/scripts/06_kdp.py`, `build/scripts/07_verificar.py`
- Create: `entrega/KDP/metadados.txt`, `entrega/KDP/creditos-imagens.txt`
- Test: `testes/test_kdp.py`

**Interfaces:**
- Produces: `kdp.metadados() -> dict`, `kdp.descricao_venda() -> str`, `kdp.palavras_chave() -> list[str]`

- [ ] Step 1: teste — metadados completos, 7 palavras-chave, descrição entre 1200 e 2500 caracteres, todos os ficheiros de entrega presentes
- [ ] Step 2: correr → FAIL
- [ ] Step 3: implementar `kdp.py` e o script de verificação (pypdf/pymupdf: tamanho, dpi, fontes, metadados; lxml: EPUB)
- [ ] Step 4: correr testes → PASS
- [ ] Step 5: `python build/scripts/07_verificar.py` → relatório de entrega sem erros
