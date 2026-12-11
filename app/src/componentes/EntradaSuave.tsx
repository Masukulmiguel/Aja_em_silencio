import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type Props = {
  children: React.ReactNode;
  atraso?: number;
  deslocamento?: boolean;
  estilo?: StyleProp<ViewStyle>;
};

export function EntradaSuave({
  children,
  atraso = 0,
  deslocamento = true,
  estilo,
}: Props) {
  const [opacidade] = useState(() => new Animated.Value(0));
  const [desloca] = useState(() => new Animated.Value(deslocamento ? 16 : 0));

  useEffect(() => {
    const animacao = Animated.parallel([
      Animated.timing(opacidade, {
        toValue: 1,
        duration: 420,
        delay: atraso,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(desloca, {
        toValue: 0,
        duration: 460,
        delay: atraso,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    animacao.start();
    return () => animacao.stop();
  }, [opacidade, desloca, atraso]);

  return (
    <Animated.View
      style={[
        estilos.base,
        { opacity: opacidade, transform: [{ translateY: desloca }] },
        estilo,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  base: { flex: 1 },
});
