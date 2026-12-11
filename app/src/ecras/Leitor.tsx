import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CaixaCitacao } from '../componentes/CaixaCitacao';
import { EntradaSuave } from '../componentes/EntradaSuave';
import { TextoRico } from '../componentes/TextoRico';
import { obterTexto, textos } from '../data/capitulos';
import { imagemDe } from '../data/imagens';
import type { Bloco } from '../data/tipos';
import { useAppEstado } from '../estado/AppEstado';
import { useTema } from '../estado/useTema';
import type { RootStackParams } from '../navegacao/tipos';
import { useFontes } from '../theme/Fontes';
import { sans, sansMedio } from '../theme/tipografia';

type Props = NativeStackScreenProps<RootStackParams, 'Leitor'>;

const ROTULOS_EXTRA: Record<string, string> = {
  introducao: 'Introdução',
  conclusao: 'Conclusão',
  desafio: 'Desafio',
};

export function Leitor({ route, navigation }: Props) {
  const { id } = route.params;
  const tema = useTema();
  const fontes = useFontes();
  const insets = useSafeAreaInsets();
  const {
    tamanhoNumerico,
    progresso,
    definirProgresso,
    definirUltimoId,
    estaMarcado,
    alternarMarcador,
    alternarTema,
    marcarProximoTamanho,
    tamanhoLetra,
  } = useAppEstado();

  const texto = obterTexto(id) ?? textos[1];
  const indice = Math.max(
    0,
    textos.findIndex((t) => t.id === texto.id),
  );
  const anterior = indice > 0 ? textos[indice - 1] : null;
  const seguinte = indice < textos.length - 1 ? textos[indice + 1] : null;

  const scrollRef = useRef<ScrollViewInstance>(null);
  const alturaConteudo = useRef(0);
  const alturaVista = useRef(0);
  const posicionado = useRef(false);
  const ultimoGuardado = useRef(0);
  const larguraTrilho = useRef(1);
  const [percentagem, setPercentagem] = useState(progresso[texto.id] ?? 0);
  const marcado = estaMarcado(texto.id);

  const [idAnterior, setIdAnterior] = useState(texto.id);
  if (idAnterior !== texto.id) {
    setIdAnterior(texto.id);
    setPercentagem(progresso[texto.id] ?? 0);
  }

  useEffect(() => {
    definirUltimoId(texto.id);
    posicionado.current = false;
    ultimoGuardado.current = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto.id]);

  const actualizarPercentagem = useCallback(
    (y: number) => {
      const maximo = alturaConteudo.current - alturaVista.current;
      if (maximo <= 0) return;
      const pct = Math.min(100, Math.max(0, (y / maximo) * 100));
      setPercentagem(pct);
      if (pct >= ultimoGuardado.current + 5) {
        ultimoGuardado.current = pct;
        definirProgresso(texto.id, pct);
      }
    },
    [definirProgresso, texto.id, setPercentagem],
  );

  const guardar = useCallback(
    (pct: number) => {
      definirProgresso(texto.id, pct);
    },
    [definirProgresso, texto.id],
  );

  const posicionar = useCallback(() => {
    if (posicionado.current) return;
    const guardado = progresso[texto.id] ?? 0;
    const maximo = alturaConteudo.current - alturaVista.current;
    if (maximo <= 0 || alturaVista.current === 0) return;
    posicionado.current = true;
    if (guardado > 1) {
      scrollRef.current?.scrollTo({
        y: (guardado / 100) * maximo,
        animated: false,
      });
      setPercentagem(guardado);
    }
  }, [progresso, texto.id, setPercentagem]);

  const irPara = (destino: { id: string }) => {
    guardar(percentagem);
    navigation.replace('Leitor', { id: destino.id });
  };

  const paraTrilho = (pct: number) => {
    const maximo = alturaConteudo.current - alturaVista.current;
    if (maximo <= 0) return;
    const y = Math.min(maximo, Math.max(0, (pct / 100) * maximo));
    scrollRef.current?.scrollTo({ y, animated: true });
    setPercentagem(pct);
    guardar(pct);
  };

  const cabecalhoTitulo =
    texto.tipo === 'capitulo' ? `Capítulo ${texto.numero}` : (ROTULOS_EXTRA[texto.id] ?? texto.titulo);
  const paginacao =
    texto.tipo === 'capitulo'
      ? `${texto.numero} / 19`
      : (ROTULOS_EXTRA[texto.id] ?? '');

  const alturaBarra = 118 + insets.bottom;

  return (
    <EntradaSuave deslocamento={false}>
    <View style={[estilos.ecra, { backgroundColor: tema.fundo }]}>
      <View
        style={[
          estilos.cabecalho,
          { borderBottomColor: tema.borda, paddingTop: insets.top + 6 },
        ]}
      >
        <Pressable hitSlop={12} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color={tema.dourado} />
        </Pressable>
        <Text
          numberOfLines={1}
          style={[estilos.cabecalhoTitulo, { fontFamily: fontes.titulo, color: tema.texto }]}
        >
          {cabecalhoTitulo}
        </Text>
        <Pressable hitSlop={12} onPress={() => alternarMarcador(texto.id)}>
          <Ionicons
            name={marcado ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={marcado ? tema.dourado : tema.textoFraco}
          />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={estilos.conteudo}
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 22,
          paddingBottom: alturaBarra + 24,
        }}
        showsVerticalScrollIndicator={false}
        onLayout={(e) => {
          alturaVista.current = e.nativeEvent.layout.height;
          posicionar();
        }}
        onContentSizeChange={(_, h) => {
          alturaConteudo.current = h;
          posicionar();
        }}
        onScroll={(e) => actualizarPercentagem(e.nativeEvent.contentOffset.y)}
        onScrollEndDrag={(e) => {
          const maximo = alturaConteudo.current - alturaVista.current;
          if (maximo <= 0) return;
          const pct = Math.min(
            100,
            Math.max(0, (e.nativeEvent.contentOffset.y / maximo) * 100),
          );
          setPercentagem(pct);
          guardar(pct);
        }}
        onMomentumScrollEnd={(e) => {
          actualizarPercentagem(e.nativeEvent.contentOffset.y);
          guardar(
            Math.min(
              100,
              Math.max(
                0,
                (e.nativeEvent.contentOffset.y /
                  Math.max(1, alturaConteudo.current - alturaVista.current)) *
                  100,
              ),
            ),
          );
        }}
        scrollEventThrottle={32}
      >
        <Text style={[estilos.titulo, { fontFamily: fontes.titulo, color: tema.texto }]}>
          {texto.titulo}
        </Text>

        <Image
          source={imagemDe(texto.imagem)}
          style={estilos.imagem}
          resizeMode="cover"
        />

        {texto.epigrafe ? (
          <CaixaCitacao texto={texto.epigrafe} />
        ) : null}

        {texto.blocos.map((bloco, i) => (
          <BlocoVista
            key={i}
            bloco={bloco}
            tamanho={tamanhoNumerico}
            tema={tema}
            fontes={fontes}
          />
        ))}
      </ScrollView>

      <View
        style={[
          estilos.barra,
          {
            backgroundColor: tema.barra,
            borderTopColor: tema.borda,
            paddingBottom: insets.bottom + 10,
            height: alturaBarra,
          },
        ]}
      >
        <View style={estilos.barraLinha}>
          <Pressable hitSlop={10} onPress={alternarTema}>
            <Ionicons name="sunny-outline" size={22} color={tema.dourado} />
          </Pressable>
          <Pressable hitSlop={10} onPress={marcarProximoTamanho} style={estilos.aa}>
            <Text
              style={{
                fontFamily: fontes.titulo,
                fontSize: 16 + (tamanhoLetra === 'grande' ? 4 : tamanhoLetra === 'pequeno' ? -2 : 0),
                color: tema.texto,
              }}
            >
              Aa
            </Text>
          </Pressable>
          <Pressable hitSlop={10} onPress={alternarTema}>
            <Ionicons name="moon-outline" size={22} color={tema.dourado} />
          </Pressable>
        </View>

        <View style={estilos.barraLinha}>
          <Pressable
            hitSlop={10}
            disabled={!anterior}
            onPress={() => anterior && irPara(anterior)}
            style={{ opacity: anterior ? 1 : 0.3 }}
          >
            <Ionicons name="chevron-back" size={24} color={tema.textoSuave} />
          </Pressable>
          <TouchableWithoutFeedback
            onPress={(e) => {
              const x = e.nativeEvent.locationX;
              paraTrilho(Math.min(100, Math.max(0, (x / larguraTrilho.current) * 100)));
            }}
          >
            <View
              style={[estilos.trilho, { backgroundColor: tema.ondulado }]}
              onLayout={(e) => {
                larguraTrilho.current = e.nativeEvent.layout.width || 1;
              }}
            >
              <LinearGradient
                colors={tema.douradoBotao}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[estilos.preenchimento, { width: `${percentagem}%` }]}
              />
              <View
                style={[
                  estilos.bola,
                  {
                    left: `${percentagem}%`,
                    backgroundColor: tema.dourado,
                    borderColor: tema.barra,
                  },
                ]}
              />
            </View>
          </TouchableWithoutFeedback>
          <Pressable
            hitSlop={10}
            disabled={!seguinte}
            onPress={() => seguinte && irPara(seguinte)}
            style={{ opacity: seguinte ? 1 : 0.3 }}
          >
            <Ionicons name="chevron-forward" size={24} color={tema.textoSuave} />
          </Pressable>
        </View>

        <Text style={[estilos.paginacao, { color: tema.textoFraco }]}>{paginacao}</Text>
      </View>
    </View>
    </EntradaSuave>
  );
}

