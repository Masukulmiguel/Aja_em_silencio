import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { imagemDe } from '../data/imagens';
import type { Texto } from '../data/tipos';
import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';
import { sans } from '../theme/tipografia';
import { CartaoVidro } from './CartaoVidro';

type Props = {
  texto: Texto;
  aoAbrir: (id: string) => void;
  marcado?: boolean;
  aoAlternarMarcador?: (id: string) => void;
  atraso?: number;
};

export function CartaoCapitulo({
  texto,
  aoAbrir,
  marcado,
  aoAlternarMarcador,
  atraso = 0,
}: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const rotulo =
    texto.tipo === 'capitulo' ? `${texto.numero}. ${texto.titulo}` : texto.titulo;

  return (
    <CartaoVidro
      onPress={() => aoAbrir(texto.id)}
      atraso={atraso}
      raio={16}
      estilo={estilos.espaco}
      estiloConteudo={estilos.base}
    >
      <Image source={imagemDe(texto.imagem)} style={estilos.miniatura} />
      <View style={estilos.conteudo}>
        <Text
          numberOfLines={2}
          style={[estilos.titulo, { fontFamily: fontes.tituloMedio, color: tema.texto }]}
        >
          {rotulo}
        </Text>
        {texto.licao ? (
          <Text numberOfLines={2} style={[estilos.licao, { color: tema.textoFraco }]}>
            Liçâo: {texto.licao}
          </Text>
        ) : null}
      </View>
      {aoAlternarMarcador ? (
        <Pressable hitSlop={10} onPress={() => aoAlternarMarcador(texto.id)}>
          <Ionicons
            name={marcado ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={marcado ? tema.dourado : tema.textoFraco}
          />
        </Pressable>
      ) : (
        <Ionicons name="chevron-forward" size={20} color={tema.textoFraco} />
      )}
    </CartaoVidro>
  );
}

const estilos = StyleSheet.create({
  espaco: { marginBottom: 12 },
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 12,
  },
  miniatura: { width: 62, height: 62, borderRadius: 10, backgroundColor: '#0D0F12' },
  conteudo: { flex: 1 },
  titulo: { fontSize: 15.5, lineHeight: 20 },
  licao: { fontSize: 12, marginTop: 3, lineHeight: 16, fontFamily: sans },
});
