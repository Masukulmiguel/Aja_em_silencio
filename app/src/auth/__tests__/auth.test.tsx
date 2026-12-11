import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { act, render, waitFor } from '@testing-library/react-native';
import { SQLiteProvider } from 'expo-sqlite';
import { Storage } from 'expo-sqlite/kv-store';
import { AuthProvider, useAuth, type AuthContext } from '../AuthProvider';
import { migrarEsquema } from '../esquema';

jest.mock('expo-crypto', () => {
  const { createHash, randomBytes } = require('node:crypto');
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    getRandomBytes: (n: number) => Uint8Array.from(randomBytes(n)),
    digestStringAsync: async (_alg: string, data: string) =>
      createHash('sha256').update(data).digest('hex'),
  };
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const CHAVE_SESSAO = 'aja-em-silencio:sessao:v1';

const captura: { auth: AuthContext | null } = { auth: null };

function Captura() {
  const auth = useAuth();
  useEffect(() => {
    captura.auth = auth;
  }, [auth]);
  return (
    <Text testID="saida">
      {JSON.stringify({
        utilizador: auth.utilizador,
        aCarregar: auth.aCarregar,
      })}
    </Text>
  );
}

function saida(getByTestId: (id: string) => any) {
  return JSON.parse(getByTestId('saida').props.children as string);
}

async function montar(onInit: (db: any) => Promise<void> = migrarEsquema) {
  return await render(
    <SQLiteProvider databaseName="auth-test.db" onInit={onInit}>
      <AuthProvider>
        <Captura />
      </AuthProvider>
    </SQLiteProvider>,
  );
}

const seedUtilizador = async (db: any) => {
  await migrarEsquema(db);
  await db.runAsync(
    "INSERT INTO utilizadores (id, nome, email, hash, salt, criado_em) VALUES (1, 'Ana Silva', 'ana@mail.com', 'hash', 'salt', '2026-01-01T00:00:00.000Z')",
  );
  await db.runAsync(
    "INSERT INTO estado (utilizador_id, data_leitor) VALUES (1, '01/01/2026')",
  );
};

beforeEach(async () => {
  captura.auth = null;
  await Storage.clearAsync();
});

it('arranca sem sessão → utilizador null e aCarregar false', async () => {
  const { getByTestId } = await montar();
  await waitFor(() => {
    expect(saida(getByTestId)).toEqual({ utilizador: null, aCarregar: false });
  });
});

it('sessão válida → carrega o utilizador', async () => {
  await Storage.setItemAsync(CHAVE_SESSAO, '1');
  const { getByTestId } = await montar(seedUtilizador);
  await waitFor(() => {
    const s = saida(getByTestId);
    expect(s.aCarregar).toBe(false);
    expect(s.utilizador).toEqual({ id: 1, nome: 'Ana Silva', email: 'ana@mail.com' });
  });
});

it('sessão com id inexistente → utilizador null e chave removida', async () => {
  await Storage.setItemAsync(CHAVE_SESSAO, '999');
  const { getByTestId } = await montar();
  await waitFor(() => {
    expect(saida(getByTestId)).toEqual({ utilizador: null, aCarregar: false });
  });
  expect(await Storage.getItemAsync(CHAVE_SESSAO)).toBeNull();
});

it('registar grava a sessão; terminarSessao limpa', async () => {
  const { getByTestId } = await montar();
  await waitFor(() => {
    expect(saida(getByTestId).aCarregar).toBe(false);
  });

  await act(async () => {
    const r = await captura.auth!.registar({
      nome: 'Ana Silva',
      email: 'ana@mail.com',
      password: 'segredo1',
      repetir: 'segredo1',
    });
    expect(r.ok).toBe(true);
  });

  expect(saida(getByTestId).utilizador).toEqual({
    id: 1,
    nome: 'Ana Silva',
    email: 'ana@mail.com',
  });
  expect(await Storage.getItemAsync(CHAVE_SESSAO)).toBe('1');

  await act(async () => {
    await captura.auth!.terminarSessao();
  });

  expect(saida(getByTestId).utilizador).toBeNull();
  expect(await Storage.getItemAsync(CHAVE_SESSAO)).toBeNull();
});
