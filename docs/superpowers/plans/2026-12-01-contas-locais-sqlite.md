# Contas Locais com SQLite — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Exigir uma conta local (registo/entrada) antes de usar a app, com contas, progresso, marcadores e definições de cada conta guardados em SQLite no dispositivo.

**Architecture:** `SQLiteProvider` cria o esquema no arranque; `AuthProvider` gere a sessão (kv-store) e expõe registar/entrar/terminarSessao; `AppEstadoProvider` passa a ler/gravar o estado da conta atual na tabela `estado` mantendo a mesma API pública; `App.tsx` renderiza `AuthStack` ou `Navegacao` conforme a sessão.

**Tech Stack:** Expo SDK 58, React Native 0.88, TypeScript, `expo-sqlite` ~58.0.18, `expo-crypto`, `@react-native-async-storage/async-storage` (apenas migração legada), jest-expo + Jest 30.

**Spec:** `docs/superpowers/specs/2026-12-01-contas-locais-sqlite-design.md`

## Global Constraints

- Instalar dependências sempre com `npx expo install <pkg>` (versões compatíveis com SDK 58); dev deps: `npx expo install jest-expo jest @types/jest -- --dev` (SDK 58 exige Jest 30).
- UI em pt-PT; strings de erro exatas: `'Este email já está registado'`, `'Email ou palavra-passe incorretos'`, `'Preenche o teu nome'`, `'Email inválido'`, `'A palavra-passe deve ter pelo menos 6 caracteres'`, `'As palavras-passe não coincidem'`.
- Passwords: SHA-256 hex de `salt + password`, salt de 16 bytes hex (`expo-crypto.getRandomBytes`); nunca texto plano.
- Todas as queries com input do utilizador usam parâmetros (`?`/`$var`), nunca concatenação.
- API pública de `AppEstado` mantida (mesmos campos e funções dos ecrãs existentes): `pronto, tema, alternarTema, tamanhoLetra, tamanhoNumerico, definirTamanhoLetra, marcarProximoTamanho, marcadores, alternarMarcador, estaMarcado, progresso, definirProgresso, ultimoId, definirUltimoId, percentagemGlobal, capitulosConcluidos, dataLeitor`.
- Não criar/editar pastas `ios/` e `android/` à mão.
- Verificação obrigatória ao fim de cada tarefa: `npx tsc --noEmit` limpo + testes da tarefa a passar.
- Commit ao fim de cada tarefa.
- Chave legada do AsyncStorage: `'aja-em-silencio:estado:v1'` (só para migração na primeira conta; nunca lida pelo `AppEstado` depois da migração).
- Nome da BD: `aja-em-silencio.db`; chave de sessão kv-store: `'aja-em-silencio:sessao:v1'` (valor: `String(utilizador_id)`).

## Review Focus

Estas são as cinco falhas mais prováveis que nenhum passo isolado apanha; cada linha tem o teste que a prende à tarefa dona do código.

1. **Estado legado duplicado ou preso** — a primeira conta deve herdar o progresso existente e a chave legada deve ser apagada; uma segunda conta não pode herdar nada. Teste em Task 2: `migrarEstadoLegado` copia uma vez, apaga a chave, devolve `false` na segunda chamada.
2. **Email desconhecido vs password errada a revelar informação** — a resposta de `entrar` tem de ser `null` nos dois casos (mensagem genérica no ecrã). Teste em Task 2: `entrar` devolve `null` para email inexistente e para password errada, com o mesmo resultado.
3. **SQL injection/quebra por aspas no email** — registar `o'brien@mail.com` não pode rebentar o SQL nem ser aceite como email inválido. Teste em Task 2: registo com apóstrofo cria a conta e o `entrar` funciona.
4. **Sessão inválida a deixar entrar na app** — se a kv-store contiver um `utilizador_id` que não existe na tabela (BD reaberta/limpa), tem de se cair para o ecrã de entrada. Teste em Task 3: `AuthProvider` com sessão apontando para id inexistente expõe `utilizador: null`.
5. **Estado de uma conta a aparecer noutra** — ao trocar de conta, o estado tem de ser o da conta nova, não o da anterior. Garantido por construção com `key={utilizadorId}` no `AppEstadoProvider` (Task 5) + verificação manual na Task 6 (definições de uma conta não aparecem na outra).

