import * as SQLite from 'expo-sqlite';
import { migrarEsquema } from '../esquema';

it('cria as tabelas utilizadores e estado com user_version 1', async () => {
  const db = await SQLite.openDatabaseAsync(':memory:');
  await migrarEsquema(db);
  const tabelas = await db.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type='table'",
  );
  const nomes = tabelas.map((t) => t.name);
  expect(nomes).toEqual(expect.arrayContaining(['utilizadores', 'estado']));
  const v = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  expect(v?.user_version).toBe(1);
  await db.closeAsync();
});
