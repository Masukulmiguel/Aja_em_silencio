import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import { EntradaSuave } from '../componentes/EntradaSuave';
import { useAppEstado } from '../estado/AppEstado';
import { useTema } from '../estado/useTema';
import { useIrParaAba } from '../navegacao/hooks';
import { useFontes } from '../theme/Fontes';
import { sans, sansMedio } from '../theme/tipografia';

type LinhaProps = {
  icone: React.ComponentProps<typeof Ionicons>['name'];
  rotulo: string;
  onPress?: () => void;
  direita?: React.ReactNode;
  textoAAa?: boolean;
  tema: ReturnType<typeof useTema>;
  fontes: ReturnType<typeof useFontes>;
};

function Linha({ icone, rotulo, onPress, direita, textoAAa, tema, fontes }: LinhaProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        estilos.linha,
        {
          backgroundColor: tema.fundoElevado,
          borderColor: tema.borda,
          opacity: pressed && onPress ? 0.7 : 1,
        },
      ]}
    >
      <View style={[estilos.iconeCaixa, { backgroundColor: tema.fundoSuave }]}>
        {textoAAa ? (
          <Text style={[estilos.iconeAa, { color: tema.dourado, fontFamily: fontes.titulo }]}>
            Aa
          </Text>
        ) : (
          <Ionicons name={icone} size={17} color={tema.dourado} />
        )}
      </View>
      <Text style={[estilos.linhaRotulo, { color: tema.texto, fontFamily: sansMedio }]}>
        {rotulo}
      </Text>
      <View style={estilos.linhaDireita}>
        {direita}
        {onPress ? (
          <Ionicons name="chevron-forward" size={17} color={tema.textoFraco} />
        ) : null}
      </View>
    </Pressable>
  );
}

