import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// Placeholder address: the Cipher contract is not yet bound to a live deployment.
export const CONTRACT_ADDRESS =
  '0xb83Bcb47D046e1367CFdb6319337b60c66C9c65c' as const;
export const DEPLOY_TX =
  '0x8e23d69825559ee1bea7455a82905c0fdf99407cd5f3f1953a13144a2b7e104f' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';
export const DOCS = 'https://docs.genlayer.com';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

// ---- shapes returned by the contract views -----------------------------

export type RiddleStatus = 'OPEN' | 'SOLVED' | string;
export type Verdict = 'HIT' | 'WARM' | 'COLD' | string;

export interface Riddle {
  id: string;
  setter: string;
  clue: string;
  status: RiddleStatus;
  solver: string;
  attempts: number;
  hottest: number;
  guesses_count: number;
  answer: string; // empty until SOLVED, then revealed
}

export interface Guess {
  n: number;
  guesser: string;
  guess: string;
  verdict: Verdict;
  proximity: number;
  note: string;
}

export interface Stats {
  riddles: number;
  solved: number;
}

// ---- resilient reads ----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

function asRiddle(raw: unknown): Riddle {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: str(r.id),
    setter: str(r.setter),
    clue: str(r.clue),
    status: str(r.status) || 'OPEN',
    solver: str(r.solver),
    attempts: num(r.attempts),
    hottest: num(r.hottest),
    guesses_count: num(r.guesses_count),
    answer: str(r.answer),
  };
}

function asGuess(raw: unknown): Guess {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    n: num(r.n),
    guesser: str(r.guesser),
    guess: str(r.guess),
    verdict: str(r.verdict) || 'COLD',
    proximity: num(r.proximity),
    note: str(r.note),
  };
}

export async function fetchRiddles(start = 0): Promise<Riddle[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_riddles', args: [start] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asRiddle);
}

export async function fetchRiddle(id: string): Promise<Riddle> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_riddle', args: [id] }),
  );
  return asRiddle(normalize(raw));
}

export async function fetchGuesses(riddleId: string, start = 0): Promise<Guess[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: ADDRESS,
      functionName: 'get_guesses',
      args: [riddleId, start],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asGuess);
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return { riddles: num(r.riddles), solved: num(r.solved) };
}

// ---- writes -------------------------------------------------------------

export function poseRiddle(client: WalletClient, clue: string, answer: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'pose_riddle',
    args: [clue, answer],
    value: 0n,
  });
}

export function submitGuess(client: WalletClient, riddleId: string, attempt: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'guess',
    args: [riddleId, attempt],
    value: 0n,
  });
}

// ---- transaction polling ------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

// The Cryptographer's draft ruling peeked from the leader receipt.
export interface LeaderDraft {
  verdict: Verdict;
  proximity?: number;
  note?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i));
        if (obj && typeof obj === 'object' && 'verdict' in obj) {
          const raw = obj as Record<string, unknown>;
          return {
            verdict: String(raw.verdict ?? '').toUpperCase(),
            proximity:
              raw.proximity === undefined ? undefined : num(raw.proximity),
            note: raw.note === undefined ? undefined : String(raw.note),
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
