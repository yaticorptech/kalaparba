// Who has registered for the Golden Book of World Records event:
// individual students, schools and institutions, and art teachers.
import { Building2, GraduationCap, Paintbrush, Palette, Phone } from 'lucide-react'
import { useState } from 'react'
import { StatTile } from './charts'
import { Avatar, CARD, Empty, day, dayKey, phoneLink, phoneText, plural, when } from './shared'

const HEAD = 'px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-ink/55'
const KINDS = {
  student: { label: 'Student', many: 'Individual students', icon: GraduationCap, tone: 'bg-sun text-ink', stripe: '#ffc61a', pill: 'bg-[#fff3c9] text-[#6b4a00]' },
  institution: { label: 'School / institution', many: 'Schools and institutions', icon: Building2, tone: 'bg-flame text-white', stripe: '#ff4a2e', pill: 'bg-[#ffe3dc] text-[#9c2410]' },
  teacher: { label: 'Art teacher', many: 'Art teachers', icon: Palette, tone: 'bg-berry text-white', stripe: '#ff3d8b', pill: 'bg-[#fbe0ea] text-[#8f1d47]' },
}

const matches = (entry, query) => {
  const words = query.trim().toLowerCase()
  if (!words) return true
  return [entry.ref, entry.name, entry.school, entry.contact, entry.phone, entry.city, entry.email].some((text) => String(text ?? '').toLowerCase().includes(words))
}

/** The line under a name: what it is, and who to ask for. */
function about(entry) {
  if (entry.kind === 'student') return [entry.class && `Class ${entry.class}`, entry.school].filter(Boolean).join(' · ')
  if (entry.kind === 'teacher') return entry.school
  return entry.address
}

/** Who brings their own colours and brushes, as one entry answered it; a dash if it was registered before the form asked. */
function ownMaterials(entry) {
  if (entry.ownMaterials === null || entry.ownMaterials === undefined) return '—'
  if (entry.kind === 'student') return entry.ownMaterials ? 'Yes' : 'No'
  return `${entry.ownMaterials.toLocaleString('en-IN')} of ${entry.students.toLocaleString('en-IN')}`
}

