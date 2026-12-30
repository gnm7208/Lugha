import { describe, expect, it } from 'vitest'
import type { Entry } from '../data/types'
import { gradeTyped, words } from './text'

const water: Entry = { id: 'w', term: 'Maaĩ', en: 'Water', alt: ['maĩ'], sources: ['wiktionary'] }
const cow: Entry = { id: 'c', term: "Ng'ombe", en: 'Cow', sources: ['wiktionary'] }
const greeting: Entry = { id: 'g', term: 'Ũhana atĩa?', en: 'How are you?', sources: ['wikivoyage'] }

describe('gradeTyped', () => {
  it.each([
    [water, ' maaĩ ', 'exact'],
    [water, 'maĩ', 'exact'],
    [water, 'mai\u0303', 'exact'],
    [water, 'maai', 'spelling'],
    [cow, 'ng\u2019ombe', 'exact'],
    [cow, 'ngombe', 'spelling'],
    [greeting, 'ũhana  atĩa', 'exact'],
    [greeting, 'uhana', 'wrong'],
    [water, '', 'wrong'],
  ] as const)('%o typed as "%s" is %s', (entry, typed, expected) => {
    expect(gradeTyped(typed, entry)).toBe(expected)
  })
})

it('splits a phrase into tiles without punctuation', () => {
  expect(words("Nyingi ng'a?")).toEqual(['Nyingi', "ng'a"])
})
