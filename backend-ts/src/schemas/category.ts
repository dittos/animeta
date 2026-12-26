import { Static, Type } from "@sinclair/typebox";

export const CategoryDto = Type.Object({
  id: Type.String(),
  name: Type.String(),
}, { $id: "CategoryDto" });
export type CategoryDto = Static<typeof CategoryDto>;