---

### Task 1: Setup — dependências, Jest e esquema SQLite

**Files:**
- Modify: `app/package.json` (deps, script `test`, bloco `jest`)
- Modify: `app/tsconfig.json` (`compilerOptions.types: ["jest"]`)
- Create: `app/src/auth/esquema.ts`
- Create: `app/src/auth/__tests__/esquema.test.ts`

**Interfaces:**
- Produces: `migrarEsquema(db: SQLiteDatabase): Promise<void>` — cria tabelas `utilizadores` e `estado` (DDL exato do spec, secção "Modelo de dados"), `PRAGMA foreign_keys = ON`, `PRAGMA user_version = 1`. Todas as tarefas seguintes pressupõem este esquema.

- [ ] **Step 1: Instalar dependências**

Run: `npx expo install expo-sqlite expo-crypto` and `npx expo install jest-expo jest @types/jest -- --dev` (na pasta `app/`)
Expected: instala sem erros; `expo-sqlite` ~58.0.18 em `package.json`.

- [ ] **Step 2: Configurar Jest**

Em `package.json`: script `"test": "jest"`, bloco `"jest": { "preset": "jest-expo" }`. Em `tsconfig.json`: `"compilerOptions": { "strict": true, "types": ["jest"] }`.

Se `expo-sqlite` rebentar em Jest ("requireNativeModule" stub), instalar `expo-sqlite-mock` (`npm i -D expo-sqlite-mock`) e adicionar `"setupFilesAfterEnv": ["expo-sqlite-mock/src/setup.ts"]` e `"testTimeout": 10000` ao bloco jest — registar esta desvio como `Ruling:` no ledger.

- [ ] **Step 3: Escrever o teste que falha**

`app/src/auth/__tests__/esquema.test.ts`:

```ts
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
```

- [ ] **Step 4: Correr o teste a ver falhar**

Run: `npx jest src/auth/__tests__/esquema.test.ts` (na pasta `app/`)
Expected: FAIL — `migrarEsquema` não existe / módulo não encontrado.

- [ ] **Step 5: Implementar `migrarEsquema`**

`app/src/auth/esquema.ts` — usar o DDL exato da spec (tabelas `utilizadores`, `estado` com as colunas e DEFAULTs da spec) via `db.execAsync`, `PRAGMA foreign_keys = ON`, e `PRAGMA user_version = 1` no fim. Idempotente (segunda chamada não rebenta): usar `CREATE TABLE IF NOT EXISTS`.

- [ ] **Step 6: Correr o teste a ver passar**

Run: `npx jest src/auth/__tests__/esquema.test.ts`
Expected: PASS 1/1

- [ ] **Step 7: Typecheck**

Run: `npx tsc --noEmit`
Expected: sem erros

- [ ] **Step 8: Commit**

```bash
git add app/package.json app/package-lock.json app/tsconfig.json app/src/auth
git commit -m "feat(auth): expo-sqlite/esquema de contas + jest-expo"
```

---

### Task 2: `contas.ts` — registar, entrar, estado por conta

**Files:**
- Create: `app/src/auth/contas.ts`
- Create: `app/src/auth/__tests__/contas.test.ts`

**Interfaces:**
- Consumes: `migrarEsquema` (Task 1) — os testes chamam-na antes de tudo.
- Produces (exatos, usados pelas Tasks 3–6):

