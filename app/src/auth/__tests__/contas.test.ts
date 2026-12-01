import * as SQLite from 'expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { migrarEsquema } from '../esquema';
import {
  guardarEstado,
  lerEstado,
  migrarEstadoLegado,
  registar,
  validarRegisto,
  entrar,
  type EstadoConta,
} from '../contas';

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

const CHAVE_LEGADO = 'aja-em-silencio:estado:v1';

const seedLegado = () =>
  AsyncStorage.setItem(
    CHAVE_LEGADO,
    JSON.stringify({
      tema: 'claro',
      tamanhoLetra: 'grande',
      marcadores: ['cap01', 'cap02'],
      progresso: { cap01: 100, cap02: 40 },
      ultimoId: 'cap02',
      dataLeitor: '01/12/2026',
    }),
  );

const conta = (nome: string, email: string) => ({
  nome,
  email,
  password: 'segredo1',
  repetir: 'segredo1',
});

const estadoBase: EstadoConta = {
  tema: 'escuro',
  tamanhoLetra: 'medio',
  marcadores: [],
  progresso: {},
  ultimoId: 'cap01',
  dataLeitor: '01/12/2026',
};

let db: SQLiteDatabase;

beforeEach(async () => {
  db = await SQLite.openDatabaseAsync(':memory:');
  await migrarEsquema(db);
  await AsyncStorage.clear();
});

afterEach(async () => {
  await db.closeAsync();
});

it('valida registo: nome vazio, email inválido, password curta, repetição diferente', () => {
  expect(
    validarRegisto({ nome: '', email: 'a@b.pt', password: '123456', repetir: '123456' }),
  ).toBe('nome-vazio');
  expect(
    validarRegisto({ nome: 'Ana', email: 'invalido', password: '123456', repetir: '123456' }),
  ).toBe('email-invalido');
  expect(
    validarRegisto({ nome: 'Ana', email: 'a@b.pt', password: '123', repetir: '123' }),
  ).toBe('password-curta');
  expect(
    validarRegisto({ nome: 'Ana', email: 'a@b.pt', password: '123456', repetir: '654321' }),
  ).toBe('password-diferente');
  expect(
    validarRegisto({ nome: 'Ana', email: 'a@b.pt', password: '123456', repetir: '123456' }),
  ).toBeNull();
});

it('regista uma conta e permite entrar com a password certa', async () => {
  const r = await registar(db, conta('Ana Silva', 'ana@mail.com'));
  expect(r).toEqual({ ok: true, utilizador: { id: 1, nome: 'Ana Silva', email: 'ana@mail.com' } });

  const u = await entrar(db, 'ana@mail.com', 'segredo1');
  expect(u).toEqual({ id: 1, nome: 'Ana Silva', email: 'ana@mail.com' });
});

it('rejeita email duplicado com erro email-duplicado', async () => {
  await registar(db, conta('Ana Silva', 'ana@mail.com'));
  const r2 = await registar(db, conta('Outra Ana', 'ANA@mail.com'));
  expect(r2).toEqual({ ok: false, erro: 'email-duplicado' });
});

it("aceita email com apóstrofo o'brien@mail.com e permite entrar", async () => {
  const r = await registar(db, conta("Pat O'Brien", "o'brien@mail.com"));
  expect(r.ok).toBe(true);

  const u = await entrar(db, "o'brien@mail.com", 'segredo1');
  expect(u?.nome).toBe("Pat O'Brien");
});

it('entrar devolve null para email inexistente', async () => {
  await registar(db, conta('Ana Silva', 'ana@mail.com'));
  expect(await entrar(db, 'naoexiste@mail.com', 'segredo1')).toBeNull();
});

it('entrar devolve null para password errada', async () => {
  await registar(db, conta('Ana Silva', 'ana@mail.com'));
  expect(await entrar(db, 'ana@mail.com', 'errada')).toBeNull();
});

it('migrarEstadoLegado copia o estado legado uma vez e apaga a chave', async () => {
  await seedLegado();
  const r = await registar(db, conta('Ana Silva', 'ana@mail.com'));
  expect(r.ok).toBe(true);
  if (!r.ok) return;

  const estado = await lerEstado(db, r.utilizador.id);
  expect(estado).toEqual({
    tema: 'claro',
    tamanhoLetra: 'grande',
    marcadores: ['cap01', 'cap02'],
    progresso: { cap01: 100, cap02: 40 },
    ultimoId: 'cap02',
    dataLeitor: '01/12/2026',
  });
  expect(await AsyncStorage.getItem(CHAVE_LEGADO)).toBeNull();
  expect(await migrarEstadoLegado(db, r.utilizador.id)).toBe(false);
});

it('segunda conta não herda estado legado', async () => {
  await seedLegado();
  const r1 = await registar(db, conta('Ana Silva', 'ana@mail.com'));
  expect(r1.ok).toBe(true);

  await seedLegado();
  const r2 = await registar(db, conta('Bob Souza', 'bob@mail.com'));
  expect(r2.ok).toBe(true);
  if (!r2.ok) return;

  const estado = await lerEstado(db, r2.utilizador.id);
  expect(estado).toEqual({
    tema: 'escuro',
    tamanhoLetra: 'medio',
    marcadores: [],
    progresso: {},
    ultimoId: 'cap01',
    dataLeitor: expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/),
  });
  expect(await AsyncStorage.getItem(CHAVE_LEGADO)).toBeNull();
});

it('estado é isolado por conta: guardar numa não altera a outra', async () => {
  const r1 = await registar(db, conta('Ana Silva', 'ana@mail.com'));
  const r2 = await registar(db, conta('Bob Souza', 'bob@mail.com'));
  if (!r1.ok || !r2.ok) throw new Error('registo falhou');

  await guardarEstado(db, r1.utilizador.id, {
    ...estadoBase,
    tema: 'claro',
    progresso: { cap01: 100 },
    marcadores: ['cap01'],
  });

  expect(await lerEstado(db, r1.utilizador.id)).toEqual({
    ...estadoBase,
    tema: 'claro',
    progresso: { cap01: 100 },
    marcadores: ['cap01'],
  });
  expect(await lerEstado(db, r2.utilizador.id)).toEqual({
    ...estadoBase,
    dataLeitor: expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/),
  });
});
