import { version } from "../package.json"
import type { QuartzComponent } from "../quartz/components/types"
/* The Quartz bundler imports inline scripts as strings. */
// @ts-expect-error inline script module supplied by Quartz
import shareScript from "./share.inline"
import style from "./footer.scss"

const communityLinks = [
  {
    label: "萌ICP备20251412号",
    href: "https://icp.gov.moe/?keyword=20251412",
    icon: "M5 3h14v18l-7-4-7 4z M9 10l2 2 4-4",
  },
  {
    label: "开往",
    href: "https://www.travellings.cn/go.html",
    icon: "M3 11l18-8-8 18-2-8-8-2z M11 13l4-4",
  },
  { label: "GitHub", href: "https://github.com/PrideWood", icon: "M9 18l-6-6 6-6m6 0 6 6-6 6" },
  {
    label: "豆瓣",
    href: "https://www.douban.com/people/PW2018",
    icon: "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14",
  },
  {
    label: "Bilibili",
    href: "https://space.bilibili.com/28065777",
    icon: "M7 3l5 4 5-4 M5 7h14a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2z M8 12v3m8-3v3",
  },
]

const FooterIcon = ({ path }: { path: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d={path} />
  </svg>
)

export const Footer: QuartzComponent = () => (
  <footer class="dacnote-footer">
    <div class="dacnote-footer-meta">
      <span>
        © {new Date().getFullYear()} <a href="/">Chai's Digital Garden</a>
        {" · "}
        <a href="https://quartz.jzhao.xyz/">Quartz v{version}</a>
      </span>
    </div>
    <ul aria-label="页脚链接与分享">
      {communityLinks.map(({ label, href, icon }) => (
        <li key={label}>
          <a class="dacnote-footer-action" href={href}>
            <FooterIcon path={icon} />
            {label}
          </a>
        </li>
      ))}
      <li class="dacnote-footer-share">
        <button class="dacnote-footer-action" type="button" data-share-page>
          <FooterIcon path="M12 15V3m-4 4 4-4 4 4 M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" />
          分享本页
        </button>
      </li>
    </ul>
    <span class="dacnote-share-status" role="status" />
  </footer>
)

Footer.afterDOMLoaded = shareScript
Footer.css = style
