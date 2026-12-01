import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';

type Props = {
  largura: number;
  altura: number;
};

export function CapaLivro({ largura, altura }: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const escala = largura / 220;

  return (
    <View
      style={[
        estilos.moldura,
        { width: largura, height: altura, shadowColor: tema.sombra },
      ]}
    >
      <View style={estilos.superior}>
        <Text style={[estilos.ajaEm, { fontFamily: fontes.tituloRegular, fontSize: 20 * escala }]}>
          Aja em
        </Text>
        <Text
          style={[
            estilos.silencio,
            { fontFamily: fontes.titulo, fontSize: 42 * escala, color: tema.dourado },
          ]}
        >
          Silêncio
        </Text>
        <View style={[estilos.linha, { backgroundColor: tema.dourado }]} />
        <Text
          style={[
            estilos.subtitulo,
            { fontFamily: fontes.italico, fontSize: 9.5 * escala },
          ]}
        >
          O guia para alcançar os teus objetivos{'\n'}10 vezes mais rápido que a maioria
        </Text>
      </View>
      <View style={estilos.inferior}>
        <Text style={[estilos.autor, { fontFamily: fontes.tituloRegular, fontSize: 12 * escala }]}>
          Adão Xavier H. António
        </Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  moldura: {
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#0D0F12',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(185, 139, 60, 0.55)',
    shadowOpacity: 0.5,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  superior: {
    alignItems: 'center',
    paddingTop: '18%',
    paddingHorizontal: 12,
  },
  linha: {
    width: 64,
    height: 1.5,
    marginVertical: 12,
    opacity: 0.9,
  },
  ajaEm: { color: '#F7F4EE', letterSpacing: 1 },
  silencio: { letterSpacing: 1 },
  subtitulo: {
    color: '#F7F4EE',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 15,
    opacity: 0.92,
  },
  inferior: { alignItems: 'center', paddingBottom: 20 },
  autor: { color: '#F7F4EE', letterSpacing: 0.6, opacity: 0.95 },
});
