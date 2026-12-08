const paths = {
  bag: '<path d="M5 8.5h14l1 12H4l1-12z M8.5 9V6a3.5 3.5 0 0 1 7 0v3"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  mute: '<path d="m11 5-5 4H3v6h3l5 4z M16 9l5 6m0-6-5 6"/>',
  volume: '<path d="m11 5-5 4H3v6h3l5 4z M15 8q4 4 0 8 M18 5q7 7 0 14"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.5"/>', play: '<path d="m8 4 12 8-12 8z"/>',
  check: '<path d="m4.5 12 5 5 10-11"/>', menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>', reset: '<path d="M4 9a8 8 0 1 1-.2 6M3 3v6h6"/>',
  taco: '<path d="M2.5 17.5c.8-5.5 4-9.5 9-9.5 5.2 0 8.5 3.8 10 9.5-5 2-14.3 2-19 0z M4 12q-1.6-4 2-4.7.1-3.6 4-2.6 2-3.2 5-.6 3.9-.6 4.2 3.7 3 .7 2.1 5.8"/><path d="m7 15 1-.6m4-2 1 .3m3 2.7 1 .3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>',
  bin: '<path d="M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7m4-7v7"/>',
  edit: '<path d="m4 16 12-12 4 4L8 20l-5 1zM13.5 6.5l4 4"/>',
  zoom: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>'
}
export const icon = (name, size=20) => '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
export const brand = () => '<a href="/" class="brand" aria-label="Tacango, inicio">'+icon('taco',41)+'<span>Tacango</span></a>'
export const sparkle = '<svg viewBox="0 0 80 100" fill="currentColor" aria-hidden="true"><path d="M41 0c-2 31-8 40-37 50 31 4 34 15 37 48 5-37 8-43 36-49C48 43 45 33 41 0Z"/></svg>'
export const scribble = '<svg viewBox="0 0 140 24" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14Q55 1 134 7M29 22Q76 10 108 14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'
