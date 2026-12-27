import { FastifyRequest } from "fastify";
import { ApiException } from "src/exceptions";
import type { UserRow } from "src/db/schema";
import { getUser } from "src/services/user";
import { timingSafeEqual } from "crypto";
import {
  SESSION_COOKIE_MAX_AGE_MS,
  VerifiedSession,
  getSessionSecretKey,
  isLegacySessionFallbackEnabled,
  verifySessionKey,
} from "src/auth/session";

const secretKey = getSessionSecretKey()

const internalApiKey = process.env.ANIMETA_INTERNAL_API_KEY ?? ''
if (!internalApiKey) throw new Error('ANIMETA_INTERNAL_API_KEY is not set')

function getSessionHeader(req: FastifyRequest): string | null {
  let header = req.headers['x-animeta-session-key']
  if (!header) {
    return null
  }
  if (Array.isArray(header)) {
    header = header[0]
  }
  return header
}

export function verifySessionHeader(req: FastifyRequest): VerifiedSession | null {
  const header = getSessionHeader(req)
  if (!header) {
    return null
  }
  try {
    return verifySessionKey(header, {
      secretKey,
      maxAgeMs: SESSION_COOKIE_MAX_AGE_MS,
      allowLegacy: isLegacySessionFallbackEnabled(),
    })
  } catch (e) {
    return null
  }
}

export async function getCurrentUser(req: FastifyRequest): Promise<UserRow | null> {
  const verified = verifySessionHeader(req)
  if (!verified) {
    return null
  }
  // TODO: handle _session_expiry
  // TODO: handle _auth_user_hash
  const userId: string | undefined | null = verified.payload?.['_auth_user_id']
  if (userId) {
    // TODO: do not always load user
    return await getUser(Number(userId)) ?? null
  }
  return null
}

export async function requireUser(req: FastifyRequest): Promise<UserRow> {
  const currentUser = await getCurrentUser(req)
  if (!currentUser) {
    throw new ApiException("Login required.", 401)
  }
  return currentUser
}

export function requireInternalApiKey(req: FastifyRequest): void {
  let apiKey = req.headers['x-animeta-api-key']
  if (!apiKey) {
    throw new ApiException("API key required.", 401)
  }
  if (Array.isArray(apiKey)) {
    apiKey = apiKey[0]
  }
  if (apiKey.length !== internalApiKey.length || !timingSafeEqual(Buffer.from(apiKey), Buffer.from(internalApiKey))) {
    throw new ApiException("API key invalid.", 401)
  }
}
