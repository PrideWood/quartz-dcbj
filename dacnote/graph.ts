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
    // Seed positions before the linked components relax.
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
    const groups = []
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
      groups.push(group)
      if (group.length > te.length * .15) {
        for (const node of group) { node.x -= cx; node.y -= cy }
      }
    }
    oe.force("center", null)
    const linked = te.filter(node => Yu.has(node.id))
    const singles = te.filter(node => !Yu.has(node.id))
    oe.nodes(linked)
    oe.force("charge").distanceMax(100)
    oe.force("collide").radius(node => Oe(node) + 1)
    oe.force("garden-x", o.forceX(0).strength(.003))
      .force("garden-y", o.forceY(0).strength(.003))

    // Move whole components without changing their internal link geometry.
    // Along each outward ray, the last circle contact gives one shared gap.
    groups.sort((a,b) => b.length - a.length)
    const radii = new Map(linked.map(node => [node, Oe(node)]))
    function packGroups() {
      if (groups.length < 2) return
      const placed = [...groups[0]]
      const originX = o.mean(placed, n => n.x), originY = o.mean(placed, n => n.y)
      for (const group of groups.slice(1)) {
        const cx = o.mean(group, n => n.x), cy = o.mean(group, n => n.y)
        const angle = Math.atan2(cy - originY, cx - originX)
        const ux = Math.cos(angle), uy = Math.sin(angle)
        let offset = -Infinity
        for (const node of group) {
          const localX = originX + node.x - cx, localY = originY + node.y - cy
          const clearance = radii.get(node) + 22
          for (const other of placed) {
            const dx = other.x - localX, dy = other.y - localY
            const across = dx * uy - dy * ux, contact = clearance + radii.get(other)
            if (Math.abs(across) >= contact) continue
            const exit = dx * ux + dy * uy + Math.sqrt(contact * contact - across * across)
            offset = Math.max(offset, exit)
          }
        }
        if (Number.isFinite(offset)) {
          for (const node of group) {
            node.x += originX + ux * offset - cx
            node.y += originY + uy * offset - cy
          }
        }
        for (const node of group) placed.push(node)
      }
    }
    let packed = false, refreshSingles = false
    oe.force("garden-pack", alpha => {
      if (alpha > .1) packed = false
      if ((!packed && alpha < .08) || alpha < oe.alphaMin()) {
        packGroups()
        refreshSingles = !packed
        packed = true
      }
    })

    if (singles.length) {
      let layoutTick = 0
      function placeSingles() {
        // The envelope spans the gaps between connected components as well.
        const corners = []
        for (const node of linked) {
          const pad = Oe(node) + 16
          for (const dx of [-pad, pad]) {
            for (const dy of [-pad, pad]) corners.push([node.x + dx, node.y + dy])
          }
        }
        const envelope = o.polygonHull(corners)
        const area = envelope ? Math.abs(o.polygonArea(envelope)) : 0
        const reach = envelope ? Math.max(...envelope.map(([x,y]) => Math.hypot(x,y))) : 0
        let extent = Math.max(reach + 16, Math.sqrt((area + singles.length * 250) / Math.PI))
        const sites = o.quadtree().x(node => node.x).y(node => node.y)
        const inside = (x,y) => envelope && o.polygonContains(envelope, [x,y])
        const displaced = []
        for (const node of singles) {
          if (node.fx != null || (layoutTick && !refreshSingles && !inside(node.x,node.y) &&
              !sites.find(node.x,node.y,12))) sites.add(node)
          else displaced.push(node)
        }
        for (const node of displaced) {
          // Sample the entire free area. Projecting a rejected position onto
          // the envelope would concentrate displaced notes along its edge.
          for (let attempt = 0; ; attempt++) {
            if (attempt && attempt % 120 === 0) extent *= 1.025
            const r = extent * Math.sqrt(random())
            const angle = random() * 2 * Math.PI
            const x = r * Math.cos(angle), y = r * Math.sin(angle)
            if (r > extent * (.93 + .07 * random()) || inside(x,y) || sites.find(x,y,12)) continue
            node.x = x
            node.y = y
            sites.add(node)
            break
          }
        }
        gardenExtent = Math.max(gardenExtent, extent + 8)
      }
      placeSingles()
      oe.force("garden-clearance", alpha => {
        for (const node of singles) {
          if (node.fx != null) { node.x = node.fx; node.y = node.fy }
        }
        layoutTick++
        if (refreshSingles || layoutTick % 12 === 0 || alpha < oe.alphaMin()) placeSingles()
        refreshSingles = false
      })
    }`,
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
