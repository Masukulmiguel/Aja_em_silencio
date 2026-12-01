export const paleta = {
  carvao: '#14161A',
  carvao_2: '#0D0F12',
  marfim: '#F7F4EE',
  tinta: '#1A1A1A',
  ambar: '#B98B3C',
  ardosia: '#5A5F66',
} as const;

export const douradoClaro = '#E3C078';
export const douradoEscuro = '#B98B3C';

export type Tema = {
  nome: 'escuro' | 'claro';
  fundo: string;
  fundoElevado: string;
  fundoSuave: string;
  texto: string;
  textoSuave: string;
  textoFraco: string;
  dourado: string;
  douradoTexto: string;
  douradoBotao: [string, string];
  botaoTexto: string;
  borda: string;
  barra: string;
  sombra: string;
  ondulado: string;
};

export const temaEscuro: Tema = {
  nome: 'escuro',
  fundo: paleta.carvao_2,
  fundoElevado: paleta.carvao,
  fundoSuave: '#1B1E23',
  texto: paleta.marfim,
  textoSuave: '#D8D3C8',
  textoFraco: paleta.ardosia,
  dourado: paleta.ambar,
  douradoTexto: douradoClaro,
  douradoBotao: [douradoClaro, paleta.ambar],
  botaoTexto: paleta.carvao_2,
  borda: 'rgba(247, 244, 238, 0.10)',
  barra: '#0A0C0E',
  sombra: 'rgba(0, 0, 0, 0.45)',
  ondulado: 'rgba(247, 244, 238, 0.06)',
};

export const temaClaro: Tema = {
  nome: 'claro',
  fundo: paleta.marfim,
  fundoElevado: '#FFFFFF',
  fundoSuave: '#EFEAE0',
  texto: paleta.tinta,
  textoSuave: '#3D3D3D',
  textoFraco: paleta.ardosia,
  dourado: paleta.ambar,
  douradoTexto: paleta.tinta,
  douradoBotao: [douradoClaro, paleta.ambar],
  botaoTexto: paleta.tinta,
  borda: 'rgba(26, 26, 26, 0.12)',
  barra: '#FFFFFF',
  sombra: 'rgba(26, 26, 26, 0.12)',
  ondulado: 'rgba(26, 26, 26, 0.05)',
};
