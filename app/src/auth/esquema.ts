import type { SQLiteDatabase } from 'expo-sqlite';

const DDL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS utilizadores (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nome       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  hash       TEXT NOT NULL,
  salt       TEXT NOT NULL,
  criado_em  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS estado (
  utilizador_id  INTEGER PRIMARY KEY REFERENCES utilizadores(id) ON DELETE CASCADE,
  tema           TEXT NOT NULL DEFAULT 'escuro',
  tamanho_letra  TEXT NOT NULL DEFAULT 'medio',
  marcadores     TEXT NOT NULL DEFAULT '[]',
  progresso      TEXT NOT NULL DEFAULT '{}',
  ultimo_id      TEXT NOT NULL DEFAULT 'cap01',
  data_leitor    TEXT NOT NULL
);
`;

export async function migrarEsquema(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(DDL);
  await db.execAsync('PRAGMA user_version = 1');
}
