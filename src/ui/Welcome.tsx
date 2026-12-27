import { useState } from 'react'
import { kobo, splitVatInclusive } from '../core/money'
import { VAT_RATE_BP } from '../core/tax'
import { CheatPage } from './Cheat'
import { nairaExact } from './format'

const TABLE = [500, 1_000, 2_500, 5_000, 10_000, 25_000, 50_000, 100_000]

export function Welcome({ onStart }: { onStart: (name: string, sample: boolean, pin?: string) => Promise<void> }) {
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const pinOk = pin === '' || /^\d{4,6}$/.test(pin)
  const [busy, setBusy] = useState<'empty' | 'sample' | null>(null)

  async function go(sample: boolean) {
    if (!pinOk) return
    setBusy(sample ? 'sample' : 'empty')
    await onStart(name.trim() || (sample ? "Mama Ada's Provisions" : 'My shop'), sample, pin || undefined)
  }

  return (
    <main>
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 py-6 sm:px-8 sm:py-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        {/* the front cover: the label is the form */}
        <section className="border-[3px] border-ink p-5 sm:p-8" aria-labelledby="start-h">
          <h1 id="start-h" className="text-[clamp(3.4rem,8.4vw,6.4rem)] leading-[0.86]" style={{ fontWeight: 900 }}>
            Oja Ledger
          </h1>
          <p className="mt-5 max-w-md text-lg">
            The book under your counter, on your phone. Write a sale in two taps, even with no network. It adds up your profit and your VAT.
          </p>
          <div className="mt-7 bg-white p-4 text-ink sm:p-5">
            <label className="block">
              <span className="label">Name of shop</span>
              <input className="input-emboss mt-1 text-xl" placeholder="Mama Ada's Provisions" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go(false)} maxLength={60} />
            </label>
            <label className="mt-4 block">
              <span className="label">PIN, if you want to lock it</span>
              <input
                className="input-emboss num mt-1 tracking-[.4em]"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                placeholder="4 to 6 digits"
                style={pin ? undefined : { letterSpacing: 'normal' }}
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                aria-invalid={!pinOk}
              />
              {!pinOk && <span className="mt-1 block text-sm text-out">Use 4 to 6 digits, or leave it empty.</span>}
            </label>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button className="btn-cta py-4" onClick={() => go(false)} disabled={busy !== null}>
                {busy === 'empty' ? 'Opening…' : 'Open my book'}
              </button>
              <button className="btn-ghost py-4" onClick={() => go(true)} disabled={busy !== null}>
                {busy === 'sample' ? 'Writing a month…' : 'See a sample shop'}
              </button>
            </div>
          </div>
          <p className="mt-4">No account and no sign-up. The book stays on this phone.</p>
        </section>

        <CheatPage />
      </div>

      {/* the back cover, where exercise books keep their tables */}
      <section className="bg-ink text-white" aria-labelledby="back-h">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <div>
            <h2 id="back-h" className="text-3xl leading-tight sm:text-4xl">
              The table at the back of the book
            </h2>
            <p className="mt-4 max-w-md text-lg">
              VAT is hiding inside your price. This is how much of what the customer pays is not yours to keep. The book works it out for every sale and tells you what to pay by the 21st.
            </p>
            <p className="mt-4 max-w-md text-lg">Money is counted in whole kobo, never in decimals, so nothing is lost when it is split.</p>
          </div>
          <table className="w-full text-left text-lg">
            <thead>
              <tr>
                <th className="border-b-2 border-white py-2 font-bold">Customer pays</th>
                <th className="border-b-2 border-white py-2 text-right font-bold">VAT inside</th>
                <th className="border-b-2 border-white py-2 text-right font-bold">Yours</th>
              </tr>
            </thead>
            <tbody>
              {TABLE.map((n) => {
                const { net, vat } = splitVatInclusive(kobo(n * 100), VAT_RATE_BP)
                return (
                  <tr key={n} className="border-b border-white/25">
                    <td className="num py-2">₦{n.toLocaleString('en-NG')}</td>
                    <td className="num py-2 text-right">{nairaExact(vat)}</td>
                    <td className="num py-2 text-right">{nairaExact(net)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