function BlocoVista({
  bloco,
  tamanho,
  tema,
  fontes,
}: {
  bloco: Bloco;
  tamanho: number;
  tema: ReturnType<typeof useTema>;
  fontes: ReturnType<typeof useFontes>;
}) {
  const paragrafo = {
    fontSize: tamanho,
    lineHeight: tamanho * 1.7,
    color: tema.textoSuave,
    marginBottom: 14,
    fontFamily: sans,
  };

  switch (bloco.tipo) {
    case 'titulo':
      return (
        <Text style={[estilos.seccao, { fontFamily: fontes.titulo, color: tema.texto }]}>
          {bloco.texto}
        </Text>
      );
    case 'subtitulo':
      return (
        <Text
          style={[estilos.subseccao, { fontFamily: fontes.tituloMedio, color: tema.dourado }]}
        >
          {bloco.texto}
        </Text>
      );
    case 'paragrafo':
      return <TextoRico texto={bloco.texto} estilo={paragrafo} />;
    case 'citacao':
      return <CaixaCitacao texto={bloco.texto} variante="dourada" />;
    case 'destaque':
      return <CaixaCitacao texto={bloco.texto} variante="destaque" />;
    case 'caso':
      return <CaixaCitacao texto={bloco.texto} variante="destaque" />;
    case 'lista':
      return (
        <View style={estilos.lista}>
          {bloco.itens.map((item, i) => (
            <View key={i} style={estilos.itemLista}>
              <Text style={[estilos.numeroLista, { color: tema.dourado }]}>{i + 1}.</Text>
              <TextoRico texto={item} estilo={[paragrafo, estilos.itemTexto]} />
            </View>
          ))}
        </View>
      );
    case 'exercicio':
      return (
        <View
          style={[
            estilos.exercicio,
            { backgroundColor: tema.ondulado, borderColor: tema.dourado },
          ]}
        >
          <Text
            style={[
              estilos.exercicioTitulo,
              { fontFamily: fontes.tituloMedio, color: tema.dourado },
            ]}
          >
            {bloco.titulo}
          </Text>
          {bloco.linhas.map((linha, i) => {
            const dia = /^(DIA|Dia)\s/.test(linha);
            return (
              <Text
                key={i}
                style={[
                  estilos.exercicioLinha,
                  {
                    fontSize: tamanho - 1,
                    lineHeight: (tamanho - 1) * 1.6,
                    color: dia ? tema.texto : tema.textoSuave,
                    fontFamily: dia ? sansMedio : sans,
                    fontWeight: dia ? '700' : '400',
                    marginTop: dia ? 10 : 3,
                  },
                ]}
              >
                {linha}
              </Text>
            );
          })}
        </View>
      );
    default:
      return null;
  }
}

