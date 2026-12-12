import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import type { Texto } from '../data/tipos';
import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';
import { CartaoVidro } from './CartaoVidro';

type Props = {
  texto: Texto;
  aoAbrir: (id: string) => void;
  atraso?: number;
};

export function LinhaSimples({ texto, aoAbrir, atraso = 0 }: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const rotulo =
    texto.tipo === 'capitulo' ? `${texto.numero}. ${texto.titulo}` : texto.titulo;
  return (
    <CartaoVidro
      onPress={() => aoAbrir(texto.id)}
      atraso={atraso}
      raio={14}
      estilo={estilos.espaco}
      estiloConteudo={estilos.base}
    >
      <Text
        numberOfLines={1}
        style={[
          estilos.rotulo,
          { fontFamily: fontes.tituloRegular, color: tema.texto },
        ]}
      >
        {rotulo}
      </Text>
      <Ionicons name="chevron-forward" size={18} color={tema.textoFraco} />
    </CartaoVidro>
  );
}

const estilos = StyleSheet.create({
  espaco: { marginBottom: 8 },
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 14,
    gap: 12,
  },
  rotulo: { fontSize: 15.5, flex: 1 },
});
