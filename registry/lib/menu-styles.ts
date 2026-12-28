/** The one look shared by dropdown and context menus, so they can never drift apart. */
export const menuStyles = {
  popup: [
    '[--outer-radius:var(--radius-lg)] max-h-(--available-height) min-w-48 max-w-72 overflow-y-auto overscroll-contain',
    'rounded-lg bg-popover p-1 text-popover-foreground text-sm shadow-md outline-none',
    'origin-(--transform-origin) transition-[opacity,scale] duration-base ease-out',
    'data-ending-style:opacity-0 data-ending-style:duration-press data-starting-style:scale-[0.97] data-starting-style:opacity-0',
    'data-instant:transition-none motion-reduce:data-starting-style:scale-100',
  ].join(' '),
  item: [
    'relative flex min-h-control-sm pointer-coarse:min-h-11 cursor-default select-none items-center gap-2 rounded-inner-1 px-2 py-1 outline-none',
    'data-highlighted:bg-accent data-highlighted:text-accent-foreground data-popup-open:bg-accent',
    'data-disabled:opacity-45',
    '[&_svg]:size-4 [&_svg]:shrink-0 [&>svg]:text-muted-foreground',
  ].join(' '),
  destructive:
    'text-destructive-text data-highlighted:bg-destructive-soft data-highlighted:text-destructive-text [&>svg]:text-destructive-text',
  /** Items with a tick or a dot keep a column free on the left. */
  checkable: 'pl-8',
  indicator: 'absolute left-2 grid size-4 place-items-center',
  inset: 'pl-8',
  label: 'px-2 pt-1.5 pb-1 font-medium text-muted-foreground text-xs',
  separator: '-mx-1 my-1 h-px bg-border',
  shortcut: 'ml-auto pl-6 text-muted-foreground text-xs tabular-nums',
}