export default function RecordEntries({ record, query }) {
  const [kind, setKind] = useState(null)
  if (!record) return <Empty>The record event registrations could not be loaded. Press refresh to try again.</Empty>

  const { entries, totals } = record
  const shown = entries.filter((entry) => (!kind || entry.kind === kind) && matches(entry, query))
  const filled = Math.min(100, Math.round((totals.students / totals.places) * 100))
  const left = totals.places - totals.students
  // A server from before the question was added sends no such totals.
  const materials = totals.materials ?? { bringing: 0, needed: 0, unanswered: totals.students }

  return (
    <div className="space-y-5">
      <section className={`${CARD} p-5`}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h3 className="text-sm font-semibold text-ink/60">Students registered for the record event</h3>
            <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">
              {totals.students.toLocaleString('en-IN')}
              <span className="ml-2 text-lg font-semibold text-ink/55">of {totals.places.toLocaleString('en-IN')} places</span>
            </p>
          </div>
          <p className="text-sm font-semibold text-ink/65">
            {left > 0 ? `${left.toLocaleString('en-IN')} places still open` : left === 0 ? 'Every place is taken' : `${(-left).toLocaleString('en-IN')} more than the places planned`}
            {' · '}
            {record.open ? `Registration closes ${day(dayKey(record.deadline))}` : 'Registration is closed'}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Places filled"
          aria-valuemin={0}
          aria-valuemax={totals.places}
          aria-valuenow={Math.min(totals.students, totals.places)}
          className="mt-4 h-3 overflow-hidden rounded-full bg-ink/10"
        >
          <div className={`h-full rounded-full ${left < 0 ? 'bg-flame' : 'bg-leaf'}`} style={{ width: `${filled}%` }} />
        </div>
      </section>

      {/* Press a tile to see only that kind of registration; press it again to see everyone. */}
      <div className="grid gap-4 sm:grid-cols-3">
        {Object.entries(KINDS).map(([key, { many, icon, tone, stripe }]) => {
          const part = totals.byKind[key] ?? { entries: 0, students: 0 }
          return (
            <StatTile
              key={key}
              icon={icon}
              tone={tone}
              stripe={stripe}
              label={many}
              value={part.entries}
              sub={key === 'student' ? 'registered one by one' : `bringing ${plural(part.students, 'student')}`}
              pressed={kind === key}
              dimmed={kind !== null && kind !== key}
              onPress={() => setKind(kind === key ? null : key)}
            />
          )
        })}
      </div>

      {/* Colours and brushes: how many sets the organisers have to keep ready at the venue. */}
      <section className={`${CARD} p-5`}>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-ink/60">
          <Paintbrush aria-hidden="true" className="size-4" />
          Colours and brushes
        </h3>
        <dl className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-3">
          <div>
            <dd className="text-3xl font-bold tracking-tight tabular-nums">{materials.bringing.toLocaleString('en-IN')}</dd>
            <dt className="mt-0.5 text-sm font-semibold text-ink/65">students bringing their own (Yes)</dt>
          </div>
          <div>
            <dd className="text-3xl font-bold tracking-tight tabular-nums text-[#b3260f]">{materials.needed.toLocaleString('en-IN')}</dd>
            <dt className="mt-0.5 text-sm font-semibold text-ink/65">students to be given them at the venue (No)</dt>
          </div>
          {materials.unanswered > 0 && (
            <div>
              <dd className="text-3xl font-bold tracking-tight tabular-nums text-ink/45">{materials.unanswered.toLocaleString('en-IN')}</dd>
              <dt className="mt-0.5 text-sm font-semibold text-ink/65">students not asked (registered before this question was added)</dt>
            </div>
          )}
        </dl>
      </section>

      <section className={`${CARD} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h3 className="text-base font-bold leading-tight">{kind ? KINDS[kind].many : 'Everyone registered'}</h3>
            <p className="mt-0.5 text-sm text-ink/60">
              {plural(shown.length, 'registration')}, {plural(shown.reduce((sum, entry) => sum + entry.students, 0), 'student')}. Newest first.
            </p>
          </div>
          {(kind || query) && (
            <p className="rounded-full bg-ink/[0.06] px-3 py-1 text-sm font-semibold text-ink/70">
              {[kind && KINDS[kind].many, query && `matching “${query}”`].filter(Boolean).join(', ')}
            </p>
          )}
        </div>

        {entries.length === 0 ? (
          <p className="px-5 pb-8 text-center font-semibold text-ink/50">No one has registered for the record event yet.</p>
        ) : shown.length === 0 ? (
          <p className="px-5 pb-8 text-center font-semibold text-ink/50">No registration matches. Clear the search or press the tile again.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-y border-ink/10 bg-ink/[0.025]">
                <tr>
                  <th scope="col" className={HEAD}>
                    Name
                  </th>
                  <th scope="col" className={`${HEAD} hidden md:table-cell`}>
                    Type
                  </th>
                  <th scope="col" className={`${HEAD} hidden lg:table-cell`}>
                    Person to contact
                  </th>
                  <th scope="col" className={HEAD}>
                    Phone
                  </th>
                  <th scope="col" className={`${HEAD} hidden sm:table-cell`}>
                    City
                  </th>
                  <th scope="col" className={`${HEAD} text-right`}>
                    Students
                  </th>
                  <th scope="col" className={`${HEAD} whitespace-nowrap text-right`}>
                    Own colours
                  </th>
                  <th scope="col" className={`${HEAD} hidden xl:table-cell`}>
                    Registered
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((entry) => (
                  <tr key={entry.ref} className="border-b border-ink/[0.07] align-top last:border-0">
                    <td className="px-4 py-3">
                      <span className="flex min-w-0 items-start gap-3">
                        <Avatar name={entry.name} />
                        <span className="min-w-0">
                          <span className="block text-[0.95rem] font-bold">{entry.name}</span>
                          {about(entry) && <span className="block max-w-80 text-ink/70">{about(entry)}</span>}
                          <span className="block text-xs font-semibold text-ink/50">
                            {entry.ref}
                            <span className="md:hidden"> · {KINDS[entry.kind]?.label ?? entry.kind}</span>
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${KINDS[entry.kind]?.pill ?? 'bg-ink/[0.07] text-ink/70'}`}>{KINDS[entry.kind]?.label ?? entry.kind}</span>
                    </td>
                    <td className="hidden px-4 py-3 text-ink/80 lg:table-cell">
                      {entry.contact || '—'}
                      {entry.email && (
                        <a href={`mailto:${entry.email}`} className="block break-all text-xs font-semibold text-[#1b47a6] hover:underline">
                          {entry.email}
                        </a>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <a href={phoneLink(entry)} className="inline-flex items-center gap-1.5 font-semibold text-[#1b47a6] hover:underline">
                        <Phone aria-hidden="true" className="size-3.5" />
                        {phoneText(entry)}
                      </a>
                    </td>
                    <td className="hidden px-4 py-3 text-ink/80 sm:table-cell">{entry.city}</td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">{entry.students}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-ink/80">{ownMaterials(entry)}</td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-ink/70 xl:table-cell">{when(entry.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
