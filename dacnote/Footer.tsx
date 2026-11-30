import { version } from "../package.json"
import type { QuartzComponent } from "../quartz/components/types"
/* The Quartz bundler imports inline scripts as strings. */
// @ts-expect-error inline script module supplied by Quartz
import shareScript from "./share.inline"
import style from "./footer.scss"

const communityLinks = {
  萌ICP备20251412号: "https://icp.gov.moe/?keyword=20251412",
  开往: "https://www.travellings.cn/go.html",
  GitHub: "https://github.com/PrideWood",
  豆瓣: "https://www.douban.com/people/PW2018",
  Bilibili: "https://space.bilibili.com/28065777",
  小红书: "https://www.xiaohongshu.com/user/profile/5db8680b0000000001000e14",
}

export const Footer: QuartzComponent = () => (
  <footer class="dacnote-footer">
    <div class="dacnote-footer-meta">
      <span>
        © {new Date().getFullYear()} <a href="/">Chai's Digital Garden</a>
        {" · "}
        <a href="https://quartz.jzhao.xyz/">Quartz v{version}</a>
      </span>
      <button type="button" data-share-page>
        分享本页
      </button>
    </div>
    <ul>
      {Object.entries(communityLinks).map(([label, href]) => (
        <li key={label}>
          <a href={href}>{label}</a>
        </li>
      ))}
    </ul>
    <span class="dacnote-share-status" role="status" />
  </footer>
)

Footer.afterDOMLoaded = shareScript
Footer.css = style
