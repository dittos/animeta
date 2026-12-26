import {
  BadSessionKey,
  SESSION_COOKIE_MAX_AGE_MS,
  createSessionKey,
  isPlausibleLegacySessionKey,
  isV2SessionKey,
  serializeV2SessionKey,
  verifyLegacySessionKey,
  verifySessionKey,
  verifyV2SessionKey,
  getIssuedSessionVersion,
  isLegacySessionFallbackEnabled,
} from "./session"

const SECRET = "test-session-secret"

describe("session signing", () => {
  describe("v2", () => {
    test("round-trips payload and preserves issuedAt", () => {
      const issuedAt = 1700000000000
      const payload = { _auth_user_id: "42", padding: "x".repeat(200) }
      const key = serializeV2SessionKey(payload, issuedAt, SECRET)
      expect(isV2SessionKey(key)).toBe(true)
      expect(key.startsWith("v2.")).toBe(true)

      const verified = verifyV2SessionKey(key, SECRET, SESSION_COOKIE_MAX_AGE_MS, issuedAt + 1000)
      expect(verified.version).toBe(2)
      expect(verified.payload).toEqual(payload)
      expect(verified.issuedAtMs).toBe(issuedAt)
      expect(verified.expiresAtMs).toBe(issuedAt + SESSION_COOKIE_MAX_AGE_MS)
    })

    test("stores the payload without compression", () => {
      const issuedAt = 1700000000000
      const payload = { _auth_user_id: "7", padding: "x".repeat(200) }
      const key = serializeV2SessionKey(payload, issuedAt, SECRET)
      const parts = key.split(".")
      expect(parts).toHaveLength(4)
      expect(Buffer.from(parts[2], "base64").toString()).toBe(JSON.stringify(payload))
    })

    test("rejects tampered payload and signature", () => {
      const issuedAt = 1700000000000
      const key = serializeV2SessionKey({ _auth_user_id: "1" }, issuedAt, SECRET)
      const parts = key.split(".")
      const tamperedPayload = [parts[0], parts[1], "e30", parts[3]].join(".")
      expect(() => verifyV2SessionKey(tamperedPayload, SECRET, SESSION_COOKIE_MAX_AGE_MS, issuedAt)).toThrow(BadSessionKey)
      const tamperedSignature = [parts[0], parts[1], parts[2], "AAAA"].join(".")
      expect(() => verifyV2SessionKey(tamperedSignature, SECRET, SESSION_COOKIE_MAX_AGE_MS, issuedAt)).toThrow(BadSessionKey)
      expect(() => verifyV2SessionKey(key, "other-secret", SESSION_COOKIE_MAX_AGE_MS, issuedAt)).toThrow(BadSessionKey)
    })

    test("rejects expired tokens", () => {
      const issuedAt = 1700000000000
      const key = serializeV2SessionKey({ _auth_user_id: "1" }, issuedAt, SECRET)
      expect(() => verifyV2SessionKey(key, SECRET, SESSION_COOKIE_MAX_AGE_MS, issuedAt + SESSION_COOKIE_MAX_AGE_MS + 1))
        .toThrow(BadSessionKey)
    })
  })

  describe("legacy", () => {
    test("verifies legacy tokens and extracts issuedAt", () => {
      const before = Date.now()
      const key = createSessionKey({ _auth_user_id: "99" }, before, 1, SECRET)
      expect(isV2SessionKey(key)).toBe(false)
      expect(isPlausibleLegacySessionKey(key)).toBe(true)

      const verified = verifyLegacySessionKey(key, SECRET, SESSION_COOKIE_MAX_AGE_MS, Date.now())
      expect(verified.version).toBe(1)
      expect(verified.payload).toEqual({ _auth_user_id: "99" })
      expect(Math.abs(verified.issuedAtMs - before)).toBeLessThan(5000)
    })

    test("rejects tampered legacy tokens", () => {
      const key = createSessionKey({ _auth_user_id: "99" }, Date.now(), 1, SECRET)
      const parts = key.split(":")
      const tampered = [parts[0], parts[1], parts[2].slice(0, -1) + (parts[2].endsWith("A") ? "B" : "A")].join(":")
      expect(() => verifyLegacySessionKey(tampered, SECRET)).toThrow(BadSessionKey)
    })
  })

  describe("version dispatch", () => {
    test("accepts both while legacy fallback is allowed", () => {
      const issuedAt = Date.now()
      const v2 = serializeV2SessionKey({ _auth_user_id: "1" }, issuedAt, SECRET)
      const v1 = createSessionKey({ _auth_user_id: "2" }, issuedAt, 1, SECRET)
      expect(verifySessionKey(v2, { secretKey: SECRET, maxAgeMs: SESSION_COOKIE_MAX_AGE_MS, allowLegacy: true }).version).toBe(2)
      expect(verifySessionKey(v1, { secretKey: SECRET, maxAgeMs: SESSION_COOKIE_MAX_AGE_MS, allowLegacy: true }).version).toBe(1)
    })

    test("rejects legacy after phase two", () => {
      const v1 = createSessionKey({ _auth_user_id: "2" }, Date.now(), 1, SECRET)
      expect(() => verifySessionKey(v1, { secretKey: SECRET, allowLegacy: false })).toThrow(BadSessionKey)
    })

    test("keeps timestamp unchanged across legacy to v2 migration", () => {
      const legacy = createSessionKey({ _auth_user_id: "5" }, Date.now(), 1, SECRET)
      const now = Date.now()
      const verifiedLegacy = verifyLegacySessionKey(legacy, SECRET, SESSION_COOKIE_MAX_AGE_MS, now)
      const migrated = serializeV2SessionKey(verifiedLegacy.payload, verifiedLegacy.issuedAtMs, SECRET)
      const verifiedMigrated = verifyV2SessionKey(migrated, SECRET, SESSION_COOKIE_MAX_AGE_MS, now)
      expect(verifiedMigrated.payload).toEqual(verifiedLegacy.payload)
      expect(verifiedMigrated.issuedAtMs).toBe(verifiedLegacy.issuedAtMs)
      expect(verifiedMigrated.expiresAtMs).toBe(verifiedLegacy.expiresAtMs)
    })
  })

  describe("rollout flags", () => {
    const originalVersion = process.env.ANIMETA_SESSION_SIGNING_VERSION
    const originalLegacy = process.env.ANIMETA_SESSION_LEGACY_ENABLED
    afterEach(() => {
      if (originalVersion === undefined) delete process.env.ANIMETA_SESSION_SIGNING_VERSION
      else process.env.ANIMETA_SESSION_SIGNING_VERSION = originalVersion
      if (originalLegacy === undefined) delete process.env.ANIMETA_SESSION_LEGACY_ENABLED
      else process.env.ANIMETA_SESSION_LEGACY_ENABLED = originalLegacy
    })

    test("defaults to the compatibility phase", () => {
      delete process.env.ANIMETA_SESSION_SIGNING_VERSION
      delete process.env.ANIMETA_SESSION_LEGACY_ENABLED
      expect(getIssuedSessionVersion()).toBe(1)
      expect(isLegacySessionFallbackEnabled()).toBe(true)
    })

    test("switches issuance and legacy fallback independently", () => {
      process.env.ANIMETA_SESSION_SIGNING_VERSION = "2"
      process.env.ANIMETA_SESSION_LEGACY_ENABLED = "0"
      expect(getIssuedSessionVersion()).toBe(2)
      expect(isLegacySessionFallbackEnabled()).toBe(false)
    })
  })

  describe("shape detection", () => {
    test("does not classify arbitrary strings as legacy", () => {
      expect(isPlausibleLegacySessionKey("")).toBe(false)
      expect(isPlausibleLegacySessionKey("not-a-session")).toBe(false)
      expect(isPlausibleLegacySessionKey("v2.abc.def")).toBe(false)
      expect(isPlausibleLegacySessionKey("abc::def")).toBe(false)
      expect(isPlausibleLegacySessionKey("abc:!!!:def")).toBe(false)
    })
  })
})
