import { Platform } from 'react-native';

export const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
}) as string;

export const sans = Platform.select({
  ios: 'Helvetica Neue',
  android: 'sans-serif',
  default: 'Helvetica',
}) as string;

export const sansMedio = Platform.select({
  ios: 'Helvetica Neue',
  android: 'sans-serif-medium',
  default: 'Helvetica',
}) as string;

export type Fontes = {
  titulo: string;
  tituloMedio: string;
  tituloRegular: string;
  italico: string;
  script: string;
};

export const fontes: Fontes = {
  titulo: 'PlayfairDisplay_700Bold',
  tituloMedio: 'PlayfairDisplay_600SemiBold',
  tituloRegular: 'PlayfairDisplay_400Regular',
  italico: 'PlayfairDisplay_400Regular_Italic',
  script: 'DancingScript_600SemiBold',
};

export const fontesFallback: Fontes = {
  titulo: serif,
  tituloMedio: serif,
  tituloRegular: serif,
  italico: serif,
  script: serif,
};

export type TamanhoLetra = 'pequeno' | 'medio' | 'grande';

export const tamanhosLetra: Record<TamanhoLetra, number> = {
  pequeno: 15,
  medio: 17,
  grande: 20,
};

export const rotulosTamanho: Record<TamanhoLetra, string> = {
  pequeno: 'Pequeno',
  medio: 'Médio',
  grande: 'Grande',
};

export const ordemTamanhos: TamanhoLetra[] = ['pequeno', 'medio', 'grande'];
