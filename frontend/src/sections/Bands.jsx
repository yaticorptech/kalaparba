import Marquee from '../components/Marquee'

const EN = ['Art', 'Sculpture', 'Literature', 'Culture', 'Music', 'Dance', 'Yakshagana', 'Rangoli']
const KN = ['ಚಿತ್ರ', 'ಶಿಲ್ಪ', 'ಸಾಹಿತ್ಯ', 'ಸಾಂಸ್ಕೃತಿಕ ಮೇಳ', 'ಸಂಗೀತ', 'ನೃತ್ಯ', 'ಯಕ್ಷಗಾನ', 'ರಂಗೋಲಿ']

const Words = ({ words, star }) =>
  words.map((word) => (
    <span key={word} className="flex items-center whitespace-nowrap">
      <span className="px-5 sm:px-7">{word}</span>
      <span className={`tile ${star}`} style={{ width: '0.8rem', height: '0.8rem' }} />
    </span>
  ))

/** Two ribbons of words crossing where the night sky of the hero meets the canvas below. */
export default function Bands() {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 h-36 overflow-x-clip bg-[linear-gradient(to_bottom,var(--color-night)_50%,var(--color-canvas)_50%)] sm:h-44"
    >
      <div className="absolute -inset-x-6 top-1/2 -translate-y-1/2 -rotate-2 border-y-[3px] border-ink bg-flame py-2.5 font-display text-2xl font-extrabold text-white sm:text-3xl" lang="kn">
        <Marquee speed={38} reverse>
          <Words words={KN} star="bg-sun" />
        </Marquee>
      </div>
      <div className="absolute -inset-x-6 top-1/2 -translate-y-1/2 rotate-[1.5deg] border-y-[3px] border-ink bg-accent py-2.5 font-display text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl">
        <Marquee speed={32}>
          <Words words={EN} star="bg-ink" />
        </Marquee>
      </div>
    </div>
  )
}
