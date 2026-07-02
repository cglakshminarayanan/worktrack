export function PunchStamp({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg viewBox="0 0 320 320" className="h-full w-full">
        <defs>
          <linearGradient id="stampGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFA35E" />
            <stop offset="100%" stopColor="#E96F1F" />
          </linearGradient>
        </defs>

        {/* outer rotating tick ring */}
        <g className="origin-center animate-tick-slow" style={{ transformOrigin: "160px 160px" }}>
          {Array.from({ length: 36 }).map((_, i) => {
            const angle = (i * 360) / 36;
            const isMajor = i % 9 === 0;
            return (
              <rect
                key={i}
                x="158.5"
                y={isMajor ? "10" : "16"}
                width="3"
                height={isMajor ? "16" : "8"}
                rx="1.5"
                fill="currentColor"
                className="text-ink-700 dark:text-ink-600"
                transform={`rotate(${angle} 160 160)`}
              />
            );
          })}
        </g>

        {/* static outer ring */}
        <circle cx="160" cy="160" r="118" fill="none" stroke="currentColor" className="text-ink-700 dark:text-ink-600" strokeWidth="1.5" />

        {/* inner stamped disc */}
        <circle cx="160" cy="160" r="96" fill="url(#stampGrad)" className="animate-punch-in" />
        <circle cx="160" cy="160" r="96" fill="none" stroke="#0B0E1A" strokeOpacity="0.15" strokeWidth="2" />

        {/* checkmark — "punched in" */}
        <path
          d="M120 162 L148 190 L202 130"
          fill="none"
          stroke="#0B0E1A"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-punch-in"
        />

        {/* circular wordmark */}
        <defs>
          <path id="stampCirclePath" d="M 160, 160 m -107, 0 a 107,107 0 1,1 214,0 a 107,107 0 1,1 -214,0" />
        </defs>
        <text className="fill-current text-ink-700 dark:text-ink-600" style={{ fontSize: "10px", letterSpacing: "3.5px", fontWeight: 700 }}>
          <textPath href="#stampCirclePath" startOffset="2%">
            ATTENDANCE · ACTIVITY · CLIENTS ·
          </textPath>
        </text>
      </svg>
    </div>
  );
}
