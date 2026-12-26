import { crc32, deflateRawSync } from 'node:zlib'

// Single-disk ZIP32. Fixed DOS epoch, UTF-8 names, no timestamps or host attributes.
function fields(...entries) {
  const out = Buffer.alloc(entries.reduce((n, field) => n + (Array.isArray(field) ? 4 : 2), 0))
  let offset = 0
  for (const field of entries) {
    offset = Array.isArray(field) ? out.writeUInt32LE(field[0], offset) : out.writeUInt16LE(field, offset)
  }
  return out
}

export function zip(entries) {
  const records = []
  const index = []
  let offset = 0
  for (const [path, data] of entries) {
    const name = Buffer.from(path)
    const compressed = deflateRawSync(data, { level: 9 })
    const common = fields(20, 0x800, 8, 0, 33, [crc32(data)], [compressed.length], [data.length], name.length, 0)
    const local = Buffer.concat([fields([0x04034b50]), common, name, compressed])
    records.push(local)
    index.push(fields([0x02014b50], 20), common, fields(0, 0, 0, [0], [offset]), name)
    offset += local.length
  }
  const directory = Buffer.concat(index)
  const count = records.length
  return Buffer.concat([...records, directory, fields([0x06054b50], 0, 0, count, count, [directory.length], [offset], 0)])
}
