/** Where the choice is kept, and how the system says it prefers dark. Shared with use-theme. */
export const KEY = 'keyline-theme'
export const DARK = '(prefers-color-scheme: dark)'

/**
 * Put this in a plain script tag in <head>, before any styles, so a dark page never flashes white.
 * It lives apart from use-theme so that a server file, such as a Next.js layout, can read it.
 */
export const themeScript = `try{var t=JSON.parse(localStorage.getItem('${KEY}')||'{}'),h=document.documentElement;h.classList.toggle('dark',t.mode==='dark'||(t.mode!=='light'&&matchMedia('${DARK}').matches));if(t.theme)h.dataset.theme=t.theme}catch(e){}`
