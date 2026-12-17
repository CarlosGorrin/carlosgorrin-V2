import { PIECES } from '@/lib/tetris.mjs'
import type { Piece } from '@/lib/projects'

export default function PieceIcon({ piece, size = 8 }: { piece: Piece; size?: number }) {
  const { shape, color } = PIECES[piece]
  return (
    <span aria-hidden className="inline-grid gap-px" style={{ gridTemplateColumns: `repeat(${shape[0].length}, ${size}px)` }}>
      {shape.flat().map((v, i) => (
        <span key={i} style={{ width: size, height: size, background: v ? color : 'transparent' }} />
      ))}
    </span>
  )
}
