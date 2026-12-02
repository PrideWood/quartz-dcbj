import { Graph } from "@quartz-community/graph/components"

const upstream = Graph().afterDOMLoaded

// The plugin exposes force settings, but keeps its simulation and Pixi node
// styling private. Adapt only its exact script, before Quartz hashes the bundle.
export function styleGardenGraph(script: string): string {
  if (script !== upstream) return script
  function replace(original: string, replacement: string) {
    if (!script.includes(original)) throw new Error("Review garden graph hooks after plugin update")
    script = script.replace(original, () => replacement)
  }

  replace("2+Math.sqrt(Yu.get(D.id)||0)", "2.8+1.08*Math.sqrt(Yu.get(D.id)||0)")
  // Filter the graph's private map before the plugin constructs links and degrees.
  replace(
    "u.set($(t),e[t])",
    'if (!/\\.base$/i.test(e[t]?.filePath || t)) u.set($(t),e[t])',
  )
  replace(
    "Re=Wu(tu,C,",
    'Re=Wu(Ce < 0 && !Vu ? new Map([...tu].filter(([id]) => !id.startsWith("tags/"))) : tu,C,',
  )
  replace(
    'oe.force("radial",o.forceRadial(at).strength(.2))',
    `const singles = te.filter(node => !Yu.has(node.id)).sort((a,b) => a.id.localeCompare(b.id))
    const connected = te.filter(node => Yu.has(node.id))
    const core = connected.length ? Math.max(56, Math.sqrt(connected.length) * 15) : 0
    const gap = core ? 18 : 0
    const inner = singles.length ? core + gap : core
    const outer = Math.sqrt(inner * inner + singles.length * 105)
    var gardenExtent = outer + 12
    const anchors = singles.map((node, i) => {
      const radius = Math.sqrt(inner * inner + (i + .5) * 105)
      const angle = i * Math.PI * (3 - Math.sqrt(5))
      node.x = radius * Math.cos(angle)
      node.y = radius * Math.sin(angle)
      return {node, x: node.x, y: node.y}
    })
    oe.force("center", null)
      .force("garden-x", o.forceX(0).strength(.08))
      .force("garden-y", o.forceY(0).strength(.08))
      .force("garden-disk", () => {
        // Constrain the next integrated position, including the visible node radius.
        const retention = 1 - oe.velocityDecay()
        for (const node of connected) {
          if (node.fx != null || node.fy != null) continue
          const x = node.x + node.vx * retention, y = node.y + node.vy * retention
          const distance = Math.hypot(x, y), limit = Math.max(0, core - Oe(node))
          if (distance > limit) {
            node.vx = (x * limit / distance - node.x) / retention
            node.vy = (y * limit / distance - node.y) / retention
          }
        }
        for (const {node, x, y} of anchors) {
          if (node.fx == null) node.vx = (x - node.x) / retention
          if (node.fy == null) node.vy = (y - node.y) / retention
        }
      })`,
  )
  replace(
    "o.select(I.canvas).call(Ct)",
    `const surface = o.select(I.canvas).call(Ct)
    if (gardenExtent && Ce < 0) {
      const fit = Math.min(1, .92 * Math.min(M,O) / (2 * gardenExtent))
      Ct.scaleExtent([Math.min(.25, fit), 4])
      surface.call(Ct.transform, o.zoomIdentity.translate(M/2,O/2).scale(fit).translate(-M/2,-O/2))
    }`,
  )
  replace(
    "function lt(D){",
    `const gardenDark = document.documentElement.getAttribute("saved-theme") === "dark"
    const categories = [
      [/(?:^|\\/)书(?:\\/|$)|读书|阅读笔记|书籍|书评|books?|reading/i, "#388047", "#8ad69a"],
      [/影视|电影|电视剧|影评|movies?|films?|cinema/i, "#3878b9", "#88bfff"],
      [/教育硕士|教师资格|教硕|教育学/, "#995e28", "#e6b17e"],
      [/语言学习|英语学习|英语|日语|法语|news_reader/, "#79599b", "#c5a6e2"],
      [/科技|软件|编程|前端|python|excel/i, "#217e83", "#82d3d5"],
      [/网课笔记/, "#a35974", "#efa9bf"]
    ]
    function lt(D){`,
  )
  replace(
    'return g?nt:D.id.startsWith("tags/")?rt:W.has(D.id)?it:tt',
    `if (g) return nt
     if (D.id.startsWith("tags/")) return rt
     const metadata = [...D.id.split("/").slice(0, -1), ...(D.tags || [])].join("/")
     for (const [pattern, light, dark] of categories) {
       if (pattern.test(metadata)) return {color: gardenDark ? dark : light, alpha: 1}
     }
     return W.has(D.id) ? it : tt`,
  )
  return script
}
