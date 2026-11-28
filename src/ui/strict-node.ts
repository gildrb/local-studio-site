import type { View } from "@effect/ui";
import type { AnyContent } from "./view.ts";

/**
 * Erases requirement variance so a component view can return children built
 * from mounts typed with `Schema.declare`. The host provides the requirements
 * at mount; this is the same variance hole as `AnyContent`, one level down.
 */
export function strictNode<M>(node: AnyContent<M>): View.Node<M> {
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- variance hole, see AnyContent
	return node as View.Node<M>;
}
