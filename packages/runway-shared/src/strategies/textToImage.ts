import { ensureRunwayImageUri } from "../ensure-runway-image-uri.js"
import { getModelById } from "../models/registry.js"
import type { Model } from "../models/registry.js"
import type { GenerationStrategy, GenerationParams, GenerationResult } from "./types.js"

export const textToImageStrategy: GenerationStrategy = {
  async execute(params: GenerationParams): Promise<GenerationResult> {
    const { client, model, promptText, assets, ratio, additionalParams } = params
    const modelDef = getModelById(model as Model)
    const tagsAllowed =
      modelDef.inputs.kind === "standard" && modelDef.inputs.tagsAllowed

    let effectiveModel = model
    const referenceImages = assets.map((a, index) => ({
      uri: a.url,
      ...(tagsAllowed ? { tag: a.tag || `ref${index + 1}` } : {}),
    }))

    // gen4_image with references should use gen4_image_turbo
    if (model === "gen4_image" && referenceImages.length > 0) {
      effectiveModel = "gen4_image_turbo"
    }

    const createParams: Record<string, unknown> = {
      model: effectiveModel,
    }
    if (promptText) createParams.promptText = promptText
    if (modelDef.ratios.length > 0 && ratio) createParams.ratio = ratio

    if (referenceImages.length > 0) {
      createParams.referenceImages = await Promise.all(
        referenceImages.map(async (ref) => ({
          ...ref,
          uri: await ensureRunwayImageUri(ref.uri, client),
        })),
      )
    }

    if (additionalParams && modelDef.additionalParams) {
      for (const key of Object.keys(modelDef.additionalParams)) {
        if (additionalParams[key] !== undefined) {
          createParams[key] = additionalParams[key]
        }
      }
    }

    // @ts-expect-error -- SDK model type narrowing
    const task = await client.textToImage.create(createParams).waitForTaskOutput()
    const url = task.output?.[0]
    if (!url) throw new Error("Text-to-image produced no output")

    return { url, mediaType: "image" }
  },
}
