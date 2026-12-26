import { Static, Type } from "@sinclair/typebox";
import { Nullable } from "./common";
import { CategoryDto } from "./category";

export const UserSerializerOptions = Type.Object({
  categories: Type.Optional(Type.Boolean()),
  stats: Type.Optional(Type.Boolean()),
  twitter: Type.Optional(Type.Boolean()),
}, { $id: "UserSerializerOptions" });
export type UserSerializerOptions = Static<typeof UserSerializerOptions>;

export const UserDto = Type.Object({
  id: Type.String(),
  name: Type.String(),
  dateJoined: Type.Number(),
  categories: Nullable(Type.Array(CategoryDto)),
  recordCount: Nullable(Type.Number()),
  historyCount: Nullable(Type.Number()),
  isTwitterConnected: Nullable(Type.Boolean()),
}, { $id: "UserDto" });
export type UserDto = Static<typeof UserDto>;
