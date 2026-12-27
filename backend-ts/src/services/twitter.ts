import * as api from "./twitterApi";
import { rdb } from "src/db/tx";
import { eq } from "drizzle-orm";
import { twitterSettings } from "src/db/schema";
import type { UserRow } from "src/db/schema";

export type OAuthRequestToken = {
  token: string;
  tokenSecret: string;
  authorizationUrl: string;
}

export async function getOAuthRequestToken(): Promise<OAuthRequestToken> {
  return api.getOAuthRequestToken()
}

export async function finishOAuthAuthorization(user: Pick<UserRow, 'id'>, token: string, tokenSecret: string, oauthVerifier: string): Promise<void> {
  const accessToken = await api.getOAuthAccessToken(token, tokenSecret, oauthVerifier)
  await rdb.insert(twitterSettings).values({
    user_id: user.id,
    key: accessToken.token,
    secret: accessToken.tokenSecret,
  })
}

export async function removeOAuthAuthorization(user: Pick<UserRow, 'id'>) {
  const [setting] = await rdb.select().from(twitterSettings)
    .where(eq(twitterSettings.user_id, user.id))
    .limit(1)
  if (setting) {
    await rdb.delete(twitterSettings).where(eq(twitterSettings.id, setting.id))
  }
}

export async function updateStatus(user: Pick<UserRow, 'id'>, body: string): Promise<boolean> {
  const [setting] = await rdb.select().from(twitterSettings)
    .where(eq(twitterSettings.user_id, user.id))
    .limit(1)
  if (!setting) return false
  try {
    await api.updateStatus({
      token: setting.key,
      tokenSecret: setting.secret,
    }, body)
    return true
  } catch (e) {
    console.error(e)
    return false
  }
}
