# Spec — Contas locais com SQLite (Aja em Silêncio)

Data: 2026-12-01
Estado: aguarda revisão do utilizador

## Objetivo

A app passa a exigir uma conta local antes de ser usada. Sem servidor: tudo (contas, progresso, marcadores, definições) fica em SQLite no próprio dispositivo. No futuro, este modelo será migrado para um servidor com admin e pagamentos, sem mudar os ecrãs.

## Decisões aprovadas

1. **Abordagem A (aprovada):** `expo-sqlite` completo — contas e estado por conta em SQLite; portão de autenticação na navegação.
2. **Dados da conta:** nome, email (identificador de entrada) e palavra-passe.
3. **Estado por conta:** progresso, marcadores, tema, tamanho de letra e "leitor desde" pertencem a cada conta, guardados em SQLite.
4. **Migração:** a primeira conta criada herda o estado existente no AsyncStorage (`aja-em-silencio:estado:v1`).
5. **Sessão:** botão "Terminar sessão" nas Definições; depois de sair, a app volta ao ecrã de entrada.

## Arquitetura

```
App.tsx
└── SQLiteProvider (databaseName: aja-em-silencio.db, onInit: migrarEsquema)
    └── AuthProvider (sessão em expo-sqlite/kv-store)
        └── AppEstadoProvider (sempre montado; sem sessão usa valores por omissão e não grava)
            ├── sem sessão → AuthStack (Entrar ↔ CriarConta)
            └── com sessão → Navegacao (existente)
```

Nota: `AppEstadoProvider` fica montado também fora de sessão porque `useTema` (usado por `BotaoDourado` e todos os ecrãs) depende dele — sem sessão ele apenas expõe os valores por omissão e não persiste nada. Com sessão, o provider é remontado com `key={utilizadorId}` para nunca misturar o estado de duas contas.

- **`SQLiteProvider`** (expo-sqlite) cria as tabelas na primeira abertura via `onInit` com `PRAGMA user_version` (padrão oficial do SDK 58).
- **`AuthProvider`** expõe: `{ utilizador, aCarregar, entrar, registar, terminarSessao }`. A sessão guarda apenas o `utilizador_id` em `expo-sqlite/kv-store` (chave `aja-em-silencio:sessao:v1`); não há tokens — a verificação de password faz-se no login.
- **Portão:** `App.tsx` renderiza `AuthStack` ou `Navegacao` conforme a sessão, depois de `aCarregar === false`.

## Modelo de dados

```sql
PRAGMA user_version = 1;

CREATE TABLE utilizadores (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nome       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  hash       TEXT NOT NULL,          -- SHA-256 hex de (salt + palavra-passe)
  salt       TEXT NOT NULL,          -- 16 bytes hex (expo-crypto getRandomBytes)
  criado_em  TEXT NOT NULL           -- ISO 8601
);

CREATE TABLE estado (
  utilizador_id  INTEGER PRIMARY KEY REFERENCES utilizadores(id) ON DELETE CASCADE,
  tema           TEXT NOT NULL DEFAULT 'escuro',      -- 'escuro' | 'claro'
  tamanho_letra  TEXT NOT NULL DEFAULT 'medio',       -- 'pequeno' | 'medio' | 'grande'
  marcadores     TEXT NOT NULL DEFAULT '[]',          -- JSON array de ids
  progresso      TEXT NOT NULL DEFAULT '{}',          -- JSON object id → percentagem
  ultimo_id      TEXT NOT NULL DEFAULT 'cap01',
  data_leitor    TEXT NOT NULL              -- ISO curto ex. '14/11/2026'; contas novas recebem a data do registo
);
```

`PRAGMA foreign_keys = ON` no `onInit`.

## Fluxos

### Registo (`CriarConta`)
- Campos: nome, email, palavra-passe, repetir palavra-passe.
- Validação: nome não vazio; email com formato básico `…@….`; password ≥ 6 caracteres; repetição igual.
- Email duplicado → erro "Este email já está registado".
- Sucesso: cria utilizador + linha em `estado` (`data_leitor` = data do registo; restantes valores por omissão) → sessão automática → app principal.
- Se existir estado legado no AsyncStorage e for a primeira conta da base de dados → copiar para a linha `estado` desta conta e apagar a chave legada.

