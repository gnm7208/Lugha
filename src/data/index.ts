import { giriama } from './giriama'
import { kikuyu } from './kikuyu'
import { luo } from './luo'
import type { Course, Entry } from './types'

export const COURSES: Course[] = [giriama, kikuyu, luo]

export const findCourse = (id: string | undefined): Course | undefined =>
  COURSES.find((course) => course.id === id)

export const courseEntries = (course: Course): Entry[] => course.units.flatMap((unit) => unit.entries)
