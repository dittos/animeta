import { Static, Type } from "@sinclair/typebox";
import { Nullable } from "./common";

export const AuthResult = Type.Object({
  sessionKey: Type.String(),
  expiryMs: Nullable(Type.Number()),
}, { $id: "AuthResult" });
export type AuthResult = Static<typeof AuthResult>;
