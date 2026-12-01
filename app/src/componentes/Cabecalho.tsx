import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';

type Props = {
  titulo: string;
  aoVoltar?: () => void;
  direita?: React.ReactNode;
  subtitulo?: string;
};

export function Cabecalho({ titulo, aoVoltar, direita, subtitulo }: Props) {
  const tema = useTema();
  const fontes = useFontes();
  return (
    <View style={[estilos.base, { borderBottomColor: tema.borda }]}>
      <View style={estilos.lado}>
        {aoVoltar ? (
          <Pressable
            onPress={aoVoltar}
            hitSlop={12}
            style={({ pressed }) => [estilos.botao, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name="chevron-back" size={26} color={tema.dourado} />
          </Pressable>
        ) : null}
      </View>
      <View style={estilos.centro}>
        <Text
          numberOfLines={1}
          style={[estilos.titulo, { fontFamily: fontes.titulo, color: tema.texto }]}
        >
          {titulo}
        </Text>
        {subtitulo ? (
          <Text style={[estilos.subtitulo, { color: tema.textoFraco }]}>{subtitulo}</Text>
        ) : null}
      </View>
      <View style={[estilos.lado, estilos.direita]}>{direita}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  lado: { width: 44, justifyContent: 'center' },
  direita: { alignItems: 'flex-end' },
  centro: { flex: 1, alignItems: 'center' },
  botao: { padding: 4 },
  titulo: { fontSize: 21, textAlign: 'center' },
  subtitulo: { fontSize: 11.5, marginTop: 2, letterSpacing: 0.4 },
});
