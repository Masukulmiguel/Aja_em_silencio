import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { paleta } from '../theme/paleta';
import { sans } from '../theme/tipografia';

const imagem = require('../../assets/inicializacao.png');

type Props = {
  mensagem?: string;
  variante?: 'ecra' | 'sobreposicao';
};

export function EcraCarregamento({
  mensagem = 'A preparar a tua leitura…',
  variante = 'ecra',
}: Props) {
  const [brilho] = useState(() => new Animated.Value(0));
  const [escala] = useState(() => new Animated.Value(0.96));

  useEffect(() => {
    const ciclo = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(brilho, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(escala, {
            toValue: 1.03,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(brilho, {
            toValue: 0.55,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(escala, {
            toValue: 0.96,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    ciclo.start();
    return () => ciclo.stop();
  }, [brilho, escala]);

  const ecra = variante === 'ecra';

  return (
    <View
      style={[
        estilos.base,
        ecra ? estilos.ecra : estilos.sobreposicao,
        !ecra && estilos.sobreposicaoFundo,
      ]}
    >
      <Animated.View
        style={[estilos.imagemCaixa, { opacity: brilho, transform: [{ scale: escala }] }]}
      >
        <Image source={imagem} style={estilos.imagem} resizeMode="contain" />
      </Animated.View>
      <Text style={estilos.mensagem}>{mensagem}</Text>
      <ActivityIndicator color={paleta.ambar} style={estilos.indicador} />
    </View>
  );
}

const estilos = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  ecra: { flex: 1, backgroundColor: paleta.carvao_2 },
  sobreposicao: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: 32,
  },
  sobreposicaoFundo: { backgroundColor: 'rgba(13, 15, 18, 0.94)' },
  imagemCaixa: { alignItems: 'center', justifyContent: 'center' },
  imagem: { width: 216, height: 234 },
  mensagem: {
    color: paleta.marfim,
    fontFamily: sans,
    fontSize: 14,
    letterSpacing: 0.4,
    marginTop: 26,
    textAlign: 'center',
    opacity: 0.9,
  },
  indicador: { marginTop: 16 },
});
