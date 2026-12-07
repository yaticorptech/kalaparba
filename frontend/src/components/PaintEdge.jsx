// brush: sits at the bottom of a section, in the colour of the section below.
// drip and torn: sit at the top of a section, in the colour of the section above.
const KINDS = {
  brush: 'edge-brush -bottom-px h-9 sm:h-14',
  drip: 'edge-drip -top-px h-14 sm:h-20',
  torn: 'edge-torn -top-px h-5 sm:h-7',
}

/** A painted join between two sections (shapes come from paint-edges.css). Give it the colour as a bg class. */
export default function PaintEdge({ kind, className = '' }) {
  return <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${KINDS[kind]} ${className}`} />
}
