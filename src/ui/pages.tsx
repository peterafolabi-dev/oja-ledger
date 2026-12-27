import { type ReactNode, useMemo, useRef, useState } from 'react'
import { account } from '../core/accounts'
import type { Entry } from '../core/ledger'
import { type Kobo, kobo, sum } from '../core/money'
import { balanceSheet, profitAndLoss, smallCompanyCheck, today, trialBalance, vatReturn } from '../core/reports'
import { SMALL_CO_TURNOVER_LIMIT } from '../core/tax'
import { type Book, todayIso } from '../store/useBook'
import { direction, entryAmount, fingerprint, naira, nairaExact, prettyDate, prettyMonth } from './format'
import { IconLock } from './icons'

const monthRange = (y: number, m: number) => {
  const pad = (n: number) => String(n).padStart(2, '0')
  const end = `${y}-${pad(m)}-${pad(new Date(Date.UTC(y, m, 0)).getUTCDate())}`
  return { from: `${y}-${pad(m)}-01`, to: end < todayIso() ? end : todayIso() }
}
const thisMonth = () => {
  const [y, m] = todayIso().split('-').map(Number) as [number, number]
  return { y, m, ...monthRange(y, m) }
}

function PageHead({ title, sub, action }: { title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[44px] leading-none sm:text-6xl">{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-lg">{sub}</p>}
      </div>
      {action}
    </header>
  )
}

// ---------------------------------------------------------------- Today

function Sum({ label, value, note, big = false }: { label: string; value: ReactNode; note?: ReactNode; big?: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-white/25 py-3 first:border-0">
      <dt className={big ? 'text-lg font-bold' : ''}>{label}</dt>
      <dd className={`num ${big ? 'w-full text-[clamp(2.4rem,6vw,3.6rem)] leading-tight' : 'text-xl'}`}>{value}</dd>
      {note && <dd className="w-full text-white/80">{note}</dd>}
    </div>
  )
}

export function TodayPage({ book, onQuickSale, onOpenBook }: { book: Book; onQuickSale: () => void; onOpenBook: () => void }) {
  const tm = thisMonth()
  const t = useMemo(() => today(book.entries, todayIso()), [book.entries])
  const pl = useMemo(() => profitAndLoss(book.entries, tm), [book.entries, tm.from, tm.to])
  const vat = useMemo(() => vatReturn(book.entries, tm.y, tm.m), [book.entries, tm.y, tm.m])
  const small = useMemo(() => smallCompanyCheck(book.entries, tm.y), [book.entries, tm.y])
  const recent = book.entries.slice(-9).reverse()
  const reversed = new Set(book.entries.filter((e) => e.reverses).map((e) => e.reverses))

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-8">
      <section className="sheet pt-4" aria-labelledby="recent-h">
        <div className="ln !min-h-[4.6rem] flex-wrap py-2">
          <h1 id="recent-h" className="text-3xl leading-none sm:text-4xl">
            {prettyDate(todayIso())}
          </h1>
          <p className="hand text-lg">
            Sold today <b className="num in-ink text-xl">{naira(t.sales)}</b>
          </p>
        </div>
        {recent.length === 0 ? (
          <div className="ln !min-h-[12rem] flex-col !items-start !justify-center">
            <p className="hand text-xl">A clean page. Your first sale goes here.</p>
            <button className="btn-cta" onClick={onQuickSale}>
              Write your first sale
            </button>
          </div>
        ) : (
          <>
            <Passbook entries={recent} reversed={reversed} compact fresh />
            <div className="ln !border-0">
              <button className="btn-quiet !px-0" onClick={onOpenBook}>
                Turn back the pages ({book.entries.length} entries)
              </button>
            </div>
          </>
        )}
      </section>

      <div className="grid gap-6">
        <section className="calc p-5 sm:p-6" aria-label="Summary">
          <dl>
            <Sum big label={`${pl.profit >= 0 ? 'Profit' : 'Loss'} in ${prettyMonth(tm.y, tm.m)}`} value={naira(pl.profit)} />
            <Sum label="Cash in hand" value={naira(t.cash)} />
            <Sum label="Bank and POS" value={naira(t.bank)} />
            <Sum label="Customers owe you" value={naira(t.owedToYou)} />
            <Sum label="You owe suppliers" value={naira(t.youOwe)} />
            <Sum label="Goods on the shelf" value={naira(t.stock)} />
            <Sum label={vat.payable > 0 ? 'VAT to pay' : 'VAT to claim back'} value={naira(vat.payable > 0 ? vat.payable : vat.refundable)} note={`The return is due ${prettyDate(vat.dueDate)}`} />
            <Sum label="Company tax" value={small.qualifies ? '0%' : '30%'} note={small.qualifies ? `You are a small company. You have sold ${naira(small.turnover)} of the ₦50m limit.` : 'You have passed the small company limit.'} />
          </dl>
        </section>
        <SealCard book={book} />
      </div>
    </div>
  )
}

