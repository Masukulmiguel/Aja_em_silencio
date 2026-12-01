import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotaoDourado } from '../componentes/BotaoDourado';
import { CapaLivro } from '../componentes/CapaLivro';
import { LinhaSimples } from '../componentes/LinhaSimples';
import { capitulos, extras, obterTexto } from '../data/capitulos';
import { useAppEstado } from '../estado/AppEstado';
import { useTema } from '../estado/useTema';
import { useAbrirLeitor } from '../navegacao/hooks';
import { useFontes } from '../theme/Fontes';
import { sans } from '../theme/tipografia';

function normalizar(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function Biblioteca() {
  const tema = useTema();
  const fontes = useFontes();
  const insets = useSafeAreaInsets();
  const { ultimoId } = useAppEstado();
  const abrirLeitor = useAbrirLeitor();
  const [pesquisa, setPesquisa] = useState('');

  const filtro = normalizar(pesquisa);
  const capitulosVisiveis = useMemo(
    () =>
      filtro === ''
        ? capitulos
        : capitulos.filter((c) => normalizar(c.titulo).includes(filtro)),
    [filtro],
  );
  const extrasVisiveis = useMemo(
    () =>
      filtro === ''
        ? extras
        : extras.filter((t) => normalizar(t.titulo).includes(filtro)),
    [filtro],
  );
  const textoActual = obterTexto(ultimoId) ?? capitulos[0];
  const semResultados =
    filtro !== '' && capitulosVisiveis.length === 0 && extrasVisiveis.length === 0;

  return (
    <ScrollView
      style={[estilos.ecra, { backgroundColor: tema.fundo }]}
      contentContainerStyle={{
        paddingTop: insets.top + 14,
        paddingBottom: 32,
        paddingHorizontal: 20,
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[estilos.cabecalho, { fontFamily: fontes.titulo, color: tema.texto }]}>
        Biblioteca
      </Text>

      <View
        style={[
          estilos.pesquisa,
          { backgroundColor: tema.fundoElevado, borderColor: tema.borda },
        ]}
      >
        <Ionicons name="search" size={17} color={tema.textoFraco} />
        <TextInput
          value={pesquisa}
          onChangeText={setPesquisa}
          placeholder="Pesquisar..."
          placeholderTextColor={tema.textoFraco}
          style={[estilos.pesquisaTexto, { color: tema.texto }]}
          returnKeyType="search"
          autoCorrect={false}
        />
        {pesquisa !== '' ? (
          <Ionicons
            name="close-circle"
            size={17}
            color={tema.textoFraco}
            onPress={() => setPesquisa('')}
          />
        ) : null}
      </View>

      <View style={estilos.capaArea}>
        <CapaLivro largura={214} altura={300} />
        <Text style={[estilos.autorCapa, { color: tema.textoFraco }]}>
          Adão Xavier H. António
        </Text>
      </View>

      <BotaoDourado
        titulo="Continuar a Ler"
        icone="play"
        onPress={() => abrirLeitor(textoActual.id)}
        estilo={estilos.botao}
      />

      {semResultados ? (
        <Text style={[estilos.semResultados, { color: tema.textoFraco }]}>
          Nenhum capítulo corresponde a “{pesquisa.trim()}”.
        </Text>
      ) : null}

      {capitulosVisiveis.length > 0 ? (
        <>
          <Text style={[estilos.tituloSeccao, { fontFamily: fontes.titulo, color: tema.texto }]}>
            Capítulos
          </Text>
          {capitulosVisiveis.map((cap) => (
            <LinhaSimples key={cap.id} texto={cap} aoAbrir={abrirLeitor} />
          ))}
        </>
      ) : null}

      {extrasVisiveis.length > 0 ? (
        <>
          <Text style={[estilos.tituloSeccao, { fontFamily: fontes.titulo, color: tema.texto }]}>
            Outros Textos
          </Text>
          {extrasVisiveis.map((t) => (
            <LinhaSimples key={t.id} texto={t} aoAbrir={abrirLeitor} />
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1 },
  cabecalho: { fontSize: 24, textAlign: 'center', marginBottom: 16 },
  pesquisa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    height: 46,
  },
  pesquisaTexto: { flex: 1, fontSize: 15, fontFamily: sans, paddingVertical: 0 },
  capaArea: { alignItems: 'center', marginTop: 26, marginBottom: 22 },
  autorCapa: { fontSize: 12.5, marginTop: 12, letterSpacing: 0.5 },
  botao: { marginBottom: 8 },
  semResultados: { fontSize: 14, textAlign: 'center', marginVertical: 24, fontFamily: sans },
  tituloSeccao: { fontSize: 20, marginTop: 22, marginBottom: 2 },
});
