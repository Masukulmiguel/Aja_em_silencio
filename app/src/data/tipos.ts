export type TipoTexto = 'introducao' | 'capitulo' | 'conclusao' | 'desafio';

export type Bloco =
  | { tipo: 'titulo'; texto: string }
  | { tipo: 'subtitulo'; texto: string }
  | { tipo: 'paragrafo'; texto: string }
  | { tipo: 'lista'; itens: string[] }
  | { tipo: 'citacao'; texto: string }
  | { tipo: 'destaque'; texto: string }
  | { tipo: 'caso'; texto: string }
  | { tipo: 'exercicio'; titulo: string; linhas: string[] };

export type Texto = {
  id: string;
  tipo: TipoTexto;
  numero?: number;
  titulo: string;
  epigrafe?: string;
  epigrafeAutor?: string;
  imagem: string;
  fecho?: string;
  licao?: string;
  blocos: Bloco[];
};

export type Capitulo = Texto & { tipo: 'capitulo'; numero: number };
