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
  replace(
    'oe.force("radial",o.forceRadial(at).strength(.2))',
    `const isolated = te.filter(node => !Yu.has(node.id) && !node.id.startsWith("tags/"))
      .sort((a, b) => a.id.localeCompare(b.id))
    const innerRadius = Math.max(at, Math.sqrt(te.length - isolated.length) * 8)
    oe.force("radial", o.forceRadial(innerRadius).strength(.2))
    // Allow several staggered rows when a single perimeter would overlap.
    let start = 0, row = 0
    const anchors = []
    while (start < isolated.length) {
      const radius = innerRadius + 32 + row * 12
      const capacity = Math.max(1, Math.floor(2 * Math.PI * radius / 12))
      const count = Math.min(capacity, isolated.length - start)
      for (let i = 0; i < count; i++) {
        const angle = 2 * Math.PI * (i + (row % 2) / 2) / count
        const node = isolated[start + i]
        node.x = radius * Math.cos(angle)
        node.y = radius * Math.sin(angle)
        anchors.push({node, x: node.x, y: node.y})
      }
      start += count
      row++
    }
    oe.force("garden-perimeter", () => {
      for (const {node, x, y} of anchors) {
        if (node.fx == null) node.vx = (x - node.x) * .65
        if (node.fy == null) node.vy = (y - node.y) * .65
      }
    })`,
  )
  replace(
    "function lt(D){",
    `const gardenDark = document.documentElement.getAttribute("saved-theme") === "dark"
    const categories = [
      [/读书|阅读笔记|书籍|书评|books?|reading/i, "#388047", "#8ad69a"],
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
