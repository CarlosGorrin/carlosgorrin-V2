// Paragraphs of body copy, at the case pages' reading size.
export default function Prose({ text, className = '' }: { text: string[]; className?: string }) {
  return (
    <div className={`space-y-4 text-base leading-relaxed sm:text-lg ${className}`}>
      {text.map(paragraph => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  )
}
