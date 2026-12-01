"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select"
import {
  getModelsByGenerationType,
  type Model,
} from "@runway-playground/shared"
import { usePromptContext } from "./context"

import styles from "./prompt.module.scss"

/** Model ids in the order listed by the Runway models guide. */
const MODEL_ORDER: Record<"image" | "video", readonly string[]> = {
  image: [
    "gpt_image_2_6_flare",
    "gpt_image_2_6_sunburst",
    "minimax_h3_image",
    "nano_banana_2.1",
    "ideogram_4_5",
    "ideogram_4_0",
    "ideogram_vector",
    "gpt_image_2_5_flare",
    "gpt_image_2_5_sunburst",
    "gemini_image3.1_flash",
    "gemini_image3.1_flash_lite",
    "gemini_image3_pro",
    "gemini_2.5_flash",
    "seedream5.5",
    "seedream5.5_layers",
    "seedream5_pro",
    "seedream5_pro_layers",
    "seedream5_lite",
    "seedream5_flash",
    "grok_imagine_image_2",
    "muse_image",
    "bria_fibo_1_5",
    "bria_fibo_edit_1_5",
    "gen4_image",
    "gen4_image_turbo",
    "gpt_image_2",
  ],
  video: [
    "kling_4",
    "kling_4_flash",
    "seedance2_5",
    "seedance2_5_flash",
    "seedance2",
    "seedance2_fast",
    "seedance2_mini",
    "aleph2",
    "gen4.5",
    "gen4_turbo",
    "kling3.0_pro",
    "klingO3_pro",
    "hailuo3",
    "h3_max",
    "wan3",
    "wan3_prime",
    "grok_imagine_1_5",
    "grok_imagine_1_5_lite",
    "happyhorse_1_0",
    "veo3.1",
    "veo3.1_fast",
    "gemini_omni_flash_1.2",
    "gemini_omni_flash_1.1",
    "gemini_omni_flash",
    "act_two",
    "kling3.0_standard",
    "kling3.0_4k",
    "klingO3_standard",
    "klingO3_4k",
    "kling2.5_turbo_pro",
    "magnific_video_upscaler_creative",
  ],
}

/**
 * Model picker. Automatically lists models that support the current
 * generation type (video or image), derived from the registry.
 */
export default function PromptModelSelect() {
  const { mode, model, setModel, generationType, modelConfig } = usePromptContext()

  if (mode === "view" || mode === "loading") return null

  const models = getModelsByGenerationType(generationType).slice().sort((a, b) => {
    const order = MODEL_ORDER[generationType]
    const ai = order.indexOf(a.id)
    const bi = order.indexOf(b.id)
    if (ai !== -1 && bi !== -1) return ai - bi
    if (ai !== -1) return -1
    if (bi !== -1) return 1
    return a.definition.displayName.localeCompare(b.definition.displayName)
  })
  if (!models.some((entry) => entry.id === model)) {
    models.unshift({ id: model, definition: modelConfig })
  }

  return (
    <Select value={model} onValueChange={(v) => setModel(v as Model)}>
      <SelectTrigger className={styles.selectInput}>
        <SelectValue placeholder="Model" />
      </SelectTrigger>
      <SelectContent>
        {models.map(({ id, definition }) => (
          <SelectItem key={id} value={id}>
            {definition.displayName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
