import { useEffect, useState } from 'react'
import * as A from '../core/actions'
import { type ChainCheck, type Entry, seal, verifyChain } from '../core/ledger'
import { type Kobo, kobo, parseNaira } from '../core/money'
import { direction, entryAmount, naira } from './format'

const N = (n: number) => kobo(n * 100)
const WEEK = [
  A.sale({ date: '2026-12-21', amount: N(78_000), via: 'bank', chargeVat: false, memo: '1 bag of rice' }),
  A.sale({ date: '2026-12-21', amount: N(19_600), via: 'cash', chargeVat: false, memo: '2 cartons of noodles' }),
  A.expense({ date: '2026-12-22', amount: N(8_000), via: 'cash', vatCharged: false, category: '5400', memo: 'Diesel for generator' }),
  A.sale({ date: '2026-12-22', amount: N(25_000), via: 'cash', chargeVat: false, memo: '2 vegetable oil' }),
  A.sale({ date: '2026-12-23', amount: N(42_000), via: 'bank', chargeVat: false, memo: 'Tin tomatoes, 2 cartons' }),
  A.ownerOut('2026-12-23', N(30_000), 'bank', 'School fees'),
]

/** Swap the money on an entry without re-sealing it: exactly what a cheat with correction fluid would do. */
function tippex(e: Entry, to: Kobo): Entry {
  const was = entryAmount(e)
  return { ...e, lines: e.lines.map((l) => ({ ...l, debit: l.debit === was ? to : l.debit, credit: l.credit === was ? to : l.credit })) }
}

export function CheatPage() {
  const [real, setReal] = useState<Entry[]>([])
  const [book, setBook] = useState<Entry[]>([])
  const [check, setCheck] = useState<ChainCheck | null>(null)
  const [editing, setEditing] = useState<number | null>(null)
  const [raw, setRaw] = useState('')

  useEffect(() => {
    void (async () => {
      const j: Entry[] = []
      for (const d of WEEK) j.push(await seal(j, d))
      setReal(j)
      setBook(j)
    })()
  }, [])
  useEffect(() => {
    let live = true
    if (book.length) void verifyChain(book).then((c) => live && setCheck(c))
    return () => {
      live = false
    }
  }, [book])

  const broken = check && !check.ok ? (check.brokenAt ?? 1) : Infinity
  function commit(i: number) {
    const v = parseNaira(raw)
    if (v && v > 0) setBook((b) => b.map((e, k) => (k === i ? tippex(real[k]!, v) : e)))
    setEditing(null)
  }

  return (
    <section aria-labelledby="cheat-h">
      <h2 id="cheat-h" className="text-3xl leading-tight sm:text-4xl">
        Try to cheat this book
      </h2>
      <p className="mt-2 max-w-lg text-lg">Here is some Tipp-Ex. Press any amount and write a better one.</p>
      <ol className="sheet mt-5 pt-3">
        {book.map((e, i) => {
          const changed = real[i] && entryAmount(e) !== entryAmount(real[i]!)
          const dir = direction(e)
          return (
            <li key={e.id} className={`flex items-center justify-between gap-3 ${e.seq >= broken ? 'loose' : ''}`}>
              <span className="stitch">{e.seq}</span>
              <span className="hand min-w-0 text-lg">{e.memo}</span>
              {editing === i ? (
                <input
                  autoFocus
                  aria-label={`New amount for ${e.memo}`}
                  className="num w-36 bg-[#fbfaf2] px-2 py-1 text-right text-lg shadow-[0_0_0_2px_#d9d6c6]"
                  inputMode="numeric"
                  value={raw}
                  onChange={(x) => setRaw(x.target.value.replace(/[^\d,]/g, ''))}
                  onBlur={() => commit(i)}
                  onKeyDown={(x) => x.key === 'Enter' && commit(i)}
                />
              ) : (
                <button
                  onClick={() => {
                    setEditing(i)
                    setRaw('')
                  }}
                  aria-label={`Change ${naira(entryAmount(e))} for ${e.memo}`}
                  className={`num min-h-[44px] whitespace-nowrap px-2 text-lg underline decoration-dotted decoration-2 underline-offset-4 ${dir === 'out' ? 'out-ink' : 'in-ink'} ${changed ? 'bg-[#fbfaf2] no-underline shadow-[0_0_0_2px_#d9d6c6]' : ''}`}
                >
                  {naira(entryAmount(e))}
                </button>
              )}
            </li>
          )
        })}
        <li className="!border-0 pt-3" aria-live="polite">
          {broken === Infinity ? (
            <p>Every line is sewn to the one before it. All {book.length} are tight.</p>
          ) : (
            <>
              <p className="font-bold text-out">Caught. Line {broken} was changed, so every stitch from there down came loose.</p>
              <button className="btn-ghost mt-3" onClick={() => setBook(real)}>
                Put the true amount back
              </button>
            </>
          )}
        </li>
      </ol>
    </section>
  )
}
