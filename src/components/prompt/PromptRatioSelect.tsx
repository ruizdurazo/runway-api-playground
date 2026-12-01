"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select"
import { usePromptContext } from "./context"

import styles from "./prompt.module.scss"

const PREVIEW_SIZE = 16

function parseAspectRatio(value: string): { width: number; height: number } | null {
  const match = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(value)
  if (!match) return null

  const width = Number(match[1])
  const height = Number(match[2])
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return null
  }

  return { width, height }
}

function AspectRatioPreview({ ratio }: { ratio: string }) {
  const parsed = parseAspectRatio(ratio)
  if (!parsed) return null

  const scale = PREVIEW_SIZE / Math.max(parsed.width, parsed.height)

  return (
    <span className={styles.ratioPreview} aria-hidden>
      <span
        className={styles.ratioPreviewShape}
        style={{
          width: parsed.width * scale,
          height: parsed.height * scale,
        }}
      />
    </span>
  )
}

/**
 * Aspect ratio picker. Renders nothing if the model has no configurable ratios.
 */
export default function PromptRatioSelect() {
  const { mode, modelConfig, ratio, setRatio } = usePromptContext()

  if (mode === "view" || mode === "loading") return null
  if (modelConfig.ratios.length === 0) return null

  return (
    <Select value={ratio} onValueChange={setRatio}>
      <SelectTrigger className={styles.selectInput}>
        <SelectValue placeholder="Aspect ratio" />
      </SelectTrigger>
      <SelectContent>
        {modelConfig.ratios.map((r) => (
          <SelectItem key={r} value={r}>
            <span className={styles.ratioOption}>
              <AspectRatioPreview ratio={r} />
              {r}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
