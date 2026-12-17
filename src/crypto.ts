/**
 * Password hashing for Password Locker.
 *
 * Uses PBKDF2-HMAC-SHA256 via WebCrypto when available (Electron desktop,
 * modern iOS/Android WebViews) and falls back to a dependency-free JavaScript
 * implementation so that unlocking keeps working on platforms without
 * `crypto.subtle`.
 *
 * This protects the stored password verifier. It does NOT encrypt vault files.
 */

export const PBKDF2_ALGORITHM = "PBKDF2-SHA256" as const;
export const PBKDF2_ITERATIONS = 210_000;
export const PBKDF2_SALT_BYTES = 16;
export const PBKDF2_KEY_BYTES = 32;

const MIN_ITERATIONS = 1_000;
const MAX_ITERATIONS = 5_000_000;
const MIN_SALT_BYTES = 8;
const MAX_SALT_BYTES = 64;
const MIN_HASH_BYTES = 16;
const MAX_HASH_BYTES = 64;

export interface PasswordRecord {
  algorithm: typeof PBKDF2_ALGORITHM;
  iterations: number;
  /** Base64-encoded random salt. */
  salt: string;
  /** Base64-encoded derived key. */
  hash: string;
}

const textEncoder = new TextEncoder();

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function getSubtle(): SubtleCrypto | null {
  try {
    const cryptoApi = globalThis.crypto;
    return cryptoApi && cryptoApi.subtle ? cryptoApi.subtle : null;
  } catch {
    return null;
  }
}

function getRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

