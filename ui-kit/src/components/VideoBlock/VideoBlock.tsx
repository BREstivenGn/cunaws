export function VideoBlock() {
  return (
    <div className="confetti-gradient mx-auto max-w-[720px] rounded-brand-images p-300">
      <div className="relative flex aspect-video items-center justify-center rounded-brand-images bg-midnight-navy opacity-85">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white">
          <svg viewBox="0 0 24 24" fill="#101214" className="h-[22px] w-[22px]">
            <polygon points="6,4 20,12 6,20" />
          </svg>
        </span>
      </div>
    </div>
  )
}
