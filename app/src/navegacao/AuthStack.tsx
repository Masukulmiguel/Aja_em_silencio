import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer, type Theme } from '@react-navigation/native';
import React from 'react';

import { CriarConta } from '../ecras/CriarConta';
import { Entrar } from '../ecras/Entrar';
import { useTema } from '../estado/useTema';
import { sans, sansMedio } from '../theme/tipografia';
import type { AuthStackParams } from './tipos';

const Stack = createNativeStackNavigator<AuthStackParams>();

export function AuthStack() {
  const tema = useTema();
  const navegacaoTema: Theme = {
    dark: tema.nome === 'escuro',
    colors: {
      primary: tema.dourado,
      background: tema.fundo,
      card: tema.barra,
      text: tema.texto,
      border: tema.borda,
      notification: tema.dourado,
    },
    fonts: {
      regular: { fontFamily: sans, fontWeight: '400' },
      medium: { fontFamily: sansMedio, fontWeight: '500' },
      bold: { fontFamily: sansMedio, fontWeight: '700' },
      heavy: { fontFamily: sansMedio, fontWeight: '800' },
    },
  };

  return (
    <NavigationContainer theme={navegacaoTema}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: tema.fundo },
          animation: 'slide_from_right',
          animationDuration: 260,
        }}
      >
        <Stack.Screen name="Entrar" component={Entrar} />
        <Stack.Screen name="CriarConta" component={CriarConta} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
