/** A small bead that shows one step: strung (filled) or still to come. */
export const Bead = ({ filled }: { filled: boolean }) => (
  <span
    className={`block size-3 rounded-full border-2 transition-colors duration-200 ${
      filled ? 'border-accent bg-bead' : 'border-line bg-page'
    }`}
  />
)
