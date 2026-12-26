import { Static, Type } from "@sinclair/typebox";
import { FastifyRequest } from "fastify";
import { requireUser } from "src/auth";
import { createBackup } from "src/services/backup";

export const ParamsSchema = Type.Object({});
export const ResultSchema = Type.Object({
  downloadUrl: Type.String(),
});

export default async function handle(params: Static<typeof ParamsSchema>, request: FastifyRequest): Promise<Static<typeof ResultSchema>> {
  const currentUser = await requireUser(request)
  return {
    downloadUrl: await createBackup(currentUser)
  }
}