export function isPasswordRecord(value: unknown): value is PasswordRecord {
  if (value === null || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  if (record.algorithm !== PBKDF2_ALGORITHM) return false;
  if (
    typeof record.iterations !== "number" ||
    !Number.isInteger(record.iterations) ||
    record.iterations < MIN_ITERATIONS ||
    record.iterations > MAX_ITERATIONS
  ) {
    return false;
  }
  if (typeof record.salt !== "string" || typeof record.hash !== "string") return false;

  try {
    const salt = base64ToBytes(record.salt);
    const hash = base64ToBytes(record.hash);
    return (
      salt.length >= MIN_SALT_BYTES &&
      salt.length <= MAX_SALT_BYTES &&
      hash.length >= MIN_HASH_BYTES &&
      hash.length <= MAX_HASH_BYTES
    );
  } catch {
    return false;
  }
}

async function deriveWithWebCrypto(
  subtle: SubtleCrypto,
  passwordBytes: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  keyBytes: number,
): Promise<Uint8Array> {
  const keyMaterial = await subtle.importKey(
    "raw",
    passwordBytes as unknown as BufferSource,
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await subtle.deriveBits(
    { name: "PBKDF2", salt: salt as unknown as BufferSource, iterations, hash: "SHA-256" },
    keyMaterial,
    keyBytes * 8,
  );
  return new Uint8Array(bits);
}

// ---------------------------------------------------------------------------
// Pure JavaScript SHA-256 / HMAC / PBKDF2 fallback
// ---------------------------------------------------------------------------

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const SHA256_IV = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

function compressSha256(state: Uint32Array, block: Uint8Array, offset = 0): void {
  const w = new Uint32Array(64);
  for (let i = 0; i < 16; i++) {
    const j = offset + i * 4;
    w[i] = ((block[j] << 24) | (block[j + 1] << 16) | (block[j + 2] << 8) | block[j + 3]) >>> 0;
  }
  for (let i = 16; i < 64; i++) {
    const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
    const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
    w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
  }

  let a = state[0];
  let b = state[1];
  let c = state[2];
  let d = state[3];
  let e = state[4];
  let f = state[5];
  let g = state[6];
  let h = state[7];

  for (let i = 0; i < 64; i++) {
    const sum1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
    const ch = (e & f) ^ (~e & g);
    const temp1 = (h + sum1 + ch + SHA256_K[i] + w[i]) >>> 0;
    const sum0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
    const maj = (a & b) ^ (a & c) ^ (b & c);
    const temp2 = (sum0 + maj) >>> 0;

    h = g;
    g = f;
    f = e;
    e = (d + temp1) >>> 0;
    d = c;
    c = b;
    b = a;
    a = (temp1 + temp2) >>> 0;
  }

  state[0] = (state[0] + a) >>> 0;
  state[1] = (state[1] + b) >>> 0;
  state[2] = (state[2] + c) >>> 0;
  state[3] = (state[3] + d) >>> 0;
  state[4] = (state[4] + e) >>> 0;
  state[5] = (state[5] + f) >>> 0;
  state[6] = (state[6] + g) >>> 0;
  state[7] = (state[7] + h) >>> 0;
}

/**
 * Hashes `message` starting from a precomputed SHA-256 state. `prefixLength`
 * is the number of whole bytes already absorbed into `baseState` (always a
 * multiple of 64); it is needed for the final bit-length field.
 */
function hashFromState(baseState: Uint32Array, message: Uint8Array, prefixLength = 0): Uint8Array {
  const state = new Uint32Array(baseState);
  let offset = 0;
  while (offset + 64 <= message.length) {
    compressSha256(state, message, offset);
    offset += 64;
  }

  const remaining = message.length - offset;
  const paddedLength = remaining < 56 ? 64 : 128;
  const tail = new Uint8Array(paddedLength);
  tail.set(message.subarray(offset), 0);
  tail[remaining] = 0x80;

  const totalBits = (prefixLength + message.length) * 8;
  const view = new DataView(tail.buffer);
  view.setUint32(paddedLength - 8, Math.floor(totalBits / 0x100000000), false);
  view.setUint32(paddedLength - 4, totalBits >>> 0, false);

  for (let i = 0; i < paddedLength; i += 64) {
    compressSha256(state, tail, i);
  }

  const digest = new Uint8Array(32);
  for (let i = 0; i < 8; i++) {
    digest[i * 4] = state[i] >>> 24;
    digest[i * 4 + 1] = (state[i] >>> 16) & 0xff;
    digest[i * 4 + 2] = (state[i] >>> 8) & 0xff;
    digest[i * 4 + 3] = state[i] & 0xff;
  }
  return digest;
}

function createHmacSha256(key: Uint8Array): (message: Uint8Array) => Uint8Array {
  const normalizedKey = key.length > 64 ? hashFromState(SHA256_IV, key) : key;
  const innerBlock = new Uint8Array(64);
  const outerBlock = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    const byte = i < normalizedKey.length ? normalizedKey[i] : 0;
    innerBlock[i] = byte ^ 0x36;
    outerBlock[i] = byte ^ 0x5c;
  }

  const innerBase = new Uint32Array(SHA256_IV);
  compressSha256(innerBase, innerBlock);
  const outerBase = new Uint32Array(SHA256_IV);
  compressSha256(outerBase, outerBlock);

  return (message: Uint8Array) => {
    const innerDigest = hashFromState(innerBase, message, 64);
    return hashFromState(outerBase, innerDigest, 64);
  };
}

/** Exported for tests; not used when WebCrypto is available. */
export function sha256Bytes(message: Uint8Array): Uint8Array {
  return hashFromState(SHA256_IV, message);
}

/** Exported for tests; not used when WebCrypto is available. */
export function pbkdf2Sha256Fallback(
  password: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  keyBytes: number,
): Uint8Array {
  if (!Number.isInteger(iterations) || iterations < 1) {
    throw new Error("PBKDF2 iterations must be a positive integer");
  }
  if (!Number.isInteger(keyBytes) || keyBytes < 1) {
    throw new Error("PBKDF2 key length must be a positive integer");
  }

  const hmac = createHmacSha256(password);
  const blockCount = Math.ceil(keyBytes / 32);
  const output = new Uint8Array(blockCount * 32);
  const saltBlock = new Uint8Array(salt.length + 4);
  saltBlock.set(salt, 0);
  const saltView = new DataView(saltBlock.buffer);

  for (let blockIndex = 1; blockIndex <= blockCount; blockIndex++) {
    saltView.setUint32(salt.length, blockIndex, false);
    let u = hmac(saltBlock);
    const mixed = new Uint8Array(u);
    for (let iteration = 1; iteration < iterations; iteration++) {
      u = hmac(u);
      for (let i = 0; i < 32; i++) mixed[i] ^= u[i];
    }
    output.set(mixed, (blockIndex - 1) * 32);
  }

  return output.slice(0, keyBytes);
}

export interface DeriveOptions {
  /** Force the pure-JS implementation. Used by tests and as a runtime fallback. */
  forceFallback?: boolean;
}

/**
 * Derives a key from a UTF-8 password. Prefers WebCrypto, falls back to the
 * bundled implementation if WebCrypto is missing or throws.
 */
export async function derivePasswordHash(
  password: string,
  salt: Uint8Array,
  iterations: number,
  keyBytes: number = PBKDF2_KEY_BYTES,
  options: DeriveOptions = {},
): Promise<Uint8Array> {
  const passwordBytes = textEncoder.encode(password);
  const subtle = options.forceFallback ? null : getSubtle();

  if (subtle) {
    try {
      return await deriveWithWebCrypto(subtle, passwordBytes, salt, iterations, keyBytes);
    } catch (error) {
      console.warn("[Password Locker] WebCrypto PBKDF2 failed, using JS fallback.", error);
    }
  }

  return pbkdf2Sha256Fallback(passwordBytes, salt, iterations, keyBytes);
}

export async function createPasswordRecord(
  password: string,
  iterations: number = PBKDF2_ITERATIONS,
): Promise<PasswordRecord> {
  const salt = getRandomBytes(PBKDF2_SALT_BYTES);
  const hash = await derivePasswordHash(password, salt, iterations, PBKDF2_KEY_BYTES);
  return {
    algorithm: PBKDF2_ALGORITHM,
    iterations,
    salt: bytesToBase64(salt),
    hash: bytesToBase64(hash),
  };
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function verifyPassword(password: string, record: PasswordRecord | null): Promise<boolean> {
  if (!record || !isPasswordRecord(record)) return false;
  if (typeof password !== "string" || password.length === 0) return false;
  try {
    const salt = base64ToBytes(record.salt);
    const expected = base64ToBytes(record.hash);
    const actual = await derivePasswordHash(password, salt, record.iterations, expected.length);
    return timingSafeEqual(actual, expected);
  } catch (error) {
    console.error("[Password Locker] Failed to verify password.", error);
    return false;
  }
}
