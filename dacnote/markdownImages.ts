import { visit } from "unist-util-visit"
import type { QuartzTransformerPlugin } from "../quartz/plugins/types"

const altDimensions = /^(?:(?<alt>.*?)\|)?\s*(?<width>\d+)(?:x(?<height>\d+))?$/
const urlDimensions = /^(?<url>.+?)\|\s*(?<width>\d+)(?:x(?<height>\d+))?$/

export const MarkdownImageDimensions: QuartzTransformerPlugin = () => ({
  name: "MarkdownImageDimensions",
  markdownPlugins() {
    return [
      () => (tree) => {
        visit(tree, "image", (node) => {
          const alt = node.alt?.match(altDimensions)?.groups
          const url = node.url.match(urlDimensions)?.groups
          const dimensions = alt ?? url
          if (!dimensions) return

          if (alt) node.alt = alt.alt?.trim() ?? ""
          else if (url) node.url = url.url
          node.data = {
            ...node.data,
            hProperties: {
              ...node.data?.hProperties,
              width: dimensions.width,
              height: dimensions.height ?? "auto",
            },
          }
        })
      },
    ]
  },
})
