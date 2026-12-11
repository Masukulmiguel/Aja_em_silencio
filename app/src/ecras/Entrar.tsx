import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import { BotaoDourado } from '../componentes/BotaoDourado';
import { EcraCarregamento } from '../componentes/EcraCarregamento';
import { EntradaSuave } from '../componentes/EntradaSuave';
import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';
import { sans, sansMedio } from '../theme/tipografia';
import type { AuthStackParams } from '../navegacao/tipos';

type Props = NativeStackScreenProps<AuthStackParams, 'Entrar'>;

const COR_ERRO = '#E08A7B';

export function Entrar({ navigation }: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const insets = useSafeAreaInsets();
  const { entrar } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [campoFocado, setCampoFocado] = useState<string | null>(null);

  const aoEntrar = async () => {
    if (carregando) return;
    setErro(null);
    setCarregando(true);
    try {
      const u = await entrar(email, password);
      if (!u) setErro('Email ou palavra-passe incorretos');
    } finally {
      setCarregando(false);
    }
  };

  const estiloCampo = (campo: string) => [
    estilos.campo,
    {
      backgroundColor: tema.fundoSuave,
      borderColor: campoFocado === campo ? tema.dourado : tema.borda,
      color: tema.texto,
    },
  ];

  return (
    <KeyboardAvoidingView
      style={[estilos.ecra, { backgroundColor: tema.fundo }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <EntradaSuave>
      <ScrollView
        contentContainerStyle={[
          estilos.conteudo,
          { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[estilos.titulo, { fontFamily: fontes.titulo, color: tema.texto }]}>
          Bem-vindo de volta
        </Text>
        <Text style={[estilos.subtitulo, { color: tema.textoFraco }]}>
          Entra para continuares a ler
        </Text>

        <View style={estilos.formulario}>
          <Text style={[estilos.rotulo, { color: tema.textoSuave }]}>Email</Text>
          <TextInput
            style={estiloCampo('email')}
            value={email}
            onChangeText={setEmail}
            placeholder="tu@email.com"
            placeholderTextColor={tema.textoFraco}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            onFocus={() => setCampoFocado('email')}
            onBlur={() => setCampoFocado(null)}
          />

          <Text style={[estilos.rotulo, { color: tema.textoSuave }]}>Palavra-passe</Text>
          <TextInput
            style={estiloCampo('password')}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={tema.textoFraco}
            secureTextEntry
            autoCapitalize="none"
            onFocus={() => setCampoFocado('password')}
            onBlur={() => setCampoFocado(null)}
          />

          {erro ? (
            <Text style={[estilos.erro, { color: COR_ERRO }]}>{erro}</Text>
          ) : null}

          <BotaoDourado
            titulo="Entrar"
            onPress={aoEntrar}
            carregando={carregando}
            estilo={estilos.botao}
          />
        </View>

        <View style={estilos.rodape}>
          <Text style={[estilos.rodapeTexto, { color: tema.textoFraco }]}>
            Não tens conta?
          </Text>
          <Pressable onPress={() => navigation.navigate('CriarConta')} hitSlop={8}>
            <Text style={[estilos.rodapeLink, { color: tema.dourado }]}>Criar conta</Text>
          </Pressable>
        </View>
      </ScrollView>
      </EntradaSuave>
      {carregando ? (
        <EcraCarregamento variante="sobreposicao" mensagem="A entrar na tua conta…" />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1 },
  conteudo: { paddingHorizontal: 28, flexGrow: 1, justifyContent: 'center' },
  titulo: {
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitulo: {
    fontFamily: sans,
    fontSize: 15.5,
    textAlign: 'center',
    marginBottom: 40,
  },
  formulario: { gap: 0 },
  rotulo: {
    fontFamily: sansMedio,
    fontSize: 13,
    letterSpacing: 0.4,
    marginBottom: 8,
    marginTop: 18,
  },
  campo: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 18,
    fontFamily: sans,
    fontSize: 16,
  },
  erro: {
    fontFamily: sans,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 18,
  },
  botao: { marginTop: 28 },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 36,
  },
  rodapeTexto: { fontFamily: sans, fontSize: 15 },
  rodapeLink: { fontFamily: sansMedio, fontSize: 15, fontWeight: '700' },
});
