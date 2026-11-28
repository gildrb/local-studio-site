import type { Html } from "@effect/ui/html";
import type { Prose } from "../content/product.ts";

/** Inline prose: text runs with product terms wrapped in non-translating spans. */
export function renderInlineProse<M>(h: Html.H<M>, prose: Prose) {
	return prose.map((part, index) =>
		part.kind === "text"
			? part.text
			: h.span.attr("translate", "no").key(`${part.term}-${index}`).children(part.term),
	);
}
