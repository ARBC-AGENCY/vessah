type Phrase = { texte: string; italique?: string | null }

/** Yellow band: several promises cycling in one continuous track. */
export default function Marquee({ phrases }: { phrases: Phrase[] }) {
  const list = phrases.length ? phrases : [{ texte: 'Le 7 février, votez pour le développement', italique: 'votez' }]
  const render = ({ texte, italique }: Phrase) => {
    if (!italique || !texte.includes(italique)) return texte
    const [a, b] = texte.split(italique)
    return (<>{a}<span className="it">{italique}</span>{b}</>)
  }
  const track = [...list, ...list, ...list, ...list]
  return (
    <div className="marquee bg-gold text-navy py-5 select-none" aria-label={list.map((p) => p.texte).join(' · ')}>
      <div className="marquee-track" aria-hidden="true">
        {track.map((p, i) => (
          <span key={i} className="whitespace-nowrap px-8 text-[clamp(26px,3.6vw,52px)] font-extrabold leading-none tracking-tight flex items-center gap-8">
            {render(p)}<span className="w-2.5 h-2.5 rounded-full bg-navy/80 shrink-0" />
          </span>
        ))}
      </div>
    </div>
  )
}
