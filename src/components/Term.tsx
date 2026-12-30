import type { Course } from '../data/types'

/** Text in the language being learned, marked as such for screen readers. */
export const Term = ({ course, children, className }: { course: Course; children: string; className?: string }) => (
  <span lang={course.lang} translate="no" className={className}>
    {children}
  </span>
)
