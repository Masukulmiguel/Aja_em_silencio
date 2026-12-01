import { createContext, useContext, useMemo } from 'react';
import { useFonts } from 'expo-font';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_400Regular_Italic,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import { DancingScript_600SemiBold } from '@expo-google-fonts/dancing-script';

import { fontes, fontesFallback, type Fontes } from './tipografia';

const Contexto = createContext<Fontes>(fontesFallback);

export function FontesProvider({ children }: { children: React.ReactNode }) {
  const [ok] = useFonts({
    PlayfairDisplay_700Bold,
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_400Regular,
    PlayfairDisplay_400Regular_Italic,
    DancingScript_600SemiBold,
  });
  const valor = useMemo(() => (ok ? fontes : fontesFallback), [ok]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useFontes(): Fontes {
  return useContext(Contexto);
}
