import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppEstadoProvider, useAppEstado } from './src/estado/AppEstado';
import { Navegacao } from './src/navegacao/Navegacao';
import { FontesProvider } from './src/theme/Fontes';
import { paleta } from './src/theme/paleta';

function Conteudo() {
  const { tema, pronto } = useAppEstado();

  if (!pronto) {
    return <View style={{ flex: 1, backgroundColor: paleta.carvao_2 }} />;
  }

  return (
    <>
      <StatusBar style={tema === 'escuro' ? 'light' : 'dark'} />
      <Navegacao />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <FontesProvider>
        <AppEstadoProvider>
          <Conteudo />
        </AppEstadoProvider>
      </FontesProvider>
    </SafeAreaProvider>
  );
}
