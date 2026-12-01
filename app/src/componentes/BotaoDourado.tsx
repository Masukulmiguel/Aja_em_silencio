import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTema } from '../estado/useTema';
import { sansMedio } from '../theme/tipografia';

type Props = {
  titulo: string;
  onPress: () => void;
  icone?: React.ComponentProps<typeof Ionicons>['name'];
  variante?: 'solido' | 'contorno';
  carregando?: boolean;
  estilo?: StyleProp<ViewStyle>;
  altura?: number;
};

export function BotaoDourado({
  titulo,
  onPress,
  icone,
  variante = 'solido',
  carregando = false,
  estilo,
  altura = 54,
}: Props) {
  const tema = useTema();
  const conteudo = (
    <>
      {carregando ? (
        <ActivityIndicator color={variante === 'solido' ? tema.botaoTexto : tema.dourado} />
      ) : (
        <>
          {icone ? (
            <Ionicons
              name={icone}
              size={18}
              color={variante === 'solido' ? tema.botaoTexto : tema.dourado}
              style={estilos.icone}
            />
          ) : null}
          <Text
            style={[
              estilos.titulo,
              { color: variante === 'solido' ? tema.botaoTexto : tema.dourado },
            ]}
          >
            {titulo}
          </Text>
        </>
      )}
    </>
  );

  if (variante === 'solido') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          estilos.base,
          { height: altura, opacity: pressed ? 0.85 : 1 },
          estilo,
        ]}
      >
        <LinearGradient
          colors={tema.douradoBotao}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[estilos.gradiente, { height: altura }]}
        >
          {conteudo}
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        estilos.base,
        estilos.contorno,
        { height: altura, borderColor: tema.dourado, opacity: pressed ? 0.75 : 1 },
        estilo,
      ]}
    >
      {conteudo}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    borderRadius: 30,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradiente: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: 24,
    width: '100%',
  },
  contorno: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    borderWidth: 1.4,
    backgroundColor: 'transparent',
  },
  icone: { marginRight: 10 },
  titulo: {
    fontFamily: sansMedio,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
