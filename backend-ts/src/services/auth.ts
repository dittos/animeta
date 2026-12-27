import { Temporal } from "@js-temporal/polyfill";
import { checkPassword as _checkPassword, CheckPasswordResult, makePassword } from "src/auth/django/hashers";
import {
  BadSessionKey,
  SESSION_COOKIE_MAX_AGE_MS,
  createSessionKey,
  getSessionSecretKey,
  serializeV2SessionKey,
  verifyLegacySessionKey,
} from "src/auth/session";
import { rdb } from "src/db/tx";
import { eq } from "drizzle-orm";
import { users } from "src/db/schema";
import type { UserRow } from "src/db/schema";
import { getUserByName } from "./user";

const PERSISTENT_SESSION_EXPIRY = Temporal.Duration.from({ days: 30 })

const secretKey = getSessionSecretKey()

export async function checkPassword(user: Pick<UserRow, 'id' | 'password'>, password: string): Promise<boolean> {
  switch (await _checkPassword(password, user.password)) {
    case CheckPasswordResult.INCORRECT:
      return false
    case CheckPasswordResult.CORRECT:
      return true
    case CheckPasswordResult.CORRECT_BUT_MUST_UPDATE:
      await changePassword(user, password)
      return true
  }
}

export async function setPassword(user: { password: string }, newPassword: string) {
  user.password = await makePassword(newPassword, null)
}

export async function changePassword(user: Pick<UserRow, 'id' | 'password'>, newPassword: string) {
  await setPassword(user, newPassword)
  await rdb.update(users).set({ password: user.password }).where(eq(users.id, user.id))
}

export async function authenticate(username: string, password: string): Promise<UserRow | null> {
  const user = await getUserByName(username)
  if (user && await checkPassword(user, password)) {
    return user
  }
  return null
}

export function createSession(user: Pick<UserRow, 'id'>, persistent: boolean): {
  sessionKey: string;
  expiry: Temporal.Duration | null;
} {
  const session = {_auth_user_id: user.id.toString()}
  // TODO: set _session_expiry
  // TODO: set _auth_user_hash
  const sessionKey = createSessionKey(session, Date.now(), undefined, secretKey)
  return {
    sessionKey,
    expiry: persistent ? PERSISTENT_SESSION_EXPIRY : null,
  }
}

export function migrateLegacySession(sessionKey: string): {
  sessionKey: string;
  expiryMs: number;
} {
  const nowMs = Date.now()
  const verified = verifyLegacySessionKey(sessionKey, secretKey, SESSION_COOKIE_MAX_AGE_MS, nowMs)
  const expiryMs = verified.expiresAtMs - nowMs
  if (expiryMs <= 0) {
    throw new BadSessionKey("Session expired")
  }
  const sessionKeyV2 = serializeV2SessionKey(verified.payload, verified.issuedAtMs, secretKey)
  return {
    sessionKey: sessionKeyV2,
    expiryMs,
  }
}
