import type { SourceId } from './types'

export const SOURCES: Record<SourceId, { label: string; url: string }> = {
  wiktionary: { label: 'Wiktionary', url: 'https://en.wiktionary.org/' },
  wikivoyage: { label: 'Wikivoyage phrasebook', url: 'https://en.wikivoyage.org/' },
  wikipedia: { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Dholuo' },
  asjp: { label: 'ASJP word list', url: 'https://asjp.clld.org/' },
  taylor1891: {
    label: 'Taylor, Giryama Vocabulary (1891)',
    url: 'https://archive.org/details/giryamavocabula01taylgoog',
  },
  tyg: { label: 'Teach Yourself Giriama', url: 'https://teachyourselfgiriama.blogspot.com/p/vocabulary.html' },
}
