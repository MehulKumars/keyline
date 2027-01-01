/** Words for screen readers only, for the libraries that have no part for it. */
export const Hidden = ({ children }: { children: string }) => (
  <span
    style={{
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
)
