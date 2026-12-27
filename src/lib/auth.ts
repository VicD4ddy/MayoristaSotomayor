export const AUTH_SESSION_KEY = 'sotomayor_auth_session';
export const AUTH_LOCKOUT_KEY = 'sotomayor_auth_lockout';
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 30_000;

const EXPECTED_USERNAME_NORMALIZED = 'djseo';
export const DISPLAY_USERNAME = 'DJseo';
const CREDENTIAL_SALT = 'sotomayor-v1';
const EXPECTED_CREDENTIAL_HASH = '0351ba7e0f187c3b0f61933c20027acc9ef13105da21fdec37d2d55aa285029d';

export interface AuthSession {
  username: string;
  displayName: string;
  loggedInAt: string;
  persistent: boolean;
}

export interface LockoutState {
  failedAttempts: number;
  lockedUntil: number;
}

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(value: number, shift: number): number {
  return (value >>> shift) | (value << (32 - shift));
}

function sha256Fallback(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

export async function sha256Hex(input: string): Promise<string> {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Fallback(input);
}

export async function verifyCredentials(rawUsername: string, password: string): Promise<boolean> {
  const normalizedUser = rawUsername.trim().toLowerCase();
  const digest = await sha256Hex(`${CREDENTIAL_SALT}|${normalizedUser}|${password}`);
  return digest === EXPECTED_CREDENTIAL_HASH;
}

export function getStoredAuthSession(): AuthSession | null {
  try {
    const raw =
      localStorage.getItem(AUTH_SESSION_KEY) ?? sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      parsed &&
      typeof parsed.username === 'string' &&
      parsed.username === EXPECTED_USERNAME_NORMALIZED &&
      typeof parsed.displayName === 'string'
    ) {
      return {
        username: parsed.username,
        displayName: parsed.displayName,
        loggedInAt: typeof parsed.loggedInAt === 'string' ? parsed.loggedInAt : new Date().toISOString(),
        persistent: Boolean(parsed.persistent),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAuthSession(session: AuthSession, rememberMe: boolean): void {
  try {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    const payload = JSON.stringify({ ...session, persistent: rememberMe });
    if (rememberMe) {
      localStorage.setItem(AUTH_SESSION_KEY, payload);
    } else {
      sessionStorage.setItem(AUTH_SESSION_KEY, payload);
    }
  } catch {
    // noop en entornos con storage restringido
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // noop
  }
}

export function getLockoutState(): LockoutState {
  try {
    const raw = localStorage.getItem(AUTH_LOCKOUT_KEY);
    if (!raw) return { failedAttempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<LockoutState>;
    const failedAttempts = Number.isFinite(parsed.failedAttempts) ? Number(parsed.failedAttempts) : 0;
    const lockedUntil = Number.isFinite(parsed.lockedUntil) ? Number(parsed.lockedUntil) : 0;

    if (lockedUntil > 0 && lockedUntil <= Date.now()) {
      const reset: LockoutState = { failedAttempts: 0, lockedUntil: 0 };
      localStorage.removeItem(AUTH_LOCKOUT_KEY);
      return reset;
    }

    return { failedAttempts, lockedUntil };
  } catch {
    return { failedAttempts: 0, lockedUntil: 0 };
  }
}

export function recordFailedAttempt(): LockoutState {
  const current = getLockoutState();
  const nextAttempts = current.failedAttempts + 1;
  const nextState: LockoutState =
    nextAttempts >= MAX_LOGIN_ATTEMPTS
      ? { failedAttempts: nextAttempts, lockedUntil: Date.now() + LOCKOUT_DURATION_MS }
      : { failedAttempts: nextAttempts, lockedUntil: 0 };

  try {
    localStorage.setItem(AUTH_LOCKOUT_KEY, JSON.stringify(nextState));
  } catch {
    // noop
  }
  return nextState;
}

export function clearLockoutState(): void {
  try {
    localStorage.removeItem(AUTH_LOCKOUT_KEY);
  } catch {
    // noop
  }
}

export function createSession(rememberMe: boolean): AuthSession {
  return {
    username: EXPECTED_USERNAME_NORMALIZED,
    displayName: DISPLAY_USERNAME,
    loggedInAt: new Date().toISOString(),
    persistent: rememberMe,
  };
}
