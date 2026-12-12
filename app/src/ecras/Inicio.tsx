import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ImageBackground, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotaoDourado } from '../componentes/BotaoDourado';
import { EntradaSuave } from '../componentes/EntradaSuave';
import { LinhaSimples } from '../componentes/LinhaSimples';
import { capitulos, obterTexto } from '../data/capitulos';
import { imagemDe } from '../data/imagens';
import { useAppEstado } from '../estado/AppEstado';
import { useTema } from '../estado/useTema';
import { useAbrirCapitulos, useAbrirLeitor } from '../navegacao/hooks';
import { useFontes } from '../theme/Fontes';
import { sans, sansMedio } from '../theme/tipografia';

export function Inicio() {
  const tema = useTema();
  const fontes = useFontes();
  const insets = useSafeAreaInsets();
  const { percentagemGlobal, ultimoId } = useAppEstado();
  const abrirLeitor = useAbrirLeitor();
  const abrirCapitulos = useAbrirCapitulos();
  const principais = capitulos.slice(0, 5);
  const textoActual = obterTexto(ultimoId) ?? capitulos[0];

  return (
    <EntradaSuave>
      <ScrollView
        style={[estilos.ecra, { backgroundColor: tema.fundo }]}
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
      <ImageBackground
        source={imagemDe('capa')}
        style={[estilos.hero, { paddingTop: insets.top + 20 }]}
        imageStyle={estilos.heroImagem}
      >
        <LinearGradient
          colors={['rgba(13,15,18,0.45)', 'rgba(13,15,18,0.72)', '#0D0F12']}
          style={StyleSheet.absoluteFill}
        />
        <View style={estilos.heroConteudo}>
          <Text style={[estilos.script, { fontFamily: fontes.script }]}>
            Lê. Reflete. Conquista.
          </Text>
          <Text style={[estilos.titulo, { fontFamily: fontes.titulo }]}>
            Aja em{' '}
            <Text style={{ color: tema.dourado }}>Silêncio</Text>
          </Text>
          <Text style={[estilos.subtitulo, { fontFamily: fontes.italico }]}>
            O guia para alcançar os teus objetivos{'\n'}10 vezes mais rápido que a maioria
          </Text>
          <View style={estilos.linhaDourada} />
          <BotaoDourado
            titulo="Continuar a Ler"
            icone="book-outline"
            onPress={() => abrirLeitor(textoActual.id)}
            estilo={estilos.botao}
          />
          <BotaoDourado
            titulo="Ver Índice"
            icone="list-outline"
            variante="contorno"
            onPress={abrirCapitulos}
            altura={48}
            estilo={[estilos.botao, estilos.botaoContorno]}
          />
          <Text style={[estilos.autor, { fontFamily: fontes.tituloRegular }]}>
            Adão Xavier H. António
          </Text>
        </View>
      </ImageBackground>

      <View style={estilos.seccao}>
        <View style={estilos.cabecalhoSeccao}>
          <Text style={[estilos.tituloSeccao, { fontFamily: fontes.titulo, color: tema.texto }]}>
            Capítulos
          </Text>
          <Text onPress={abrirCapitulos} style={[estilos.verTodos, { color: tema.dourado }]}>
            Ver todos
          </Text>
        </View>
        {principais.map((cap, index) => (
          <LinhaSimples key={cap.id} texto={cap} aoAbrir={abrirLeitor} atraso={index * 55} />
        ))}
        <View style={[estilos.progresso, { borderColor: tema.borda }]}>
          <Ionicons name="stats-chart-outline" size={16} color={tema.dourado} />
          <Text style={[estilos.progressoTexto, { color: tema.textoFraco }]}>
            {percentagemGlobal}% do livro lido
          </Text>
        </View>
        </View>
      </ScrollView>
    </EntradaSuave>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1 },
  hero: { minHeight: 470, justifyContent: 'flex-end' },
  heroImagem: { resizeMode: 'cover' },
  heroConteudo: { alignItems: 'center', paddingHorizontal: 28, paddingBottom: 30 },
  script: {
    color: '#E3C078',
    fontSize: 26,
    marginBottom: 14,
    letterSpacing: 0.5,
  },
  titulo: {
    fontSize: 44,
    color: '#F7F4EE',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitulo: {
    color: '#F7F4EE',
    fontSize: 14.5,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 12,
    fontStyle: 'italic',
    opacity: 0.95,
  },
  linhaDourada: {
    width: 70,
    height: 2,
    backgroundColor: '#B98B3C',
    marginVertical: 20,
    borderRadius: 2,
  },
  botao: { width: '100%', marginBottom: 12 },
  botaoContorno: { borderColor: 'rgba(247,244,238,0.6)' },
  autor: { color: '#F7F4EE', fontSize: 13.5, letterSpacing: 0.6, opacity: 0.9, marginTop: 6 },
  seccao: { paddingHorizontal: 20, paddingTop: 8 },
  cabecalhoSeccao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    marginTop: 8,
  },
  tituloSeccao: { fontSize: 22 },
  verTodos: { fontSize: 13, fontFamily: sansMedio, fontWeight: '600' },
  progresso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  progressoTexto: { fontSize: 12.5, fontFamily: sans, letterSpacing: 0.3 },
});
