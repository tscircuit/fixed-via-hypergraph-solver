import { expect, test } from "bun:test"
import { resolveSolvedRoutePoints } from "../lib/FixedViaHypergraphSolver/resolveSolvedRoutePoints"
import type { JPort, JRegion, SolvedRoute, ViaTile } from "../lib/type"

test("resolveSolvedRoutePoints orients bottom via-tile segments from entryVia to exitVia and skips unused branches", () => {
  const viaTile: ViaTile = {
    viasByNet: {
      netA: [
        { viaId: "v1", diameter: 0.3, position: { x: -1, y: 0 } },
        { viaId: "v2", diameter: 0.3, position: { x: 0, y: 0 } },
        { viaId: "v3", diameter: 0.3, position: { x: 0, y: 2 } },
      ],
    },
    routeSegments: [
      {
        routeId: "r12",
        fromPort: "v1",
        toPort: "v2",
        layer: "bottom",
        segments: [
          { x: -1, y: 0 },
          { x: 0, y: 0 },
        ],
      },
      {
        routeId: "r23",
        fromPort: "v2",
        toPort: "v3",
        layer: "bottom",
        segments: [
          { x: 0, y: 0 },
          { x: 0, y: 2 },
        ],
      },
    ],
  }
  const viaRegion: JRegion = {
    regionId: "tile0:v:netA",
    ports: [],
    d: {
      bounds: { minX: -1, maxX: 1, minY: -1, maxY: 2 },
      center: { x: 0, y: 0 },
      isPad: false,
      isViaRegion: true,
    },
  }
  const entryPort: JPort = {
    portId: "entry",
    region1: viaRegion,
    region2: viaRegion,
    d: { x: 0.5, y: 0 },
  }
  const exitPort: JPort = {
    portId: "exit",
    region1: viaRegion,
    region2: viaRegion,
    d: { x: -1.5, y: 0 },
  }
  const solvedRoute: SolvedRoute = {
    connection: {
      connectionId: "netA",
      mutuallyConnectedNetworkId: "netA",
      startRegion: viaRegion,
      endRegion: viaRegion,
    },
    path: [
      { port: entryPort, g: 0, h: 0, f: 0, hops: 0, ripRequired: false },
      {
        port: exitPort,
        lastRegion: viaRegion,
        g: 1,
        h: 0,
        f: 1,
        hops: 1,
        ripRequired: false,
      },
    ],
    requiredRip: false,
  }

  expect(resolveSolvedRoutePoints(solvedRoute, viaTile)).toEqual([
    { x: 0.5, y: 0 },
    { x: 0, y: 0 },
    { x: -1, y: 0 },
    { x: -1.5, y: 0 },
  ])
})
