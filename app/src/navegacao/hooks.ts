import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { AbasParams, RootStackParams } from './tipos';

export function useAbrirLeitor(): (id: string) => void {
  const navegacao = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  return useCallback((id: string) => navegacao.navigate('Leitor', { id }), [navegacao]);
}

export function useAbrirCapitulos(): () => void {
  const navegacao = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  return useCallback(() => navegacao.navigate('Capitulos'), [navegacao]);
}

export function useIrParaAba(): (aba: keyof AbasParams) => void {
  const navegacao = useNavigation<BottomTabNavigationProp<AbasParams>>();
  return useCallback(
    (aba: keyof AbasParams) => navegacao.navigate(aba),
    [navegacao],
  );
}
