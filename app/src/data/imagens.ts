import type { ImageSourcePropType } from 'react-native';

import capa from '../../assets/imagens/capa.jpg';
import calaBoca from '../../assets/imagens/cala_boca.jpg';
import disciplina from '../../assets/imagens/disciplina.jpg';
import permissao from '../../assets/imagens/permissao.jpg';
import sonhos from '../../assets/imagens/sonhos.jpg';
import foco from '../../assets/imagens/foco.jpg';
import medo from '../../assets/imagens/medo.jpg';
import rotina from '../../assets/imagens/rotina.jpg';
import resposta from '../../assets/imagens/resposta.jpg';
import resultado from '../../assets/imagens/resultado.jpg';
import dezVezes from '../../assets/imagens/10x.jpg';
import ruido from '../../assets/imagens/ruido.jpg';
import solidao from '../../assets/imagens/solidao.jpg';
import dizerNao from '../../assets/imagens/dizer_nao.jpg';
import discussao from '../../assets/imagens/discussao.jpg';
import construirSegredo from '../../assets/imagens/construir_segredo.jpg';
import dinheiro from '../../assets/imagens/dinheiro.jpg';
import agricultor from '../../assets/imagens/agricultor.jpg';
import silencioAcaba from '../../assets/imagens/silencio_acaba.jpg';
import imparavel from '../../assets/imagens/imparavel.jpg';
import conclusao from '../../assets/imagens/conclusao.jpg';
import textura from '../../assets/imagens/textura.jpg';

export const imagens: Record<string, ImageSourcePropType> = {
  capa,
  cala_boca: calaBoca,
  disciplina,
  permissao,
  sonhos,
  foco,
  medo,
  rotina,
  resposta,
  resultado,
  '10x': dezVezes,
  ruido,
  solidao,
  dizer_nao: dizerNao,
  discussao,
  construir_segredo: construirSegredo,
  dinheiro,
  agricultor,
  silencio_acaba: silencioAcaba,
  imparavel,
  conclusao,
  textura,
};

export function imagemDe(tema: string): ImageSourcePropType {
  return imagens[tema] ?? imagens.capa;
}
