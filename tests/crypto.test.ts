import { describe, expect, it } from "vitest";
import { pbkdf2Sync, randomBytes, createHash, createHmac } from "node:crypto";
import {
  PBKDF2_ITERATIONS,
  base64ToBytes,
  bytesToBase64,
  createPasswordRecord,
  derivePasswordHash,
  isPasswordRecord,
  pbkdf2Sha256Fallback,
  sha256Bytes,
  verifyPassword,
} from "../src/crypto";

const encoder = new TextEncoder();
const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");

describe("base64 helpers", () => {
  it("round-trip arbitrary bytes", () => {
    const bytes = new Uint8Array(256);
    for (let i = 0; i < bytes.length; i++) bytes[i] = i;
    expect(base64ToBytes(bytesToBase64(bytes))).toEqual(bytes);
    expect(bytesToBase64(new Uint8Array([0, 255, 16]))).toBe("AP8Q");
  });
});

describe("pure JS SHA-256 fallback", () => {
  it("matches Node crypto for empty, short and multi-block messages", () => {
    for (const message of ["", "abc", "a".repeat(55), "a".repeat(56), "a".repeat(64), "a".repeat(200)]) {
      const expected = createHash("sha256").update(message).digest("hex");
      expect(hex(sha256Bytes(encoder.encode(message)))).toBe(expected);
    }
  });

  it("handles UTF-8 input", () => {
    const message = "密码锁 🔐 café";
    expect(hex(sha256Bytes(encoder.encode(message)))).toBe(
      createHash("sha256").update(message, "utf8").digest("hex"),
    );
  });
});

describe("pure JS PBKDF2-HMAC-SHA256 fallback", () => {
  it("matches the published test vector (password / salt / 1 iteration)", () => {
    const derived = pbkdf2Sha256Fallback(encoder.encode("password"), encoder.encode("salt"), 1, 32);
    expect(hex(derived)).toBe("120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b");
  });

  it("matches Node crypto across password lengths, salts, iteration counts and key sizes", () => {
    const cases: Array<[string, number, number, number]> = [
      ["password", 16, 2, 32],
      ["pässwörd🔐", 16, 3, 32],
      ["a".repeat(64), 8, 10, 32],
      ["a".repeat(65), 13, 10, 32],
      ["a".repeat(200), 32, 50, 64],
      ["short", 24, 1000, 48],
    ];

    for (const [password, saltLength, iterations, keyLength] of cases) {
      const salt = randomBytes(saltLength);
      const expected = pbkdf2Sync(password, salt, iterations, keyLength, "sha256").toString("hex");
      const actual = hex(pbkdf2Sha256Fallback(encoder.encode(password), new Uint8Array(salt), iterations, keyLength));
      expect(actual, `${password.slice(0, 12)}/${iterations}`).toBe(expected);
    }
  });

  it("rejects invalid iteration counts and key lengths", () => {
    const salt = new Uint8Array(16);
    expect(() => pbkdf2Sha256Fallback(encoder.encode("x"), salt, 0, 32)).toThrow();
    expect(() => pbkdf2Sha256Fallback(encoder.encode("x"), salt, 1.5, 32)).toThrow();
    expect(() => pbkdf2Sha256Fallback(encoder.encode("x"), salt, 1, 0)).toThrow();
  });

  it("normalizes keys longer than the SHA-256 block size", () => {
    const key = randomBytes(100);
    const salt = randomBytes(16);
    const expected = pbkdf2Sync(key, salt, 2, 32, "sha256").toString("hex");
    const actual = hex(pbkdf2Sha256Fallback(new Uint8Array(key), new Uint8Array(salt), 2, 32));
    expect(actual).toBe(expected);
    // Sanity-check that Node's HMAC is also using the hashed-key form here.
    const manual = createHmac("sha256", key).update(salt).digest();
    expect(manual).toHaveLength(32);
  });
});

