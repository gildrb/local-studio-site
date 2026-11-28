// Structural stand-in for React's ref types; the renderer is framework-free.
export type ReactRef<T> = { readonly current: T };
