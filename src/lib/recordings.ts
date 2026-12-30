import { useSyncExternalStore } from 'react'
import type { Course } from '../data/types'
import { wordKey } from './checks'
import { isRecord, parseJson } from './json'

/** Sound clips of words, kept in this browser. Bytes rather than Blobs, which older Safari cannot store. */
interface Clip {
  type: string
  bytes: ArrayBuffer
}

const NAME = 'recordings'
let keys: ReadonlySet<string> = new Set()
const listeners = new Set<() => void>()
let database: Promise<IDBDatabase> | undefined
let player: HTMLAudioElement | undefined

const finish = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

function open(): Promise<IDBDatabase> {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('lugha', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(NAME)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  database.catch(() => (database = undefined))
  return database
}

const table = async (mode: IDBTransactionMode) => (await open()).transaction(NAME, mode).objectStore(NAME)

/** Learn which words have a clip. Call again after any change. */
export async function loadRecordings(): Promise<void> {
  try {
    keys = new Set((await finish((await table('readonly')).getAllKeys())) as string[])
  } catch {
    keys = new Set()
  }
  listeners.forEach((listener) => listener())
}

export const recordedKeys = () => keys

export const useRecordings = (): ReadonlySet<string> =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    recordedKeys,
  )

export async function saveRecording(key: string, clip: Blob): Promise<void> {
  const value: Clip = { type: clip.type, bytes: await clip.arrayBuffer() }
  await finish((await table('readwrite')).put(value, key))
  await loadRecordings()
}

export async function deleteRecording(key: string): Promise<void> {
  await finish((await table('readwrite')).delete(key))
  await loadRecordings()
}

export async function deleteAllRecordings(): Promise<void> {
  if (keys.size === 0) return
  await finish((await table('readwrite')).clear())
  await loadRecordings()
}

/** Stops whatever was playing. Rejects when there is no clip or the browser blocks sound. */
export async function playRecording(key: string): Promise<void> {
  const clip = await finish<Clip | undefined>((await table('readonly')).get(key))
  if (!clip) throw new Error('no recording')
  player?.pause()
  const url = URL.createObjectURL(new Blob([clip.bytes], { type: clip.type }))
  const audio = new Audio(url)
  player = audio
  audio.onended = audio.onpause = () => URL.revokeObjectURL(url)
  await audio.play()
}

const toBase64 = (bytes: ArrayBuffer): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(new Blob([bytes]))
  })

/** One file with every clip of a course, to send to someone else. */
export async function exportRecordings(course: Course): Promise<string> {
  const clips = []
  for (const key of keys) {
    if (!key.startsWith(`${course.id}/`)) continue
    const clip = await finish<Clip>((await table('readonly')).get(key))
    clips.push({ key, type: clip.type, data: await toBase64(clip.bytes) })
  }
  return JSON.stringify({ app: 'lugha', kind: 'recordings', clips })
}

/** Returns how many clips were added, or undefined when the file holds no Lugha recordings. */
export async function importRecordings(text: string, courses: Course[]): Promise<number | undefined> {
  const data = parseJson(text)
  if (!isRecord(data) || data.app !== 'lugha' || data.kind !== 'recordings' || !Array.isArray(data.clips)) return undefined
  const known = new Set(courses.flatMap((c) => c.units.flatMap((u) => u.entries.map((e) => wordKey(c, e.id)))))
  let added = 0
  for (const clip of data.clips as unknown[]) {
    if (!isRecord(clip) || typeof clip.key !== 'string' || !known.has(clip.key)) continue
    if (typeof clip.type !== 'string' || !clip.type.startsWith('audio/') || typeof clip.data !== 'string') continue
    try {
      const bytes = Uint8Array.from(atob(clip.data), (letter) => letter.charCodeAt(0)).buffer
      await finish((await table('readwrite')).put({ type: clip.type, bytes } satisfies Clip, clip.key))
      added++
    } catch {
      // Skip a damaged clip and keep the rest.
    }
  }
  await loadRecordings()
  return added
}