describe("derivePasswordHash", () => {
  it("WebCrypto and fallback produce identical results", async () => {
    const salt = randomBytes(16);
    const web = await derivePasswordHash("correct horse battery staple", new Uint8Array(salt), 1000, 32);
    const fallback = await derivePasswordHash("correct horse battery staple", new Uint8Array(salt), 1000, 32, {
      forceFallback: true,
    });
    expect(hex(web)).toBe(hex(fallback));
    expect(hex(web)).toBe(pbkdf2Sync("correct horse battery staple", salt, 1000, 32, "sha256").toString("hex"));
  });
});

describe("password records", () => {
  it("creates a salted PBKDF2 record with the production iteration count", async () => {
    const record = await createPasswordRecord("my secret");
    expect(record.algorithm).toBe("PBKDF2-SHA256");
    expect(record.iterations).toBe(PBKDF2_ITERATIONS);
    expect(base64ToBytes(record.salt)).toHaveLength(16);
    expect(base64ToBytes(record.hash)).toHaveLength(32);
    expect(JSON.stringify(record)).not.toContain("my secret");
    expect(isPasswordRecord(record)).toBe(true);
  });

  it("uses a fresh random salt for every record", async () => {
    const a = await createPasswordRecord("same password", 1000);
    const b = await createPasswordRecord("same password", 1000);
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
  });

  it("verifies the correct password and rejects wrong or empty input", async () => {
    const record = await createPasswordRecord("Tr0ub4dor&3", 1000);
    expect(await verifyPassword("Tr0ub4dor&3", record)).toBe(true);
    expect(await verifyPassword("tr0ub4dor&3", record)).toBe(false);
    expect(await verifyPassword("Tr0ub4dor&3 ", record)).toBe(false);
    expect(await verifyPassword("", record)).toBe(false);
    expect(await verifyPassword("anything", null)).toBe(false);
  });

  it("handles unicode and long passwords", async () => {
    const password = "密码锁-🔐-".repeat(20);
    const record = await createPasswordRecord(password, 1000);
    expect(await verifyPassword(password, record)).toBe(true);
    expect(await verifyPassword(password.slice(0, -1), record)).toBe(false);
  });

  it("accepts records created through the fallback implementation", async () => {
    const salt = randomBytes(16);
    const digest = pbkdf2Sha256Fallback(encoder.encode("fallback-pass"), new Uint8Array(salt), 1000, 32);
    const record = {
      algorithm: "PBKDF2-SHA256" as const,
      iterations: 1000,
      salt: bytesToBase64(new Uint8Array(salt)),
      hash: bytesToBase64(digest),
    };
    expect(await verifyPassword("fallback-pass", record)).toBe(true);
    expect(await verifyPassword("nope", record)).toBe(false);
  });
});

describe("isPasswordRecord", () => {
  const valid = {
    algorithm: "PBKDF2-SHA256",
    iterations: 210_000,
    salt: bytesToBase64(new Uint8Array(16).fill(1)),
    hash: bytesToBase64(new Uint8Array(32).fill(2)),
  };

  it("accepts valid records", () => {
    expect(isPasswordRecord(valid)).toBe(true);
  });

  it("rejects malformed records", () => {
    expect(isPasswordRecord(null)).toBe(false);
    expect(isPasswordRecord({ ...valid, algorithm: "SHA1" })).toBe(false);
    expect(isPasswordRecord({ ...valid, iterations: 999 })).toBe(false);
    expect(isPasswordRecord({ ...valid, iterations: 5_000_001 })).toBe(false);
    expect(isPasswordRecord({ ...valid, iterations: 1000.5 })).toBe(false);
    expect(isPasswordRecord({ ...valid, salt: "" })).toBe(false);
    expect(isPasswordRecord({ ...valid, salt: "not base64!!" })).toBe(false);
    expect(isPasswordRecord({ ...valid, salt: bytesToBase64(new Uint8Array(4)) })).toBe(false);
    expect(isPasswordRecord({ ...valid, hash: bytesToBase64(new Uint8Array(8)) })).toBe(false);
  });
});
