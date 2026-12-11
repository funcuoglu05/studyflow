export default function WaveBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-linear-to-br from-bg-from to-bg-to">
      <svg className="absolute inset-0 size-full" viewBox="0 0 1440 810" preserveAspectRatio="none">
        {/* oben links */}
        <path d="M0 0H380C300 70 170 120 0 210Z" fill="var(--color-wave-purple)" opacity="0.55" />
        <path d="M0 0H230C170 60 90 110 0 140Z" fill="var(--color-wave-purple)" opacity="0.6" />

        {/* unten, lila */}
        <path
          d="M0 700C200 660 420 690 620 740C760 775 900 790 1040 810H0Z"
          fill="var(--color-wave-purple)"
          opacity="0.7"
        />
        <path d="M0 750C240 720 460 745 700 790L760 810H0Z" fill="var(--color-wave-purple)" opacity="0.6" />

        {/* unten rechts, türkis */}
        <path d="M1440 590C1300 660 1160 720 960 760C880 776 820 792 760 810H1440Z" fill="var(--color-wave-teal)" opacity="0.5" />
        <path d="M1440 660C1320 720 1180 770 1000 810H1440Z" fill="var(--color-wave-teal)" opacity="0.75" />
      </svg>
    </div>
  )
}