export function Definicoes() {
  const tema = useTema();
  const fontes = useFontes();
  const insets = useSafeAreaInsets();
  const irParaAba = useIrParaAba();
  const { utilizador, terminarSessao } = useAuth();
  const {
    tema: modo,
    alternarTema,
    tamanhoLetra,
    marcarProximoTamanho,
    marcadores,
    percentagemGlobal,
    capitulosConcluidos,
    dataLeitor,
  } = useAppEstado();

  const abrirProgresso = () =>
    Alert.alert(
      'Progresso de Leitura',
      `${percentagemGlobal}% do livro lido.\n${capitulosConcluidos} de 19 capítulos concluídos.`,
    );

  const abrirSobre = () =>
    Alert.alert(
      'Sobre o Ebook',
      'Aja em Silêncio\nO guia para alcançar os teus objetivos 10 vezes mais rápido que a maioria.\n\nAutor: Adão Xavier H. António\nEditor: Masukulu Miguel\nDesenvolvimento: codinglife-dev\nApoio: Visão Futuro\n\nVersão 1.0.0',
    );

  const partilhar = async () => {
    try {
      await Share.share({
        message:
          'Aja em Silêncio: O guia para alcançar os teus objetivos 10 vezes mais rápido que a maioria, de Adão Xavier H. António.',
      });
    } catch {
      // partilha cancelada
    }
  };

  const pedirTerminarSessao = () => {
    Alert.alert(
      'Terminar Sessão',
      'Queres mesmo sair da tua conta neste dispositivo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Terminar', style: 'destructive', onPress: () => terminarSessao() },
      ],
    );
  };

  const contactar = async () => {
    const url =
      'mailto:contacto@ajaemsilencio.com?subject=App%20Aja%20em%20Silencio';
    try {
      const suporta = await Linking.canOpenURL(url);
      if (suporta) await Linking.openURL(url);
      else Alert.alert('Contacte-nos', 'contacto@ajaemsilencio.com');
    } catch {
      Alert.alert('Contacte-nos', 'contacto@ajaemsilencio.com');
    }
  };

  const rotuloTamanho =
    tamanhoLetra === 'pequeno' ? 'Pequeno' : tamanhoLetra === 'grande' ? 'Grande' : 'Médio';

  return (
    <EntradaSuave>
    <ScrollView
      style={[estilos.ecra, { backgroundColor: tema.fundo }]}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 40,
        paddingHorizontal: 18,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={estilos.cabecalho}>
        <Ionicons name="settings" size={22} color={tema.dourado} />
        <Text style={[estilos.titulo, { fontFamily: fontes.titulo, color: tema.texto }]}>
          Definições
        </Text>
      </View>

      <View
        style={[
          estilos.perfil,
          { backgroundColor: tema.fundoElevado, borderColor: tema.borda },
        ]}
      >
        <View style={[estilos.avatar, { backgroundColor: tema.fundoSuave }]}>
          <Ionicons name="person" size={30} color={tema.textoFraco} />
        </View>
        <View style={estilos.perfilTexto}>
          <Text style={[estilos.nome, { fontFamily: fontes.tituloMedio, color: tema.texto }]}>
            {utilizador?.nome ?? 'Leitor'}
          </Text>
          <Text style={[estilos.desde, { color: tema.textoFraco }]}>
            Leitor desde {dataLeitor}
          </Text>
        </View>
      </View>

      <View style={estilos.grupo}>
        <Linha
          icone="moon-outline"
          rotulo="Modo Escuro"
          onPress={alternarTema}
          direita={
            <Switch
              value={modo === 'escuro'}
              onValueChange={alternarTema}
              trackColor={{ false: tema.borda, true: tema.dourado }}
              thumbColor="#F7F4EE"
              ios_backgroundColor={tema.borda}
              style={estilos.interruptor}
            />
          }
          tema={tema}
          fontes={fontes}
        />
        <Linha
          icone="text"
          rotulo="Tamanho da Letra"
          textoAAa
          onPress={marcarProximoTamanho}
          direita={
            <Text style={[estilos.valor, { color: tema.textoFraco }]}>
              {rotuloTamanho}
            </Text>
          }
          tema={tema}
          fontes={fontes}
        />
        <Linha
          icone="bookmark-outline"
          rotulo="Marcadores"
          onPress={() => irParaAba('Marcadores')}
          direita={
            <Text style={[estilos.valor, { color: tema.textoFraco }]}>
              {marcadores.length}
            </Text>
          }
          tema={tema}
          fontes={fontes}
        />
        <Linha
          icone="document-text-outline"
          rotulo="Notas"
          onPress={() =>
            Alert.alert('Notas', 'As notas por capítulo ficam disponíveis em breve.')
          }
          tema={tema}
          fontes={fontes}
        />
        <Linha
          icone="stats-chart-outline"
          rotulo="Progresso de Leitura"
          onPress={abrirProgresso}
          direita={
            <Text style={[estilos.valor, { color: tema.textoFraco }]}>
              {percentagemGlobal}%
            </Text>
          }
          tema={tema}
          fontes={fontes}
        />
        <Linha
          icone="information-circle-outline"
          rotulo="Sobre o Ebook"
          onPress={abrirSobre}
          tema={tema}
          fontes={fontes}
        />
        <Linha
          icone="share-social-outline"
          rotulo="Partilhar App"
          onPress={partilhar}
          tema={tema}
          fontes={fontes}
        />
        <Linha
          icone="mail-outline"
          rotulo="Contacte-nos"
          onPress={contactar}
          tema={tema}
          fontes={fontes}
        />
        <Linha
          icone="log-out-outline"
          rotulo="Terminar Sessão"
          onPress={pedirTerminarSessao}
          tema={tema}
          fontes={fontes}
        />
      </View>

      <LinearGradient
        colors={tema.douradoBotao}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={estilos.carta}
      >
        <Ionicons name="trophy" size={26} color={paletaEscuroTexto} />
        <Text style={estilos.cartaTexto}>
          Disciplina hoje,{'\n'}Conquistas amanhã.
        </Text>
      </LinearGradient>
    </ScrollView>
    </EntradaSuave>
  );
}

const paletaEscuroTexto = '#14161A';

const estilos = StyleSheet.create({
  ecra: { flex: 1 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  titulo: { fontSize: 26 },
  perfil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    marginBottom: 20,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perfilTexto: { flex: 1 },
  nome: { fontSize: 18 },
  desde: { fontSize: 12.5, marginTop: 4, fontFamily: sans },
  grupo: { gap: 10 },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  iconeCaixa: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconeAa: { fontSize: 15, fontWeight: '700' },
  linhaRotulo: { flex: 1, fontSize: 15 },
  linhaDireita: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  valor: { fontSize: 13, fontFamily: sans },
  interruptor: { transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] },
  carta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 16,
    padding: 18,
    marginTop: 24,
  },
  cartaTexto: {
    flex: 1,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: paletaEscuroTexto,
    fontFamily: sansMedio,
  },
});
