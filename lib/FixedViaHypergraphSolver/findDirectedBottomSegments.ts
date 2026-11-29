import type { Point } from "graphics-debug"
import type { RouteSegment } from "../type"

export function findDirectedBottomSegments(
  bottomSegments: RouteSegment[],
  endpoints: { entryViaId: string; exitViaId: string },
): Point[][] {
  const { entryViaId, exitViaId } = endpoints
  if (entryViaId === exitViaId) return []

  const visitedViaIds: Record<string, boolean> = { [entryViaId]: true }
  const queue: Array<{ viaId: string; polylines: Point[][] }> = [
    { viaId: entryViaId, polylines: [] },
  ]

  while (queue.length > 0) {
    const current = queue.shift()
    if (!current) break
    if (current.viaId === exitViaId) return current.polylines

    for (const segment of bottomSegments) {
      if (
        segment.fromPort === current.viaId &&
        !visitedViaIds[segment.toPort]
      ) {
        visitedViaIds[segment.toPort] = true
        queue.push({
          viaId: segment.toPort,
          polylines: [...current.polylines, segment.segments],
        })
      } else if (
        segment.toPort === current.viaId &&
        !visitedViaIds[segment.fromPort]
      ) {
        visitedViaIds[segment.fromPort] = true
        queue.push({
          viaId: segment.fromPort,
          polylines: [...current.polylines, [...segment.segments].reverse()],
        })
      }
    }
  }

  return bottomSegments.map((segment) => segment.segments)
}