```ts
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
  | 'nome-vazio' | 'email-invalido' | 'password-curta'
  | 'password-diferente' | 'email-duplicado';
export type ResultadoRegisto =
  | { ok: true; utilizador: Utilizador }
  | { ok: false; erro: ErroRegisto };

export function validarRegisto(d: { nome: string; email: string; password: string; repetir: string }): ErroRegisto | null;
export async function registar(db: SQLiteDatabase, d: { nome: string; email: string; password: string; repetir: string }): Promise<ResultadoRegisto>;
export async function entrar(db: SQLiteDatabase, email: string, password: string): Promise<Utilizador | null>;
export async function lerEstado(db: SQLiteDatabase, utilizadorId: number): Promise<EstadoConta | null>;
export async function guardarEstado(db: SQLiteDatabase, utilizadorId: number, estado: EstadoConta): Promise<void>;
export async function migrarEstadoLegado(db: SQLiteDatabase, utilizadorId: number): Promise<boolean>;
```

- `registar`: valida com `validarRegisto` (ordem: nome → email → password → repetição → duplicado), gera salt (16 bytes hex), hash SHA-256 de `salt + password`, INSERT parametrizado, cria linha em `estado` (`dataLeitor` = data do registo no formato `dd/mm/aaaa`, restantes defaults da spec), chama `migrarEstadoLegado` e devolve `{ ok: true, utilizador }`.
- `entrar`: SELECT por email (COLLATE NOCASE), compara hash; devolve `Utilizador` ou `null` (qualquer falha).
- `lerEstado`/`guardarEstado`: serialização JSON nas colunas TEXT (`marcadores`, `progresso`).
- `migrarEstadoLegado`: lê AsyncStorage `'aja-em-silencio:estado:v1'`; se não existir → `false`; se a tabela `utilizadores` tem >1 utilizador → apaga a chave e devolve `false` (só a primeira conta herda); senão copia campos para a linha `estado`, apaga a chave, devolve `true`.

- [ ] **Step 1: Escrever os testes que falham**

`app/src/auth/__tests__/contas.test.ts` — `beforeEach` abre `:memory:` e chama `migrarEsquema`. Casos (nomes exatos):

```ts
it('valida registo: nome vazio, email inválido, password curta, repetição diferente', ...);
it('regista uma conta e permite entrar com a password certa', ...);
it('rejeita email duplicado com erro email-duplicado', ...);
it("aceita email com apóstrofo o'brien@mail.com e permite entrar", ...);
it('entrar devolve null para email inexistente', ...);
it('entrar devolve null para password errada', ...);
it('migrarEstadoLegado copia o estado legado uma vez e apaga a chave', ...);   // seed AsyncStorage com JSON de progresso; 1ª conta herda; chave removida
it('segunda conta não herda estado legado', ...);                               // 2ª conta → progresso vazio
it('estado é isolado por conta: guardar numa não altera a outra', ...);
```

- [ ] **Step 2: Correr a ver falhar**

Run: `npx jest src/auth/__tests__/contas.test.ts`
Expected: FAIL — `../contas` não existe.

- [ ] **Step 3: Implementar `contas.ts`**

Hash: `Crypto.getRandomBytes(16)` → hex; `Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, saltHex + password)`. Em testes, `jest.mock('expo-crypto')` no topo do ficheiro de teste usando `node:crypto` (`createHash('sha256').update(...).digest('hex')` e salt determinístico) para o hash ser real e determinístico. Todas as queries parametrizadas.

- [ ] **Step 4: Correr a ver passar**

Run: `npx jest src/auth/__tests__/contas.test.ts`
Expected: PASS (todos os casos)

- [ ] **Step 5: Typecheck + commit**

Run: `npx tsc --noEmit` → sem erros.

```bash
git add app/src/auth/contas.ts app/src/auth/__tests__/contas.test.ts
git commit -m "feat(auth): registar/entrar/estado por conta em SQLite"
```

---

### Task 3: `AuthProvider` — sessão

**Files:**
- Create: `app/src/auth/AuthProvider.tsx`
- Create: `app/src/auth/__tests__/auth.test.tsx`

