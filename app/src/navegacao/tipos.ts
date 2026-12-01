import type { NavigatorScreenParams } from '@react-navigation/native';

export type AbasParams = {
  Inicio: undefined;
  Biblioteca: undefined;
  Marcadores: undefined;
  Definicoes: undefined;
};

export type RootStackParams = {
  Abas: NavigatorScreenParams<AbasParams>;
  Capitulos: undefined;
  Leitor: { id: string };
};

export type AuthStackParams = {
  Entrar: undefined;
  CriarConta: undefined;
};
