import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { Footer } from "./dacnote/Footer"
import { LegacyRedirects } from "./dacnote/legacyRedirects"
import { MarkdownImageDimensions } from "./dacnote/markdownImages"
import { gardenSidebar } from "./dacnote/sidebar"

const config = await loadQuartzConfig()
config.plugins.transformers.push(MarkdownImageDimensions())
config.plugins.emitters.push(LegacyRedirects())
export default config

export const layout = await loadQuartzLayout({
  defaults: {
    left: gardenSidebar,
    footer: [Footer],
  },
})
