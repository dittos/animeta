import { createHmac, timingSafeEqual } from "crypto"
import base64url from "base64url"
import { Signing } from "./django/signing"
import { TimestampSigner } from "./django/timestamp_signer"
import { BaseConverter } from "./django/base_converter"
import { jsonSerializer } from "./serializer"

export const SESSION_COOKIE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 90
export const LEGACY_SESSION_SALT = "django.contrib.sessions.backends.signed_cookies"
const V2_PREFIX = "v2"
const V2_SEPARATOR = "."

export class BadSessionKey extends Error {}

export interface SessionPayload {
  _auth_user_id?: string | null
  [key: string]: unknown
}

export interface VerifiedSession {
  version: 1 | 2
  payload: SessionPayload
  issuedAtMs: number
  expiresAtMs: number
}

export type IssuedSessionVersion = 1 | 2

export function getSessionSecretKey(): string {
  const secretKey = process.env.ANIMETA_SECURITY_SECRET_KEY ?? ""
  if (!secretKey) throw new Error("ANIMETA_SECURITY_SECRET_KEY is not set")
  return secretKey
}

export function getIssuedSessionVersion(): IssuedSessionVersion {
  return process.env.ANIMETA_SESSION_SIGNING_VERSION === "2" ? 2 : 1
}

export function isLegacySessionFallbackEnabled(): boolean {
  return process.env.ANIMETA_SESSION_LEGACY_ENABLED !== "0" && process.env.ANIMETA_SESSION_LEGACY_ENABLED !== "false"
}

export function isV2SessionKey(key: string): boolean {
  return key.startsWith(V2_PREFIX + V2_SEPARATOR)
}

function encodeTimestamp(timestampMs: number): string {
  return BaseConverter.BASE62.encode(Math.floor(timestampMs / 1000))
}

function decodeTimestamp(timestamp: string): number {
  if (!/^[0-9A-Za-z]{1,7}$/.test(timestamp)) throw new BadSessionKey("Invalid timestamp")
  const seconds = BaseConverter.BASE62.decode(timestamp)
  if (!Number.isSafeInteger(seconds)) throw new BadSessionKey("Invalid timestamp")
  return seconds * 1000
}

function deriveV2Key(secretKey: string): Buffer {
  return createHmac("sha256", secretKey).update("animeta-session-v2").digest()
}

function signV2(secretKey: string, signingInput: string): string {
  return base64url.encode(createHmac("sha256", deriveV2Key(secretKey)).update(signingInput).digest())
}

function verifyV2Signature(secretKey: string, signingInput: string, signature: string): boolean {
  const expected = Buffer.from(signV2(secretKey, signingInput))
  const actual = Buffer.from(signature)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

function encodePayload(payload: SessionPayload): string {
  return base64url.encode(jsonSerializer.serialize(payload))
}

function decodePayload(encoded: string): SessionPayload {
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) throw new BadSessionKey("Invalid payload")
  try {
    const parsed = jsonSerializer.deserialize(base64url.toBuffer(encoded))
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new BadSessionKey("Invalid payload")
    }
    return parsed
  } catch (e) {
    if (e instanceof BadSessionKey) throw e
    throw new BadSessionKey("Invalid payload JSON")
  }
}

export function serializeV2SessionKey(
  payload: SessionPayload,
  issuedAtMs: number,
  secretKey: string = getSessionSecretKey(),
): string {
  const encoded = encodePayload(payload)
  const signingInput = [V2_PREFIX, encodeTimestamp(issuedAtMs), encoded].join(V2_SEPARATOR)
  const signature = signV2(secretKey, signingInput)
  return signingInput + V2_SEPARATOR + signature
}

export function createSessionKey(
  payload: SessionPayload,
  issuedAtMs: number = Date.now(),
  version: IssuedSessionVersion = getIssuedSessionVersion(),
  secretKey: string = getSessionSecretKey(),
): string {
  if (version === 1) {
    return Signing.toString(payload, secretKey, LEGACY_SESSION_SALT, jsonSerializer, true)
  }
  return serializeV2SessionKey(payload, issuedAtMs, secretKey)
}

