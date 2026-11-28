import type { View } from "@effect/ui";

// The framework's option types are invariant in requirements; `any` erases
// them so callers can pass elements that carry mount requirements. One
// deliberate exception to the no-`any` rule.
/** View content with mount requirements erased. */
export type AnyContent<M> = View.Content<M, any>; // oxlint-disable-line no-explicit-any

/** View children with mount requirements erased. */
export type AnyChildren<M> = View.Children<M>;
