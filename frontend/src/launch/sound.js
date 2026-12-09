// The launch screen's sounds: the tick and tock of the clock, a ding as each event
// is uncovered, the drum under the last ten seconds, and the chime as the website opens. They are made in the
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

  /** One note that fades out: `from` falling to `to` hertz over `length` seconds. */
  const note = ({ from, to = from, type = 'sine', at = 0, length = 0.2, volume = 0.2 }) => {
    const start = context.currentTime + at
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, start)
    if (to !== from) oscillator.frequency.exponentialRampToValueAtTime(to, start + length)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(context.destination)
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
    /** The website is open: a rising chord, left to ring. */
    chime: () => {
      if (!running()) return
      ;[523.25, 659.25, 783.99, 1046.5].forEach((pitch, i) => note({ from: pitch, type: 'triangle', at: i * 0.11, length: 1.6, volume: 0.22 }))
      ;[261.63, 392, 523.25, 659.25, 1046.5].forEach((pitch) => note({ from: pitch, type: 'sine', at: 0.5, length: 2.2, volume: 0.12 }))
    },
    close: () => context?.close().catch(() => {}),
  }
}
