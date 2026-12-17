/** Keep scroll animations on Lenis's clock without loading plugins on every route. */
const listeners = new Set<() => void>();

export function onSmoothScroll(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function updateScrollAnimations() {
  listeners.forEach(listener => listener());
}
