import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTema } from '../estado/useTema';

const LARGURA_ECRA = Dimensions.get('window').width;

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  atraso?: number;
  raio?: number;
  estilo?: StyleProp<ViewStyle>;
  estiloConteudo?: StyleProp<ViewStyle>;
};

export function CartaoVidro({
  children,
  onPress,
  atraso = 0,
  raio = 16,
  estilo,
  estiloConteudo,
}: Props) {
  const tema = useTema();
  const escuro = tema.nome === 'escuro';
  const [entrada] = useState(() => new Animated.Value(0));
  const [pressao] = useState(() => new Animated.Value(0));
  const [varredura] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animacao = Animated.parallel([
      Animated.timing(entrada, {
        toValue: 1,
        duration: 460,
        delay: atraso,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(atraso + 340),
        Animated.timing(varredura, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]);
    animacao.start();
    return () => animacao.stop();
  }, [atraso, entrada, varredura]);

  const pressionar = () => {
    Animated.spring(pressao, {
      toValue: 1,
      useNativeDriver: true,
      speed: 42,
      bounciness: 5,
    }).start();
    varredura.stopAnimation();
    varredura.setValue(0);
    Animated.timing(varredura, {
      toValue: 1,
      duration: 720,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  const largar = () => {
    Animated.spring(pressao, {
      toValue: 0,
      useNativeDriver: true,
      speed: 32,
      bounciness: 8,
    }).start();
  };

  const translateXVarredura = varredura.interpolate({
    inputRange: [0, 1],
    outputRange: [-220, LARGURA_ECRA + 220],
  });
  const escalaPressao = pressao.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.975],
  });
  const escalaEntrada = entrada.interpolate({
    inputRange: [0, 1],
    outputRange: [0.97, 1],
  });
  const deslocaEntrada = entrada.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  const superficie = (
    <Animated.View
      style={[
        estilos.superficie,
        { borderRadius: raio },
        escuro ? estilos.vidroEscuro : estilos.vidroClaro,
        { transform: [{ scale: escalaPressao }] },
      ]}
    >
      <LinearGradient
        colors={
          escuro
            ? ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0)']
            : ['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.55)', 'rgba(255,255,255,0.2)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0.6, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={
          escuro
            ? ['rgba(255,255,255,0)', 'rgba(255,255,255,0.55)', 'rgba(255,255,255,0)']
            : ['rgba(255,255,255,0)', 'rgba(255,255,255,1)', 'rgba(255,255,255,0)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={estilos.luzSuperior}
        pointerEvents="none"
      />
      <Animated.View
        style={[
          estilos.varredura,
          { transform: [{ translateX: translateXVarredura }, { rotate: '-16deg' }] },
        ]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={
            escuro
              ? ['rgba(255,255,255,0)', 'rgba(255,255,255,0.20)', 'rgba(255,255,255,0)']
              : ['rgba(185,139,60,0)', 'rgba(185,139,60,0.18)', 'rgba(185,139,60,0)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <View style={estiloConteudo}>{children}</View>
    </Animated.View>
  );

  return (
    <Animated.View
      style={[
        {
          opacity: entrada,
          transform: [{ translateY: deslocaEntrada }, { scale: escalaEntrada }],
        },
        escuro ? estilos.sombraEscura : estilos.sombraClara,
        estilo,
      ]}
    >
      {onPress ? (
        <Pressable onPress={onPress} onPressIn={pressionar} onPressOut={largar}>
          {superficie}
        </Pressable>
      ) : (
        superficie
      )}
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  sombraEscura: {
    shadowColor: '#000000',
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  sombraClara: {
    shadowColor: '#2A2A2A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  superficie: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  vidroEscuro: {
    backgroundColor: 'rgba(247,244,238,0.055)',
    borderColor: 'rgba(247,244,238,0.16)',
    borderTopColor: 'rgba(255,255,255,0.30)',
  },
  vidroClaro: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderColor: 'rgba(255,255,255,0.95)',
    borderTopColor: 'rgba(255,255,255,1)',
  },
  luzSuperior: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
  },
  varredura: {
    position: 'absolute',
    top: -50,
    bottom: -50,
    left: 0,
    width: 150,
  },
});