**Interfaces:**
- Consumes: `registar`, `entrar`, `Utilizador` (Task 2); `useSQLiteContext()` (expo-sqlite).
- Produces: contexto `useAuth()`:

```ts
type AuthContext = {
  utilizador: Utilizador | null;
  aCarregar: boolean;            // true enquanto lê a sessão inicial
  registar(d: { nome: string; email: string; password: string; repetir: string }): Promise<ResultadoRegisto>;
  entrar(email: string, password: string): Promise<Utilizador | null>;
  terminarSessao(): Promise<void>;
};
export function AuthProvider({ children }: { children: React.ReactNode }): JSX.Element;
export function useAuth(): AuthContext;
```

- Sessão: `Storage` de `expo-sqlite/kv-store` — chave `'aja-em-silencio:sessao:v1'`, valor `String(id)`.
- Arranque: `aCarregar=true` → ler chave → se houver id, `SELECT` em `utilizadores`; id inexistente → apagar chave → `utilizador: null`; fim → `aCarregar=false`.
- `registar`/`entrar` bem-sucedidos: gravam a chave e atualizam `utilizador`. `terminarSessao`: apaga a chave e põe `utilizador: null`.

- [ ] **Step 1: Escrever o teste que falha**

`app/src/auth/__tests__/auth.test.tsx` (render com `@testing-library/react-native` — instalar se necessário: `npx expo install @testing-library/react-native -- --dev`; se o preset exigir v14+, usar a versão compatível com SDK 58):

```tsx
// casos:
it('arranca sem sessão → utilizador null e aCarregar false');
it('sessão válida → carrega o utilizador');
it('sessão com id inexistente → utilizador null e chave removida');   // Review Focus #4
it('registar grava a sessão; terminarSessao limpa');
```

Cada caso: montar `<SQLiteProvider databaseName={`auth-test-${n}.db`} onInit={migrarEsquema}><AuthProvider>{consumidor}</AuthProvider></SQLiteProvider>`, com `expo-sqlite/kv-store` esvaziado em `beforeEach` (ou mock em memória com `jest.mock('expo-sqlite/kv-store')`).

- [ ] **Step 2: Correr a ver falhar**

Run: `npx jest src/auth/__tests__/auth.test.tsx`
Expected: FAIL — `AuthProvider` não existe.

- [ ] **Step 3: Implementar `AuthProvider.tsx`**

Padrão de contexto igual a `AppEstado.tsx` (createContext + useMemo + useState). Ler `useSQLiteContext()` para as operações.

- [ ] **Step 4: Correr a ver passar + typecheck**

Run: `npx jest src/auth/__tests__/auth.test.tsx` → PASS; `npx tsc --noEmit` → limpo.

- [ ] **Step 5: Commit**

```bash
git add app/src/auth/AuthProvider.tsx app/src/auth/__tests__/auth.test.tsx app/package.json app/package-lock.json
git commit -m "feat(auth): AuthProvider com sessão em kv-store"
```

---

### Task 4: Ecrãs de auth + portão de navegação

**Files:**
- Create: `app/src/ecras/Entrar.tsx`
- Create: `app/src/ecras/CriarConta.tsx`
- Create: `app/src/navegacao/AuthStack.tsx`
- Modify: `app/src/navegacao/tipos.ts` (adicionar `AuthStackParams`)
- Modify: `app/App.tsx` (montar providers + portão)

**Interfaces:**
- Consumes: `useAuth()` (Task 3), `BotaoDourado` (existente), `useTema`/`useFontes` (existentes), `migrarEsquema` (Task 1).
- Produces: `AuthStack` exportado de `src/navegacao/AuthStack.tsx`; `AuthStackParams = { Entrar: undefined; CriarConta: undefined }` em `tipos.ts`.
- `App.tsx` passa a:

```tsx
<SafeAreaProvider>
  <FontesProvider>
    <SQLiteProvider databaseName="aja-em-silencio.db" onInit={migrarEsquema}>
      <AuthProvider>
        <AppEstadoProvider>
          <Conteudo />
        </AppEstadoProvider>
      </AuthProvider>
    </SQLiteProvider>
  </FontesProvider>
</SafeAreaProvider>
```

