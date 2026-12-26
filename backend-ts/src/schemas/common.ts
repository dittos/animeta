import { Static, TSchema, Type } from "@sinclair/typebox";

export const Nullable = <T extends TSchema>(schema: T) => Type.Union([Type.Null(), schema]);

export const ValidationErrorDto = Type.Object({
  message: Type.String(),
  extra: Type.Optional(Type.Object({}, { additionalProperties: true })),
}, { $id: "ValidationErrorDto" });
export type ValidationErrorDto = Static<typeof ValidationErrorDto>;
