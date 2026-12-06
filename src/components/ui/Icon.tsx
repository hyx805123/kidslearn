import type { ReactNode, SVGProps } from 'react'

export type IconName =
  | 'home'
  | 'pinyin'
  | 'math'
  | 'chinese'
  | 'english'
  | 'challenge'
  | 'profile'
  | 'sound'
  | 'play'
  | 'arrowRight'
  | 'arrowLeft'
  | 'check'
  | 'close'
  | 'lock'
  | 'pencil'
  | 'star'
  | 'trophy'
  | 'refresh'
  | 'trash'
  | 'eye'
  | 'clock'
  | 'book'
  | 'brush'
  | 'globe'
  | 'chat'
  | 'target'
  | 'user'
  | 'grid'
  | 'layers'
  | 'key'
  | 'chart'
  | 'spark'

const paths: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="M3 10.8 12 3l9 7.8" />
      <path d="M5.5 9.6V21h13V9.6" />
      <path d="M10 21v-6h4v6" />
    </>
  ),
  pinyin: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="4" />
      <path d="m8.5 16 3.5-8 3.5 8" />
      <path d="M9.8 13.2h4.4" />
      <path d="M16.5 5.5c1.4 0 2 1 2 2" />
    </>
  ),
  math: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 8v4M6 10h4" />
      <path d="M14 9h4" />
      <path d="M8 16h4M14 15h4M14 17h4" />
    </>
  ),
  chinese: (
    <>
      <path d="M4 19.5V6.5A2.5 2.5 0 0 1 6.5 4H20v13H6.5A2.5 2.5 0 0 0 4 19.5Z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20" />
      <path d="M8 8h8M8 12h5" />
    </>
  ),
  english: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17" />
      <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z" />
    </>
  ),
  challenge: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1" />
      <path d="m15 9 5.5-5.5" />
      <path d="M17.5 3.5H21V7" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  sound: (
    <>
      <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z" />
      <path d="M15.5 9a4 4 0 0 1 0 6" />
      <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  play: <path d="M8 5.5 19 12 8 18.5v-13Z" />,
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m14 7 5 5-5 5" />
    </>
  ),
  arrowLeft: (
    <>
      <path d="M20 12H5" />
      <path d="m10 7-5 5 5 5" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="10.5" rx="2.5" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
      <path d="M12 14v3" />
    </>
  ),
  pencil: (
    <>
      <path d="m4 20 4.8-1.2L20.5 7.1a2 2 0 0 0 0-2.8l-.8-.8a2 2 0 0 0-2.8 0L5.2 15.2 4 20Z" />
      <path d="m14.5 6.5 3 3" />
    </>
  ),
  star: (
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
  ),
  trophy: (
    <>
      <path d="M7 4h10v4.5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4.5a3 3 0 0 0 3 4.5" />
      <path d="M17 6h2.5a3 3 0 0 1-3 4.5" />
      <path d="M12 13.5V17" />
      <path d="M8 20.5h8" />
      <path d="M9.5 17h5" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-2.3 5.7" />
      <path d="M20 5v6h-6" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 7h15" />
      <path d="M9 7V4.5h6V7" />
      <path d="m6.5 7 1 13h9l1-13" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6S18 18 12 18 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10 4.8 7.2 4 4 4v14.5c3.2 0 6 .8 8 2.5 2-1.7 4.8-2.5 8-2.5V4c-3.2 0-6 .8-8 2.5Z" />
      <path d="M12 6.5V21" />
    </>
  ),
  brush: (
    <>
      <path d="M14 4.5 19.5 10 10 19.5H4.5V14L14 4.5Z" />
      <path d="m12 6.5 5.5 5.5" />
      <path d="M4.5 19.5 8 16" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17" />
      <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z" />
    </>
  ),
  chat: (
    <>
      <path d="M4 5h16v11H9l-5 4V5Z" />
      <path d="M8 9h8M8 12h5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3.5 12.5 8.5 4.7 8.5-4.7" />
      <path d="m3.5 17 8.5 4.7 8.5-4.7" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="8" r="4" />
      <path d="m11 11 9 9" />
      <path d="m16 16 2-2M18.5 18.5l2-2" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16v-5M12.5 16V7M17 16v-8" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="m6 6 2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
    </>
  ),
}

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName
  size?: number
}

export function Icon({ name, size = 22, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {paths[name]}
    </svg>
  )
}