`Conteudo`: se `auth.aCarregar` → fundo neutro `paleta.carvao_2` (ecrã de arranque atual); senão se `auth.utilizador === null` → `<AuthStack/>`; senão → `<><StatusBar/><Navegacao/></>`.

- [ ] **Step 1: Tipos de navegação**

Adicionar `AuthStackParams` a `tipos.ts` (valor acima).

- [ ] **Step 2: Implementar `Entrar.tsx`**

`KeyboardAvoidingView` + `ScrollView`, fundo `tema.fundo`. Título "Bem-vindo de volta" (`fontes.titulo`), subtítulo "Entra para continuares a ler". Campos: email (teclado `email-address`, autoCapitalize `none`), palavra-passe (`secureTextEntry`). Estados locais: `email`, `password`, `erro: string | null`, `carregando`. Botão `BotaoDourado` "Entrar" → `entrar()`; `null` → `erro = 'Email ou palavra-passe incorretos'`. Link "Criar conta" → `navigation.navigate('CriarConta')`. Estilos de input seguir o padrão visual premium (bordas `tema.borda`, texto `tema.texto`, foco dourado).

- [ ] **Step 3: Implementar `CriarConta.tsx`**

Mesmo layout. Campos: nome, email, password, repetir. `registar()`; `!resultado.ok` → traduzir `ErroRegisto` para as strings exatas de Global Constraints (`email-duplicado` → `'Este email já está registado'`, etc.). Sucesso → navegação automática não é necessária (o portão em `App.tsx` troca sozinho). Link "Já tenho conta" → `navigate('Entrar')`.

- [ ] **Step 4: Implementar `AuthStack.tsx`**

`createNativeStackNavigator<AuthStackParams>()`, `headerShown: false`, `Entrar` como primeira rota, `animation: 'slide_from_right'` em `CriarConta` — espelhar o padrão de `Navegacao.tsx`.

- [ ] **Step 5: Ligar o portão em `App.tsx`**

Substituir o corpo de `Conteudo` conforme a Interfaces; mover `AppEstadoProvider` para dentro de `AuthProvider` (como no bloco acima). Manter o ecrã neutro durante `pronto` do `AppEstado` também (condição atual).

- [ ] **Step 6: Verificar**

Run: `npx tsc --noEmit` → limpo; `npx jest` → suite verde (nada quebrado).
Expected: sem erros.

- [ ] **Step 7: Commit**

```bash
git add app/src/ecras/Entrar.tsx app/src/ecras/CriarConta.tsx app/src/navegacao app/App.tsx
git commit -m "feat(auth): ecrãs Entrar/CriarConta e portão de sessão"
```

---

### Task 5: `AppEstado` em SQLite por conta

**Files:**
- Modify: `app/src/estado/AppEstado.tsx` (persistência)
- Modify: `app/App.tsx` (`key={utilizadorId}` no `AppEstadoProvider`)

**Interfaces:**
- Consumes: `lerEstado`, `guardarEstado`, `EstadoConta`, `useAuth()` (Tasks 2–3), `useSQLiteContext()`.
- Produces: API pública do contexto **inalterada** (lista em Global Constraints). Comportamento: sem sessão → valores por omissão, sem leituras/escritas; com sessão → carrega `EstadoConta` no arranque e grava em cada mudança (padrão `primeiraCarga` já existente, agora por `utilizadorId`).

- [ ] **Step 1: Ajustar `AppEstado.tsx`**

Substituir o par `AsyncStorage.getItem/setItem` por `lerEstado`/`guardarEstado` com o `utilizador.id` de `useAuth()`:
- `useEffect` de carga: se `utilizador === null` → `setEstado(padrao); setPronto(true)`; senão `lerEstado(db, utilizador.id)` (linha nula → `padrao` e `guardarEstado` para materializar).
- `useEffect` de gravação: ignorar quando `utilizador === null` ou durante a primeira carga.
- Remover import de AsyncStorage (a chave legada passa a ser responsabilidade exclusiva de `migrarEstadoLegado`).

