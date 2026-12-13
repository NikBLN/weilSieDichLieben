// React Testing Library only advances fake timers inside waitFor/findBy when
// it finds a global `jest`. Vitest's fake timers are passed on under that name.
globalThis.jest = {
  advanceTimersByTime: (ms) => vi.advanceTimersByTime(ms),
};