export function verifyV2SessionKey(
  key: string,
  secretKey: string = getSessionSecretKey(),
  maxAgeMs: number = SESSION_COOKIE_MAX_AGE_MS,
  nowMs: number = Date.now(),
): VerifiedSession {
  const parts = key.split(V2_SEPARATOR)
  if (parts.length !== 4 || parts[0] !== V2_PREFIX) {
    throw new BadSessionKey("Malformed v2 session key")
  }
  const [, timestamp, encoded, signature] = parts
  const issuedAtMs = decodeTimestamp(timestamp)
  const signingInput = [parts[0], timestamp, encoded].join(V2_SEPARATOR)
  if (!verifyV2Signature(secretKey, signingInput, signature)) {
    throw new BadSessionKey("Invalid signature")
  }
  const expiresAtMs = issuedAtMs + maxAgeMs
  if (nowMs > expiresAtMs) {
    throw new BadSessionKey("Session expired")
  }
  return {
    version: 2,
    payload: decodePayload(encoded),
    issuedAtMs,
    expiresAtMs,
  }
}

export function verifyLegacySessionKey(
  key: string,
  secretKey: string = getSessionSecretKey(),
  maxAgeMs: number = SESSION_COOKIE_MAX_AGE_MS,
  nowMs: number = Date.now(),
): VerifiedSession {
  const parts = key.split(":")
  if (parts.length !== 3) {
    throw new BadSessionKey("Malformed legacy session key")
  }
  const [, encodedTimestamp] = parts
  try {
    new TimestampSigner(secretKey, LEGACY_SESSION_SALT).unsign(key, null)
  } catch (e) {
    throw new BadSessionKey("Invalid legacy signature")
  }
  const issuedAtMs = decodeTimestamp(encodedTimestamp)
  const expiresAtMs = issuedAtMs + maxAgeMs
  if (nowMs > expiresAtMs) {
    throw new BadSessionKey("Session expired")
  }
  let payload: SessionPayload
  try {
    const decoded = Signing.loadString(key, secretKey, LEGACY_SESSION_SALT, jsonSerializer, null)
    if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) {
      throw new BadSessionKey("Invalid payload")
    }
    payload = decoded
  } catch (e) {
    throw new BadSessionKey("Invalid legacy payload")
  }
  return {
    version: 1,
    payload,
    issuedAtMs,
    expiresAtMs,
  }
}

export function verifySessionKey(
  key: string,
  options: {
    secretKey?: string
    maxAgeMs?: number
    nowMs?: number
    allowLegacy?: boolean
  } = {},
): VerifiedSession {
  if (isV2SessionKey(key)) {
    return verifyV2SessionKey(key, options.secretKey, options.maxAgeMs, options.nowMs)
  }
  if (options.allowLegacy === false) {
    throw new BadSessionKey("Legacy session key is not accepted")
  }
  return verifyLegacySessionKey(key, options.secretKey, options.maxAgeMs, options.nowMs)
}

export function isPlausibleLegacySessionKey(key: string): boolean {
  // Minimally validate shape without holding the signing secret.
  if (!key || isV2SessionKey(key)) return false
  if (!/^[A-Za-z0-9._-]+:[0-9A-Za-z]{1,7}:[A-Za-z0-9_-]+$/.test(key)) return false
  const parts = key.split(":")
  if (parts.length !== 3) return false
  const [value, timestamp] = parts
  if (decodeTimestampSafe(timestamp) === null) return false
  if (value.startsWith(".")) {
    return /^\.[A-Za-z0-9_-]+$/.test(value)
  }
  return /^[A-Za-z0-9_-]+$/.test(value)
}

function decodeTimestampSafe(timestamp: string): number | null {
  try {
    return decodeTimestamp(timestamp)
  } catch (e) {
    return null
  }
}