- [ ] **Step 2: Remontagem por conta em `App.tsx`**

`<AppEstadoProvider key={auth.utilizador?.id ?? 'sem-sessao'}>` — garante estado limpo ao trocar de conta (Review Focus #5).

- [ ] **Step 3: Verificar**

Run: `npx tsc --noEmit` → limpo; `npx jest` → verde.
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add app/src/estado/AppEstado.tsx app/App.tsx
git commit -m "feat(estado): progresso/marcadores por conta em SQLite"
```

---

### Task 6: Definições — perfil real e terminar sessão

**Files:**
- Modify: `app/src/ecras/Definicoes.tsx` (zonas indicadas)

**Interfaces:**
- Consumes: `useAuth()` (`utilizador`, `terminarSessao`), `useAppEstado().dataLeitor` (Task 5).
- Produces: nenhuma interface nova.

- [ ] **Step 1: Trocar o perfil hardcoded**

Na linha do perfil (hoje `Definicoes.tsx:151`, texto `Masukulu Miguel`): usar `utilizador?.nome ?? 'Leitor'`. `Leitor desde {dataLeitor}` mantém-se (agora vem da conta).

- [ ] **Step 2: Adicionar "Terminar sessão"**

Nova `Linha` logo após "Contacte-nos": `icone="log-out-outline"`, `rotulo="Terminar sessão"`, `onPress` → `Alert.alert('Terminar sessão', 'Tens a certeza?', [cancelar, { texto: 'Terminar', style: 'destructive', onPress: () => terminarSessao() }])` (padrão `Alert` já usado no ficheiro).

- [ ] **Step 3: Verificar**

Run: `npx tsc --noEmit` → limpo; `npx jest` → verde.

- [ ] **Step 4: Commit**

```bash
git add app/src/ecras/Definicoes.tsx
git commit -m "feat(definicoes): perfil da conta e terminar sessão"
```

---

### Task 7: Verificação final (telemóvel incluído)

**Files:** nenhum novo (apenas verificação; correções pontuais se necessárias).

- [ ] **Step 1: Suite completa + estática**

Run: `npx jest` e `npx tsc --noEmit` e `npx expo-doctor`
Expected: todos os testes PASS; tsc limpo; expo-doctor sem novas falhas (mantém 19/20 do expo@58.0.26 já rastreado).

- [ ] **Step 2: Bundle de produção do dev server**

Run: `Invoke-WebRequest "http://localhost:8081/index.bundle?platform=android&dev=true&minify=false"` (Metro já ativo; reiniciar com `npx expo start --android` se preciso)
Expected: HTTP 200, corpo > 1 MB.

- [ ] **Step 3: Verificação manual no telemóvel (OPPO via adb)**

Sequência e resultado esperado (tirar screenshot ao fim de cada fase):
1. Sem sessão → app mostra **Entrar** (primeira vez: ecrã de registo se não houver conta).
2. Criar conta com progresso legado existente → entra na app; em **Definições**, "Leitor desde" = data do registo; **Continuar a Ler** mostra o progresso antigo (migração funcionou).
3. Fechar e reabrir a app → mantém sessão.
4. Terminar sessão → volta a **Entrar**; entrar com outra conta → estado limpo (0%, sem marcadores da conta anterior) — Review Focus #5.
5. Password errada → mensagem `'Email ou palavra-passe incorretos'`.

- [ ] **Step 4: Commit de eventuais correções**

```bash
git add -A
git commit -m "fix(auth): correções da verificação final"
```
(Só se houver correções; caso contrário, sem commit.)

---

## Fora do plano

- Servidor, admin, pagamentos, recuperação de password (fase futura, ver spec).
- SQLCipher, sincronização entre dispositivos.
