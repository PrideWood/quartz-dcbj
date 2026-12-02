import { h } from "preact"
import { Search } from "@quartz-community/search/components"
import { Darkmode } from "@quartz-community/darkmode/components"
import { ReaderMode } from "@quartz-community/reader-mode/components"
import { PageTitle } from "@quartz-community/page-title/components"
import { Spacer } from "@quartz-community/spacer/components"
import { Explorer } from "@quartz-community/explorer/components"
import DesktopOnly from "../quartz/components/DesktopOnly"
import Flex from "../quartz/components/Flex"
import MobileOnly from "../quartz/components/MobileOnly"

// @ts-expect-error Quartz bundles inline scripts as strings.
import earlySearch from "./earlySearch.inline"

const SidebarSearch = Search()
SidebarSearch.beforeDOMLoaded = earlySearch

const ExternalLinkButton = () =>
  h(
    "a",
    {
      class: "travellings-button",
      href: "https://www.travellings.cn/go.html",
      target: "_blank",
      rel: "noopener noreferrer",
      title: "开往 · 友链接力",
      "aria-label": "开往 · 友链接力",
    },
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        viewBox: "0 0 640 640",
        width: "24",
        height: "24",
        fill: "currentColor",
      },
      h("path", {
        d: "M128 160C128 107 171 64 224 64L416 64C469 64 512 107 512 160L512 416C512 456.1 487.4 490.5 452.5 504.8L506.4 568.5C515 578.6 513.7 593.8 503.6 602.3C493.5 610.8 478.3 609.6 469.8 599.5L395.8 512L244.5 512L170.5 599.5C161.9 609.6 146.8 610.9 136.7 602.3C126.6 593.7 125.3 578.6 133.9 568.5L187.8 504.8C152.6 490.5 128 456.1 128 416L128 160zM192 192L192 288C192 305.7 206.3 320 224 320L296 320L296 160L224 160C206.3 160 192 174.3 192 192zM344 320L416 320C433.7 320 448 305.7 448 288L448 192C448 174.3 433.7 160 416 160L344 160L344 320zM224 448C241.7 448 256 433.7 256 416C256 398.3 241.7 384 224 384C206.3 384 192 398.3 192 416C192 433.7 206.3 448 224 448zM448 416C448 398.3 433.7 384 416 384C398.3 384 384 398.3 384 416C384 433.7 398.3 448 416 448C433.7 448 448 433.7 448 416z",
      }),
    ),
  )

const sidebarControls = Flex({
  direction: "column",
  gap: "0.35rem",
  components: [
    { Component: SidebarSearch, align: "stretch" },
    {
      Component: Flex({
        gap: "0.35rem",
        components: [
          { Component: Darkmode() },
          { Component: ReaderMode() },
          { Component: ExternalLinkButton },
        ],
      }),
    },
  ],
})

// The left column is assembled here. Quartz's manifest defaults would add a second toolbar.
export const gardenSidebar = [
  PageTitle(),
  MobileOnly(Spacer()),
  sidebarControls,
  DesktopOnly(Explorer()),
]

// The canvas drawer supplies its own toggle and scrolling file tree at every width.
export const canvasSidebar = [
  PageTitle(),
  Flex({
    direction: "column",
    gap: "0.5rem",
    components: [{ Component: SidebarSearch, align: "stretch" }, { Component: Darkmode() }],
  }),
  Explorer(),
]
