interface BrandMarkProps {
  tone?: 'light' | 'dark'
}

export default function BrandMark({ tone = 'light' }: BrandMarkProps) {
  const colorClass = tone === 'dark' ? 'text-field-ink' : 'text-ink'
  const markAccentClass = tone === 'dark' ? 'text-field-muted' : 'text-accent'

  return (
    <span className={`inline-flex items-center gap-2.5 ${colorClass}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`shrink-0 ${markAccentClass}`}
      >
        <path
          d="M4 7.5H31.5V12.2H9.2V16.8H20.5L17.4 21.5H9.2V28.5L4 23.8V7.5Z"
          fill="currentColor"
        />
        <path
          d="M15.8 28.5L19.4 20.5L23.2 26.2L27 20.5L31.5 28.5H27.2L25.4 25.1L23.2 28.5L20.9 25.1L19.2 28.5H15.8Z"
          fill="currentColor"
        />
      </svg>
      <span className="font-display text-[18px] font-bold tracking-[-0.025em] leading-none">
        FaroukTechWorld
      </span>
    </span>
  )
}
