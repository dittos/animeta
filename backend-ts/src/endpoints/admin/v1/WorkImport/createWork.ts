import { Static, Type } from "@sinclair/typebox";
import { LATEST_WORK_METADATA_VERSION, WorkMetadata } from "src/schemas/work_metadata";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { getAnnMetadata, GetAnnMetadataResult, importAnnMetadata } from "src/services/admin/ann";
import { crawlImage } from "src/services/admin/image";
import { ValidationError } from "src/services/exceptions";
import { applyWorkMetadata, getOrCreateWorkEx, getWork } from "src/services/work";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  title: Type.String(),
  metadata: WorkMetadata,
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const annId = params.metadata.annId
  let annMetadata: GetAnnMetadataResult | undefined
  if (annId) {
    annMetadata = await getAnnMetadata(annId)
  }
  const {work, imageError} = await transaction(async () => {
    const {work, isNew} = await getOrCreateWorkEx(params.title)
    if (!isNew) {
      throw new ValidationError('Work already exists', {id: work.id, title: work.title})
    }

    await applyWorkMetadata(work, {
      ...params.metadata,
      version: LATEST_WORK_METADATA_VERSION,
    })

    let imageError = false
    if (annId && annMetadata) {
      await importAnnMetadata(work, annMetadata)
      try {
        await crawlImage(work, {
          source: 'ann',
          annId,
        })
      } catch (e) {
        console.error(e)
        imageError = true
      }
    }

    return {
      work: await serializeAdminWork(await getWork(work.id)),
      imageError,
    }
  })

  if (imageError) {
    throw new ValidationError('Work created but image download failed', {id: work.id, title: work.title})
  }

  return work
}