export function SealCard({ book }: { book: Book }) {
  const [checking, setChecking] = useState(false)
  const c = book.check
  const tb = useMemo(() => trialBalance(book.entries), [book.entries])
  const ok = Boolean(c?.ok) && tb.balanced

  return (
    <section className="page-card p-5 sm:p-6" aria-live="polite">
      <div>
        {ok ? (
          <>
            <b className="block text-xl">The book is sewn tight</b>
            <span className="text-sm text-on-page-mute">
              {book.entries.length} entries, and nobody has changed one. The last stitch is{' '}
              <span className="num font-semibold text-on-page">{fingerprint(book.entries.at(-1)?.hash)}</span>
            </span>
          </>
        ) : (
          <>
            <b className="block text-xl text-out">Somebody has changed this book</b>
            <span className="text-sm text-on-page-mute">
              {c?.reason ?? 'Debits and credits do not match'}
              {c?.brokenAt ? ` (entry #${c.brokenAt})` : ''}. Restore from your last export.
            </span>
          </>
        )}
        <div className="mt-1">
          <button
            className="text-sm font-semibold text-in underline decoration-ink underline-offset-4"
            disabled={checking}
            onClick={async () => {
              setChecking(true)
              await book.recheck()
              setChecking(false)
            }}
          >
            {checking ? 'Checking…' : 'Check every stitch again'}
          </button>
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- Passbook

function stamp(e: Entry) {
  const t = new Date(e.createdAt)
  return { day: prettyDate(e.date), time: t.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' }) }
}

/** The lines of the book: number in the margin with its stitch, what happened, and the amount in blue or red biro. */
function Passbook({ entries, reversed, onReverse, compact = false, fresh = false }: { entries: Entry[]; reversed: Set<string | undefined>; onReverse?: (e: Entry) => void; compact?: boolean; fresh?: boolean }) {
  const [open, setOpen] = useState<string | null>(null)
  const first = useRef(entries[0]?.id)
  return (
    <ol>
      {entries.map((e, i) => {
        const s = stamp(e)
        const dir = direction(e)
        const isRev = reversed.has(e.id)
        const expanded = open === e.id
        const isNew = fresh && i === 0 && first.current !== e.id
        return (
          <li key={e.id}>
            <span className="stitch">{e.seq}</span>
            <button onClick={() => setOpen(expanded ? null : e.id)} aria-expanded={expanded} className={`grid min-h-[3rem] w-full grid-cols-[1fr_auto] items-center gap-x-4 py-2 text-left ${isNew ? 'animate-write' : ''}`}>
              <span className={`hand min-w-0 text-lg leading-snug ${isRev ? 'line-through opacity-60' : ''}`}>{e.memo}</span>
              <span className={`num whitespace-nowrap text-lg ${dir === 'out' ? 'out-ink' : 'in-ink'} ${isRev ? 'line-through opacity-60' : ''}`}>
                {dir === 'out' ? '−' : ''}
                {naira(entryAmount(e))}
              </span>
              {(!compact || isRev) && (
                <span className="col-span-2 text-on-page-mute">
                  {s.day}
                  {isRev && <span className="badge-red ml-2">cancelled by a later entry</span>}
                </span>
              )}
            </button>
            {expanded && (
              <div className="pb-4">
                <p className="mb-2 text-on-page-mute">
                  Where the money moved, {s.day} at {s.time}
                </p>
                {e.lines.map((l, k) => (
                  <div key={k} className="grid grid-cols-[1fr_auto_auto] gap-4 border-t border-line py-1.5 sm:grid-cols-[1fr_8rem_8rem]">
                    <span className={l.credit ? 'pl-5' : ''}>{account(l.account).name}</span>
                    <span className="num text-right">{l.debit ? nairaExact(l.debit) : ''}</span>
                    <span className="num text-right">{l.credit ? nairaExact(l.credit) : ''}</span>
                  </div>
                ))}
                <div className="mt-3 bg-page-2 p-3">
                  <p className="flex items-center gap-2 font-bold">
                    <IconLock className="h-4 w-4" /> The stitch on this line
                  </p>
                  <p className="mt-1 break-all">{e.hash}</p>
                  <p className="mt-2 font-bold">Sewn to</p>
                  <p className="break-all">{e.prevHash}</p>
                  {onReverse && !isRev && e.kind !== 'reversal' && (
                    <button className="btn-danger mt-3 bg-white" onClick={() => onReverse(e)}>
                      This was a mistake, cancel it
                    </button>
                  )}
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

// ---------------------------------------------------------------- Journal

export function BookPage({ book }: { book: Book }) {
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const reversed = new Set(book.entries.filter((e) => e.reverses).map((e) => e.reverses))
  const shown = book.entries
    .filter((e) => !q || e.memo.toLowerCase().includes(q.toLowerCase()) || String(e.seq) === q.replace('#', ''))
    .slice()
    .reverse()

  async function onReverse(e: Entry) {
    const reason = window.prompt(`Reverse #${e.seq} "${e.memo}"? The original stays in the book and a mirror entry cancels it.\n\nReason (optional):`, '')
    if (reason === null) return
    setBusy(true)
    await book.reverse(e, reason)
    setBusy(false)
  }

  return (
    <>
      <PageHead title="The whole book" sub="Newest first. Nothing can be rubbed out. If you make a mistake, a second line cancels it." />
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <input className="input-emboss max-w-xs" type="search" placeholder="Search notes or #number" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search entries" />
        <button className="btn-ghost" onClick={() => downloadCsv(book.entries, book.meta?.businessName ?? 'oja-ledger')}>
          Export for my accountant (CSV)
        </button>
        {busy && <span className="text-sm text-on-shell-mute">Reversing…</span>}
      </div>
      <section className="sheet pt-3">
        {shown.length === 0 ? (
          <div className="p-10 text-center text-on-page-mute">{q ? `No entries match "${q}".` : 'The book is empty.'}</div>
        ) : (
          <Passbook entries={shown} reversed={reversed} onReverse={onReverse} />
        )}
      </section>
    </>
  )
}

function downloadCsv(entries: Entry[], name: string) {
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
  const rows = [['entry', 'date', 'recorded_at', 'note', 'account_code', 'account', 'debit_naira', 'credit_naira', 'hash'].join(',')]
  for (const e of entries)
    for (const l of e.lines)
      rows.push([e.seq, e.date, e.createdAt, esc(e.memo), l.account, esc(account(l.account).name), (l.debit / 100).toFixed(2), (l.credit / 100).toFixed(2), e.hash].join(','))
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }))
  a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-journal-${todayIso()}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

// ---------------------------------------------------------------- Tax & VAT

type Range = 'this-month' | 'last-month' | 'this-year'

function rangeOf(r: Range) {
  const [y, m] = todayIso().split('-').map(Number) as [number, number]
  if (r === 'this-year') return { from: `${y}-01-01`, to: todayIso(), label: `${y} so far`, year: y, month: m }
  const yy = r === 'last-month' && m === 1 ? y - 1 : y
  const mm = r === 'last-month' ? (m === 1 ? 12 : m - 1) : m
  return { ...monthRange(yy, mm), label: prettyMonth(yy, mm), year: yy, month: mm }
}

function Rows({ rows, total }: { rows: [string, Kobo][]; total?: [string, Kobo, string?] }) {
  return (
    <table className="w-full text-sm">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k} className="border-b border-line">
            <td className="py-2 pr-3">{k}</td>
            <td className="num py-2 text-right">{naira(v)}</td>
          </tr>
        ))}
        {total && (
          <tr className="border-b-[3px] border-double border-on-page/70 font-semibold">
            <td className="border-t border-on-page/70 py-2.5 pr-3">{total[0]}</td>
            <td className={`num border-t border-on-page/70 py-2.5 text-right ${total[2] ?? ''}`}>{naira(total[1])}</td>
          </tr>
        )}
      </tbody>
    </table>
  )
}

export function ReportsPage({ book }: { book: Book }) {
  const [range, setRange] = useState<Range>('this-month')
  const r = rangeOf(range)
  const pl = useMemo(() => profitAndLoss(book.entries, r), [book.entries, r.from, r.to])
  const bs = useMemo(() => balanceSheet(book.entries, r.to), [book.entries, r.to])
  const vat = useMemo(() => vatReturn(book.entries, r.year, r.month), [book.entries, r.year, r.month])
  const small = useMemo(() => smallCompanyCheck(book.entries, r.year), [book.entries, r.year])
  const tb = useMemo(() => trialBalance(book.entries, r.to), [book.entries, r.to])
  const used = Math.min(100, Math.round((small.turnover / SMALL_CO_TURNOVER_LIMIT) * 100))
  const sales = pl.income.find((l) => l.code === '4000')?.amount ?? kobo(0)
  const expenses = sum(pl.expenses.map((l) => l.amount))

  return (
    <>
      <PageHead
        title="Tax & VAT"
        sub="Built fresh from the journal every time, so the numbers always agree."
        action={
          <div className="no-print flex flex-wrap items-center gap-2">
            <div className="seg" role="group" aria-label="Period">
              {(['this-month', 'last-month', 'this-year'] as Range[]).map((k) => (
                <button key={k} aria-pressed={range === k} onClick={() => setRange(k)}>
                  {k === 'this-month' ? 'This month' : k === 'last-month' ? 'Last month' : 'This year'}
                </button>
              ))}
            </div>
            <button className="btn-ghost" onClick={() => window.print()}>
              Print
            </button>
          </div>
        }
      />

      <section className="calc p-6 sm:p-8" aria-labelledby="comp-h">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="comp-h" className="text-3xl text-white">
              What the tax office will ask
            </h2>
            <p className="text-sm text-white">
              {r.label}, VAT for {prettyMonth(r.year, r.month)}, Nigeria Tax Act 2025
            </p>
          </div>
          {vat.payable > 0 ? (
            <span className="badge-amber">VAT due {prettyDate(vat.dueDate)}</span>
          ) : (
            <span className="badge bg-white text-in">Nothing to pay this month</span>
          )}
        </div>
        <div className="h-px w-full bg-current opacity-25 my-5" />
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <div className="text-sm text-white">Sales (without VAT)</div>
            <div className="num mt-1 text-2xl text-white">{naira(sales)}</div>
            <div className="mt-3 text-sm text-white">Business expenses (incl. cost of goods)</div>
            <div className="num mt-1 text-2xl text-white">{naira(expenses)}</div>
          </div>
          <dl className="grid content-start gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-white">Output VAT collected</dt>
              <dd className="num text-white">{nairaExact(vat.output)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white">Input VAT paid</dt>
              <dd className="num text-white">−{nairaExact(vat.input)}</dd>
            </div>
            <div className="h-px w-full bg-current opacity-25 my-1" />
            <div className="flex justify-between gap-3 font-semibold">
              <dt className="text-white">{vat.payable > 0 ? 'VAT to pay' : 'VAT to claim back'}</dt>
              <dd className="num text-xl">{nairaExact(vat.payable > 0 ? vat.payable : vat.refundable)}</dd>
            </div>
            <div className="text-xs text-white">Monthly return, due by the 21st of the next month.</div>
          </dl>
          <div>
            <div className="text-sm text-white">Small company check, {small.year}</div>
            <div className="mt-2 h-2.5 overflow-hidden bg-white/20" role="img" aria-label={`${used}% of the ₦50m turnover limit used`}>
              <i className="block h-full bg-white" style={{ width: `${Math.max(used, 2)}%` }} />
            </div>
            <p className="num mt-2 text-xs text-white">{naira(small.turnover)} of ₦50,000,000 turnover</p>
            <p className="mt-2 text-sm text-white">
              {small.qualifies ? `Qualifies for 0% company income tax. Room left: ${naira(small.turnoverHeadroom)}.` : `Above the limit. Estimated tax at 30% of profit: ${naira(small.estimatedCit)}.`}
            </p>
          </div>
        </div>
        <p className="mt-5 text-xs text-white">A planning aid, not tax advice. Confirm with a tax professional before filing.</p>
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="page-card p-6">
          <h3 className="text-2xl">Profit and loss</h3>
          <p className="mb-3 text-sm text-on-page-mute">{r.label}</p>
          <Rows
            rows={[...pl.income.map((l) => [l.name, l.amount] as [string, Kobo]), ...pl.expenses.map((l) => [l.name, kobo(-l.amount)] as [string, Kobo])]}
            total={[pl.profit >= 0 ? 'Profit' : 'Loss', pl.profit, pl.profit >= 0 ? 'text-in' : 'text-out']}
          />
          <p className="mt-3 text-xs text-on-page-mute">Gross profit (sales minus cost of goods): {naira(pl.grossProfit)}.</p>
        </section>

        <section className="page-card p-6">
          <h3 className="text-2xl">Balance sheet</h3>
          <p className="mb-3 text-sm text-on-page-mute">At {prettyDate(r.to)}</p>
          <Rows rows={bs.assets.map((l) => [l.name, l.amount])} total={['What the business owns', bs.totalAssets]} />
          <div className="mt-4" />
          <Rows
            rows={[...bs.liabilities.map((l) => [l.name, l.amount] as [string, Kobo]), ["Owner's money in", bs.equity.capital], ['Owner took out', bs.equity.drawings], ['Profit kept in the business', bs.equity.retained]]}
            total={['What it owes + owner’s share', kobo(bs.totalLiabilities + bs.totalEquity)]}
          />
          <p className={`mt-3 text-sm ${bs.balanced ? 'text-in' : 'text-out'}`}>{bs.balanced ? 'Both sides match to the kobo.' : 'The two sides do not match.'}</p>
        </section>

        <section className="page-card p-6 lg:col-span-2">
          <h3 className="text-2xl">Trial balance</h3>
          <p className="mb-3 text-sm text-on-page-mute">For your accountant. Debits must equal credits.</p>
          <div className="overflow-x-auto">
            <table className="passbook min-w-[480px]">
              <thead>
                <tr>
                  <th>Account</th>
                  <th className="text-right">Debit</th>
                  <th className="text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {tb.rows.map((row) => (
                  <tr key={row.code}>
                    <td>{row.name}</td>
                    <td className="num text-right">{row.debit ? naira(row.debit) : ''}</td>
                    <td className="num text-right">{row.credit ? naira(row.credit) : ''}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <td className="border-t border-on-page/70 px-3 py-2.5">Totals</td>
                  <td className="num border-t border-on-page/70 px-3 py-2.5 text-right">{naira(tb.totalDebit)}</td>
                  <td className="num border-t border-on-page/70 px-3 py-2.5 text-right">{naira(tb.totalCredit)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}
