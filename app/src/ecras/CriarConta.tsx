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
import type { ErroRegisto } from '../auth/contas';
import { BotaoDourado } from '../componentes/BotaoDourado';
import { EcraCarregamento } from '../componentes/EcraCarregamento';
import { EntradaSuave } from '../componentes/EntradaSuave';
import { useTema } from '../estado/useTema';
import { useFontes } from '../theme/Fontes';
import { sans, sansMedio } from '../theme/tipografia';
import type { AuthStackParams } from '../navegacao/tipos';

type Props = NativeStackScreenProps<AuthStackParams, 'CriarConta'>;

const COR_ERRO = '#E08A7B';

const MENSAGENS: Record<ErroRegisto, string> = {
  'nome-vazio': 'Preenche o teu nome',
  'email-invalido': 'Email inválido',
  'password-curta': 'A palavra-passe deve ter pelo menos 6 caracteres',
  'password-diferente': 'As palavras-passe não coincidem',
  'email-duplicado': 'Este email já está registado',
};

export function CriarConta({ navigation }: Props) {
  const tema = useTema();
  const fontes = useFontes();
  const insets = useSafeAreaInsets();
  const { registar } = useAuth();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repetir, setRepetir] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [campoFocado, setCampoFocado] = useState<string | null>(null);

  const aoCriar = async () => {
    if (carregando) return;
    setErro(null);
    setCarregando(true);
    try {
      const r = await registar({ nome, email, password, repetir });
      if (!r.ok) setErro(MENSAGENS[r.erro]);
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

  const ligarCampo = (campo: string) => ({
    onFocus: () => setCampoFocado(campo),
    onBlur: () => setCampoFocado(null),
  });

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
          Criar conta
        </Text>
        <Text style={[estilos.subtitulo, { color: tema.textoFraco }]}>
          O teu progresso fica guardado neste dispositivo
        </Text>

        <View>
          <Text style={[estilos.rotulo, { color: tema.textoSuave }]}>Nome</Text>
          <TextInput
            style={estiloCampo('nome')}
            value={nome}
            onChangeText={setNome}
            placeholder="O teu nome"
            placeholderTextColor={tema.textoFraco}
            autoCapitalize="words"
            {...ligarCampo('nome')}
          />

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
            {...ligarCampo('email')}
          />

          <Text style={[estilos.rotulo, { color: tema.textoSuave }]}>Palavra-passe</Text>
          <TextInput
            style={estiloCampo('password')}
            value={password}
            onChangeText={setPassword}
            placeholder="Mínimo 6 caracteres"
            placeholderTextColor={tema.textoFraco}
            secureTextEntry
            autoCapitalize="none"
            {...ligarCampo('password')}
          />

          <Text style={[estilos.rotulo, { color: tema.textoSuave }]}>
            Repetir palavra-passe
          </Text>
          <TextInput
            style={estiloCampo('repetir')}
            value={repetir}
            onChangeText={setRepetir}
            placeholder="Escreve outra vez"
            placeholderTextColor={tema.textoFraco}
            secureTextEntry
            autoCapitalize="none"
            {...ligarCampo('repetir')}
          />

          {erro ? (
            <Text style={[estilos.erro, { color: COR_ERRO }]}>{erro}</Text>
          ) : null}

          <BotaoDourado
            titulo="Criar conta"
            onPress={aoCriar}
            carregando={carregando}
            estilo={estilos.botao}
          />
        </View>

        <View style={estilos.rodape}>
          <Text style={[estilos.rodapeTexto, { color: tema.textoFraco }]}>
            Já tens conta?
          </Text>
          <Pressable onPress={() => navigation.navigate('Entrar')} hitSlop={8}>
            <Text style={[estilos.rodapeLink, { color: tema.dourado }]}>Entrar</Text>
          </Pressable>
        </View>
      </ScrollView>
      </EntradaSuave>
      {carregando ? (
        <EcraCarregamento variante="sobreposicao" mensagem="A criar a tua conta…" />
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
    marginBottom: 24,
  },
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
