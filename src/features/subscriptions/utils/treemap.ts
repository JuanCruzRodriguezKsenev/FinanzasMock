// src/features/subscriptions/utils/treemap.ts

export interface TreemapNode {
  id: string
  name: string
  price: number
  weight: number
}

export interface TreemapRect {
  id: string
  name: string
  price: number
  x: number      // posición X en porcentaje (0 a 100)
  y: number      // posición Y en porcentaje (0 a 100)
  width: number  // ancho en porcentaje (0 a 100)
  height: number // alto en porcentaje (0 a 100)
}

function worstAspectRatio(row: number[], length: number): number {
  if (row.length === 0) return Infinity
  const sum = row.reduce((a, b) => a + b, 0)
  const min = Math.min(...row)
  const max = Math.max(...row)
  
  const sumSq = sum * sum
  const lengthSq = length * length
  
  return Math.max(
    (lengthSq * max) / sumSq,
    sumSq / (lengthSq * min)
  )
}

export function computeTreemap(
  nodes: TreemapNode[],
  width: number = 100,
  height: number = 100
): TreemapRect[] {
  const sorted = [...nodes].sort((a, b) => b.weight - a.weight)
  const totalWeight = sorted.reduce((sum, n) => sum + n.weight, 0)
  
  if (totalWeight === 0) return []

  const totalArea = width * height
  const scale = totalArea / totalWeight
  const areas = sorted.map(n => n.weight * scale)

  const rects: TreemapRect[] = []
  
  let currentX = 0
  let currentY = 0
  let currentW = width
  let currentH = height

  let i = 0
  while (i < areas.length) {
    const side = Math.min(currentW, currentH)
    const row: number[] = []
    const rowNodes: TreemapNode[] = []

    let worst = Infinity
    while (i < areas.length) {
      const area = areas[i]
      const nextRow = [...row, area]
      const nextWorst = worstAspectRatio(nextRow, side)

      if (nextWorst <= worst) {
        row.push(area)
        rowNodes.push(sorted[i])
        worst = nextWorst
        i++
      } else {
        break
      }
    }

    const rowAreaSum = row.reduce((a, b) => a + b, 0)
    const isHorizontal = currentW >= currentH
    const rowLength = isHorizontal ? rowAreaSum / currentH : rowAreaSum / currentW

    let offset = 0
    for (let j = 0; j < row.length; j++) {
      const area = row[j]
      const node = rowNodes[j]
      const segmentLength = area / rowLength

      if (isHorizontal) {
        rects.push({
          id: node.id,
          name: node.name,
          price: node.price,
          x: Number(currentX.toFixed(4)),
          y: Number((currentY + offset).toFixed(4)),
          width: Number(rowLength.toFixed(4)),
          height: Number(segmentLength.toFixed(4)),
        })
        offset += segmentLength
      } else {
        rects.push({
          id: node.id,
          name: node.name,
          price: node.price,
          x: Number((currentX + offset).toFixed(4)),
          y: Number(currentY.toFixed(4)),
          width: Number(segmentLength.toFixed(4)),
          height: Number(rowLength.toFixed(4)),
        })
        offset += segmentLength
      }
    }

    if (isHorizontal) {
      currentX += rowLength
      currentW -= rowLength
    } else {
      currentY += rowLength
      currentH -= rowLength
    }
  }

  return rects
}