### Entrada (`Entrar`)
- Email + palavra-passe → `SHA-256(salt + password)` comparado com o `hash` guardado.
- Credenciais erradas → erro genérico "Email ou palavra-passe incorretos" (não revelar qual falhou).
- Sucesso → sessão → app principal.

### Sessão
- Ao arrancar: ler `sessao:v1`; se existir `utilizador_id` válido (existe na tabela), abrir a app; senão, AuthStack.
- **Terminar sessão** (Definições): apagar `sessao:v1` → AuthStack. O estado da conta fica guardado.
- Trocar de conta: terminar sessão e entrar com outra — o estado carrega da conta correspondente.

### Estado (`AppEstado` reescrito)
- Passa de AsyncStorage único para leitura/gravação na tabela `estado` da sessão atual.
- Escritas: UPDATE parametrizado (`db.sql` ou `runAsync` com `?`); escritas existentes mantêm a mesma API pública do contexto (`alternarTema`, `definirProgresso`, …) para não mexer nos ecrãs.
- Enquanto `AuthProvider.aCarregar` ou o estado da conta não estiver carregado, mostrar o ecrã neutro existente (fundo `carvao_2`).

## Segurança

- Palavras-passe nunca em texto plano: SHA-256 com salt aleatório de 16 bytes (`expo-crypto`).
- Todas as queries com input do utilizador usam parâmetros preparados (anti SQL injection).
- Nota honesta: SHA-256+salt é aceitável para armazenamento local num dispositivo pessoal; quando houver servidor, trocar por bcrypt/scrypt no backend.

## Ficheiros

**Novos**
- `app/src/auth/esquema.ts` — `migrarEsquema(db)` com `user_version`.
- `app/src/auth/contas.ts` — `registar`, `entrar`, `lerEstado`, `guardarEstado`, `utilizadorAtual` (funções puras sobre a BD; unit-testáveis).
- `app/src/auth/AuthProvider.tsx` — contexto de sessão + carga inicial.
- `app/src/ecras/Entrar.tsx`, `app/src/ecras/CriarConta.tsx` — ecrãs de auth (paleta/fontes existentes, estilo premium dourado/preto).

**Alterados**
- `app/App.tsx` — `SQLiteProvider` + portão de sessão.
- `app/src/navegacao/Navegacao.tsx` — novo stack `Auth` (Entrar, CriarConta) usado quando não há sessão.
- `app/src/estado/AppEstado.tsx` — persistência por conta em SQLite (API pública mantida).
- `app/src/ecras/Definicoes.tsx` — nome real + "Leitor desde" da conta; linha "Terminar sessão"; remover nome hardcoded.
- `app/package.json` — `expo-sqlite`, `expo-crypto` via `npx expo install`.

## Testes e verificação

- **Unitários (jest-expo):** `contas.ts` — registar (ok, email duplicado, password curta), entrar (ok, erro), migração do estado legado, isolamento entre duas contas. Base de dados em memória/arquivo temporário por teste.
- `npx tsc --noEmit` limpo.
- `npx expo-doctor` sem novas falhas.
- Manual no telemóvel: registo → app abre; fechar e reabrir → mantém sessão; sair → ecrã de entrada; segunda conta → estado próprio.

## Fora de escopo (futuras atualizações)

- Servidor, admin, pagamentos/paywall.
- Recuperação de palavra-passe e verificação de email (sem servidor não há como enviar emails).
- Sincronização entre dispositivos.
- SQLCipher (encriptação da BD) — não suportado no Expo Go.

## Riscos

- **Expo Go:** `expo-sqlite` funciona no Expo Go (SDK 58) — sem necessidade de development build.
- **Estado em JSON dentro de colunas TEXT:** aceitável para 19 capítulos; se crescer, migrar para tabelas próprias (user_version 2).
