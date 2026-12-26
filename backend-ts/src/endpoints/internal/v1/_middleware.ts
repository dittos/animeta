import { FastifyReply, FastifyRequest } from "fastify";
import { requireInternalApiKey } from "src/auth";

export default async function(request: FastifyRequest, _reply: FastifyReply) {
  requireInternalApiKey(request)
}
