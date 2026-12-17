import { useLayoutEffect, useRef, useState } from "react"
import { motion } from "motion/react"

type Limb = { id: string; d: string; width: number; color: string; delay: number; gilt: boolean }

type Box = { cx: number; top: number; bottom: number; left: number; width: number; height: number }

function boxOf(el: HTMLElement, origin: HTMLElement): Box {
  let x = 0
  let y = 0
  let node: HTMLElement | null = el
  while (node && node !== origin) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  if (node !== origin) {
    const next = el.getBoundingClientRect()
    const base = origin.getBoundingClientRect()
    x = next.left - base.left
    y = next.top - base.top
  }
  return { cx: x + el.offsetWidth / 2, top: y, bottom: y + el.offsetHeight, left: x, width: el.offsetWidth, height: el.offsetHeight }
}

type Target = { id: string; box: Box }

function line(points: Array<[number, number]>) {
  return points.map(([x, y], index) => `${index === 0 ? "M" : "L"} ${Math.round(x)} ${Math.round(y)}`).join(" ")
}

function rowsOf(targets: Target[]) {
  const sorted = [...targets].sort((a, b) => a.box.top - b.box.top || a.box.cx - b.box.cx)
  const rows: Target[][] = []
  for (const target of sorted) {
    const row = rows[rows.length - 1]
    if (row && Math.abs(target.box.top - row[0].box.top) < 36) row.push(target)
    else rows.push([target])
  }
  for (const row of rows) row.sort((a, b) => a.box.cx - b.box.cx)
  return rows
}

function addLinks(
  limbs: Limb[],
  parentCx: number,
  parentBottom: number,
  targets: Target[],
  railX: number,
  style: { prefix: string; width: number; color: string; delay: number; giltStem?: boolean },
) {
  if (targets.length === 0) return
  const rows = rowsOf(targets)
  const push = (id: string, points: Array<[number, number]>, delay = style.delay, gilt = false) => {
    if (points.length < 2) return
    const length = Math.hypot(points[points.length - 1][0] - points[0][0], points[points.length - 1][1] - points[0][1])
    if (length < 1 && points.length === 2) return
    limbs.push({ id, d: line(points), width: style.width, color: style.color, delay, gilt })
  }

  const first = rows[0]
  const firstBus = Math.max(parentBottom + 14, first[0].box.top - 18)

  const stem = (from: number, to: number) => {
    if (to - from < 1) return
    if (style.giltStem && from === parentBottom) {
      const giltEnd = Math.min(from + 26, to)
      push(`${style.prefix}-trunk`, [[parentCx, from], [parentCx, giltEnd]], style.delay, true)
      push(`${style.prefix}-stem`, [[parentCx, giltEnd], [parentCx, to]])
      return
    }
    push(`${style.prefix}-stem-${Math.round(from)}`, [[parentCx, from], [parentCx, to]])
  }

  const hang = (row: Target[], bus: number, suffix: string, reachParent: boolean) => {
    const centres = row.map((target) => target.box.cx)
    const left = Math.min(...(reachParent ? [parentCx, ...centres] : centres))
    const right = Math.max(...(reachParent ? [parentCx, ...centres] : centres))
    if (right - left > 1) push(`${style.prefix}-bar-${suffix}`, [[left, bus], [right, bus]], style.delay + 0.02)
    row.forEach((target, index) => {
      push(
        `${style.prefix}-${target.id}`,
        [[target.box.cx, bus], [target.box.cx, target.box.top + 1]],
        style.delay + 0.04 + index * 0.02,
      )
    })
  }

  if (rows.length === 1) {
    stem(parentBottom, firstBus)
    hang(first, firstBus, "0", true)
    return
  }

  const beside = Math.min(...targets.map((target) => target.box.left)) - 22
  const gutter = Math.max(8, Math.min(railX, beside))
  const junction = parentBottom + Math.max(12, Math.min((firstBus - parentBottom) * 0.42, firstBus - parentBottom - 10))
  stem(parentBottom, junction)
  stem(junction, firstBus)
  hang(first, firstBus, "0", true)
  push(`${style.prefix}-to-rail`, [[parentCx, junction], [gutter, junction]], style.delay + 0.03)
  let railTop = junction
  rows.slice(1).forEach((row, index) => {
    const bus = Math.max(railTop + 14, row[0].box.top - 16)
    push(`${style.prefix}-rail-${index}`, [[gutter, railTop], [gutter, bus]], style.delay + 0.04)
    const right = Math.max(...row.map((target) => target.box.cx))
    push(`${style.prefix}-bar-${index + 1}`, [[gutter, bus], [right, bus]], style.delay + 0.05)
    row.forEach((target, childIndex) => {
      push(
        `${style.prefix}-${target.id}`,
        [[target.box.cx, bus], [target.box.cx, target.box.top + 1]],
        style.delay + 0.06 + childIndex * 0.02,
      )
    })
    railTop = bus
  })
}

