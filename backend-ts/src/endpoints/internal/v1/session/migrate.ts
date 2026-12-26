import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { migrateLegacySession } from "src/services/auth";
import { BadSessionKey, isLegacySessionFallbackEnabled } from "src/auth/session";

export const ParamsSchema = Type.Object({
  sessionKey: Type.Optional(Type.String()),
});
export const ResultSchema = Type.Object({
  sessionKey: Type.String(),
  expiryMs: Type.Number(),
});

export default async function (params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  if (!isLegacySessionFallbackEnabled()) {
    throw new ApiException("Legacy sessions are disabled.", 410);
  }
  const sessionKey = params?.sessionKey;
  if (typeof sessionKey !== "string" || !sessionKey) {
    throw new ApiException("sessionKey required.", 400);
  }
  try {
    return migrateLegacySession(sessionKey);
  } catch (e) {
    if (e instanceof BadSessionKey) {
      throw new ApiException("Invalid session key.", 400);
    }
    throw e;
  }
}
