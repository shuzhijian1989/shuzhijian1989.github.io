import fs from 'fs'
import path from 'path'
import zlib from 'zlib'

const radius = 2 // 48px 画布上的 4px 线宽

/** 将二次贝塞尔曲线展开为一串连接点。 */
function curve([ax, ay], [bx, by], [cx, cy]) {
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12
    const u = 1 - t
    return [u * u * ax + 2 * u * t * bx + t * t * cx, u * u * ay + 2 * u * t * by + t * t * cy]
  })
}

/** 采样点到线段的最短距离决定是否着色，端点和转角自然为圆形。 */
function stroke(...points) {
  const segments = points.slice(1).map(([x, y], i) => {
    const [ax, ay] = points[i]
    const dx = x - ax
    const dy = y - ay
    const lengthSquared = dx * dx + dy * dy
    return (px, py) => {
      const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / lengthSquared))
      return (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2 <= radius ** 2
    }
  })
  return (x, y) => segments.some(inside => inside(x, y))
}

const icons = {
  today: [
    stroke([5, 21], ...curve([21, 7], [24, 4.5], [27, 7]), [43, 21]),
    stroke([8, 19], ...curve([8, 37], [8, 42], [13, 42]), [19, 42],
      ...curve([19, 31], [19, 28], [22, 28]), ...curve([26, 28], [29, 28], [29, 31]),
      [29, 42], ...curve([35, 42], [40, 42], [40, 37]), [40, 19])
  ],
  // 旧路由图标名 lesson 对应错题库。左侧三道装订环，书页内为订正勾。
  lesson: [
    stroke([9, 24], ...curve([9, 11], [9, 6], [14, 6]), ...curve([35, 6], [40, 6], [40, 11]),
      ...curve([40, 37], [40, 42], [35, 42]), ...curve([14, 42], [9, 42], [9, 37]), [9, 24]),
    ...[14, 24, 34].map(y => stroke([5, y], [13, y])),
    stroke([18, 24], [23, 29], [33, 18])
  ],
  mine: [
    (x, y) => Math.abs(Math.hypot(x - 24, y - 14) - 9) <= radius,
    stroke(...curve([7, 41], [8, 30], [21, 30]), ...curve([27, 30], [40, 30], [41, 41]))
  ]
}

/** 每个像素采样 2×2 次，笔画交叠处只计算一次覆盖率。 */
function writePng(filePath, shapes, [red, green, blue]) {
  const width = 48
  const height = 48
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1)
    raw[row] = 0
    for (let x = 0; x < width; x++) {
      let hits = 0
      for (const dx of [0.25, 0.75]) {
        for (const dy of [0.25, 0.75]) {
          if (shapes.some(inside => inside(x + dx, y + dy))) hits++
        }
      }
      if (!hits) continue
      const index = row + 1 + x * 4
      raw[index] = red
      raw[index + 1] = green
      raw[index + 2] = blue
      raw[index + 3] = Math.round(hits * 255 / 4)
    }
  }
  const compressed = zlib.deflateSync(raw)
  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const file = Buffer.concat([header, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))])
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, file)
}

/** PNG 块。 */
function chunk(type, data) {
  const name = Buffer.from(type)
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(zlib.crc32(Buffer.concat([name, data])) >>> 0, 0)
  return Buffer.concat([length, name, data, crc])
}

const dir = path.resolve('src/static/tab')
const gray = [115, 136, 130]
const green = [31, 111, 91]
for (const [name, shapes] of Object.entries(icons)) {
  writePng(path.join(dir, `${name}.png`), shapes, gray)
  writePng(path.join(dir, `${name}-on.png`), shapes, green)
}
