import fs from "node:fs/promises"
import path from "node:path"
import type { QuartzEmitterPlugin } from "../quartz/plugins/types"
import { write } from "../quartz/plugins/emitters/helpers"
import { type FullSlug, resolveRelative } from "../quartz/util/path"

const legacyNews = "01_Project/News_Reader"
const archivedNews = "04_Archive/News_Reader"

function legacySlug(relativePath: string): FullSlug {
  return relativePath
    .replace(/\.md$/, "")
    .replace(/\s/g, "-")
    .replace(/&/g, "-and-")
    .replace(/%/g, "-percent")
    .replace(/[?#]/g, "")
    .replace(/_index$/, "index") as FullSlug
}

async function isCaseSensitive(output: string): Promise<boolean> {
  const dir = await fs.mkdtemp(path.join(output, ".case-probe-"))
  try {
    await fs.writeFile(path.join(dir, "probe"), "")
    return await fs.access(path.join(dir, "PROBE")).then(
      () => false,
      () => true,
    )
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}

export const LegacyRedirects: QuartzEmitterPlugin = () => ({
  name: "DacnoteLegacyRedirects",
  async *emit(ctx, content) {
    const caseSensitive = await isCaseSensitive(ctx.argv.output)
    const key = (slug: FullSlug) => (caseSensitive ? slug : slug.toLowerCase())
    const live = new Set<string>()
    const redirects = new Map<FullSlug, FullSlug>()
    const add = (from: string, to: string) => {
      if (key(from as FullSlug) !== key(to as FullSlug)) {
        redirects.set(from as FullSlug, to as FullSlug)
      }
    }

    for (const [, { data }] of content) {
      const { relativePath, slug } = data
      if (!relativePath || !slug) continue
      live.add(key(slug))
      for (const alias of data.aliases ?? []) live.add(key(alias as FullSlug))

      const old = legacySlug(relativePath)
      add(old, slug)
      const oldParts = old.split("/")
      const newParts = slug.split("/")
      for (let i = 1; i < oldParts.length && i < newParts.length; i++) {
        const newFolder = newParts.slice(0, i).join("/") + "/index"
        add(oldParts.slice(0, i).join("/") + "/index", newFolder)
        live.add(key(newFolder as FullSlug))
      }

      if (relativePath.startsWith(archivedNews + "/")) {
        add(legacyNews + old.slice(archivedNews.length), slug)
        if (old === archivedNews + "/NR_log") {
          add(legacyNews + "/index", slug)
        }
      }

      for (const tag of data.frontmatter?.tags ?? []) {
        const parts = tag.split("/")
        for (let i = 1; i < parts.length; i++) {
          const parent = "tags/" + parts.slice(0, i).join("/")
          add(parent, parent + "/index")
        }
      }
    }

    for (const [from, to] of redirects) {
      if (live.has(key(from))) continue
      live.add(key(from))
      const href = resolveRelative(from, to).split("/").map(encodeURIComponent).join("/")
      yield write({
        ctx,
        slug: from,
        ext: ".html",
        content: `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex"><link rel="canonical" href="${href}">
<meta http-equiv="refresh" content="0; url=${href}"><title>Page moved</title>
</head><body><a href="${href}">Continue to the page</a></body></html>`,
      })
    }
  },
})
