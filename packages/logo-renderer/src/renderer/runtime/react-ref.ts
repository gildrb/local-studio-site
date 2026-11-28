// Structural stand-in for React's mutable ref types; the renderer is framework-free.
export type ReactRef<T> = { current: T };
