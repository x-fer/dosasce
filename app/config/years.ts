export type Category = 'osnovna' | 'srednja' | 'preddiplomski' | 'diplomski' | 'open'

export interface Task {
  num: number
  title: string
  /** ISO 8601 with Croatian offset. */
  opensAt: string
  closesAt: string
  kontestisContestId?: string
  kontestisProblemId?: string
}

export interface Sponsor {
  name: string
  logo: string
  url: string
  text: string
}

export interface Year {
  year: number
  archived?: boolean
  announcement?: { title: string, description: string }
  awards?: { date: string, location: string }
  sponsors: Sponsor[]
  categories: Category[]
  hiddenKontestisIds: string[]
  tasks: Task[]
}

export const categoryLabels: Record<Category, string> = {
  osnovna: 'Osnovna škola',
  srednja: 'Srednja škola',
  preddiplomski: 'Preddiplomski studij',
  diplomski: 'Diplomski studij',
  open: 'Open'
}

const years: Year[] = [
  {
    year: 2026,
    // TODO: awards date/location, sponsors, Kontestis ids.
    sponsors: [],
    categories: ['osnovna', 'srednja', 'preddiplomski', 'diplomski', 'open'],
    hiddenKontestisIds: [],
    tasks: [
      { num: 1, title: 'Zadatak 1', opensAt: '2026-11-30T00:00:00+01:00', closesAt: '2026-12-19T23:59:59+01:00' },
      { num: 2, title: 'Zadatak 2', opensAt: '2026-12-06T00:00:00+01:00', closesAt: '2026-12-25T23:59:59+01:00' },
      { num: 3, title: 'Zadatak 3', opensAt: '2026-12-12T00:00:00+01:00', closesAt: '2026-12-31T23:59:59+01:00' }
    ]
  },
  {
    year: 2025,
    archived: true,
    awards: { date: '2025-12-20T18:00:00+01:00', location: 'FER, Unska 3, A201' },
    sponsors: [],
    categories: [],
    hiddenKontestisIds: [],
    tasks: [
      { num: 1, title: 'Velika Božićna Patuljasta Fotografija', opensAt: '2025-12-01T00:00:00+01:00', closesAt: '2025-12-19T23:59:00+01:00' },
      { num: 2, title: 'Djedove Saonice', opensAt: '2025-12-06T00:00:00+01:00', closesAt: '2025-12-19T23:59:00+01:00' },
      { num: 3, title: 'Dostava poklona Djeda Mraza', opensAt: '2025-12-13T00:00:00+01:00', closesAt: '2025-12-19T23:59:00+01:00' }
    ]
  }
]

export default years

export const currentYear = years.find(y => !y.archived)!