export function LivingBranches({ layoutKey, reduce }: { layoutKey: string; reduce: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [limbs, setLimbs] = useState<Limb[]>([])
  const [size, setSize] = useState({ w: 0, h: 0 })

  useLayoutEffect(() => {
    const origin = svgRef.current?.parentElement
    if (!origin) return

    const measure = () => {
      const crown = origin.querySelector<HTMLElement>('[data-joint="crown"]')
      const boughs = [...origin.querySelectorAll<HTMLElement>('[data-joint="bough"]')]
      const next: Limb[] = []
      if (boughs.length === 0) {
        setLimbs(next)
        setSize({ w: origin.scrollWidth, h: origin.scrollHeight })
        return
      }

      const root = crown ? boxOf(crown, origin) : null
      const rootFace = crown?.querySelector<HTMLElement>(".portrait")
      const rootX = rootFace ? boxOf(rootFace, origin).cx : root?.cx
      if (root && rootX !== undefined) {
        const generation = origin.querySelector<HTMLElement>(".generation")
        addLinks(
          next,
          rootX,
          root.bottom - 2,
          boughs.map((node) => ({ id: node.dataset.person ?? "bough", box: boxOf(node, origin) })),
          generation ? boxOf(generation, origin).left + 12 : 12,
          { prefix: "bough", width: 4, color: "#248a42", delay: 0.16, giltStem: true },
        )
      }

      boughs.forEach((node) => {
        const child = boxOf(node, origin)
        const lineage = node.closest<HTMLElement>(".lineage")
        if (!lineage) return
        const twigNodes = [...lineage.querySelectorAll<HTMLElement>('[data-joint="twig"]')]
        if (twigNodes.length === 0) return
        const couple = node.closest<HTMLElement>(".couple")
        const stock = couple ? boxOf(couple, origin) : child
        addLinks(
          next,
          child.cx,
          stock.bottom,
          twigNodes.map((twig) => ({ id: twig.dataset.person ?? "twig", box: boxOf(twig, origin) })),
          boxOf(lineage, origin).left + 14,
          { prefix: `twig-${node.dataset.person}`, width: 2.8, color: "#2f9a4c", delay: 0.28 },
        )

        twigNodes.forEach((twig) => {
          const fruit = boxOf(twig, origin)
          const kidCouple = twig.closest<HTMLElement>(".couple")
          const nest = kidCouple ? boxOf(kidCouple, origin) : fruit
          const leafNodes = [...lineage.querySelectorAll<HTMLElement>(`[data-joint="leaf"][data-from="${twig.dataset.person}"]`)]
          if (leafNodes.length === 0) return
          const leafRow = leafNodes[0]?.closest<HTMLElement>(".leaf-row")
          addLinks(
            next,
            fruit.cx,
            nest.bottom,
            leafNodes.map((leaf) => ({ id: leaf.dataset.person ?? "leaf", box: boxOf(leaf, origin) })),
            leafRow ? boxOf(leafRow, origin).left + 8 : nest.left + 8,
            { prefix: `leaf-${twig.dataset.person}`, width: 2.2, color: "#3eaf5c", delay: 0.38 },
          )

          leafNodes.forEach((leaf) => {
            const leafCouple = leaf.closest<HTMLElement>(".couple")
            const sprig = leafCouple ? boxOf(leafCouple, origin) : boxOf(leaf, origin)
            const budNodes = [...lineage.querySelectorAll<HTMLElement>(`[data-joint="bud"][data-from="${leaf.dataset.person}"]`)]
            if (budNodes.length === 0) return
            const budRow = budNodes[0]?.closest<HTMLElement>(".bud-row")
            const shoot = boxOf(leaf, origin)
            addLinks(
              next,
              shoot.cx,
              sprig.bottom,
              budNodes.map((bud) => ({ id: bud.dataset.person ?? "bud", box: boxOf(bud, origin) })),
              budRow ? boxOf(budRow, origin).left + 8 : sprig.left + 8,
              { prefix: `bud-${leaf.dataset.person}`, width: 1.8, color: "#5cbf72", delay: 0.48 },
            )
          })
        })
      })

      const signature = next.map((limb) => `${limb.id}:${limb.d}`).join("|")
      setLimbs((current) => (current.map((limb) => `${limb.id}:${limb.d}`).join("|") === signature ? current : next))
      const w = origin.scrollWidth
      const h = origin.scrollHeight
      setSize((current) => (current.w === w && current.h === h ? current : { w, h }))
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(origin)
    return () => observer.disconnect()
  }, [layoutKey])

  return (
    <svg ref={svgRef} className="living-branches" width={size.w} height={size.h} aria-hidden>
      {limbs.map((limb) => (
        <g key={limb.id}>
          {limb.gilt && (
            <motion.path
              d={limb.d}
              fill="none"
              stroke="#e2b34a"
              strokeWidth={limb.width + 3}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, delay: reduce ? 0 : limb.delay, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
          <motion.path
            d={limb.d}
            fill="none"
            stroke={limb.color}
            strokeWidth={limb.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.7, delay: reduce ? 0 : limb.delay, ease: [0.22, 1, 0.36, 1] }}
          />
        </g>
      ))}
    </svg>
  )
}
