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
    `var gardenExtent = Math.max(64, 12 * Math.sqrt(te.length)) + 12
    const radius = gardenExtent - 12
    // Start throughout the disk. All notes remain free to move during relaxation.
    const random = o.randomLcg(0.413)
    te.forEach(node => {
      const distance = radius * Math.sqrt(random())
      const angle = random() * 2 * Math.PI
      node.x = distance * Math.cos(angle)
      node.y = distance * Math.sin(angle)
    })
    // Seed linked components near distinct positions so their first link ticks
    // do not pull every disconnected cluster through the origin.
    const neighbors = new Map(te.map(node => [node, []]))
    for (const {source, target} of ne) {
      neighbors.get(source).push(target)
      neighbors.get(target).push(source)
    }
    const seen = new Set()
    for (const seed of te) {
      if (seen.has(seed) || !neighbors.get(seed).length) continue
      let hash = 2166136261
      for (const char of seed.id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0
      const bearing = (hash & 65535) / 65536 * 2 * Math.PI
      const offset = .86 * radius * Math.sqrt((hash >>> 16) / 65536)
      const group = [seed], cx = offset * Math.cos(bearing), cy = offset * Math.sin(bearing)
      seen.add(seed)
      for (let i = 0; i < group.length; i++) {
        const node = group[i], angle = i * Math.PI * (3 - Math.sqrt(5))
        node.x = cx + 5 * Math.sqrt(i) * Math.cos(angle)
        node.y = cy + 5 * Math.sqrt(i) * Math.sin(angle)
        for (const other of neighbors.get(node)) {
          if (!seen.has(other)) { seen.add(other); group.push(other) }
        }
      }
      if (group.length > te.length * .15) {
        for (const node of group) { node.x -= cx; node.y -= cy }
      }
    }
    oe.force("center", null)
    // Space individual notes by their visible size. Summing charges across a
    // dense component pushes unrelated neighbors into a shell around it.
    const linkedCharge = oe.force("charge").distanceMax(100)
    const chargeLinkedNotes = alpha => linkedCharge(alpha)
    chargeLinkedNotes.initialize = (nodes, random) =>
      linkedCharge.initialize(nodes.filter(node => Yu.has(node.id)), random)
    oe.force("charge", chargeLinkedNotes)
    oe.force("collide").radius(node => Yu.has(node.id) ? Oe(node) + 1 : 5.7)
    const gravity = .003
    oe.force("garden-x", o.forceX(0).strength(gravity))
      .force("garden-y", o.forceY(0).strength(gravity))`,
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
    const mutedNodeColors = new Map()
    function lt(node) {
      const paint = gardenNodeColor(node)
      if (!mutedNodeColors.has(paint.color)) {
        const color = o.hsl(paint.color)
        color.s *= .72
        mutedNodeColors.set(paint.color, color.formatHex())
      }
      return {color: mutedNodeColors.get(paint.color), alpha: paint.alpha}
    }
    function gardenNodeColor(D){`,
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
