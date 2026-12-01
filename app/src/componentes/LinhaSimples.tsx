import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Texto } from '../data/tipos';
import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';

type Props = {
  texto: Texto;
  aoAbrir: (id: string) => void;
};

export function LinhaSimples({ texto, aoAbrir }: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const rotulo =
    texto.tipo === 'capitulo' ? `${texto.numero}. ${texto.titulo}` : texto.titulo;
  return (
    <Pressable
      onPress={() => aoAbrir(texto.id)}
      style={({ pressed }) => [
        estilos.base,
        { borderBottomColor: tema.borda, opacity: pressed ? 0.6 : 1 },
      ]}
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
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  rotulo: { fontSize: 15.5, flex: 1 },
});
