import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { Footer } from "./dacnote/Footer"
import { LegacyRedirects } from "./dacnote/legacyRedirects"
import { MarkdownImageDimensions } from "./dacnote/markdownImages"
import { sidebarHeader } from "./dacnote/sidebar"

const config = await loadQuartzConfig()
config.plugins.transformers.push(MarkdownImageDimensions())
config.plugins.emitters.push(LegacyRedirects())
export default config

const { defaults } = await loadQuartzLayout()
export const layout = await loadQuartzLayout({
  defaults: {
    left: [...sidebarHeader, ...(defaults.left ?? [])],
    footer: [Footer],
  },
})
