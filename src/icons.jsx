const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const ChatIcon = () => (
  <svg {...base}>
    <path d="M4 5h16v11H9l-5 4V5z" />
  </svg>
)

export const CommunitiesIcon = () => (
  <svg {...base}>
    <circle cx="9" cy="8" r="3" />
    <circle cx="17" cy="9" r="2.4" />
    <path d="M3 19c0-3.2 2.6-5.2 6-5.2s6 2 6 5.2" />
    <path d="M15.5 14.2c3 0 5.5 1.7 5.5 4.8" />
  </svg>
)

export const RequestIcon = () => (
  <svg {...base}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
    <path d="M19 8v6M16 11h6" />
  </svg>
)

export const ProfileIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
  </svg>
)