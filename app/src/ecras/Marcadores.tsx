import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartaoCapitulo } from '../componentes/CartaoCapitulo';
import { EntradaSuave } from '../componentes/EntradaSuave';
import { textos } from '../data/capitulos';
import { useAppEstado } from '../estado/AppEstado';
import { useTema } from '../estado/useTema';
import { useAbrirLeitor } from '../navegacao/hooks';
import { useFontes } from '../theme/Fontes';
import { sans } from '../theme/tipografia';

export function Marcadores() {
  const tema = useTema();
  const fontes = useFontes();
  const insets = useSafeAreaInsets();
  const { marcadores, alternarMarcador } = useAppEstado();
  const abrirLeitor = useAbrirLeitor();

  const guardados = useMemo(
    () =>
      marcadores
        .map((id) => textos.find((t) => t.id === id))
        .filter((t): t is (typeof textos)[number] => Boolean(t)),
    [marcadores],
  );

  return (
    <EntradaSuave>
    <View style={[estilos.ecra, { backgroundColor: tema.fundo }]}>
      <View style={[estilos.cabecalho, { paddingTop: insets.top + 14 }]}>
        <Text
          style={[estilos.titulo, { fontFamily: fontes.titulo, color: tema.texto }]}
        >
          Marcadores
        </Text>
        <Text style={[estilos.contagem, { color: tema.textoFraco }]}>
          {guardados.length} guardado{guardados.length === 1 ? '' : 's'}
        </Text>
      </View>

      {guardados.length === 0 ? (
        <View style={estilos.vazio}>
          <Ionicons name="bookmark-outline" size={52} color={tema.textoFraco} />
          <Text style={[estilos.vazioTitulo, { fontFamily: fontes.titulo, color: tema.texto }]}>
            Sem marcadores
          </Text>
          <Text style={[estilos.vazioTexto, { color: tema.textoFraco }]}>
            Toca no ícone de marcador no leitor para guardar um capítulo aqui.
          </Text>
        </View>
      ) : (
        <FlatList
          data={guardados}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: insets.bottom + 32,
          }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <CartaoCapitulo
              texto={item}
              aoAbrir={abrirLeitor}
              marcado
              aoAlternarMarcador={alternarMarcador}
              atraso={index * 55}
            />
          )}
        />
      )}
    </View>
    </EntradaSuave>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1 },
  cabecalho: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  titulo: { fontSize: 26 },
  contagem: { fontSize: 12.5, fontFamily: sans, marginBottom: 4 },
  vazio: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 48,
    gap: 10,
    marginTop: -60,
  },
  vazioTitulo: { fontSize: 20, marginTop: 6 },
  vazioTexto: { fontSize: 13.5, textAlign: 'center', lineHeight: 20, fontFamily: sans },
});
