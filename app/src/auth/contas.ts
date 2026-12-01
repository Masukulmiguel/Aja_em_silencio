import type { SQLiteDatabase } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Utilizador = { id: number; nome: string; email: string };

export type EstadoConta = {
  tema: 'escuro' | 'claro';
  tamanhoLetra: 'pequeno' | 'medio' | 'grande';
  marcadores: string[];
  progresso: Record<string, number>;
  ultimoId: string;
  dataLeitor: string;
};

export type ErroRegisto =
  | 'nome-vazio'
  | 'email-invalido'
  | 'password-curta'
  | 'password-diferente'
  | 'email-duplicado';

export type ResultadoRegisto =
  | { ok: true; utilizador: Utilizador }
  | { ok: false; erro: ErroRegisto };

const CHAVE_LEGADO = 'aja-em-silencio:estado:v1';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarRegisto(d: {
  nome: string;
  email: string;
  password: string;
  repetir: string;
}): ErroRegisto | null {
  if (!d.nome.trim()) return 'nome-vazio';
  if (!EMAIL_RE.test(d.email.trim())) return 'email-invalido';
  if (d.password.length < 6) return 'password-curta';
  if (d.password !== d.repetir) return 'password-diferente';
  return null;
}

function paraHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    saltHex + password,
  );
}

function dataHoje(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

type LinhaUtilizador = {
  id: number;
  nome: string;
  email: string;
  hash: string;
  salt: string;
};

export async function registar(
  db: SQLiteDatabase,
  d: { nome: string; email: string; password: string; repetir: string },
): Promise<ResultadoRegisto> {
  const erro = validarRegisto(d);
  if (erro) return { ok: false, erro };

  const nome = d.nome.trim();
  const email = d.email.trim();

  const existente = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM utilizadores WHERE email = ?',
    email,
  );
  if (existente) return { ok: false, erro: 'email-duplicado' };

  const salt = paraHex(Crypto.getRandomBytes(16));
  const hash = await hashPassword(d.password, salt);

  let id: number;
  try {
    const res = await db.runAsync(
      'INSERT INTO utilizadores (nome, email, hash, salt, criado_em) VALUES (?, ?, ?, ?, ?)',
      nome,
      email,
      hash,
      salt,
      new Date().toISOString(),
    );
    id = res.lastInsertRowId;
  } catch (e) {
    if (String(e).includes('UNIQUE')) return { ok: false, erro: 'email-duplicado' };
    throw e;
  }

  await db.runAsync(
    'INSERT INTO estado (utilizador_id, data_leitor) VALUES (?, ?)',
    id,
    dataHoje(),
  );
  await migrarEstadoLegado(db, id);

  return { ok: true, utilizador: { id, nome, email } };
}

export async function entrar(
  db: SQLiteDatabase,
  email: string,
  password: string,
): Promise<Utilizador | null> {
  const linha = await db.getFirstAsync<LinhaUtilizador>(
    'SELECT id, nome, email, hash, salt FROM utilizadores WHERE email = ?',
    email.trim(),
  );
  if (!linha) return null;

  const hash = await hashPassword(password, linha.salt);
  if (hash !== linha.hash) return null;

  return { id: linha.id, nome: linha.nome, email: linha.email };
}

type LinhaEstado = {
  tema: string;
  tamanho_letra: string;
  marcadores: string;
  progresso: string;
  ultimo_id: string;
  data_leitor: string;
};

export async function lerEstado(
  db: SQLiteDatabase,
  utilizadorId: number,
): Promise<EstadoConta | null> {
  const linha = await db.getFirstAsync<LinhaEstado>(
    'SELECT tema, tamanho_letra, marcadores, progresso, ultimo_id, data_leitor FROM estado WHERE utilizador_id = ?',
    utilizadorId,
  );
  if (!linha) return null;

  return {
    tema: linha.tema as EstadoConta['tema'],
    tamanhoLetra: linha.tamanho_letra as EstadoConta['tamanhoLetra'],
    marcadores: JSON.parse(linha.marcadores) as string[],
    progresso: JSON.parse(linha.progresso) as Record<string, number>,
    ultimoId: linha.ultimo_id,
    dataLeitor: linha.data_leitor,
  };
}

export async function guardarEstado(
  db: SQLiteDatabase,
  utilizadorId: number,
  estado: EstadoConta,
): Promise<void> {
  await db.runAsync(
    'UPDATE estado SET tema = ?, tamanho_letra = ?, marcadores = ?, progresso = ?, ultimo_id = ?, data_leitor = ? WHERE utilizador_id = ?',
    estado.tema,
    estado.tamanhoLetra,
    JSON.stringify(estado.marcadores),
    JSON.stringify(estado.progresso),
    estado.ultimoId,
    estado.dataLeitor,
    utilizadorId,
  );
}

type EstadoLegado = Partial<EstadoConta>;

export async function migrarEstadoLegado(
  db: SQLiteDatabase,
  utilizadorId: number,
): Promise<boolean> {
  const json = await AsyncStorage.getItem(CHAVE_LEGADO);
  if (!json) return false;

  const total = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM utilizadores',
  );
  if ((total?.n ?? 0) > 1) {
    await AsyncStorage.removeItem(CHAVE_LEGADO);
    return false;
  }

  const legado = JSON.parse(json) as EstadoLegado;
  await db.runAsync(
    'UPDATE estado SET tema = ?, tamanho_letra = ?, marcadores = ?, progresso = ?, ultimo_id = ?, data_leitor = ? WHERE utilizador_id = ?',
    legado.tema ?? 'escuro',
    legado.tamanhoLetra ?? 'medio',
    JSON.stringify(legado.marcadores ?? []),
    JSON.stringify(legado.progresso ?? {}),
    legado.ultimoId ?? 'cap01',
    legado.dataLeitor ?? dataHoje(),
    utilizadorId,
  );
  await AsyncStorage.removeItem(CHAVE_LEGADO);
  return true;
}
