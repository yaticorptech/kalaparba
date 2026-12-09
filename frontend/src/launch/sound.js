// The launch screen's sounds: the tick and tock of the clock, a ding as each event
// is uncovered, the drum under the last ten seconds, and a fanfare as the website opens. They are made in the
// browser (Web Audio), so there are no sound files to download.
//
// A browser does not let a page make sound until the visitor has touched it,
// so `unlock()` has to be called from a tap, a click or a key press.

const Context = typeof window === 'undefined' ? null : (window.AudioContext ?? window.webkitAudioContext)

export function createSound() {
  let context = null
  let noise = null

  const running = () => context?.state === 'running'

  /** Starts the sound. Returns whether the browser allowed it. */
  const unlock = async () => {
    if (!Context) return false
    try {
      context ??= new Context()
      if (context.state !== 'running') await context.resume()
    } catch {
      return false
    }
    return running()
  }

  /** A short hiss, the raw material of a tick. */
  const hiss = () => {
    if (noise) return noise
    const length = Math.floor(context.sampleRate * 0.05)
    noise = context.createBuffer(1, length, context.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < length; i += 1) samples[i] = Math.random() * 2 - 1
    return noise
  }

  /** The fanfare's many notes go out through one limiter, so that together they do not crackle. */
  let bus = null
  const together = () => {
    if (bus) return bus
    bus = context.createDynamicsCompressor()
    bus.threshold.value = -16
    bus.knee.value = 8
    bus.ratio.value = 12
    bus.attack.value = 0.003
    bus.release.value = 0.2
    const level = context.createGain()
    level.gain.value = 0.8
    bus.connect(level).connect(context.destination)
    return bus
  }

  /** Two seconds of hiss, the raw material of a cymbal. */
  let wash = null
  const longHiss = () => {
    if (wash) return wash
    const length = Math.floor(context.sampleRate * 2)
    wash = context.createBuffer(1, length, context.sampleRate)
    const samples = wash.getChannelData(0)
    for (let i = 0; i < length; i += 1) samples[i] = Math.random() * 2 - 1
    return wash
  }

  /** A cymbal: bright hiss that rings away over `length` seconds. */
  const crash = ({ at = 0, length = 1.6, volume = 0.3 }) => {
    const start = context.currentTime + at
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    source.buffer = longHiss()
    filter.type = 'highpass'
    filter.frequency.value = 4500
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    source.connect(filter).connect(gain).connect(together())
    source.start(start)
    source.stop(Math.min(start + length + 0.05, start + 1.95))
  }

  /** A trumpet-like note: two saw waves a shade apart, opened and closed by a filter, held for `length` seconds. */
  const brass = ({ pitch, at = 0, length = 0.3, volume = 0.16 }) => {
    const start = context.currentTime + at
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    filter.type = 'lowpass'
    filter.Q.value = 1
    filter.frequency.setValueAtTime(500, start)
    filter.frequency.exponentialRampToValueAtTime(3200, start + 0.06)
    filter.frequency.exponentialRampToValueAtTime(1500, start + length)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.025)
    gain.gain.setValueAtTime(volume, start + Math.max(0.03, length - 0.12))
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    for (const detune of [-7, 7]) {
      const oscillator = context.createOscillator()
      oscillator.type = 'sawtooth'
      oscillator.frequency.value = pitch
      oscillator.detune.value = detune
      oscillator.connect(filter)
      oscillator.start(start)
      oscillator.stop(start + length + 0.05)
    }
    filter.connect(gain).connect(together())
  }

  /** One note that fades out: `from` falling to `to` hertz over `length` seconds. */
  const note = ({ from, to = from, type = 'sine', at = 0, length = 0.2, volume = 0.2, out = context.destination }) => {
    const start = context.currentTime + at
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, start)
    if (to !== from) oscillator.frequency.exponentialRampToValueAtTime(to, start + length)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(out)
    oscillator.start(start)
    oscillator.stop(start + length + 0.02)
  }

  /** The click of the escapement: a filtered hiss a hundredth of a second long, over a soft knock. */
  const click = (pitch, volume) => {
    const start = context.currentTime
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    source.buffer = hiss()
    filter.type = 'bandpass'
    filter.frequency.value = pitch
    filter.Q.value = 6
    gain.gain.setValueAtTime(volume, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045)
    source.connect(filter).connect(gain).connect(context.destination)
    source.start(start)
    note({ from: pitch / 9, type: 'triangle', length: 0.05, volume: volume * 0.5 })
  }

  return {
    unlock,
    running,
    /** Every second: a tick, then a lower tock. */
    tick: (even) => running() && click(even ? 2600 : 1900, 0.5),
    /** Every second of the last ten: the tick over a drum. */
    beat: () => {
      if (!running()) return
      click(2600, 0.7)
      note({ from: 150, to: 52, length: 0.28, volume: 0.6 })
    },
    /** One of the fair's events is being uncovered: two soft rising notes. */
    announce: () => {
      if (!running()) return
      ;[783.99, 1174.66].forEach((pitch, i) => note({ from: pitch, type: 'triangle', at: i * 0.12, length: 0.7, volume: 0.2 }))
    },
    /**
     * The website is open: a fanfare. A boom and a cymbal on the moment itself, trumpets going
     * "ta-ta-ta-TAA" up to a held chord with a second cymbal, and sparkles over the top.
     * It is over in about two and a half seconds, as the screen gives way to the website.
     */
    fanfare: () => {
      if (!running()) return
      const out = together()
      note({ from: 120, to: 40, length: 0.55, volume: 0.8, out })
      crash({ length: 1.3, volume: 0.3 })
      // G G G C' E' and then the top G held over the full chord.
      ;[
        [392, 0, 0.13],
        [392, 0.15, 0.13],
        [392, 0.3, 0.13],
        [523.25, 0.45, 0.34],
        [659.25, 0.8, 0.3],
      ].forEach(([pitch, at, length]) => {
        brass({ pitch, at, length })
        brass({ pitch: pitch / 2, at, length, volume: 0.1 })
      })
      ;[783.99, 659.25, 523.25, 392, 261.63].forEach((pitch, i) => brass({ pitch, at: 1.12, length: 1.4, volume: i ? 0.09 : 0.17 }))
      crash({ at: 1.12, length: 1.4, volume: 0.32 })
      note({ from: 98, to: 49, at: 1.12, length: 0.6, volume: 0.6, out })
      ;[1567.98, 2093, 2637.02, 3135.96, 2093, 2637.02, 3135.96, 4186.01].forEach((pitch, i) => note({ from: pitch, type: 'triangle', at: 1.25 + i * 0.1, length: 0.5, volume: 0.07, out }))
    },
    close: () => context?.close().catch(() => {}),
  }
}
