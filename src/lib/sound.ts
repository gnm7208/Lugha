import { settingsStore } from './settings'

/** Notes as [frequency in Hz, start in seconds]. Drawn from one pentatonic scale, so they never clash. */
const TUNES = {
  right: [[587, 0], [880, 0.09]],
  wrong: [[294, 0], [247, 0.12]],
  done: [[440, 0], [587, 0.1], [740, 0.2], [880, 0.3]],
} satisfies Record<string, [number, number][]>

let context: AudioContext | undefined

export function playSound(name: keyof typeof TUNES) {
  if (!settingsStore.get().sounds || typeof AudioContext === 'undefined') return
  try {
    context ??= new AudioContext()
    void context.resume()
    for (const [frequency, start] of TUNES[name]) {
      const at = context.currentTime + start
      const note = context.createOscillator()
      const volume = context.createGain()
      note.type = 'triangle'
      note.frequency.value = frequency
      volume.gain.setValueAtTime(0, at)
      volume.gain.linearRampToValueAtTime(0.12, at + 0.01)
      volume.gain.exponentialRampToValueAtTime(0.001, at + 0.25)
      note.connect(volume).connect(context.destination)
      note.start(at)
      note.stop(at + 0.26)
    }
  } catch {
    // A lesson must go on without its sounds.
  }
}
