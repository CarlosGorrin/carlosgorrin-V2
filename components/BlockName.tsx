import { PIECES, TYPES } from '@/lib/tetris.mjs'

// 5x5 bitmap letters; only the ones the name needs.
const FONT: Record<string, string[]> = {
  C: ['01111', '10000', '10000', '10000', '01111'],
  A: ['01110', '10001', '11111', '10001', '10001'],
  R: ['11110', '10001', '11110', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  G: ['01111', '10000', '10011', '10001', '01111'],
  I: ['11111', '00100', '00100', '00100', '11111'],
  N: ['10001', '11001', '10101', '10011', '10001']
}

const colors = TYPES.map(t => PIECES[t as keyof typeof PIECES].color)

function Word({ word, offset }: { word: string; offset: number }) {
  return (
    <div className="flex gap-[var(--cell)]">
      {[...word].map((ch, i) => (
        <div key={i} className="grid grid-cols-5 gap-px">
          {FONT[ch].flatMap((row, r) =>
            [...row].map((bit, c) => (
              <span
                key={`${r}-${c}`}
                className={bit === '1' ? 'drop size-[var(--cell)] rounded-[2px]' : 'size-[var(--cell)]'}
                style={
                  bit === '1'
                    ? ({
                        background: colors[(offset + i) % colors.length],
                        '--d': `${(offset + i) * 0.07 + (4 - r) * 0.09 + c * 0.015}s`
                      } as React.CSSProperties)
                    : undefined
                }
              />
            ))
          )}
        </div>
      ))}
    </div>
  )
}

export default function BlockName() {
  return (
    <h1 className="[--cell:clamp(6px,calc((100vw_-_48px)/38),20px)]">
      <span className="sr-only">Carlos Gonzalo Gorrin</span>
      <span aria-hidden className="flex flex-col gap-[calc(var(--cell)*1.2)]">
        <Word word="CARLOS" offset={0} />
        <Word word="GORRIN" offset={6} />
      </span>
    </h1>
  )
}
