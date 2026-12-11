import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnelProgresso } from '../componentes/AnelProgresso';
import { Cabecalho } from '../componentes/Cabecalho';
import { CartaoCapitulo } from '../componentes/CartaoCapitulo';
import { EntradaSuave } from '../componentes/EntradaSuave';
import { capitulos } from '../data/capitulos';
import { useAppEstado } from '../estado/AppEstado';
import { useTema } from '../estado/useTema';
import { useAbrirLeitor } from '../navegacao/hooks';
import type { RootStackParams } from '../navegacao/tipos';
import { useFontes } from '../theme/Fontes';
import { sans } from '../theme/tipografia';

type Props = NativeStackScreenProps<RootStackParams, 'Capitulos'>;

export function Capitulos({ navigation }: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const insets = useSafeAreaInsets();
  const { percentagemGlobal, capitulosConcluidos } = useAppEstado();
  const abrirLeitor = useAbrirLeitor();

  return (
    <EntradaSuave deslocamento={false}>
    <View style={[estilos.ecra, { backgroundColor: tema.fundo }]}>
      <Cabecalho titulo="Capítulos" aoVoltar={() => navigation.goBack()} />
      <FlatList
        data={capitulos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 32,
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CartaoCapitulo texto={item} aoAbrir={abrirLeitor} />
        )}
        ListFooterComponent={
          <View
            style={[
              estilos.progresso,
              { backgroundColor: tema.fundoElevado, borderColor: tema.borda },
            ]}
          >
            <AnelProgresso percentagem={percentagemGlobal} tamanho={92} />
            <View style={estilos.progressoColuna}>
              <Text
                style={[
                  estilos.progressoTitulo,
                  { fontFamily: fontes.titulo, color: tema.texto },
                ]}
              >
                Progresso de Leitura
              </Text>
              <Text style={[estilos.progressoSub, { color: tema.textoSuave }]}>
                {capitulosConcluidos} de 19 capítulos
              </Text>
              <View style={[estilos.trilho, { backgroundColor: tema.ondulado }]}>
                <View
                  style={[
                    estilos.preenchimento,
                    {
                      backgroundColor: tema.dourado,
                      width: `${percentagemGlobal}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        }
      />
    </View>
    </EntradaSuave>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1 },
  progresso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    marginTop: 12,
  },
  progressoColuna: { flex: 1 },
  progressoTitulo: { fontSize: 17 },
  progressoSub: { fontSize: 13, marginTop: 4, fontFamily: sans },
  trilho: {
    height: 6,
    borderRadius: 3,
    marginTop: 12,
    overflow: 'hidden',
  },
  preenchimento: { height: 6, borderRadius: 3 },
});
