// Fees: what has come in, how it was paid, and who still has to pay.
import { useState } from 'react'
import { Banknote, ChevronDown, CreditCard, FlaskConical, Hourglass, Phone } from 'lucide-react'
import { StatTile } from './charts'
import { Avatar, BTN_LIGHT, CARD, Empty, PAID_THROUGH, ago, phoneLink, phoneText, plural, rupees, when } from './shared'

const money = (rows) => rows.reduce((sum, item) => sum + item.payment.amount, 0)
const HEAD = 'px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-ink/55'
const THROUGH = {
  razorpay: 'bg-[#e4ecff] text-[#1b47a6]',
  offline: 'bg-[#dcf5e8] text-[#0a6238]',
  test: 'bg-ink/[0.07] text-ink/70',
}

const FIRST = 12

export default function Payments({ everyone, paymentMode, onOpen }) {
  const [all, setAll] = useState(false)
  // A free registration (the Rangoli competition) has no payment to show.
  const charged = everyone.filter((item) => item.payment.mode !== 'free')
  const paid = charged.filter((item) => item.fee === 'paid').sort((a, b) => (b.payment.paidAt ?? '').localeCompare(a.payment.paidAt ?? ''))
  const unpaid = charged.filter((item) => item.fee === 'pending').sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const online = paid.filter((item) => item.payment.mode === 'razorpay')
  const direct = paid.filter((item) => item.payment.mode === 'offline')
  const trial = paid.filter((item) => item.payment.mode === 'test')
  const showTrial = trial.length > 0 || paymentMode === 'test'

  if (charged.length === 0) return <Empty>No one has applied to a competition with a fee yet, so there are no payments to show.</Empty>

  return (
    <div className="space-y-5">
      <div className={`grid grid-cols-2 gap-4 ${showTrial ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>
        <StatTile icon={CreditCard} tone="bg-azure text-white" stripe="#2f7bff" label="Collected online" value={rupees(money(online))} sub={`${plural(online.length, 'payment')} through Razorpay`} />
        <StatTile icon={Banknote} tone="bg-leaf text-ink" stripe="#1fbf75" label="Paid to organisers" value={rupees(money(direct))} sub={`${plural(direct.length, 'fee')} marked as received`} />
        <StatTile icon={Hourglass} tone="bg-sun text-ink" stripe="#ffc61a" label="Not completed" value={rupees(money(unpaid))} sub={`${plural(unpaid.length, 'artist')} did not pay; not registered`} />
        {showTrial && <StatTile icon={FlaskConical} tone="bg-ink/10 text-ink" stripe="#8a8799" label="Test payments" value={trial.length} sub="No money moved" />}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className={`${CARD} overflow-hidden xl:col-span-2`}>
          <div className="p-5">
            <h3 className="text-base font-bold leading-tight">Payments received</h3>
            <p className="mt-0.5 text-sm text-ink/60">Newest first. Press a row to open the application.</p>
          </div>
          {paid.length === 0 ? (
            <p className="px-5 pb-8 text-center font-semibold text-ink/50">No fee has been paid yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-y border-ink/10 bg-ink/[0.025]">
                  <tr>
                    <th scope="col" className={HEAD}>
                      Artist
                    </th>
                    <th scope="col" className={`${HEAD} hidden sm:table-cell`}>
                      Paid on
                    </th>
                    <th scope="col" className={HEAD}>
                      Through
                    </th>
                    <th scope="col" className={`${HEAD} hidden 2xl:table-cell`}>
                      Payment ID
                    </th>
                    <th scope="col" className={`${HEAD} text-right`}>
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(all ? paid : paid.slice(0, FIRST)).map((item) => (
                    <tr key={item.ref} onClick={() => onOpen(item.ref)} className="group cursor-pointer border-b border-ink/[0.07] last:border-0 hover:bg-azure/[0.06]">
                      <td className="px-4 py-3">
                        <span className="flex min-w-0 items-center gap-3">
                          <Avatar name={item.name} />
                          <span className="min-w-0">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                onOpen(item.ref)
                              }}
                              className="block max-w-full truncate text-left text-[0.95rem] font-bold group-hover:text-[#1b47a6]"
                            >
                              {item.name}
                            </button>
                            <span className="block text-xs font-semibold text-ink/50">{item.ref}</span>
                          </span>
                        </span>
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3 text-ink/80 sm:table-cell">{when(item.payment.paidAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${THROUGH[item.payment.mode] ?? THROUGH.test}`}>
                          {PAID_THROUGH[item.payment.mode] ?? item.payment.mode}
                        </span>
                      </td>
                      <td className="hidden max-w-48 truncate px-4 py-3 font-mono text-xs text-ink/65 2xl:table-cell">{item.payment.mode === 'razorpay' ? item.payment.paymentId : '—'}</td>
                      <td className={`whitespace-nowrap px-4 py-3 text-right font-bold tabular-nums ${item.payment.mode === 'test' ? 'text-ink/45 line-through' : ''}`}>{rupees(item.payment.amount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-ink/10 bg-ink/[0.025]">
                  <tr>
                    <th scope="row" colSpan={2} className="px-4 py-3 text-left font-bold sm:hidden">
                      Money received
                    </th>
                    <th scope="row" colSpan={3} className="hidden px-4 py-3 text-left font-bold sm:table-cell 2xl:hidden">
                      Money received
                    </th>
                    <th scope="row" colSpan={4} className="hidden px-4 py-3 text-left font-bold 2xl:table-cell">
                      Money received{trial.length > 0 ? ' (test payments left out)' : ''}
                    </th>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-base font-bold tabular-nums">{rupees(money(online) + money(direct))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
          {paid.length > FIRST && (
            <div className="border-t border-ink/10 px-4 py-3">
              <button type="button" aria-expanded={all} onClick={() => setAll((on) => !on)} className={BTN_LIGHT}>
                {all ? `Show the latest ${FIRST} only` : `Show all ${paid.length} payments`}
                <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${all ? 'rotate-180' : ''}`} />
              </button>
            </div>
          )}
        </section>

        <section className={`${CARD} self-start p-5`}>
          <h3 className="text-base font-bold leading-tight">Payment not completed</h3>
          <p className="mt-0.5 text-sm text-ink/60">Filled in the form but did not pay, so not registered. Oldest first.</p>
          {unpaid.length === 0 ? (
            <p className="py-8 text-center font-semibold text-ink/50">No one is waiting to pay.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink/[0.07]">
              {unpaid.map((item) => (
                <li key={item.ref} className="flex items-center gap-3 py-2.5">
                  <Avatar name={item.name} />
                  <button type="button" onClick={() => onOpen(item.ref)} className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-bold hover:text-[#1b47a6]">{item.name}</span>
                    <span className="block truncate text-xs text-ink/55">
                      {rupees(item.payment.amount)} · applied {ago(item.createdAt)}
                    </span>
                  </button>
                  <a
                    href={phoneLink(item)}
                    aria-label={`Call ${item.name} on ${phoneText(item)}`}
                    title={`Call ${phoneText(item)}`}
                    className="grid size-9 shrink-0 place-items-center rounded-xl border border-ink/15 text-ink hover:border-leaf hover:bg-leaf"
                  >
                    <Phone aria-hidden="true" className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
