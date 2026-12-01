/**
 * Gera src/data/capitulos.ts a partir dos Markdown em ../../conteudo.
 * Uso: node scripts/gen-capitulos.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..', '..');
const conteudoDir = path.join(raiz, 'conteudo');
const destino = path.join(raiz, 'app', 'src', 'data', 'capitulos.ts');

const ORDEM = [
  'introducao.md',
  ...Array.from({ length: 19 }, (_, i) => `cap${String(i + 1).padStart(2, '0')}.md`),
  'conclusao.md',
  'desafio7dias.md',
];

function parseFrontmatter(texto) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { campos: {}, corpo: texto };
  const campos = {};
  for (const linha of m[1].split(/\r?\n/)) {
    const i = linha.indexOf(':');
    if (i === -1) continue;
    campos[linha.slice(0, i).trim()] = linha.slice(i + 1).trim();
  }
  return { campos, corpo: texto.slice(m[0].length) };
}

function parseCorpo(corpo) {
  const linhas = corpo.split(/\r?\n/);
  const blocos = [];
  let paragrafo = [];
  let lista = [];
  let caixa = null; // { tipo, linhas }

  const fecharParagrafo = () => {
    if (paragrafo.length) {
      blocos.push({ tipo: 'paragrafo', texto: paragrafo.join(' ').trim() });
      paragrafo = [];
    }
  };
  const fecharLista = () => {
    if (lista.length) {
      blocos.push({ tipo: 'lista', itens: lista });
      lista = [];
    }
  };
  const fecharTudo = () => {
    fecharParagrafo();
    fecharLista();
  };

  for (const linhaBruta of linhas) {
    const linha = linhaBruta.trimEnd();

    if (caixa) {
      if (/^:::\s*$/.test(linha)) {
        const conteudo = caixa.linhas.filter((l) => l.trim() !== '');
        if (caixa.tipo === 'exercicio') {
          blocos.push({
            tipo: 'exercicio',
            titulo: (conteudo[0] || '').trim(),
            linhas: conteudo.slice(1).map((l) => l.trim()),
          });
        } else if (caixa.tipo === 'caso') {
          blocos.push({ tipo: 'caso', texto: conteudo.join(' ').trim() });
        } else {
          blocos.push({ tipo: 'destaque', texto: conteudo.join(' ').trim() });
        }
        caixa = null;
      } else {
        caixa.linhas.push(linha);
      }
      continue;
    }

    const abrir = linha.match(/^:::(destaque|exercicio|caso)\s*$/);
    if (abrir) {
      fecharTudo();
      caixa = { tipo: abrir[1], linhas: [] };
      continue;
    }

    if (linha.trim() === '') {
      fecharTudo();
      continue;
    }

    const h3 = linha.match(/^###\s+(.*)$/);
    if (h3) {
      fecharTudo();
      blocos.push({ tipo: 'subtitulo', texto: h3[1].trim() });
      continue;
    }

    const h2 = linha.match(/^##\s+(.*)$/);
    if (h2) {
      fecharTudo();
      blocos.push({ tipo: 'titulo', texto: h2[1].trim() });
      continue;
    }

    const cit = linha.match(/^>\s?(.*)$/);
    if (cit) {
      fecharTudo();
      blocos.push({ tipo: 'citacao', texto: cit[1].trim() });
      continue;
    }

    const item = linha.match(/^\d+\.\s+(.*)$/);
    if (item) {
      fecharParagrafo();
      lista.push(item[1].trim());
      continue;
    }

    const itemBullet = linha.match(/^[-*]\s+(.*)$/);
    if (itemBullet) {
      fecharParagrafo();
      lista.push(itemBullet[1].trim());
      continue;
    }

    if (lista.length) {
      lista[lista.length - 1] = `${lista[lista.length - 1]} ${linha.trim()}`;
      continue;
    }

    paragrafo.push(linha.trim());
  }

  if (caixa) {
    // caixa sem fecho: trata como destaque
    const conteudo = caixa.linhas.filter((l) => l.trim() !== '');
    blocos.push({ tipo: 'destaque', texto: conteudo.join(' ').trim() });
  }
  fecharTudo();
  return blocos;
}

function licaoDe(campos) {
  const base = campos.epigrafe || campos.fecho || '';
  if (!base) return '';
  const limpo = base.replace(/\s+/g, ' ').trim();
  return limpo.length > 78 ? `${limpo.slice(0, 75).trimEnd()}...` : limpo;
}

const textos = [];
for (const nome of ORDEM) {
  const caminho = path.join(conteudoDir, nome);
  if (!fs.existsSync(caminho)) {
    console.error(`falta: ${nome}`);
    process.exit(1);
  }
  const bruto = fs.readFileSync(caminho, 'utf8');
  const { campos, corpo } = parseFrontmatter(bruto);
  const tipo =
    campos.tipo === 'capitulo'
      ? 'capitulo'
      : campos.tipo === 'introducao'
        ? 'introducao'
        : campos.tipo === 'conclusao'
          ? 'conclusao'
          : 'desafio';
  const id = nome.replace(/\.md$/, '');
  const texto = {
    id,
    tipo,
    titulo: campos.titulo || id,
    imagem: campos.imagem || 'capa',
    blocos: parseCorpo(corpo),
  };
  if (campos.numero) texto.numero = Number(campos.numero);
  if (campos.epigrafe) texto.epigrafe = campos.epigrafe;
  if (campos.epigrafe_autor) texto.epigrafeAutor = campos.epigrafe_autor;
  if (campos.fecho) texto.fecho = campos.fecho;
  const licao = licaoDe(campos);
  if (licao) texto.licao = licao;
  textos.push(texto);
}

const cabecalho = `// Gerado por scripts/gen-capitulos.mjs a partir dos Markdown em conteudo/.
// Não editar manualmente.
import type { Texto } from './tipos';

export const textos: Texto[] = `;

const corpo = `${JSON.stringify(textos, null, 2)};

export const capitulos = textos.filter((t) => t.tipo === 'capitulo') as Texto[];

export const extras = textos.filter((t) => t.tipo !== 'capitulo');

export function obterTexto(id: string): Texto | undefined {
  return textos.find((t) => t.id === id);
}
`;

fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, `${cabecalho}${corpo}`, 'utf8');
console.log(`ok: ${textos.length} textos -> ${destino}`);
