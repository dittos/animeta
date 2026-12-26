import { Static, Type } from "@sinclair/typebox";

export const ParamsSchema = Type.Object({});
export const ResultSchema = Type.Boolean();

export default async function(_params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  // TODO
  return true
}
