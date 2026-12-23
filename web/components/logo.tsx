/** Three rising bars with the morning sun above them. */
export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="logo size-8" aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-white/12" />
      <circle cx="11" cy="10.5" r="3.5" fill="#f6b95a" />
      <g fill="#fff">
        <rect x="7" y="19" width="4.5" height="6" rx="1" />
        <rect x="13.75" y="15" width="4.5" height="10" rx="1" />
        <rect x="20.5" y="8" width="4.5" height="17" rx="1" />
      </g>
    </svg>
  );
}
