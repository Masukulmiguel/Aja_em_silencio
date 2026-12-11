import { Ionicons } from '@expo/vector-icons';
import {
  createBottomTabNavigator,
  type BottomTabScreenProps,
} from '@react-navigation/bottom-tabs';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { NavigationContainer, type Theme } from '@react-navigation/native';
import React from 'react';

import { Biblioteca } from '../ecras/Biblioteca';
import { Capitulos } from '../ecras/Capitulos';
import { Definicoes } from '../ecras/Definicoes';
import { Inicio } from '../ecras/Inicio';
import { Leitor } from '../ecras/Leitor';
import { Marcadores } from '../ecras/Marcadores';
import { useTema } from '../estado/useTema';
import { sans, sansMedio } from '../theme/tipografia';
import type { AbasParams, RootStackParams } from './tipos';

const Tab = createBottomTabNavigator<AbasParams>();
const Stack = createNativeStackNavigator<RootStackParams>();

const ICONES: Record<
  keyof AbasParams,
  { activo: React.ComponentProps<typeof Ionicons>['name']; inactivo: React.ComponentProps<typeof Ionicons>['name']; titulo: string }
> = {
  Inicio: { activo: 'home', inactivo: 'home-outline', titulo: 'Início' },
  Biblioteca: { activo: 'book', inactivo: 'book-outline', titulo: 'Biblioteca' },
  Marcadores: { activo: 'bookmark', inactivo: 'bookmark-outline', titulo: 'Marcadores' },
  Definicoes: { activo: 'settings', inactivo: 'settings-outline', titulo: 'Definições' },
};

function Abas() {
  const tema = useTema();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: tema.dourado,
        tabBarInactiveTintColor: tema.textoFraco,
        tabBarStyle: {
          backgroundColor: tema.barra,
          borderTopColor: tema.borda,
          borderTopWidth: 0.5,
        },
        tabBarLabelStyle: { fontSize: 10.5, fontFamily: sans },
        tabBarItemStyle: { paddingTop: 6 },
        title: ICONES[route.name as keyof AbasParams].titulo,
        tabBarIcon: ({ focused, color, size }) => {
          const entrada = ICONES[route.name as keyof AbasParams];
          return (
            <Ionicons name={focused ? entrada.activo : entrada.inactivo} size={size} color={color} />
          );
        },
      })}
    >
      <Tab.Screen name="Inicio" component={Inicio} />
      <Tab.Screen name="Biblioteca" component={Biblioteca} />
      <Tab.Screen name="Marcadores" component={Marcadores} />
      <Tab.Screen name="Definicoes" component={Definicoes} />
    </Tab.Navigator>
  );
}

export function Navegacao() {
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
        }}
      >
        <Stack.Screen name="Abas" component={Abas} />
        <Stack.Screen
          name="Capitulos"
          component={Capitulos}
          options={{ animation: 'slide_from_right', animationDuration: 260 }}
        />
        <Stack.Screen
          name="Leitor"
          component={Leitor}
          options={{ animation: 'slide_from_right', animationDuration: 260 }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export type AbasProps<T extends keyof AbasParams> = BottomTabScreenProps<AbasParams, T>;
export type RootProps<T extends keyof RootStackParams> = NativeStackScreenProps<
  RootStackParams,
  T
>;