const estilos = StyleSheet.create({
  ecra: { flex: 1 },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  cabecalhoTitulo: { fontSize: 17, flex: 1, textAlign: 'center' },
  conteudo: { flex: 1 },
  titulo: { fontSize: 32, lineHeight: 40, textAlign: 'center', marginBottom: 16 },
  imagem: {
    width: '100%',
    height: 200,
    borderRadius: 14,
    backgroundColor: '#0D0F12',
    marginBottom: 6,
  },
  seccao: { fontSize: 22, lineHeight: 30, marginTop: 24, marginBottom: 10 },
  subseccao: { fontSize: 17, lineHeight: 24, marginTop: 18, marginBottom: 8 },
  lista: { marginBottom: 8 },
  itemLista: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  numeroLista: { fontSize: 15, lineHeight: 26, fontWeight: '700', fontFamily: sansMedio },
  itemTexto: { flex: 1, marginBottom: 6 },
  exercicio: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginTop: 18,
    marginBottom: 8,
  },
  exercicioTitulo: { fontSize: 16, lineHeight: 22, marginBottom: 6 },
  exercicioLinha: {},
  barra: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    paddingHorizontal: 22,
  },
  barraLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  aa: { paddingHorizontal: 16 },
  trilho: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 14,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  preenchimento: { height: 6, borderRadius: 3 },
  bola: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    marginLeft: -7,
    borderWidth: 2,
  },
  paginacao: {
    fontSize: 12,
    textAlign: 'center',
    fontFamily: sans,
    letterSpacing: 0.5,
    marginTop: -2,
  },
});
