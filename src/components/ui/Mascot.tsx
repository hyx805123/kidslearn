interface MascotProps {
  size?: number
  className?: string
}

export function Mascot({ size = 180, className }: MascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* 背景纸片 */}
      <rect x="26" y="40" width="150" height="130" rx="10" fill="#fffcf4" stroke="#2a2722" strokeWidth="2.5" transform="rotate(-4 26 40)" />
      <path d="M46 72h104M46 96h72M46 120h86" stroke="#d8ccb6" strokeWidth="2.5" strokeLinecap="round" transform="rotate(-4 26 40)" />

      {/* 铅笔身体 */}
      <g transform="rotate(8 110 96)">
        <rect x="86" y="34" width="48" height="118" rx="8" fill="#f2c96b" stroke="#2a2722" strokeWidth="2.5" />
        <rect x="86" y="34" width="48" height="18" rx="8" fill="#d98a80" stroke="#2a2722" strokeWidth="2.5" />
        <path d="M86 134h48l-24 34-24-34Z" fill="#efe0bd" stroke="#2a2722" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="m98 150 12-16 12 16-12 18-12-18Z" fill="#2a2722" />
        <path d="M110 74v40" stroke="#2a2722" strokeWidth="2" strokeOpacity="0.35" />
      </g>

      {/* 表情 */}
      <g transform="rotate(8 110 96)">
        <circle cx="100" cy="82" r="3.4" fill="#2a2722" />
        <circle cx="120" cy="82" r="3.4" fill="#2a2722" />
        <path d="M101 94c3.6 4 11.4 4 15 0" stroke="#2a2722" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="92" cy="91" r="3.2" fill="#e79a8e" opacity="0.75" />
        <circle cx="128" cy="91" r="3.2" fill="#e79a8e" opacity="0.75" />
      </g>

      {/* 手臂与腿 */}
      <path d="M88 112c-13 2-20 9-22 19" stroke="#2a2722" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M132 112c13 2 20 9 22 19" stroke="#2a2722" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M102 166v14M120 166v14" stroke="#2a2722" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M94 181h16M112 181h16" stroke="#2a2722" strokeWidth="2.5" strokeLinecap="round" />

      {/* 星星装饰 */}
      <path d="m44 54 3.5 8 8.5 1-6.2 5.8 1.6 8.4L44 73l-7.4 4.2 1.6-8.4L32 63l8.5-1L44 54Z" fill="#f6e7c4" stroke="#2a2722" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="166" cy="52" r="5" fill="#f4dcd5" stroke="#2a2722" strokeWidth="2" />
    </svg>
  )
}
