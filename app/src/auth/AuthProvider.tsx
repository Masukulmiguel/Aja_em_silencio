import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { Storage } from 'expo-sqlite/kv-store';
import {
  entrar as entrarConta,
  registar as registarConta,
  type ResultadoRegisto,
  type Utilizador,
} from './contas';

const CHAVE_SESSAO = 'aja-em-silencio:sessao:v1';

export type AuthContext = {
  utilizador: Utilizador | null;
  aCarregar: boolean;
  registar(d: {
    nome: string;
    email: string;
    password: string;
    repetir: string;
  }): Promise<ResultadoRegisto>;
  entrar(email: string, password: string): Promise<Utilizador | null>;
  terminarSessao(): Promise<void>;
};

const ContextoAuth = createContext<AuthContext | null>(null);

type LinhaUtilizador = { id: number; nome: string; email: string };

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const db = useSQLiteContext();
  const [utilizador, setUtilizador] = useState<Utilizador | null>(null);
  const [aCarregar, setACarregar] = useState(true);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const id = await Storage.getItemAsync(CHAVE_SESSAO);
        if (!id) return;
        const linha = await db.getFirstAsync<LinhaUtilizador>(
          'SELECT id, nome, email FROM utilizadores WHERE id = ?',
          Number(id),
        );
        if (!ativo) return;
        if (linha) {
          setUtilizador(linha);
        } else {
          await Storage.removeItemAsync(CHAVE_SESSAO);
        }
      } catch {
        await Storage.removeItemAsync(CHAVE_SESSAO).catch(() => {});
      } finally {
        if (ativo) setACarregar(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [db]);

  const registar = useCallback(
    async (d: {
      nome: string;
      email: string;
      password: string;
      repetir: string;
    }): Promise<ResultadoRegisto> => {
      const r = await registarConta(db, d);
      if (r.ok) {
        await Storage.setItemAsync(CHAVE_SESSAO, String(r.utilizador.id));
        setUtilizador(r.utilizador);
      }
      return r;
    },
    [db],
  );

  const entrar = useCallback(
    async (email: string, password: string): Promise<Utilizador | null> => {
      const u = await entrarConta(db, email, password);
      if (u) {
        await Storage.setItemAsync(CHAVE_SESSAO, String(u.id));
        setUtilizador(u);
      }
      return u;
    },
    [db],
  );

  const terminarSessao = useCallback(async () => {
    await Storage.removeItemAsync(CHAVE_SESSAO);
    setUtilizador(null);
  }, []);

  const valor = useMemo(
    () => ({ utilizador, aCarregar, registar, entrar, terminarSessao }),
    [utilizador, aCarregar, registar, entrar, terminarSessao],
  );

  return (
    <ContextoAuth.Provider value={valor}>{children}</ContextoAuth.Provider>
  );
}

export function useAuth(): AuthContext {
  const ctx = useContext(ContextoAuth);
  if (!ctx) throw new Error('useAuth tem de ser usado dentro de AuthProvider');
  return ctx;
}
