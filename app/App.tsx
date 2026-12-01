import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/auth/AuthProvider';
import { migrarEsquema } from './src/auth/esquema';
import { AppEstadoProvider, useAppEstado } from './src/estado/AppEstado';
import { AuthStack } from './src/navegacao/AuthStack';
import { Navegacao } from './src/navegacao/Navegacao';
import { FontesProvider } from './src/theme/Fontes';
import { paleta } from './src/theme/paleta';

function Conteudo() {
  const { tema, pronto } = useAppEstado();
  const { utilizador, aCarregar } = useAuth();

  if (aCarregar || !pronto) {
    return <View style={{ flex: 1, backgroundColor: paleta.carvao_2 }} />;
  }

  if (!utilizador) {
    return <AuthStack />;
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
        <SQLiteProvider databaseName="aja-em-silencio.db" onInit={migrarEsquema}>
          <AuthProvider>
            <AppEstadoProvider>
              <Conteudo />
            </AppEstadoProvider>
          </AuthProvider>
        </SQLiteProvider>
      </FontesProvider>
    </SafeAreaProvider>
  );
}
