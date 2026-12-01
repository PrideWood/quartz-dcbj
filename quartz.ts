import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { Footer } from "./dacnote/Footer"
import { LegacyRedirects } from "./dacnote/legacyRedirects"
import { MarkdownImageDimensions } from "./dacnote/markdownImages"
import { canvasSidebar, gardenSidebar } from "./dacnote/sidebar"

const config = await loadQuartzConfig()
config.plugins.transformers.push(MarkdownImageDimensions())
config.plugins.emitters.push(LegacyRedirects())
export default config

export const layout = await loadQuartzLayout({
  byPageType: { canvas: { left: canvasSidebar } },
  defaults: {
    left: gardenSidebar,
    footer: [Footer],
  },
})
