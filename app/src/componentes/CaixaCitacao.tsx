import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';
import { sans } from '../theme/tipografia';

type Props = {
  texto: string;
  autor?: string;
  variante?: 'dourada' | 'destaque';
};

export function CaixaCitacao({ texto, autor, variante = 'dourada' }: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const dourada = variante === 'dourada';
  return (
    <View
      style={[
        estilos.base,
        {
          backgroundColor: dourada ? 'rgba(185, 139, 60, 0.10)' : tema.ondulado,
          borderColor: dourada ? tema.dourado : tema.borda,
          borderLeftWidth: dourada ? 3 : 3,
        },
      ]}
    >
      <Text
        style={[
          estilos.texto,
          {
            fontFamily: dourada ? fontes.italico : fontes.tituloRegular,
            color: dourada ? tema.douradoTexto : tema.textoSuave,
          },
        ]}
      >
        {texto}
      </Text>
      {autor ? <Text style={[estilos.autor, { color: tema.textoFraco }]}>— {autor}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  base: {
    borderRadius: 10,
    borderWidth: 1,
    borderLeftWidth: 3,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginVertical: 14,
  },
  texto: { fontSize: 15.5, lineHeight: 24, fontStyle: 'italic', textAlign: 'center' },
  autor: { fontSize: 11.5, marginTop: 8, textAlign: 'center', fontFamily: sans },
});
