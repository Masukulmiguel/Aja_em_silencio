import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';

type Props = {
  percentagem: number;
  tamanho?: number;
  espessura?: number;
  rotulo?: string;
  subrotulo?: string;
};

export function AnelProgresso({
  percentagem,
  tamanho = 88,
  espessura = 8,
  rotulo,
  subrotulo,
}: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const raio = (tamanho - espessura) / 2;
  const circunferencia = 2 * Math.PI * raio;
  const valor = Math.max(0, Math.min(100, percentagem));

  return (
    <View style={{ width: tamanho, height: tamanho }}>
      <Svg width={tamanho} height={tamanho} style={StyleSheet.absoluteFill}>
        <Circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={raio}
          stroke={tema.ondulado}
          strokeWidth={espessura}
          fill="none"
        />
        <Circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={raio}
          stroke={tema.dourado}
          strokeWidth={espessura}
          strokeDasharray={`${circunferencia} ${circunferencia}`}
          strokeDashoffset={circunferencia * (1 - valor / 100)}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${tamanho / 2} ${tamanho / 2})`}
        />
      </Svg>
      <View style={estilos.centro}>
        <Text style={[estilos.valor, { fontFamily: fontes.titulo, color: tema.texto }]}>
          {Math.round(valor)}%
        </Text>
        {rotulo ? (
          <Text style={[estilos.rotulo, { color: tema.textoFraco }]}>{rotulo}</Text>
        ) : null}
        {subrotulo ? (
          <Text style={[estilos.subrotulo, { color: tema.textoFraco }]}>{subrotulo}</Text>
        ) : null}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valor: { fontSize: 20 },
  rotulo: { fontSize: 10, marginTop: 1 },
  subrotulo: { fontSize: 10 },
});
